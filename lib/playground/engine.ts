import type { Dataset } from "./types";

export class PyError extends Error {
  constructor(message: string, readonly line: number | null) { super(message); this.name = "PyError"; }
}
export class Cancelled extends Error { constructor() { super("Stopped."); this.name = "AbortError"; } }

export type Bars = { key: string; ds: Dataset };
export type EngineStatus = { state: "loading" | "ready" | "error"; msg: string };
type Job = { fn: string; data?: Bars; args: object; res: (v: never) => void; rej: (e: Error) => void };
type Slot = { w: Worker; ready: boolean; job: Job | null; timer?: ReturnType<typeof setTimeout>; bars: Set<string>; trees: boolean };

const JOB_LIMIT_MS = 180_000, ML_LIMIT_MS = 600_000;
/** Random forests and gradient boosting need scikit-learn, a large download: a worker loads it only once one of them is asked for. */
const TREES = ["scikit-learn"];
const wantsTrees = (a: { model?: unknown; code?: unknown }) => a.model === "rf" || a.model === "hgb" || (typeof a.code === "string" && /['"]model['"]\s*:\s*['"](rf|hgb)['"]/.test(a.code));

/** A small pool of Pyodide workers. One starts with the page; the rest join when there is parallel work. */
export class Engine {
  private slots: Slot[] = [];
  private queue: Job[] = [];
  readonly size = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1));
  private trees = false; // set for good the first time a tree model is asked for: every worker from then on has scikit-learn
  /** onNote: a line while scikit-learn downloads (null when it is in), or why it could not be loaded. */
  constructor(private onStatus: (s: EngineStatus) => void, private onNote?: (msg: string | null, failed?: string) => void) {}

  warm(n = 1) {
    while (this.slots.length < Math.min(n, this.size)) this.spawn();
  }

  private spawn() {
    const w = new Worker("/playground/py-worker.mjs", { type: "module" });
    const s: Slot = { w, ready: false, job: null, bars: new Set(), trees: this.trees };
    this.slots.push(s);
    const fatal = (message: string) => {
      this.drop(s);
      s.job?.rej(new Error(message));
      if (!this.slots.length) {
        this.onStatus({ state: "error", msg: message });
        this.queue.splice(0).forEach((j) => j.rej(new Error(message)));
      }
    };
    w.onmessage = ({ data: m }) => {
      if (m.type === "status" && !this.slots.some((x) => x.ready)) this.onStatus({ state: "loading", msg: m.msg });
      if (m.type === "note") this.onNote?.(m.msg || null, m.failed);
      if (m.type === "ready") { s.ready = true; if (s.trees) this.onNote?.(null); this.onStatus({ state: "ready", msg: "Python ready" }); this.pump(); }
      if (m.type === "fatal") fatal(m.message);
      if (m.type === "done" && s.job) {
        const j = s.job;
        clearTimeout(s.timer);
        s.job = null;
        const out = JSON.parse(m.json);
        if (out.ok) {
          if (out.stdout && out.result && typeof out.result === "object" && !Array.isArray(out.result)) out.result.stdout = out.stdout;
          j.res(out.result as never);
        } else j.rej(new PyError(out.error.message, out.error.line));
        if (this.trees && !s.trees) { this.drop(s); if (!this.slots.length) this.spawn(); } // a worker from before scikit-learn was needed
        this.pump();
      }
    };
    w.onerror = (e) => fatal(e.message || "The Python worker could not start. Check your connection and reload.");
    w.postMessage({ type: "init", base: location.origin, packages: s.trees ? TREES : [] });
  }

  private drop(s: Slot) {
    clearTimeout(s.timer);
    s.w.terminate();
    this.slots = this.slots.filter((x) => x !== s);
  }

  private pump() {
    for (const s of this.slots) {
      if (!s.ready || s.job) continue;
      const j = this.queue.shift();
      if (!j) return;
      s.job = j;
      if (j.data && !s.bars.has(j.data.key)) {
        const { t, o, h, l, c, v, bv, n, x } = j.data.ds;
        s.w.postMessage({ type: "bars", key: j.data.key, t, o, h, l, c, v, bv, n, xn: x ? Object.keys(x) : undefined, xv: x ? Object.values(x) : undefined });
        s.bars.add(j.data.key);
      }
      const slow = j.fn.startsWith("ml_") || wantsTrees(j.args); // training a model is allowed longer than a plain strategy
      s.timer = setTimeout(() => {
        this.drop(s);
        j.rej(new PyError(slow ? "Stopped after 10 minutes. Training this model on this much data is too slow for a browser. Use Logistic or Ridge, or fewer bars."
          : "Stopped after 3 minutes. The strategy is too slow or never finishes. Do the heavy work once in prepare().", null));
        this.warm(1);
      }, slow ? ML_LIMIT_MS : JOB_LIMIT_MS);
      s.w.postMessage({ type: "call", fn: j.fn, key: j.data?.key, args: j.args });
    }
  }

  /** From now on every worker also loads scikit-learn. Idle workers without it are replaced; busy ones when they finish. */
  private needTrees() {
    this.trees = true;
    for (const s of [...this.slots]) if (!s.job && !s.trees) this.drop(s);
    if (!this.slots.length) this.spawn();
  }

  call<T>(fn: string, args: object, data?: Bars): Promise<T> {
    if (!this.trees && wantsTrees(args)) this.needTrees();
    this.warm(1);
    return new Promise<T>((res, rej) => {
      this.queue.push({ fn, args, data, res: res as (v: never) => void, rej });
      this.pump();
    });
  }

  /** Python cannot be interrupted mid-loop, so stopping replaces the busy workers. */
  cancel() {
    this.queue.splice(0).forEach((j) => j.rej(new Cancelled()));
    for (const s of [...this.slots]) {
      if (s.job) { this.drop(s); s.job.rej(new Cancelled()); }
    }
    this.warm(1);
  }

  dispose() { [...this.slots].forEach((s) => this.drop(s)); }
}
