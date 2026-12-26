// Runs edgekit inside Pyodide. Strategy code is untrusted, so once the runtime is loaded this
// worker gives up the network and storage APIs, and the response headers in next.config.ts put a
// Content-Security-Policy on it that blocks any other host. It only ever holds prices and code.
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";

const BRIDGE = `
import contextlib, io, json, traceback
import numpy as np
import edgekit.playground as pg
from edgekit.costs import CostModel

BARS = {}

def set_bars(key, t, o, h, l, c, v, bv=None, n=None, xn=None, xv=None):
    flow = [None if x is None else np.array(x.to_py()) for x in (bv, n)]
    df = pg.make_bars(*(np.array(x.to_py()) for x in (t, o, h, l, c, v)), *flow)
    if xn is not None:  # extra columns from an imported file (order-book readings); NaN where the file has none
        for i in range(xn.length):
            name = str(xn[i])
            if name not in df.columns:
                df[name] = np.array(xv[i].to_py(), float)
    BARS[key] = df

def _cost(a):
    c = a.get("cost")
    return CostModel(c["spread_rt"], c["swap_day"]) if c else CostModel()

def _run(fn, key, a):
    b, p, code = BARS.get(key), a.get("params") or {}, a.get("code")
    R = a.get("rules") or None
    if fn == "backtest":    return pg.backtest(code, b, p, _cost(a))
    if fn == "audit":       return pg.audit(code, b, p, _cost(a))
    if fn == "anatomy":     return pg.anatomy(b, _cost(a))
    if fn == "regimes":     return pg.regimes(code, b, p, _cost(a))
    if fn == "compare":     return pg.compare_change(code, b, a["changes"], p, _cost(a))
    if fn == "check":
        cls = pg.load_strategy(code)
        return {"name": cls.__name__, "params": pg.strategy_params(cls)}
    if fn == "sample":      return pg.gate_sample(a["stats"], R)
    if fn == "costs":       return pg.gate_costs(code, b, p, _cost(a), rules=R)
    if fn == "consistency": return pg.gate_consistency(code, b, p, _cost(a), rules=R)
    if fn == "beta":        return pg.gate_beta(code, b, p, _cost(a), rules=R)
    if fn == "grid":        return pg.sweep_grid(code, p)
    if fn == "sweep":       return pg.sweep_point(code, b, p, _cost(a))
    if fn == "plateau":     return pg.gate_plateau(a["base"], a["points"], R)
    if fn == "perm":        return pg.perm_batch(code, b, a["seeds"], p, _cost(a))
    if fn == "permutation": return pg.gate_permutation(a["real"], a["null"], R)
    if fn == "deflated":    return pg.gate_deflated(a["daily"], a["trials"], a.get("sharpes"), R)
    if fn == "transfer":    return pg.gate_transfer(a["rows"], R)
    if fn == "profile":     return pg.entry_profile(a["trades"], len(b), a["exposure"])
    if fn == "rand":        return pg.random_batch(code, b, a["seeds"], a["profile"], p, _cost(a))
    if fn == "random":      return pg.gate_random(a["real"], a["null"], R)
    if fn == "verdict":     return pg.verdict(a["gates"], R)
    if fn == "holdout":     return pg.holdout(code, b, a["split_ms"], p, _cost(a))
    if fn == "indicator":   return pg.indicator(code, b, p)
    if fn == "confidence":  return pg.edge_confidence(a["daily"], a.get("trades"), a.get("trials", 1), a.get("ppy", 365.0))
    if fn == "breakeven":   return pg.breakeven_cost(a["trades"], _cost(a), a.get("years"))
    if fn == "stress":      return pg.execution_stress(code, b, p, _cost(a))
    if fn == "daily":       return pg.daily_point(code, b, p, _cost(a))
    if fn == "pbo":         return pg.overfit_matrix(a["columns"], a.get("ppy", 365.0))
    if fn == "ensemble":    return pg.ensemble_report(a["columns"], a.get("labels"), a.get("ppy", 365.0))
    if fn == "book":        return pg.book_weights(a["columns"], a.get("labels"), a.get("ppy", 365.0))
    if fn == "voltarget":   return pg.vol_target_report(a["daily"], a.get("ppy", 365.0))
    if fn == "signal":      return pg.signal_study(code, b, p, cost=_cost(a))
    if fn == "ml_features": return pg.ml_features(b, a.get("families"))
    if fn == "ml_meta":     return pg.ml_meta(code, b, p, _cost(a), a.get("model") or "logit", a.get("skip_share", 0.3), a.get("families"), a.get("max_bars"))
    if fn == "ml_signal":   return pg.ml_signal(b, _cost(a), a.get("model") or "logit", int(a.get("hold", 24)), float(a.get("stop_atr", 2.0)),
                                                a.get("enter_share", 0.2), a.get("sides") or "both", a.get("families"), a.get("max_bars"))
    raise ValueError(fn)

def _explain(e):
    if isinstance(e, pg.StrategyError):
        return {"message": str(e), "line": None}
    if isinstance(e, SyntaxError):
        return {"message": f"SyntaxError: {e.msg}", "line": e.lineno}
    line = None
    for f in traceback.extract_tb(e.__traceback__):
        if f.filename == "strategy.py":
            line = f.lineno
    return {"message": f"{type(e).__name__}: {e}", "line": line}

def dispatch(fn, key, args):
    out = io.StringIO()
    try:
        with contextlib.redirect_stdout(out):
            r = _run(fn, key, json.loads(args))
        return json.dumps({"ok": True, "result": r, "stdout": out.getvalue()[-4000:]}, allow_nan=False)
    except BaseException as e:
        return json.dumps({"ok": False, "error": _explain(e), "stdout": out.getvalue()[-4000:]})
`;

