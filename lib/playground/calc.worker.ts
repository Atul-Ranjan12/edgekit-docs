// Number-crunching that would otherwise freeze the page: thousands of reshuffled account histories.
// It runs here, on another thread, so the chart and the chat stay smooth while it works.
import { monteCarlo, type McInput } from "./mc";
import { simMany, simulate, sizing, type SimRules } from "./sim";

export type CalcJobs = {
  sim: { in: { trades: { xt: number; r: number }[]; rules: SimRules }; out: { path: ReturnType<typeof simulate>; many: ReturnType<typeof simMany>; size: ReturnType<typeof sizing> } };
  mc: { in: McInput; out: ReturnType<typeof monteCarlo> };
};

const run = {
  sim: ({ trades, rules }: CalcJobs["sim"]["in"]) => { const r = trades.map((t) => t.r); return { path: simulate(trades, rules), many: simMany(r, rules), size: sizing(r, rules) }; },
  mc: (a: McInput) => monteCarlo(a),
};

self.onmessage = ({ data }: MessageEvent<{ id: number; job: keyof CalcJobs; a: never }>) => {
  try { postMessage({ id: data.id, out: run[data.job](data.a) }); }
  catch (e) { postMessage({ id: data.id, err: e instanceof Error ? e.message : String(e) }); }
};
