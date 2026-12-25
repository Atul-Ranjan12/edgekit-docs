"use client";

import { useEffect, useRef, useState } from "react";
import { STOCK_IDEAS, STOCK_TFS, SYMBOLS, TIMEFRAMES } from "@/lib/playground/data";
import { COSTS, lab, PANELS, useLab, type PanelId, type Slot } from "@/lib/playground/lab";
import { TEMPLATES } from "@/lib/playground/templates";
import { fmt } from "@/lib/playground/util";
import { Agent } from "./Agent";
import { Chart } from "./Chart";
import { CompareView } from "./Compare";
import { Dialog } from "./Dialog";
import { Editor } from "./Editor";
import { HubDialog, LogView, MemoryView, ResearchView, SimulatorView } from "./Hub";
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
  research: () => <ResearchView />, simulate: () => <SimulatorView />, memory: () => <MemoryView />, log: () => <LogView />,
};
const FILL: PanelId[] = ["chart", "chat", "code", "research"]; // these manage their own scrolling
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
      <HubDialog />
    </div>
  );
}

/** Phones and upright tablets: one panel at a time with a thumb-reach bar. With room, the chart stays pinned on top. */
const PRIMARY: PanelId[] = ["chat", "chart", "results", "simulate", "plan"];
function Narrow() {
  const { shown } = useLab();
  const [at, setAt] = useState<PanelId>("chat"), [more, setMore] = useState(false), [seen, setSeen] = useState<PanelId[]>(["chat", "chart"]);
  const [pinned, setPinned] = useState(() => matchMedia("(min-width: 640px) and (min-height: 720px)").matches);
  useEffect(() => {
    const m = matchMedia("(min-width: 640px) and (min-height: 720px)"), f = () => setPinned(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  const go = (id: PanelId) => { setAt(id); setMore(false); setSeen((s) => (s.includes(id) ? s : [...s, id])); };
  const last = useRef(shown.n);
  useEffect(() => { if (last.current !== shown.n) { last.current = shown.n; go(shown.id); } }, [shown]);
  const cur = pinned && at === "chart" ? "results" : at;
  const bar = PRIMARY.filter((p) => !(pinned && p === "chart"));
  const rest = (Object.keys(PANELS) as PanelId[]).filter((p) => !bar.includes(p) && !(pinned && p === "chart"));
  const tab = "flex min-w-0 flex-col items-center justify-center gap-0.5 px-1 py-2 text-[11px] leading-none";
  return (
    <div className="flex h-full min-h-0 flex-col">
      {pinned && <div className="h-[42%] shrink-0 overflow-hidden border-b border-border"><Chart /></div>}
      <div className="relative min-h-0 flex-1">
        {(Object.keys(PANELS) as PanelId[]).filter((id) => (seen.includes(id) || id === cur) && !(pinned && id === "chart")).map((id) => (
          <div key={id} role="tabpanel" aria-label={PANELS[id].title} hidden={cur !== id} className={`absolute inset-0 ${FILL.includes(id) ? "overflow-hidden" : "overflow-y-auto"}`}>{VIEWS[id]()}</div>
        ))}
        {more && (
          <div className="absolute inset-0 z-20 flex flex-col justify-end bg-black/40" onClick={() => setMore(false)}>
            <div role="menu" aria-label="All panels" className="grid grid-cols-3 gap-px border-t border-border bg-border" onClick={(e) => e.stopPropagation()}>
              {rest.map((id) => <button key={id} role="menuitem" onClick={() => go(id)} className={`bg-bg px-2 py-3.5 text-xs ${cur === id ? "font-medium text-accent" : "text-fg-soft"}`}>{PANELS[id].title}</button>)}
            </div>
          </div>
        )}
      </div>
      <nav role="tablist" aria-label="Panels" className="grid shrink-0 border-t border-border bg-bg pb-[env(safe-area-inset-bottom)]" style={{ gridTemplateColumns: `repeat(${bar.length + 1}, minmax(0, 1fr))` }}>
        {bar.map((id) => <button key={id} role="tab" aria-selected={cur === id && !more} onClick={() => go(id)} className={`${tab} ${cur === id && !more ? "font-medium text-accent" : "text-muted"}`}><span aria-hidden className={`h-0.5 w-5 rounded-full ${cur === id && !more ? "bg-accent" : "bg-transparent"}`} /><span className="truncate py-1">{PANELS[id].title}</span></button>)}
        <button role="tab" aria-selected={more || rest.includes(cur)} aria-haspopup="menu" onClick={() => setMore(!more)} className={`${tab} ${more || rest.includes(cur) ? "font-medium text-accent" : "text-muted"}`}><span aria-hidden className={`h-0.5 w-5 rounded-full ${more || rest.includes(cur) ? "bg-accent" : "bg-transparent"}`} /><span className="truncate py-1">{rest.includes(cur) ? PANELS[cur].title : "More"}</span></button>
      </nav>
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
  const { settings, data, dev, busy, engine, loading, agentBusy, sealAt, dataKeys } = useLab();
  const [conf, setConf] = useState(false);
  const pickDate = (v: string, which: "since" | "until") => {
    const ms = Date.parse(`${v}T00:00:00Z`), cur = settings.market;
    if (!v && which === "until") { if (cur.until) void lab.setRange({ until: undefined }); return; }
    if (!Number.isFinite(ms) || ms === cur[which]) return;
    if (which === "since" ? cur.until && ms >= cur.until : ms <= cur.since) return;
    void lab.setRange({ [which]: which === "until" ? ms + 86_399_999 : ms });
  };
  const file = useRef<HTMLInputElement>(null);
  const m = settings.market, csv = m.source === "csv", stocks = m.source === "twelvedata", locked = !!busy || agentBusy;
  const pickSymbol = (v: string) => {
    if (v === "+csv") file.current?.click();
    else if (v === "+other") setConf(true);
    else if (v === "+key") lab.set({ hub: "data" });
    else if (v.startsWith("s:")) void lab.setMarket({ source: "twelvedata", symbol: v.slice(2) });
    else void lab.setMarket({ source: "binance", symbol: v });
  };
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-border px-3 py-2">
      <select aria-label="Market" className={sel} value={stocks && STOCK_IDEAS.includes(m.symbol) ? "s:" + m.symbol : m.symbol} disabled={locked} onChange={(e) => pickSymbol(e.target.value)}>
        {(csv || (stocks ? !STOCK_IDEAS.includes(m.symbol) : !SYMBOLS.includes(m.symbol))) && <option value={m.symbol}>{m.symbol}</option>}
        <optgroup label="Crypto">{SYMBOLS.map((s) => <option key={s} value={s}>{s.replace("USDT", " / USDT")}</option>)}</optgroup>
        <optgroup label={dataKeys.twelvedata ? "Stocks, forex, gold" : "Stocks, forex, gold (free data key)"}>
          {STOCK_IDEAS.map((s) => <option key={s} value={"s:" + s}>{s}</option>)}
          {!dataKeys.twelvedata && <option value="+key">Add a data key…</option>}
        </optgroup>
        <optgroup label="More"><option value="+other">Another symbol…</option><option value="+csv">Load a CSV…</option></optgroup>
      </select>
      <input ref={file} type="file" accept=".csv,text/csv,text/plain" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void lab.loadCsv(f); }} />
      <select aria-label="Timeframe" className={sel} value={m.tf} disabled={locked || csv} onChange={(e) => void lab.setMarket({ tf: e.target.value })}>
        {!TIMEFRAMES[m.tf] && <option value={m.tf}>{m.tf}</option>}{(stocks ? STOCK_TFS : Object.keys(TIMEFRAMES)).map((t) => <option key={t}>{t}</option>)}
      </select>
      <span className={`${sel} flex items-center gap-1.5 pr-1 max-sm:order-1`} title="The dates the strategy is tested on. The most recent year stays sealed for the final check.">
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
      <div className="ml-auto flex min-w-0 items-center gap-1 max-sm:order-2 sm:gap-2">
        {engine.state !== "ready" && <span aria-live="polite" className={`min-w-0 max-w-72 truncate text-[11px] max-sm:hidden ${engine.state === "error" ? "text-danger" : "text-muted"}`} title={engine.msg}>{engine.msg}{engine.state === "loading" ? "…" : ""}</span>}
        <PanelsMenu />
        <button onClick={() => lab.set({ hub: "ai" })} className="h-8 rounded-md px-2 text-xs text-muted hover:text-fg">AI &amp; keys</button>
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
  const [symbol, setSymbol] = useState(""), [kind, setKind] = useState(s.market.source === "twelvedata" ? "stocks" : "crypto");
  const num = "mt-1 w-full rounded-lg border border-border bg-bg px-2.5 py-2 font-mono text-xs outline-none focus:border-accent!";
  const cost = (p: Partial<typeof s.customCost>) => lab.saveSettings({ costName: "custom", customCost: { ...s.customCost, ...p } });
  const parse = (v: string) => Math.max(0, Math.min(500, Number(v) || 0)) / 1e4;
  return (
    <Dialog title="Settings" onClose={onClose}>
      <div className="space-y-6 p-4 text-xs leading-5 text-fg-soft">
        <form onSubmit={(e) => { e.preventDefault(); const v = symbol.trim().toUpperCase(); if (v && !busy && !agentBusy) { void lab.setMarket(kind === "stocks" ? { source: "twelvedata", symbol: v.replace(/[^A-Z0-9./:-]/g, "") } : { source: "binance", symbol: v.replace(/[^A-Z0-9]/g, "") }); onClose(); } }}>
          <label>Any symbol<div className="flex gap-2">
            <select aria-label="Kind of market" className={num + " w-36!"} value={kind} onChange={(e) => setKind(e.target.value)}><option value="crypto">Crypto (Binance)</option><option value="stocks">Stock, ETF, forex</option></select>
            <input className={num} value={symbol} onChange={(e) => setSymbol(e.target.value)} placeholder={kind === "stocks" ? "AAPL, SPY, EUR/USD" : "SUIUSDT"} /><button className="mt-1 rounded-lg border border-border px-3 hover:border-border-strong!">Load</button></div></label>
          {kind === "stocks" && <p className="mt-1 text-muted">Stocks and forex load through Twelve Data with your own free key. <button type="button" className="text-accent hover:underline" onClick={() => { onClose(); lab.set({ hub: "data" }); }}>Add or change it</button></p>}
        </form>
        <div><p className="mb-1 font-medium text-fg">Show results in money</p><AccountFields /></div>
        <div className="grid grid-cols-2 gap-3">
          <label>Custom round-trip cost, bps<input className={num} type="number" min={0} step={0.5} defaultValue={Number((s.customCost.spread_rt * 1e4).toFixed(2))} onChange={(e) => cost({ spread_rt: parse(e.target.value) })} /></label>
          <label>Holding cost, bps a day<input className={num} type="number" min={0} step={0.5} defaultValue={Number((s.customCost.swap_day * 1e4).toFixed(2))} onChange={(e) => cost({ swap_day: parse(e.target.value) })} /></label>
          <label>Shuffled markets per test<select className={num} value={s.perms} onChange={(e) => lab.saveSettings({ perms: Number(e.target.value) })}>{[100, 200, 500, 1000].map((n) => <option key={n}>{n}</option>)}</select></label>
          <label>Agent backtests per idea<select className={num} value={s.budget} onChange={(e) => lab.saveSettings({ budget: Number(e.target.value) })}>{[4, 8, 12, 20].map((n) => <option key={n}>{n}</option>)}</select></label>
        </div>
        <div><p className="font-medium text-fg">Sealed from {fmt.day(s.sealDate)}</p><p className="text-muted">Set the first time you opened the playground and the same for every market, so switching coin or timeframe cannot leak it. Datasets too short for that date seal their last fifth instead.</p></div>
        <div><p className="font-medium text-fg">Where things are kept</p><p className="text-muted">Prices, strategies, runs, conversations, memory and research are stored in this browser only. Clearing site data deletes them, so export now and then. <button className="text-accent hover:underline" onClick={() => { onClose(); lab.set({ hub: "privacy" }); }}>Privacy, export and delete</button></p></div>
      </div>
    </Dialog>
  );
}
