import type { Bars, Engine } from "./engine";
import type { Backtest, Cost, Gate, Params, Verdict } from "./types";

export const GATES: [string, string][] = [
  ["causality", "Causality"], ["sample", "Sample size"], ["costs", "Cost stress"], ["consistency", "Walk-forward blocks"],
  ["beta", "Alpha, not beta"], ["plateau", "Parameter plateau"], ["transfer", "Transfer to other coins"],
  ["random", "Random-entry control"], ["permutation", "Permutation test"], ["deflated", "Deflated Sharpe"],
];
/** The pass marks a visitor can change. Defaults and limits mirror edgekit.playground.RULES. */
export type Rules = Record<string, number>;
export const RULE_FIELDS: { key: string; label: string; def: number; min: number; max: number; step: number; hint: string }[] = [
  { key: "min_trades_fail", label: "Too few trades below", def: 30, min: 5, max: 1000, step: 5, hint: "Fewer trades than this fails." },
  { key: "min_trades_pass", label: "Enough trades from", def: 100, min: 10, max: 5000, step: 10, hint: "Fewer than this is a warning." },
  { key: "cost_fail_mult", label: "Must survive costs at", def: 2, min: 1, max: 5, step: 0.5, hint: "Multiple of your cost it must stay profitable at." },
  { key: "cost_warn_mult", label: "Warn if it dies at", def: 3, min: 1, max: 10, step: 0.5, hint: "A harder cost multiple; dying here is a warning." },
  { key: "wf_blocks", label: "Time blocks", def: 6, min: 3, max: 12, step: 1, hint: "How many equal pieces the history is cut into." },
  { key: "wf_fail_below", label: "Fail under profitable blocks", def: 4, min: 1, max: 12, step: 1, hint: "Fewer winning blocks than this fails." },
  { key: "wf_pass_from", label: "Pass from profitable blocks", def: 5, min: 1, max: 12, step: 1, hint: "This many winning blocks passes." },
  { key: "alpha_t_pass", label: "Alpha t-stat to pass", def: 2, min: 1, max: 4, step: 0.1, hint: "Strength of the return left after removing the market." },
  { key: "alpha_t_warn", label: "Alpha t-stat to warn", def: 1.3, min: 0.5, max: 4, step: 0.1, hint: "Below this fails." },
  { key: "plateau_profitable_pass", label: "Neighbours profitable to pass", def: 0.9, min: 0.3, max: 1, step: 0.05, hint: "Share of nearby settings that still make money." },
  { key: "plateau_profitable_fail", label: "Neighbours profitable, fail under", def: 0.7, min: 0.3, max: 1, step: 0.05, hint: "Below this share fails." },
  { key: "perm_p_fail", label: "Permutation p, fail at", def: 0.05, min: 0.005, max: 0.2, step: 0.005, hint: "Chance a shuffled market does as well. At or above this fails." },
  { key: "perm_p_pass", label: "Permutation p, pass under", def: 0.01, min: 0.001, max: 0.2, step: 0.001, hint: "Below this passes; in between warns." },
  { key: "random_p_pass", label: "Random-entry p, pass under", def: 0.05, min: 0.005, max: 0.2, step: 0.005, hint: "How rarely random entries match yours." },
  { key: "dsr_pass", label: "Deflated Sharpe to pass", def: 0.95, min: 0.5, max: 0.999, step: 0.01, hint: "Probability the Sharpe is real after everything tried." },
  { key: "dsr_warn", label: "Deflated Sharpe to warn", def: 0.8, min: 0.3, max: 0.999, step: 0.01, hint: "Below this fails." },
  { key: "transfer_share", label: "Other markets profitable", def: 0.5, min: 0, max: 1, step: 0.05, hint: "Share of other markets that must make money untouched." },
  { key: "transfer_min_sharpe", label: "Other markets, Sharpe from", def: 0.25, min: 0, max: 2, step: 0.05, hint: "A market counts in that test only when its Sharpe is at least this." },
];
/** Only the marks that differ from the house rules, clamped. */
export function cleanRules(r: Rules | undefined): Rules {
  const out: Rules = {};
  for (const f of RULE_FIELDS) {
    const v = r?.[f.key];
    if (typeof v === "number" && Number.isFinite(v) && Math.abs(v - f.def) > 1e-12) out[f.key] = Math.min(f.max, Math.max(f.min, v));
  }
  return out;
}
export const rulesLine = (r: Rules | undefined) => {
  const c = cleanRules(r), k = Object.keys(c);
  return k.length ? "custom: " + k.map((x) => `${RULE_FIELDS.find((f) => f.key === x)!.label} ${c[x]}`).join("; ") : "house rules";
};
type SweepPoint = { params: Params; sharpe: number; ev: number; total: number; n: number };

