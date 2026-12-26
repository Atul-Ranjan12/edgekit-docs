"use client";

import { useEffect, useRef, useState } from "react";
import { lab, ML_FAMILIES, ML_MODELS, useLab } from "@/lib/playground/lab";
import type { MlModel, MlResult, MlSide } from "@/lib/playground/types";
import { fmt, isAbort } from "@/lib/playground/util";

const label = "font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted";
const pick = "mt-1 h-7 w-full cursor-pointer rounded border border-border bg-bg px-1.5 font-mono text-[11px] text-fg outline-none focus:border-accent!";
const th = "px-2.5 py-1.5 text-left font-mono text-[10.5px] font-normal uppercase tracking-[0.06em] text-muted", td = "px-2.5 py-1.5 font-mono text-[11px] tabular-nums text-fg-soft";
const h3 = "text-xs font-medium text-fg";
const p3 = (x?: number | null) => (x == null ? "–" : x < 0.001 ? "under 0.001" : x.toFixed(3));
const rr = (x?: number | null, d = 3) => (x == null ? "–" : fmt.r(x, d));

/** The library's verdict sentence starts with one of four findings. Each gets a plain heading and a tone. */
function reading(v: string, meta: boolean): { title: string; tone: "good" | "bad" | "plain"; more: string } {
  if (v.startsWith("beats the control")) return { title: "The model beat its control", tone: "good", more: "That makes it a candidate, not a result. Open it as a strategy and run the gauntlet on it like any other." };
  if (v.startsWith("not trustworthy")) return { title: "Not trustworthy", tone: "bad", more: "It scored better than its control, but one of the safety checks below objects. Read them before believing it." };
  if (v.startsWith("not proven")) return { title: "Not proven", tone: "plain", more: "It looked better than its control once, but not after counting every setting and seed that was tried. Treat it as adding nothing." };
  if (v.startsWith("no model")) return { title: "No model could be trained", tone: "plain", more: meta ? "There are too few finished trades to learn from. A filter needs a strategy that closes a few hundred trades." : "There are too few bars to learn from. Load more history." };
  return { title: "The model adds nothing", tone: "plain", more: meta ? "This is the usual answer, and a useful one: it saves you from trading a filter that only looked clever. Keep the strategy as it is."
    : "This is the usual answer for a model fed only price bars, and a useful one: whatever its backtest shows, its timing was no better than chance." };
}

