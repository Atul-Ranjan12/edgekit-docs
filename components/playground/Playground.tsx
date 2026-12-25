"use client";

import { useEffect, useRef, useState } from "react";
import { SYMBOLS, TIMEFRAMES } from "@/lib/playground/data";
import { COSTS, lab, PANELS, useLab, type PanelId, type Slot } from "@/lib/playground/lab";
import { TEMPLATES } from "@/lib/playground/templates";
import { fmt } from "@/lib/playground/util";
import { Agent } from "./Agent";
import { Chart } from "./Chart";
import { CompareView } from "./Compare";
import { Dialog } from "./Dialog";
import { Editor } from "./Editor";
import { MonteCarloView, ParamsView } from "./Labs";
import { AccountFields, PlanView } from "./Plan";
import { GauntletView, NotebookView, Reports, ResultsView, TradesView } from "./Results";

const sel = "h-8 rounded-md border border-border bg-bg px-2 text-xs text-fg outline-none transition hover:border-border-strong! focus:border-accent!";
const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Two panes with a draggable divider. The split is remembered. */
function Split({ id, dir, initial, children }: { id: string; dir: "row" | "col"; initial: number; children: [React.ReactNode, React.ReactNode] }) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(() => Number(localStorage.getItem(`playground-split-${id}`)) || initial);
  const move = (v: number) => { const x = Math.min(82, Math.max(18, v)); setAt(x); localStorage.setItem(`playground-split-${id}`, String(x)); };
  const row = dir === "row";
  return (
    <div ref={box} className={`flex h-full min-h-0 min-w-0 ${row ? "flex-row" : "flex-col"}`}>
      <div className="min-h-0 min-w-0 overflow-hidden" style={{ flexBasis: `${at}%`, flexGrow: 0, flexShrink: 0 }}>{children[0]}</div>
      <div role="separator" tabIndex={0} aria-label="Resize panes" aria-orientation={row ? "vertical" : "horizontal"} aria-valuenow={Math.round(at)} aria-valuemin={18} aria-valuemax={82}
        onKeyDown={(e) => { const d = { ArrowLeft: -2, ArrowUp: -2, ArrowRight: 2, ArrowDown: 2 }[e.key]; if (d) { e.preventDefault(); move(at + d); } }}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => { if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; const r = box.current!.getBoundingClientRect(); move(row ? ((e.clientX - r.left) / r.width) * 100 : ((e.clientY - r.top) / r.height) * 100); }}
        className={`relative z-10 shrink-0 touch-none bg-border transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none ${row ? "w-px cursor-col-resize before:absolute before:inset-y-0 before:-left-1.5 before:w-3" : "h-px cursor-row-resize before:absolute before:inset-x-0 before:-top-1.5 before:h-3"}`} />
      <div className="min-h-0 min-w-0 flex-1 overflow-hidden">{children[1]}</div>
    </div>
  );
}

const VIEWS: Record<PanelId, () => React.ReactNode> = {
  chart: () => <Chart />, chat: () => <Agent />, code: () => <CodePane />, results: () => <ResultsView />, trades: () => <TradesView />,
  gauntlet: () => <GauntletView />, montecarlo: () => <MonteCarloView />, params: () => <ParamsView />, plan: () => <PlanView />, compare: () => <CompareView />, notebook: () => <NotebookView />,
};
const FILL: PanelId[] = ["chart", "chat", "code"]; // these manage their own scrolling
const SLOT_NAME: Record<Slot, string> = { a: "top left", b: "bottom left", c: "top right", d: "bottom right" };
const DRAG = "application/x-edgekit-panel";