export type GauntletInput = {
  code: string; params: Params; cost: Cost; dev: Bars; perms: number; rules?: Rules;
  priorTrials: number; priorSharpes: number[]; peers: () => Promise<Bars[]>;
};

/** Cheap gates first, the expensive permutation test last. A causality failure ends the run. */
export async function runGauntlet(engine: Engine, g: GauntletInput, emit: (gates: Gate[]) => void) {
  engine.warm(engine.size);
  const { code, params, cost, dev } = g;
  const rules = cleanRules(g.rules), pFail = rules.perm_p_fail ?? 0.05, minN = Math.min(10, rules.min_trades_fail ?? 30);
  const base = { code, params, cost };
  const gates: Gate[] = GATES.map(([id, title]) => ({ id, title, status: "queued", summary: "", data: {} }));
  const set = (id: string, patch: Partial<Gate>) => {
    Object.assign(gates.find((x) => x.id === id)!, patch);
    emit(gates.map((x) => ({ ...x })));
  };
  const skip = (ids: string[], why: string) => ids.forEach((id) => set(id, { status: "skip", summary: why }));
  const finish = async (bt: Backtest, sweep: SweepPoint[]) => ({
    backtest: bt, gates: gates.map((x) => ({ ...x, progress: undefined })), sweepSharpes: sweep.map((p) => p.sharpe),
    verdict: await engine.call<Verdict>("verdict", { gates, rules }),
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
  set("sample", await engine.call<Gate>("sample", { stats: bt.stats, rules }));
  if (bt.stats.n < minN) {
    skip(rest.slice(1), "Not run. There are too few trades to test.");
    return finish(bt, []);
  }

  const simple = ["costs", "consistency", "beta"].map(async (id) => {
    set(id, { status: "running" });
    set(id, await engine.call<Gate>(id, { ...base, rules }, dev));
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
    set("plateau", await engine.call<Gate>("plateau", { base: bt.stats.sharpe, points, rules }));
    return points;
  })();
  const transfer = (async () => {
    set("transfer", { status: "running" });
    const peers = await g.peers();
    const rows = await Promise.all(peers.map(async (p) => {
      const r = await engine.call<SweepPoint>("sweep", base, p);
      return { ...r, symbol: p.ds.symbol };
    }));
    set("transfer", await engine.call<Gate>("transfer", { rows, rules }));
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
  set("random", await engine.call<Gate>("random", { real: bt.stats.ev_r, null: twins, rules }));

  set("permutation", { status: "running", progress: 0 });
  const real = bt.stats.total_r, nulls: number[] = [];
  const lost = () => nulls.filter((x) => x >= real).length + 1 >= pFail * (g.perms + 1);
  let next = 0;
  await Promise.all(Array.from({ length: engine.size }, async () => {
    while (next < g.perms && !lost()) { // stop once a pass is out of reach
      const seeds = Array.from({ length: Math.min(4, g.perms - next) }, () => next++);
      nulls.push(...await engine.call<number[]>("perm", { ...base, seeds }, dev));
      set("permutation", { progress: nulls.length / g.perms });
    }
  }));
  set("permutation", await engine.call<Gate>("permutation", { real, null: nulls, rules }));

  const eq = bt.equity.r, daily = eq.map((x, i) => x - (i ? eq[i - 1] : 0));
  set("deflated", await engine.call<Gate>("deflated", {
    daily, trials: g.priorTrials + sweep.length, sharpes: [...g.priorSharpes, ...sweep.map((p) => p.sharpe)], rules,
  }));
  return finish(bt, sweep);
}
