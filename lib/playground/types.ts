// Shapes shared across the playground. Python results mirror edgekit/playground.py.
export type Side = { n: number; ev: number; pf: number | null; total: number };

export type Stats = {
  n: number; years: number; per_year: number; total_r: number; ev_r: number; gross_ev_r: number;
  win_rate: number; pf: number | null; avg_win: number; avg_loss: number; sharpe: number; ann_r: number;
  max_dd_r: number; booked_dd_r: number; mar: number; avg_bars: number; exposure: number;
  unfilled: number; bad_exit: number; long: Side; short: Side;
  hold_return: number; hold_sharpe: number; hold_dd: number;
};

export type Trade = {
  ei: number; xi: number; et: number; xt: number; dir: number; entry: number; exit: number;
  stop_dist: number; gross: number; cost: number; r: number; reason: string; stop0?: number;
};

export type Params = Record<string, number | string | boolean>;

export type Backtest = {
  name: string; params: Params; stats: Stats; years: (Side & { year: number })[]; notes: string[];
  trades: Trade[]; equity: { t: number[]; r: number[] }; overlays?: Record<string, (number | null)[]>;
  stdout?: string;
};

export type GateStatus = "pass" | "warn" | "fail" | "skip" | "queued" | "running";
export type Gate = {
  id: string; title: string; status: GateStatus; summary: string;
  data: Record<string, unknown>; progress?: number;
};

export type Verdict = { verdict: "killed" | "unproven" | "survived"; headline: string; failed: string[]; warned: string[]; rules?: string; custom_rules?: Record<string, number> };

export type Holdout = {
  status: "pass" | "warn" | "fail"; headline: string; sealed: Side; dev: Side;
  band: [number, number, number] | null; equity: number[]; times?: number[];
};

export type Cost = { spread_rt: number; swap_day: number };

export type Dataset = {
  key: string; source: "binance" | "csv" | "twelvedata"; symbol: string; tf: string; stepMs: number;
  t: Float64Array; o: Float64Array; h: Float64Array; l: Float64Array; c: Float64Array; v: Float64Array;
  /** Order flow, when the source has it: buy-aggressor volume and the number of trades in each bar. */
  bv?: Float64Array; n?: Float64Array;
  requestedFrom: number; fetchedAt: number; gaps: number; hash: string;
};

export type Market = { source: "binance" | "csv" | "twelvedata"; symbol: string; tf: string; since: number; until?: number };

export type Hypothesis = { idea: string; mechanism: string; prediction: string; kill: string; parameters?: string; at: number };

/** The rules as a person would follow them by hand. */
export type Plan = { entry: string; stop: string; exit: string; avoid?: string; at: number };

export type Strategy = {
  id: string; name: string; createdAt: number; updatedAt: number; draft: string;
  hypothesis?: Hypothesis; conclusion?: { verdict: string; lesson: string; at: number }; plan?: Plan;
};

export type Version = { id: string; strategyId: string; n: number; code: string; hash: string; at: number; author: "you" | "agent"; note?: string };

export type Run = {
  id: string; kind: "backtest" | "gauntlet" | "holdout"; at: number; strategyId: string; versionId: string;
  strategyName: string; versionN: number; by: "you" | "agent"; note?: string;
  market: { symbol: string; tf: string; source: string; from: number; to: number; sealedFrom: number; bars: number; hash: string };
  cost: Cost; costName: string; params: Params; fingerprint: string;
  backtest: Backtest; audit?: Gate; gates?: Gate[]; verdict?: Verdict; holdout?: Holdout;
  trials: number; sweepSharpes?: number[]; chart?: string;
};

export type ToolCall = { id: string; name: string; input: Record<string, unknown> };
export type Turn =
  | { role: "user"; text: string; context?: string }
  | { role: "assistant"; text: string; calls: ToolCall[]; raw?: { provider: string; model: string; content: unknown } }
  | { role: "tool"; results: { id: string; name: string; content: string; isError?: boolean; runId?: string }[] };