/** One group of panels: tabs you can click, drag elsewhere or close, and a body that can fill the workspace. */
function Group({ slot, dragging, setDragging }: { slot: Slot; dragging: PanelId | null; setDragging: (p: PanelId | null) => void }) {
  const { layout } = useLab();
  const [over, setOver] = useState(false);
  const ids = layout.slots[slot], active = layout.active[slot], max = layout.max === slot;
  const drop = (e: React.DragEvent, before?: PanelId) => {
    const id = e.dataTransfer.getData(DRAG) as PanelId;
    e.preventDefault(); e.stopPropagation(); setOver(false); setDragging(null);
    if (PANELS[id] && id !== before) lab.movePanel(id, slot, before);
  };
  const allow = (e: React.DragEvent) => { if (e.dataTransfer.types.includes(DRAG)) { e.preventDefault(); setOver(true); } };
  return (
    <section aria-label={`Panels, ${SLOT_NAME[slot]}`} className={`relative flex h-full min-h-0 min-w-0 flex-col ${over ? "outline outline-1 -outline-offset-1 outline-accent" : ""}`}
      onDragOver={allow} onDragLeave={() => setOver(false)} onDrop={(e) => drop(e)}>
      <div className="flex h-9 shrink-0 items-stretch border-b border-border">
        <div role="tablist" className="flex min-w-0 flex-1 items-stretch overflow-x-auto [scrollbar-width:none]">
          {ids.map((id) => (
            <div key={id} role="tab" tabIndex={0} aria-selected={active === id} draggable
              onDragStart={(e) => { e.dataTransfer.setData(DRAG, id); e.dataTransfer.effectAllowed = "move"; setDragging(id); }} onDragEnd={() => setDragging(null)}
              onDragOver={allow} onDrop={(e) => drop(e, id)}
              onClick={() => lab.reveal(id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); lab.reveal(id); } }}
              className={`group flex shrink-0 cursor-pointer select-none items-center gap-1.5 border-b-2 pl-3 pr-1.5 text-xs transition ${active === id ? "border-accent! font-medium text-fg" : "border-transparent! text-muted hover:text-fg"} ${dragging === id ? "opacity-40" : ""}`}>
              {PANELS[id].title}
              <button aria-label={`Close ${PANELS[id].title}`} title="Close. Reopen it from Panels." onClick={(e) => { e.stopPropagation(); lab.closePanel(id); }}
                className="grid h-4 w-4 place-items-center rounded text-[10px] text-muted opacity-0 transition hover:bg-surface-2 hover:text-fg focus-visible:opacity-100 group-hover:opacity-100">✕</button>
            </div>
          ))}
        </div>
        <button aria-pressed={max} onClick={() => lab.maximize(slot)} title={max ? "Back to the workspace" : "Fill the workspace with this group"}
          className="shrink-0 px-2.5 font-mono text-[11px] text-muted transition hover:text-fg">{max ? "Restore" : "Maximise"}</button>
      </div>
      <div className="relative min-h-0 flex-1">
        {ids.map((id) => <div key={id} role="tabpanel" hidden={active !== id} className={`absolute inset-0 ${FILL.includes(id) ? "overflow-hidden" : "overflow-y-auto"}`}>{VIEWS[id]()}</div>)}
      </div>
    </section>
  );
}

/** Shown while a panel is being dragged, so an empty corner can receive it. */
function DropZone({ slot, setDragging }: { slot: Slot; setDragging: (p: PanelId | null) => void }) {
  const [over, setOver] = useState(false);
  return (
    <div onDragOver={(e) => { if (e.dataTransfer.types.includes(DRAG)) { e.preventDefault(); setOver(true); } }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { const id = e.dataTransfer.getData(DRAG) as PanelId; e.preventDefault(); setDragging(null); if (PANELS[id]) lab.movePanel(id, slot); }}
      className={`grid h-full min-h-16 place-items-center border border-dashed font-mono text-[11px] transition ${over ? "border-accent! bg-accent-soft text-accent" : "border-border-strong! text-muted"}`}>
      Drop here: {SLOT_NAME[slot]}
    </div>
  );
}

