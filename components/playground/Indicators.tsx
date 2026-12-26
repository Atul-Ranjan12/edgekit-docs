"use client";

import { useEffect, useRef, useState } from "react";
import { basicSetup } from "codemirror";
import { indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { indentUnit } from "@codemirror/language";
import { EditorState, Prec } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { lab, useLab } from "@/lib/playground/lab";
import { INDICATORS } from "@/lib/playground/templates";
import { errText, fmt } from "@/lib/playground/util";
import { cmColors, cmTheme } from "./Editor";

const btn = "rounded-md border border-border px-2.5 py-1 text-xs text-fg-soft transition hover:border-border-strong! hover:text-fg disabled:opacity-40";
const eyebrow = "font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted";

/** A small Python editor that holds whatever text it is given. */
function Source({ value, onChange, onRun }: { value: string; onChange: (s: string) => void; onRun: () => void }) {
  const host = useRef<HTMLDivElement>(null), view = useRef<EditorView | null>(null), cb = useRef({ onChange, onRun });
  useEffect(() => { cb.current = { onChange, onRun }; });
  useEffect(() => {
    const v = new EditorView({ parent: host.current!, state: EditorState.create({ doc: value, extensions: [
      Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => { cb.current.onRun(); return true; } }])),
      basicSetup, keymap.of([indentWithTab]), python(), indentUnit.of("    "), cmTheme, cmColors,
      EditorView.updateListener.of((u) => { if (u.docChanged) cb.current.onChange(u.state.doc.toString()); }),
      EditorView.contentAttributes.of({ "aria-label": "Indicator code" }),
    ] }) });
    view.current = v;
    return () => { v.destroy(); view.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- created once; the effect below keeps the text in step
  }, []);
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);
  return <div ref={host} className="min-h-0 flex-1 overflow-hidden" />;
}

