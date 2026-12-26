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
  /** Extra per-bar columns a strategy can read by name, such as order-book readings from an imported file. NaN where unknown. */
  x?: Record<string, Float64Array>;
  /** For an imported file: its name and what the import found, in plain words. */
  file?: string; note?: string[];
  requestedFrom: number; fetchedAt: number; gaps: number; hash: string;
};

/** Order-book readings from a file the person imported, kept by the minute and laid onto whatever bars are loaded for that symbol. */
export type BookFile = {
  key: string; kind: "book"; symbol: string; file: string; at: number; hash: string; from: number; to: number;
  t: Float64Array; names: string[]; sum: Float64Array[]; cnt: Float64Array[]; levels: number; bandBps: number;
};

export type Market = { source: "binance" | "csv" | "twelvedata"; symbol: string; tf: string; since: number; until?: number };

export type Hypothesis = { idea: string; mechanism: string; prediction: string; kill: string; parameters?: string; at: number; late?: number };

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

/** A custom indicator: a Python function of the bars, drawn on the chart. */
export type Indicator = { id: string; name: string; code: string; at: number; on: boolean; by: "you" | "agent" };
export type IndLine = {
  name: string; pane: "price" | "own"; repaints: boolean; values: (number | null)[]; last?: number; min?: number; max?: number; empty?: boolean;
  study?: { rank_correlation_with_next_bars: Record<string, { ic: number; t: number }>; next_5_bar_return_bps_by_fifth_low_to_high: number[] | null } | null;
};
export type IndResult = { name: string; params: Params; lines: IndLine[]; repaints: string[]; notes: string[]; bars: number };

/** A research mission: a plan of experiments the assistant works through on its own until one holds up or the plan runs out. */
export type Experiment = {
  n: number; title: string; idea: string; why: string; kill: string;
  status: "planned" | "dead" | "promising" | "survived" | "skipped"; result?: string; lesson?: string; strategyId?: string; at?: number;
};
export type Mission = {
  id: string; at: number; goal: string; status: "running" | "paused" | "done"; chatId: string; max: number; stopOn: "survived" | "promising";
  experiments: Experiment[]; rounds: number; summary?: string; outcome?: string; endedAt?: number; note?: string;
};

// ---- machine learning (edgekit.ml.research through playground.ml_meta / ml_signal) ----
export type MlModel = "logit" | "ridge" | "rf" | "hgb";
export type MlOpts = { mode: "meta" | "signal"; model: MlModel; share: number; families: string[] | null; hold?: number; stopAtr?: number; sides?: "both" | "long" | "short" };
export type MlSide = { trades: number; expectancy_r: number | null; total_r: number; win_rate: number | null; sharpe: number | null };
export type MlFeatures = {
  bars: number; audit: "pass" | "fail"; refused: Record<string, string>; non_stationary_hints: string[];
  features: { feature: string; missing_share: number; autocorrelation_lag1: number | null; hint?: string }[];
  redundant_pairs: { a: string; b: string; rank_correlation: number }[]; families: string[]; models: string[];
};
/** What the library returns. When no model could be trained only mode, verdict, bars and seconds are present. */
export type MlResult = {
  mode: "meta" | "signal"; model?: MlModel; verdict: string; bars: number; seconds: number;
  control?: {
    p_value?: number; p_value_after_all_looks?: number | null; note?: string;
    /** A filter: the share asked for against the share skipped, and whether the generated strategy's own run is the set the control scored. */
    requested_skip_share?: number; realised_skip_share?: number; entries_decided?: number; entries_skipped?: number;
    decisions_overruled_by_the_count?: number; how_the_share_is_kept?: string; stored_run_agrees?: boolean;
    kept?: number; of?: number; removed?: number; expectancy_r_all?: number; expectancy_r_kept?: number; expectancy_r_removed?: number;
    random_filters?: { draws: number; expectancy_r_median: number; expectancy_r_95th: number };
    entries?: number; expectancy_r_of_the_models_entries?: number; long_entries?: number; short_entries?: number;
    always_in?: { expectancy_r: number }; moved_entries?: { draws: number; expectancy_r_median: number; expectancy_r_95th: number };
  };
  from?: number; unfiltered?: MlSide | null; with_model?: MlSide;
  score?: { metric: string; score: number; interval_90pct: [number, number] | null; rows: number; p_value_after_all_looks: number | null; best_single_feature: number | null };
  seeds?: { scores: number[]; spread: number; sign_flips: boolean; all_below_no_skill?: boolean; status: string };
  by_year?: { year: number; score: number | null; rows: number; mean_r: number | null }[] | null;
  canaries?: { status?: string; alarm?: string | string[] };
  important?: string[]; warnings?: string[]; looks?: number; equity?: { t: number[]; r: number[] };
  code?: string; capped_to_recent_bars?: boolean; refits?: number;
  /** Added by the lab: the deepest fall of each curve, in R, measured from the first bar the model traded. */
  drawdown_r?: { with_model: number | null; unfiltered: number | null };
};

export type ToolCall = { id: string; name: string; input: Record<string, unknown> };
export type Turn =
  | { role: "user"; text: string; context?: string; auto?: boolean } // auto: written by the lab to keep a research mission going
  | { role: "assistant"; text: string; calls: ToolCall[]; raw?: { provider: string; model: string; content: unknown } }
  | { role: "tool"; results: { id: string; name: string; content: string; isError?: boolean; runId?: string }[] };