export default function Playground() {
  const { ready, layout } = useLab();
  const [wide, setWide] = useState(() => matchMedia("(min-width: 900px)").matches);
  const [dragging, setDragging] = useState<PanelId | null>(null);
  useEffect(() => {
    void lab.start();
    const m = matchMedia("(min-width: 900px)"), f = () => setWide(m.matches), save = () => lab.flush();
    m.addEventListener("change", f);
    addEventListener("pagehide", save);
    return () => { m.removeEventListener("change", f); removeEventListener("pagehide", save); save(); };
  }, []);
  if (!ready) return <div className="grid h-[calc(100dvh-3.5rem)] place-items-center font-mono text-xs text-muted">Opening the lab…</div>;

  const has = (s: Slot) => layout.slots[s].length > 0;
  const cell = (s: Slot) => (has(s) ? <Group key={s} slot={s} dragging={dragging} setDragging={setDragging} /> : dragging ? <DropZone key={s} slot={s} setDragging={setDragging} /> : null);
  const column = (top: Slot, bottom: Slot, id: string) => {
    const a = cell(top), b = cell(bottom);
    return a && b ? <Split id={id} dir="col" initial={top === "a" ? 58 : 60}>{a}{b}</Split> : a ?? b;
  };
  let body: React.ReactNode;
  if (!wide) {
    body = <Narrow />;
  } else if (layout.max && has(layout.max)) {
    body = <Group slot={layout.max} dragging={dragging} setDragging={setDragging} />;
  } else {
    const left = column("a", "b", "left"), right = column("c", "d", "right");
    body = left && right ? <Split id="main" dir="row" initial={56}>{[left, right]}</Split>
      : left ?? right ?? <div className="grid h-full place-items-center text-xs text-muted">Every panel is closed. Open one from Panels.</div>;
  }
  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col">
      <h1 className="sr-only">Strategy playground</h1>
      <Toolbar />
      <div className="min-h-0 flex-1">{body}</div>
      <Reports />
    </div>
  );
}

/** On a phone there is room for one panel at a time, so the groups become one row of tabs. */
function Narrow() {
  const { layout } = useLab();
  const order = (["c", "a", "b", "d"] as Slot[]).flatMap((s) => layout.slots[s]);
  const [at, setAt] = useState<PanelId>("chat");
  const lead = (["c", "a", "b", "d"] as Slot[]).map((s) => layout.active[s]).join();
  const seen = useRef(lead);
  useEffect(() => { // follow the lab when it brings a panel forward
    if (seen.current === lead) return;
    const was = seen.current.split(","), now = lead.split(","), changed = now.find((p, i) => p && p !== was[i]);
    seen.current = lead;
    if (changed) setAt(changed as PanelId);
  }, [lead]);
  const cur = order.includes(at) ? at : order[0];
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div role="tablist" className="flex shrink-0 overflow-x-auto border-b border-border [scrollbar-width:none]">
        {order.map((id) => <button key={id} role="tab" aria-selected={cur === id} onClick={() => setAt(id)} className={`shrink-0 border-b-2 px-3 py-2 text-xs ${cur === id ? "border-accent! font-medium text-fg" : "border-transparent! text-muted"}`}>{PANELS[id].title}</button>)}
      </div>
      <div className="relative min-h-0 flex-1">
        {order.map((id) => <div key={id} hidden={cur !== id} className={`absolute inset-0 ${FILL.includes(id) ? "overflow-hidden" : "overflow-y-auto"}`}>{VIEWS[id]()}</div>)}
      </div>
    </div>
  );
}