/** Write an indicator, see it on the chart, and find out whether it says anything about what comes next. */
export function IndicatorsView() {
  const { indicators, indOut, dev, conn, agentBusy } = useLab();
  const [id, setId] = useState<string | null>(indicators[0]?.id ?? null);
  const [draft, setDraft] = useState(indicators[0]?.code ?? INDICATORS[0].code), [name, setName] = useState(indicators[0]?.name ?? "");
  const [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const top = indicators[0], topKey = top ? top.id + top.at : "";
  const [seen, setSeen] = useState(topKey);
  if (topKey !== seen) { // a new or rewritten indicator (often by the assistant) comes to the front
    setSeen(topKey);
    if (top && (top.by === "agent" || !id)) { setId(top.id); setDraft(top.code); setName(top.name); setErr(""); }
  }
  const cur = indicators.find((i) => i.id === id) ?? null, out = cur ? indOut[cur.id] : undefined, res = out?.key === dev?.key ? out?.result : undefined;
  const dirty = !cur || cur.code !== draft || cur.name !== (name.trim() || cur.name);
  const open = (v: string) => {
    const saved = indicators.find((i) => i.id === v), tpl = INDICATORS.find((t) => "new:" + t.id === v);
    if (saved) { setId(saved.id); setDraft(saved.code); setName(saved.name); } else if (tpl) { setId(null); setDraft(tpl.code); setName(tpl.id === "blank" ? "" : tpl.name); }
    setErr("");
  };
  const run = async () => {
    if (busy || !dev) return;
    setBusy(true);
    try { const r = await lab.putIndicator({ id: id ?? undefined, name: name.trim() || undefined, code: draft }); setId(r.ind.id); setName(r.ind.name); setErr(""); lab.reveal("chart"); }
    catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  };
  const toStrategy = () => { if (cur) { lab.reveal("chat"); void lab.send(`Turn my indicator "${cur.name}" into a strategy. Put the same maths in prepare(), lagged, propose one simple rule that uses it, and test it properly.\n\nIts code:\n${cur.code}`); } };
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-border px-3 py-2">
        <select aria-label="Indicator" value={id ?? ""} onChange={(e) => open(e.target.value)} className="h-7 min-w-0 max-w-48 rounded-md border border-border bg-bg px-2 text-xs text-fg outline-none">
          {!id && <option value="">New indicator</option>}
          {indicators.length > 0 && <optgroup label="Yours">{indicators.map((i) => <option key={i.id} value={i.id}>{i.name}{i.on ? "" : " (hidden)"}</option>)}</optgroup>}
          <optgroup label="Start from">{INDICATORS.map((t) => <option key={t.id} value={"new:" + t.id} title={t.blurb}>{t.name}</option>)}</optgroup>
        </select>
        <input aria-label="Indicator name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="h-7 w-36 min-w-0 rounded-md border border-border bg-bg px-2 text-xs text-fg outline-none focus:border-accent!" />
        <button className="h-7 rounded-md bg-accent px-3 text-xs font-semibold text-accent-fg disabled:opacity-40" disabled={busy || !dev} onClick={run} title="Run the code and draw it on the chart (Ctrl or Cmd + Enter)">{busy ? "Running…" : cur && !dirty ? "Run again" : "Run and draw"}</button>
        {cur && <label className="flex items-center gap-1.5 text-xs text-fg-soft"><input type="checkbox" className="accent-[var(--accent)]" checked={cur.on} onChange={() => lab.toggleIndicator(cur.id)} />On the chart</label>}
        <span className="ml-auto flex gap-1.5">
          {cur && conn && <button className={btn} disabled={agentBusy} onClick={toStrategy} title="Ask the assistant to build and test a strategy that trades this indicator">Build a strategy on it</button>}
          {cur && <button className={btn} onClick={() => { lab.removeIndicator(cur.id); setId(null); setName(""); }}>Delete</button>}
        </span>
      </div>
      <Source value={draft} onChange={setDraft} onRun={run} />
      <div className="max-h-[46%] shrink-0 overflow-y-auto border-t border-border px-3 py-2.5 text-xs">
        {err ? <p role="alert" className="whitespace-pre-wrap break-words font-mono text-[11.5px] leading-5 text-danger">{err}</p>
          : out?.error && out.key === dev?.key ? <p role="alert" className="whitespace-pre-wrap break-words font-mono text-[11.5px] leading-5 text-danger">{out.error}</p>
            : !res ? <p className="leading-5 text-muted">An indicator is a function of the bars: <span className="font-mono">def indicator(bars, n=20)</span> returning one line, or several by name. Run it and it is drawn on the chart: lines near the price go on the price, others get their own pane. You can also ask for one in the chat.</p>
              : (
                <>
                  {res.notes.map((n) => <p key={n} role="alert" className="mb-2 rounded-md border border-danger/40! px-2.5 py-1.5 leading-5 text-danger">{n}</p>)}
                  <p className={eyebrow}>(What it drew) · {fmt.int(res.bars)} bars{Object.keys(res.params).length ? " · " + Object.entries(res.params).map(([k, v]) => k + " " + v).join(", ") : ""}</p>
                  <table className="mt-1.5 w-full tabular-nums">
                    <thead className="text-left text-muted"><tr className="border-y border-border"><th className="py-1 font-normal">Line</th><th className="font-normal">Drawn</th><th className="text-right font-normal">Now</th><th className="text-right font-normal">Low</th><th className="text-right font-normal">High</th><th className="pl-3 font-normal">Says about the next bars</th></tr></thead>
                    <tbody>{res.lines.map((l) => {
                      const ic = l.study?.rank_correlation_with_next_bars, best = ic ? Object.entries(ic).sort((a, b) => Math.abs(b[1].t) - Math.abs(a[1].t))[0] : null;
                      const num = (x?: number) => (x == null ? "–" : Math.abs(x) >= 1000 ? fmt.int(x) : x.toPrecision(4));
                      return (
                        <tr key={l.name} className="border-b border-border align-top">
                          <td className="py-1.5 font-medium text-fg">{l.name}{l.repaints && <span className="ml-1.5 text-danger">repaints</span>}</td>
                          <td className="text-muted">{l.empty ? "nothing" : l.pane === "price" ? "on the price" : "own pane"}</td>
                          <td className="text-right font-mono">{num(l.last)}</td><td className="text-right font-mono">{num(l.min)}</td><td className="text-right font-mono">{num(l.max)}</td>
                          <td className="pl-3 leading-5 text-fg-soft">{l.repaints ? "Not measured: it changes after the fact." : l.pane === "price" ? <span className="text-muted">A level, not a signal.</span> : !best ? <span className="text-muted">Too little data.</span> : (
                            <>{Math.abs(best[1].t) < 2 ? "Nothing reliable" : best[1].ic > 0 ? "High values lean up" : "High values lean down"} <span className="font-mono text-muted">({Object.entries(ic!).map(([h, v]) => h + " bar" + (h === "1" ? "" : "s") + ": " + (v.ic >= 0 ? "+" : "−") + Math.abs(v.ic).toFixed(3) + ", t " + v.t.toFixed(1)).join(" · ")})</span></>)}</td>
                        </tr>);
                    })}</tbody>
                  </table>
                  <p className="mt-2 text-[11px] leading-4 text-muted">The last column is the rank correlation between the line at a bar&apos;s close and the return over the next bars, on the data shown, before costs. A t under about 2 is nothing. It is a reason to test a rule, not a result: only a strategy that goes through the gauntlet counts.</p>
                </>)}
      </div>
    </div>
  );
}
