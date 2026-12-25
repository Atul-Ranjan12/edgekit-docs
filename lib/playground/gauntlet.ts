import type { Bars, Engine } from "./engine";
import type { Backtest, Cost, Gate, Params, Verdict } from "./types";

export const GATES: [string, string][] = [
  ["causality", "Causality"], ["sample", "Sample size"], ["costs", "Cost stress"], ["consistency", "Walk-forward blocks"],
  ["beta", "Alpha, not beta"], ["plateau", "Parameter plateau"], ["transfer", "Transfer to other coins"],
  ["random", "Random-entry control"], ["permutation", "Permutation test"], ["deflated", "Deflated Sharpe"],
];
type SweepPoint = { params: Params; sharpe: number; ev: number; total: number; n: number };

export type GauntletInput = {
  code: string; params: Params; cost: Cost; dev: Bars; perms: number;
  priorTrials: number; priorSharpes: number[]; peers: () => Promise<Bars[]>;
};

/** Cheap gates first, the expensive permutation test last. A causality failure ends the run. */
export async function runGauntlet(engine: Engine, g: GauntletInput, emit: (gates: Gate[]) => void) {
  engine.warm(engine.size);
  const { code, params, cost, dev } = g;
  const base = { code, params, cost };
  const gates: Gate[] = GATES.map(([id, title]) => ({ id, title, status: "queued", summary: "", data: {} }));
  const set = (id: string, patch: Partial<Gate>) => {
    Object.assign(gates.find((x) => x.id === id)!, patch);
    emit(gates.map((x) => ({ ...x })));
  };
  const skip = (ids: string[], why: string) => ids.forEach((id) => set(id, { status: "skip", summary: why }));
  const finish = async (bt: Backtest, sweep: SweepPoint[]) => ({
    backtest: bt, gates: gates.map((x) => ({ ...x, progress: undefined })), sweepSharpes: sweep.map((p) => p.sharpe),
    verdict: await engine.call<Verdict>("verdict", { gates }),
  });

  set("causality", { status: "running" });
  const [bt, audit] = await Promise.all([
    engine.call<Backtest>("backtest", base, dev), engine.call<Gate>("audit", base, dev),
  ]);
  set("causality", audit);
  const rest = GATES.map((x) => x[0]).slice(1);
  if (audit.status === "fail") {
    skip(rest, "Not run. Results from a strategy that sees the future mean nothing.");
    return finish(bt, []);
  }
  set("sample", await engine.call<Gate>("sample", { stats: bt.stats }));
  if (bt.stats.n < 10) {
    skip(rest.slice(1), "Not run. There are too few trades to test.");
    return finish(bt, []);
  }

  const simple = ["costs", "consistency", "beta"].map(async (id) => {
    set(id, { status: "running" });
    set(id, await engine.call<Gate>(id, base, dev));
  });
  const plateau = (async () => {
    set("plateau", { status: "running", progress: 0 });
    const grid = await engine.call<Params[]>("grid", { code, params });
    let k = 0;
    const points = await Promise.all(grid.map(async (p) => {
      const r = await engine.call<SweepPoint>("sweep", { ...base, params: p }, dev);
      set("plateau", { progress: ++k / grid.length });
      return r;
    }));
    set("plateau", await engine.call<Gate>("plateau", { base: bt.stats.sharpe, points }));
    return points;
  })();
  const transfer = (async () => {
    set("transfer", { status: "running" });
    const peers = await g.peers();
    const rows = await Promise.all(peers.map(async (p) => {
      const r = await engine.call<SweepPoint>("sweep", base, p);
      return { ...r, symbol: p.ds.symbol };
    }));
    set("transfer", await engine.call<Gate>("transfer", { rows }));
  })();
  const [sweep] = await Promise.all([plateau, transfer, ...simple]);

  if (bt.stats.total_r <= 0) {
    skip(["random", "permutation", "deflated"], "Not run. It already loses money after costs.");
    return finish(bt, sweep);
  }

  // The house control: twins that keep the exits, stops and trade frequency but enter at random.
  set("random", { status: "running", progress: 0 });
  const profile = await engine.call<object>("profile", { trades: bt.trades, exposure: bt.stats.exposure }, dev);
  const twins: (number | null)[] = [], TWINS = 100;
  let seed = 0;
  await Promise.all(Array.from({ length: engine.size }, async () => {
    while (seed < TWINS) {
      const seeds = Array.from({ length: Math.min(5, TWINS - seed) }, () => seed++);
      twins.push(...await engine.call<(number | null)[]>("rand", { ...base, seeds, profile }, dev));
      set("random", { progress: twins.length / TWINS });
    }
  }));
  set("random", await engine.call<Gate>("random", { real: bt.stats.ev_r, null: twins }));

  set("permutation", { status: "running", progress: 0 });
  const real = bt.stats.total_r, nulls: number[] = [];
  const lost = () => nulls.filter((x) => x >= real).length + 1 >= 0.05 * (g.perms + 1);
  let next = 0;
  await Promise.all(Array.from({ length: engine.size }, async () => {
    while (next < g.perms && !lost()) { // stop once p < 0.05 is out of reach
      const seeds = Array.from({ length: Math.min(4, g.perms - next) }, () => next++);
      nulls.push(...await engine.call<number[]>("perm", { ...base, seeds }, dev));
      set("permutation", { progress: nulls.length / g.perms });
    }
  }));
  set("permutation", await engine.call<Gate>("permutation", { real, null: nulls }));

  const eq = bt.equity.r, daily = eq.map((x, i) => x - (i ? eq[i - 1] : 0));
  set("deflated", await engine.call<Gate>("deflated", {
    daily, trials: g.priorTrials + sweep.length, sharpes: [...g.priorSharpes, ...sweep.map((p) => p.sharpe)],
  }));
  return finish(bt, sweep);
}