function PanelsMenu() {
  const { layout } = useLab();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [open]);
  return (
    <div ref={box} className="relative hidden min-[900px]:block">
      <button aria-expanded={open} onClick={() => setOpen(!open)} className="h-8 rounded-md px-2 text-xs text-muted hover:text-fg">Panels</button>
      {open && (
        <div className="absolute right-0 top-9 z-40 w-56 rounded-md border border-border bg-bg p-1.5 text-xs shadow-[var(--shadow)]">
          {(Object.keys(PANELS) as PanelId[]).map((id) => {
            const on = lab.slotOf(id) !== null;
            return (
              <button key={id} role="menuitemcheckbox" aria-checked={on} onClick={() => (on ? lab.closePanel(id) : lab.reveal(id))} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-fg-soft hover:bg-surface-2">
                <span className={`w-3 font-mono ${on ? "text-accent" : "text-transparent"}`}>✓</span>{PANELS[id].title}
              </button>
            );
          })}
          <div className="mt-1 border-t border-border pt-1">
            <button onClick={() => { lab.resetLayout(); setOpen(false); }} className="w-full rounded px-2 py-1.5 text-left text-fg-soft hover:bg-surface-2">Reset the layout</button>
            <p className="px-2 pb-1 pt-1.5 text-[11px] leading-4 text-muted">Drag a tab to move it. Drag the lines between groups to resize. {layout.max ? "One group is maximised." : ""}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function Toolbar() {
  const { settings, data, dev, busy, engine, loading, agentBusy, sealAt } = useLab();
  const [conf, setConf] = useState(false);
  const pickDate = (v: string, which: "since" | "until") => {
    const ms = Date.parse(`${v}T00:00:00Z`), cur = settings.market;
    if (!v && which === "until") { if (cur.until) void lab.setRange({ until: undefined }); return; }
    if (!Number.isFinite(ms) || ms === cur[which]) return;
    if (which === "since" ? cur.until && ms >= cur.until : ms <= cur.since) return;
    void lab.setRange({ [which]: which === "until" ? ms + 86_399_999 : ms });
  };
  const file = useRef<HTMLInputElement>(null);
  const m = settings.market, csv = m.source === "csv", locked = !!busy || agentBusy;
  const pickSymbol = (v: string) => {
    if (v === "+csv") file.current?.click();
    else if (v === "+other") setConf(true);
    else void lab.setMarket({ symbol: v });
  };
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-border px-3 py-2">
      <select aria-label="Market" className={sel} value={m.symbol} disabled={locked} onChange={(e) => pickSymbol(e.target.value)}>
        {(csv || !SYMBOLS.includes(m.symbol)) && <option value={m.symbol}>{m.symbol}</option>}
        {SYMBOLS.map((s) => <option key={s} value={s}>{s.replace("USDT", " / USDT")}</option>)}
        <option value="+other">Another symbol…</option><option value="+csv">Load a CSV…</option>
      </select>
      <input ref={file} type="file" accept=".csv,text/csv,text/plain" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void lab.loadCsv(f); }} />
      <select aria-label="Timeframe" className={sel} value={m.tf} disabled={locked || csv} onChange={(e) => void lab.setMarket({ tf: e.target.value })}>
        {!TIMEFRAMES[m.tf] && <option value={m.tf}>{m.tf}</option>}{Object.keys(TIMEFRAMES).map((t) => <option key={t}>{t}</option>)}
      </select>
      <span className={`${sel} flex items-center gap-1.5 pr-1`} title="The dates the strategy is tested on. The most recent year stays sealed for the final check.">
        <input aria-label="Test from" type="date" className="w-[6.9rem] bg-transparent outline-none disabled:opacity-50" disabled={locked || csv} defaultValue={day(m.since)} key={`f${m.since}`} min="2017-01-01" max={sealAt ? day(sealAt) : undefined}
          onBlur={(e) => pickDate(e.target.value, "since")} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
        <span className="text-muted">to</span>
        <input aria-label="Test until" type="date" className="w-[6.9rem] bg-transparent outline-none disabled:opacity-50" disabled={locked} defaultValue={m.until ? day(m.until) : ""} key={`u${m.until}`} max={sealAt ? day(sealAt - 86_400_000) : undefined}
          onBlur={(e) => pickDate(e.target.value, "until")} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
        {m.until && <button aria-label="Use all dates up to the sealed year" className="px-1 text-muted hover:text-fg" disabled={locked} onClick={() => void lab.setRange({ until: undefined })}>✕</button>}
      </span>
      <select aria-label="Costs" className={sel} value={COSTS[settings.costName] ? settings.costName : "custom"} disabled={locked} title={COSTS[settings.costName]?.note}
        onChange={(e) => { lab.saveSettings({ costName: e.target.value }); if (e.target.value === "custom") setConf(true); }}>
        {Object.entries(COSTS).map(([k, c]) => <option key={k} value={k}>{c.label}, {(c.cost.spread_rt * 1e4).toFixed(0)} bps</option>)}
        <option value="custom">Custom, {(settings.customCost.spread_rt * 1e4).toFixed(0)} bps</option>
      </select>
      <span className="hidden text-[11px] text-muted xl:inline">
        {dev && loading === null && <>{fmt.int(dev.ds.t.length)} bars, {fmt.day(dev.ds.t[0])} to {fmt.day(dev.ds.t[dev.ds.t.length - 1])}{data?.gaps ? `, ${fmt.int(data.gaps)} missing` : ""}</>}
      </span>
      <div className="ml-auto flex items-center gap-2">
        {engine.state !== "ready" && <span aria-live="polite" className={`max-w-72 truncate text-[11px] ${engine.state === "error" ? "text-danger" : "text-muted"}`} title={engine.msg}>{engine.msg}{engine.state === "loading" ? "…" : ""}</span>}
        <PanelsMenu />
        <button onClick={() => setConf(true)} className="h-8 rounded-md px-2 text-xs text-muted hover:text-fg">Settings</button>
        {busy ? <button onClick={() => lab.stop()} className="h-8 rounded-md border border-border-strong! px-3 text-xs font-medium">Stop</button> : (
          <>
            <button disabled={!dev || agentBusy} onClick={() => void lab.gauntlet()} className="h-8 rounded-md border border-border px-3 text-xs font-medium text-fg transition hover:border-border-strong! disabled:opacity-40">Gauntlet</button>
            <button disabled={!dev || agentBusy} onClick={() => void lab.runAndShow()} title="Ctrl or Cmd + Enter" className="h-8 rounded-md bg-accent px-4 text-xs font-semibold text-accent-fg transition hover:opacity-90 disabled:opacity-40">Run</button>
          </>
        )}
      </div>
      {conf && <SettingsDialog onClose={() => setConf(false)} />}
    </div>
  );
}