let dispatch, setBars;

function lockDown() {
  const names = ["fetch", "XMLHttpRequest", "WebSocket", "WebSocketStream", "EventSource", "WebTransport",
    "indexedDB", "caches", "importScripts", "Worker", "SharedWorker", "BroadcastChannel", "cookieStore"];
  for (const n of names) {
    for (let o = self; o; o = Object.getPrototypeOf(o)) {
      if (Object.prototype.hasOwnProperty.call(o, n)) {
        try { Object.defineProperty(o, n, { value: undefined, writable: false, configurable: false }); } catch { /* already locked */ }
      }
    }
  }
}

// extra: packages a tree model needs (scikit-learn). They are fetched here, before lockDown() takes the network away, so
// a worker either has them from the start or never does. A failed download leaves a working worker without them.
async function init(base, extra = []) {
  const step = (msg) => postMessage({ type: "status", msg });
  step("Downloading Python");
  const { loadPyodide } = await import(PYODIDE + "pyodide.mjs");
  const zip = fetch(base + "/playground/edgekit.zip").then((r) => {
    if (!r.ok) throw new Error("edgekit.zip is missing. Run: python scripts/sync_playground.py");
    return r.arrayBuffer();
  });
  const py = await loadPyodide({ indexURL: PYODIDE });
  step("Loading numpy and pandas");
  await py.loadPackage(["numpy", "pandas"], { messageCallback: () => {} });
  if (extra.length) {
    postMessage({ type: "note", msg: "Downloading " + extra.join(", ") + " for tree models (about 19 MB, kept by the browser after the first time)" });
    try {
      await py.loadPackage(extra, { messageCallback: () => {}, errorCallback: () => {} });
      py.runPython("import sklearn.ensemble");
    } catch (e) { postMessage({ type: "note", msg: "", failed: "scikit-learn could not be loaded in this browser (" + String(e?.message ?? e).slice(0, 160) + "). Logistic and Ridge still work." }); }
  }
  step("Loading edgekit");
  py.unpackArchive(await zip, "zip", { extractDir: "/home/pyodide" });
  py.runPython(BRIDGE);
  dispatch = py.globals.get("dispatch");
  setBars = py.globals.get("set_bars");
  lockDown();
}

self.onmessage = async ({ data: m }) => {
  try {
    if (m.type === "init") {
      await init(m.base, m.packages ?? []);
      postMessage({ type: "ready" });
    } else if (m.type === "bars") {
      setBars(m.key, m.t, m.o, m.h, m.l, m.c, m.v, m.bv ?? undefined, m.n ?? undefined, m.xn ?? undefined, m.xv ?? undefined);
    } else if (m.type === "call") {
      postMessage({ type: "done", json: dispatch(m.fn, m.key ?? "", JSON.stringify(m.args ?? {})) });
    }
  } catch (e) {
    const message = String(e?.message ?? e);
    postMessage(m.type === "call"
      ? { type: "done", json: JSON.stringify({ ok: false, error: { message, line: null } }) }
      : { type: "fatal", message });
  }
};