function Compare({ r }: { r: MlResult }) {
  const cols: [string, MlSide | null | undefined, number | null | undefined][] = r.mode === "meta" ? [["Without the model", r.unfiltered, r.drawdown_r?.unfiltered], ["With the model", r.with_model, r.drawdown_r?.with_model]] : [["The model strategy", r.with_model, r.drawdown_r?.with_model]];
  const rows: [string, (s: MlSide, dd?: number | null) => string][] = [
    ["Trades", (s) => fmt.int(s.trades)], ["Average result a trade", (s) => rr(s.expectancy_r)], ["Total", (s) => rr(s.total_r, 1)],
    ["Trades won", (s) => (s.win_rate == null ? "–" : fmt.pct(s.win_rate))], ["Sharpe", (s) => fmt.n(s.sharpe)], ["Deepest fall", (_, dd) => (dd == null ? "–" : `${dd.toFixed(1)}R`)],
  ];
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full border-collapse">
        <thead><tr className="border-b border-border bg-surface"><th className={th} />{cols.map(([k]) => <th key={k} className={th}>{k}</th>)}</tr></thead>
        <tbody>{rows.map(([k, f]) => <tr key={k} className="border-b border-border last:border-0"><td className={`${td} text-muted`}>{k}</td>{cols.map(([c, s, dd]) => <td key={c} className={td}>{s ? f(s, dd) : "–"}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Control({ r }: { r: MlResult }) {
  const c = r.control;
  if (!c) return null;
  const ps = c.p_value == null ? null : (
    <p className="mt-1.5 font-mono text-[11px] text-fg-soft">p-value <span className="font-semibold text-fg">{p3(c.p_value)}</span> on its own · <span className="font-semibold text-fg">{p3(c.p_value_after_all_looks)}</span> after {r.looks === 1 ? "its 1 look" : `all ${r.looks} looks`}
      <span className="text-muted"> · under 0.05 after all looks is the bar</span></p>
  );
  if (r.mode === "meta") return (
    <div>
      <h3 className={h3}>The control: the same number of entries removed at random</h3>
      {c.note ? <p className="mt-1 text-xs leading-5 text-fg-soft">{c.note}.</p> : (
        <p className="mt-1 max-w-prose text-xs leading-5 text-fg-soft">The model kept {c.kept} of {c.of} entries. The ones it kept made {rr(c.expectancy_r_kept)} each, the ones it removed {rr(c.expectancy_r_removed)}, and all of them together {rr(c.expectancy_r_all)}.
          Removing {c.removed} entries at random, {fmt.int(c.random_filters?.draws ?? 0)} times, left {rr(c.random_filters?.expectancy_r_median)} each in the middle case and {rr(c.random_filters?.expectancy_r_95th)} in the luckiest twentieth.</p>
      )}
      {c.requested_skip_share != null && c.realised_skip_share != null && (
        <p className="mt-1.5 font-mono text-[11px] text-fg-soft">Asked to skip <span className="font-semibold text-fg">{fmt.pct(c.requested_skip_share)}</span> · skipped <span className="font-semibold text-fg">{fmt.pct(c.realised_skip_share, 1)}</span>
          <span className="text-muted"> ({c.entries_skipped} of the {c.entries_decided} entries it decided on{c.decisions_overruled_by_the_count ? `; the running count overruled the model ${c.decisions_overruled_by_the_count} time${c.decisions_overruled_by_the_count === 1 ? "" : "s"} to stay on the share` : ""})</span></p>
      )}
      {ps}
    </div>
  );
  return (
    <div>
      <h3 className={h3}>The controls: the same entries on other dates, and entering at every bar</h3>
      {c.note ? <p className="mt-1 text-xs leading-5 text-fg-soft">{c.note}.</p> : (
        <p className="mt-1 max-w-prose text-xs leading-5 text-fg-soft">The model entered {c.entries} times ({c.long_entries} long, {c.short_entries} short) and made {rr(c.expectancy_r_of_the_models_entries)} each under its exit rule.
          The same entries moved together to other dates made {rr(c.moved_entries?.expectancy_r_median)} in the middle case and {rr(c.moved_entries?.expectancy_r_95th)} in the luckiest twentieth. Entering at every bar, with no model, made {rr(c.always_in?.expectancy_r)}: that is what the exit rule and the market&apos;s drift pay on their own.</p>
      )}
      {ps}
    </div>
  );
}

function Result({ r }: { r: MlResult }) {
  const { ml, busy, agentBusy } = useLab();
  const warnings = [...(r.warnings ?? []), ...(r.control?.stored_run_agrees === false && !(r.warnings ?? []).some((w) => /agree|stored run|control/i.test(w)) ? ["The generated strategy's own run is not the set of trades the control scored. Read the numbers above as approximate, and do not rely on this fit."] : [])];
  const v = reading(r.verdict, r.mode === "meta"), sc = r.score, can = r.canaries?.status, alarm = r.canaries?.alarm ? [r.canaries.alarm].flat().join(" ") : "";
  const box = v.tone === "good" ? "border-accent/40! bg-accent-soft" : v.tone === "bad" ? "border-danger/40! bg-surface" : "border-border bg-surface";
  return (
    <div className="space-y-4">
      <div className={`rounded-md border px-3.5 py-3 ${box}`} role="status">
        <p className={`text-sm font-semibold ${v.tone === "good" ? "text-accent" : v.tone === "bad" ? "text-danger" : "text-fg"}`}>{v.title}</p>
        <p className="mt-1 max-w-prose text-xs leading-5 text-fg-soft">{v.more}</p>
        <p className="mt-1.5 font-mono text-[11px] leading-4 text-muted">In the library&apos;s words: {r.verdict}{/[.!?]$/.test(r.verdict) ? "" : "."}</p>
        <p className="mt-1 font-mono text-[10.5px] text-muted">{ml.opts ? ML_MODELS[ml.opts.model] : ""}{r.mode === "meta" ? ` filter on ${ml.base?.name ?? "the strategy"}` : " model strategy"} · {ml.market}</p>
      </div>
      {r.with_model && <Compare r={r} />}
      {r.with_model && r.from != null && <p className="-mt-2 font-mono text-[10.5px] text-muted">{r.mode === "meta" ? "Both columns start" : "It starts"} on {fmt.day(r.from * 1000)}, when the first model had been trained. Results are in R: 1R is the amount risked on a trade.</p>}
      <Control r={r} />
      {sc && (
        <div>
          <h3 className={h3}>Did the model predict anything?</h3>
          <p className="mt-1 max-w-prose text-xs leading-5 text-fg-soft">{sc.metric.startsWith("AUC") ? "Score (AUC; 0.50 is a coin flip)" : sc.metric}: <span className="font-mono font-semibold text-fg">{sc.score.toFixed(3)}</span>{sc.interval_90pct && <>, likely between {sc.interval_90pct[0].toFixed(2)} and {sc.interval_90pct[1].toFixed(2)},</>} on {fmt.int(sc.rows)} predictions the model had never seen.
            {sc.best_single_feature != null && <> The single best feature on its own scores {sc.best_single_feature.toFixed(3)}{sc.best_single_feature >= sc.score ? ", so the model is no better than one simple rule" : ""}.</>}</p>
        </div>
      )}
      {r.seeds && (
        <div>
          <h3 className={h3}>Stability across {r.seeds.scores.length} random seeds</h3>
          <p className="mt-1 text-xs leading-5 text-fg-soft"><span className={r.seeds.sign_flips ? "font-medium text-danger" : r.seeds.all_below_no_skill ? "font-medium text-warn" : ""}>{r.seeds.sign_flips ? "The result changes sign from seed to seed: it is not a result."
            : r.seeds.all_below_no_skill ? "Warning: every seed scores worse than a coin flip. The model is consistently wrong, which is not skill and not something to trade the other way round."
              : r.seeds.status === "stable in sign" ? "Better than a coin flip on every seed." : "No skill on at least one seed."}</span>
            <span className="font-mono text-[11px] text-muted"> {r.seeds.scores.map((x) => x.toFixed(3)).join(" · ")}</span></p>
        </div>
      )}
      {!!r.by_year?.length && (
        <div>
          <h3 className={h3}>By year</h3>
          <div className="mt-1.5 overflow-x-auto rounded-md border border-border">
            <table className="w-full border-collapse" aria-label="Model score by year">
              <thead><tr className="border-b border-border bg-surface"><th className={th}>Year</th><th className={th}>Score</th><th className={th}>Predictions</th><th className={th}>Average result</th></tr></thead>
              <tbody>{r.by_year.map((y) => <tr key={y.year} className="border-b border-border last:border-0"><td className={td}>{y.year}</td><td className={td}>{y.score == null ? "–" : y.score.toFixed(3)}</td><td className={td}>{fmt.int(y.rows)}</td><td className={td}>{rr(y.mean_r)}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="mt-1 font-mono text-[10.5px] text-muted">Skill in one year only is a market phase, not a model. Years with fewer than 20 predictions are left out. Average result is of every {r.mode === "meta" ? "entry" : "bar"} that year, model or not.</p>
        </div>
      )}
      {r.code && <div>
        <h3 className={h3}>Leakage canaries</h3>
        <p className="mt-1 max-w-prose text-xs leading-5 text-fg-soft"><span className={`font-mono font-semibold ${can === "quiet" ? "text-accent" : can ? "text-danger" : "text-muted"}`}>{can === "quiet" ? "Quiet" : can ?? "Not run"}</span>
          {can === "quiet" ? ". Trained on shuffled answers, and scored against outcomes moved one step later, the model showed no skill, as it should." : can ? `. ${alarm || "A check that should show no skill showed some."} That points to the model seeing the answer: do not trust this fit.` : "."}</p>
      </div>}
      {!!r.important?.length && (
        <div>
          <h3 className={h3}>What the model leaned on most</h3>
          <p className="mt-1 flex flex-wrap gap-1.5">{r.important.map((f) => <code key={f} className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] text-fg-soft">{f}</code>)}</p>
        </div>
      )}
      {r.model && (r.model === "rf" || r.model === "hgb") && !r.important?.length && r.code && <p className="font-mono text-[10.5px] text-muted">Feature importance is not computed for tree models in the browser: it would take too long.</p>}
      {!!warnings.length && (
        <div>
          <h3 className={h3}>Warnings</h3>
          <ul className="mt-1 space-y-1">{warnings.map((w) => <li key={w} className="max-w-prose border-l-2 border-warn pl-2.5 text-xs leading-5 text-fg-soft">{w}</li>)}</ul>
        </div>
      )}
      {r.code && (
        <p className="max-w-prose font-mono text-[10.5px] leading-4 text-muted">Counted as {r.looks} look{r.looks === 1 ? "" : "s"}: the model settings it chose among. The second p-value above pays for them. The seeds are a stability check and are not counted. {fmt.int(r.bars)} bars{r.capped_to_recent_bars ? " (the most recent ones: the browser cap)" : ""}, retrained {r.refits} times, {r.seconds.toFixed(1)}s of training.
          Opening it as a strategy adds one configuration to this market&apos;s count.</p>
      )}
      {r.code && (
        <div className="flex flex-wrap items-center gap-2.5">
          <button onClick={() => void lab.mlOpen()} disabled={!!busy || agentBusy} className="h-8 cursor-pointer rounded-md bg-accent px-3 text-xs font-semibold text-accent-fg disabled:cursor-not-allowed disabled:opacity-40">Open as a strategy</button>
          {ml.opened ? <button onClick={() => { lab.showRun(ml.opened!); lab.reveal("results"); }} className="cursor-pointer text-xs text-accent underline-offset-2 hover:underline">Opened and backtested. Show the run</button>
            : <span className="text-[11px] leading-4 text-muted">Loads the generated code into the editor as a new strategy and backtests it, so the chart, trades, gauntlet and reports work on it.</span>}
        </div>
      )}
    </div>
  );
}

export function MlView() {
  const { ml, dev, busy, agentBusy, current, engine } = useLab();
  const [mode, setMode] = useState<"meta" | "signal">("meta");
  const [model, setModel] = useState<MlModel>("logit");
  const [share, setShare] = useState({ meta: 0.3, signal: 0.2 });
  const [off, setOff] = useState<string[]>([]);
  const [exit, setExit] = useState({ hold: 24, stop: 2, sides: "both" as "both" | "long" | "short" });
  const [featErr, setFeatErr] = useState("");
  const key = dev?.key ?? "", ready = engine.state === "ready";
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = top.current, box = el?.closest('[role="tabpanel"]'); if (ml.result && el && box) box.scrollTo({ top: el.offsetTop - 12, behavior: "smooth" }); }, [ml.result]); // the verdict first
  useEffect(() => { // the audited feature table of this market, once: it is what the checkboxes describe
    if (!key || !ready || ml.featKey === key) return;
    let live = true;
    lab.mlFeatures().then(() => live && setFeatErr(""), (e) => { if (live && !isAbort(e)) setFeatErr(e instanceof Error ? e.message : String(e)); });
    return () => { live = false; };
  }, [key, ready, ml.featKey]);
  const feats = ml.featKey === key ? ml.features : null, tree = model === "rf" || model === "hgb";
  const fams = ML_FAMILIES.map((f) => ({ ...f, n: feats ? feats.features.filter((x) => x.feature.startsWith(f.prefix)).length : null, bad: feats ? Object.keys(feats.refused).filter((x) => x.startsWith(f.prefix)).length : 0 }));
  const usable = fams.filter((f) => f.n !== 0), on = usable.filter((f) => !off.includes(f.id));
  const training = busy?.kind === "ml", locked = !!busy || agentBusy || !dev || !ready || !on.length || (tree && !!ml.unavailable);
  const run = () => {
    lab.mlRun({ mode, model, share: share[mode], families: on.length === usable.length ? null : on.map((f) => f.id), hold: exit.hold, stopAtr: exit.stop, sides: exit.sides }).catch(() => { /* shown from ml.error */ });
  };
  const seg = (m: "meta" | "signal", t: string) => (
    <button type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={`h-8 flex-1 cursor-pointer px-3 text-xs transition ${mode === m ? "bg-accent font-semibold text-accent-fg" : "bg-bg text-fg-soft hover:bg-surface-2"}`}>{t}</button>
  );
  return (
    <div className="space-y-4 p-4">
      <div>
        <p className="max-w-prose text-xs leading-5 text-fg-soft">{mode === "meta"
          ? <>Trains a model on the finished trades of <span className="font-medium text-fg">{current?.name ?? "the open strategy"}</span> and lets it skip the entries it ranks lowest. Then it asks the one question that matters: did it do better than skipping the same number of entries at random?</>
          : <>Trains a model to predict what entering at each bar would pay under a fixed exit, and trades its most confident bars. Then it asks whether those entries did better than the same entries on other dates. Price forecasts from bars alone rarely survive this.</>}</p>
        <p className="mt-1 font-mono text-[10.5px] text-muted">Everything trains in your browser. Nothing is uploaded.</p>
      </div>
      <div role="radiogroup" aria-label="What to train" className="flex max-w-md overflow-hidden rounded-md border border-border">{seg("meta", "Filter this strategy")}{seg("signal", "Model strategy")}</div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4">
        <label className={label}>Model<select className={pick} value={model} onChange={(e) => setModel(e.target.value as MlModel)}>
          {(Object.keys(ML_MODELS) as MlModel[]).map((m) => <option key={m} value={m} disabled={(m === "rf" || m === "hgb") && !!ml.unavailable}>{ML_MODELS[m]}{m === "rf" || m === "hgb" ? " (19 MB download)" : ""}</option>)}</select></label>
        {mode === "meta"
          ? <label className={label}>Entries to skip<select className={pick} value={share.meta} onChange={(e) => setShare({ ...share, meta: Number(e.target.value) })}>{[0.1, 0.3, 0.5].map((x) => <option key={x} value={x}>The weakest {x * 100}%</option>)}</select></label>
          : <label className={label}>Bars to enter on<select className={pick} value={share.signal} onChange={(e) => setShare({ ...share, signal: Number(e.target.value) })}>{[0.1, 0.2, 0.3].map((x) => <option key={x} value={x}>The top {x * 100}%</option>)}</select></label>}
        {mode === "signal" && <>
          <label className={label}>Hold for<select className={pick} value={exit.hold} onChange={(e) => setExit({ ...exit, hold: Number(e.target.value) })}>{[6, 12, 24, 48, 72].map((x) => <option key={x} value={x}>{x} bars</option>)}</select></label>
          <label className={label}>Stop<select className={pick} value={exit.stop} onChange={(e) => setExit({ ...exit, stop: Number(e.target.value) })}>{[1.5, 2, 3].map((x) => <option key={x} value={x}>{x} ATR</option>)}</select></label>
          <label className={label}>Direction<select className={pick} value={exit.sides} onChange={(e) => setExit({ ...exit, sides: e.target.value as typeof exit.sides })}><option value="both">Long and short</option><option value="long">Long only</option><option value="short">Short only</option></select></label>
        </>}
      </div>
      {tree && <p className="max-w-prose text-[11px] leading-4 text-muted">{ml.unavailable || <>Tree models need scikit-learn: a download of about 19 MB the first time, and slower training{mode === "signal" ? " (a model strategy then reads only the most recent 3,000 bars)" : ""}. Start with Logistic. If a simple model finds nothing, a forest that finds something has usually found noise.</>}</p>}
      <fieldset>
        <legend className={label}>What the model may look at</legend>
        <div className="mt-1.5 grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
          {fams.map((f) => (
            <label key={f.id} className={`flex items-start gap-2 text-xs leading-5 ${f.n === 0 ? "cursor-not-allowed text-muted" : "cursor-pointer text-fg-soft"}`}>
              <input type="checkbox" className="mt-1 cursor-pointer accent-[var(--accent)] disabled:cursor-not-allowed" disabled={f.n === 0} checked={f.n !== 0 && !off.includes(f.id)} onChange={(e) => setOff(e.target.checked ? off.filter((x) => x !== f.id) : [...off, f.id])} />
              <span><span className="font-medium text-fg">{f.name}</span>{f.n != null && <span className="font-mono text-[10.5px] text-muted"> {f.n === 0 ? "not in this market" : `${f.n} feature${f.n === 1 ? "" : "s"}${f.bad ? `, ${f.bad} refused` : ""}`}</span>}<span className="block text-[11px] leading-4 text-muted">{f.what}</span></span>
            </label>
          ))}
        </div>
        <p className="mt-2 max-w-prose font-mono text-[10.5px] leading-4 text-muted" aria-live="polite">{featErr ? `The feature audit could not run: ${featErr}` : !feats ? (dev ? "Auditing the features…" : "Load a market to see its features.")
          : feats.audit === "pass" ? `Audit passed: all ${feats.features.length} features were rebuilt with the future removed and none changed. Each is built from finished bars and moved one bar later.`
            : `Audit refused ${Object.keys(feats.refused).length} feature${Object.keys(feats.refused).length === 1 ? "" : "s"} that changed when the future was removed (${Object.keys(feats.refused).slice(0, 4).join(", ")}). They are left out.`}</p>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={run} disabled={locked} className="h-8 cursor-pointer rounded-md bg-accent px-4 text-xs font-semibold text-accent-fg disabled:cursor-not-allowed disabled:opacity-40">{training ? "Training…" : "Run"}</button>
        {training && <button onClick={() => lab.stop()} className="h-8 cursor-pointer rounded-md border border-border-strong! px-3 text-xs font-medium text-fg-soft">Stop</button>}
        <span className="font-mono text-[11px] text-muted" aria-live="polite">{training ? (ml.note ?? (tree ? "Training in your browser. Tree models are slower." : "Training in your browser…")) : !on.length ? "Pick at least one family of features." : ""}</span>
      </div>
      {ml.error && <p role="alert" className="max-w-prose rounded-md border border-danger/40! bg-surface px-3 py-2 text-xs leading-5 text-fg-soft"><span className="font-medium text-danger">It could not be trained. </span>{ml.error}</p>}
      <div ref={top} className="scroll-mt-3">{ml.result && <Result r={ml.result} />}</div>
      <details className="rounded-md border border-border bg-surface px-3 py-2" open={!ml.result}>
        <summary className="cursor-pointer text-xs font-medium text-fg">How this stays honest</summary>
        <p className="mt-1.5 max-w-prose text-xs leading-5 text-fg-soft">A model can always find a pattern in the past, so nothing here is judged on the data it learned from. It is retrained on a fixed schedule as time moves forward, and every prediction is made on bars it had not seen, with a gap so that an unfinished trade cannot leak its answer. Every feature is built from finished bars and checked by rebuilding it with the future removed. The verdict compares the model with its control, never with zero: a filter that skips a third of the trades is compared with skipping a third at random, because dropping trades changes the numbers on its own. Each model setting it chose among is counted as a look and the p-value pays for them; the result must also hold across five random seeds. Two canaries, a model trained on shuffled answers and one scored against outcomes moved later, must both find nothing. Most of the time the answer is that the model adds nothing. That is a result, and it costs less to learn here than in the market.</p>
      </details>
    </div>
  );
}