function CodePane() {
  const { current, strategies, versions, code, agentBusy } = useLab();
  const mine = versions.filter((v) => v.strategyId === current?.id).sort((a, b) => b.n - a.n);
  const at = mine.find((v) => v.code.trim() === code.trim());
  const [editing, setEditing] = useState(false);
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-3 text-xs">
        {editing ? (
          <input autoFocus aria-label="Strategy name" defaultValue={current?.name} onBlur={(e) => { lab.rename(e.target.value); setEditing(false); }}
            onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") setEditing(false); }} className="min-w-0 flex-1 rounded border border-accent! bg-bg px-1.5 py-0.5 outline-none" />
        ) : (
          <>
            <select aria-label="Strategy" value={current?.id} disabled={agentBusy} onChange={(e) => lab.selectStrategy(e.target.value)} className="min-w-0 max-w-56 truncate bg-transparent font-medium text-fg outline-none">
              {strategies.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <button onClick={() => setEditing(true)} className="text-muted hover:text-fg">Rename</button>
          </>
        )}
        <div className="ml-auto flex items-center gap-2">
          {mine.length > 0 && (
            <select aria-label="Version" value={at?.id ?? ""} disabled={agentBusy} onChange={(e) => { const v = mine.find((x) => x.id === e.target.value); if (v) lab.setCode(v.code); }} className="max-w-40 truncate bg-transparent text-muted outline-none">
              {!at && <option value="">Edited</option>}
              {mine.map((v) => <option key={v.id} value={v.id}>v{v.n}{v.author === "agent" ? " by the agent" : ""}</option>)}
            </select>
          )}
          <ShareLink />
          <select aria-label="New strategy" value="" disabled={agentBusy} onChange={(e) => void lab.newStrategy(e.target.value)} className="w-16 bg-transparent text-accent outline-none">
            <option value="" disabled>New</option>{TEMPLATES.map((t) => <option key={t.id} value={t.id} title={t.blurb}>{t.name}</option>)}
          </select>
        </div>
      </div>
      <div className="min-h-0 flex-1"><Editor /></div>
    </div>
  );
}

function ShareLink() {
  const [done, setDone] = useState(false);
  return (
    <button title="Copy a link that opens this code in someone else's playground. The code travels in the link itself, not through a server."
      onClick={() => void navigator.clipboard.writeText(lab.shareLink()).then(() => { setDone(true); setTimeout(() => setDone(false), 1600); })} className="text-muted hover:text-fg">{done ? "Link copied" : "Share"}</button>
  );
}

function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { settings: s, busy, agentBusy } = useLab();
  const [symbol, setSymbol] = useState("");
  const num = "mt-1 w-full rounded-lg border border-border bg-bg px-2.5 py-2 font-mono text-xs outline-none focus:border-accent!";
  const cost = (p: Partial<typeof s.customCost>) => lab.saveSettings({ costName: "custom", customCost: { ...s.customCost, ...p } });
  const parse = (v: string) => Math.max(0, Math.min(500, Number(v) || 0)) / 1e4;
  return (
    <Dialog title="Settings" onClose={onClose}>
      <div className="space-y-6 p-4 text-xs leading-5 text-fg-soft">
        <form onSubmit={(e) => { e.preventDefault(); if (symbol.trim() && !busy && !agentBusy) { void lab.setMarket({ symbol: symbol.trim().toUpperCase().replace(/[^A-Z0-9]/g, "") }); onClose(); } }}>
          <label>Any Binance spot symbol<div className="flex gap-2"><input className={num} value={symbol} onChange={(e) => setSymbol(e.target.value)} placeholder="SUIUSDT" /><button className="mt-1 rounded-lg border border-border px-3 hover:border-border-strong!">Load</button></div></label>
        </form>
        <div><p className="mb-1 font-medium text-fg">Show results in money</p><AccountFields /></div>
        <div className="grid grid-cols-2 gap-3">
          <label>Custom round-trip cost, bps<input className={num} type="number" min={0} step={0.5} defaultValue={Number((s.customCost.spread_rt * 1e4).toFixed(2))} onChange={(e) => cost({ spread_rt: parse(e.target.value) })} /></label>
          <label>Holding cost, bps a day<input className={num} type="number" min={0} step={0.5} defaultValue={Number((s.customCost.swap_day * 1e4).toFixed(2))} onChange={(e) => cost({ swap_day: parse(e.target.value) })} /></label>
          <label>Shuffled markets per test<select className={num} value={s.perms} onChange={(e) => lab.saveSettings({ perms: Number(e.target.value) })}>{[100, 200, 500, 1000].map((n) => <option key={n}>{n}</option>)}</select></label>
          <label>Agent backtests per idea<select className={num} value={s.budget} onChange={(e) => lab.saveSettings({ budget: Number(e.target.value) })}>{[4, 8, 12, 20].map((n) => <option key={n}>{n}</option>)}</select></label>
        </div>
        <div><p className="font-medium text-fg">Sealed from {fmt.day(s.sealDate)}</p><p className="text-muted">Set the first time you opened the playground and the same for every market, so switching coin or timeframe cannot leak it. Datasets too short for that date seal their last fifth instead.</p></div>
        <div><p className="font-medium text-fg">Where things are kept</p><p className="text-muted">Prices, strategies, runs and conversations are stored in this browser only. Clearing site data deletes them, so export the notebook now and then.</p></div>
      </div>
    </Dialog>
  );
}
