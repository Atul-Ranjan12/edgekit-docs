"use client";

import { AccountButton } from "@/components/community/Account";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { STOCK_IDEAS, STOCK_TFS, SYMBOLS, TIMEFRAMES } from "@/lib/playground/data";
import { cleanRules, RULE_FIELDS } from "@/lib/playground/gauntlet";
import { FILE_TYPES } from "@/lib/playground/import";
import { COSTS, lab, PANELS, PINNED, useLab, type PanelId, type Slot } from "@/lib/playground/lab";
import { TEMPLATES } from "@/lib/playground/templates";
import { fmt } from "@/lib/playground/util";
import { Agent } from "./Agent";
import { Chart } from "./Chart";
import { FlowView } from "./Flow";
import { CodeBlock, Prose } from "./Code";
import { BookView } from "./Book";
import { IndicatorsView } from "./Indicators";
import { MissionView } from "./Mission";
import { CompareView } from "./Compare";
import { Dialog } from "./Dialog";
import { Editor } from "./Editor";
import { ImportDialog } from "./ImportDialog";
import { HubDialog, LogView, MemoryView, ResearchView, SimulatorView } from "./Hub";
import { MonteCarloView, ParamsView } from "./Labs";
import { MlView } from "./Ml";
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
  research: () => <ResearchView />, simulate: () => <SimulatorView />, memory: () => <MemoryView />, log: () => <LogView />, flow: () => <FlowView />, book: () => <BookView />,
  indicators: () => <IndicatorsView />, mission: () => <MissionView />, ml: () => <MlView />,
};
const FILL: PanelId[] = ["chart", "chat", "code", "research", "indicators"]; // these manage their own scrolling
const SLOT_NAME: Record<Slot, string> = { a: "top left", b: "bottom left", c: "top right", d: "bottom right" };
const DRAG = "application/x-edgekit-panel";

/** The + at the end of a group's tabs: open a closed panel here, or bring one over from another group. */
function AddTab({ slot }: { slot: Slot }) {
  const { layout } = useLab();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  const all = Object.keys(PANELS) as PanelId[], here = layout.slots[slot];
  const closed = all.filter((id) => lab.slotOf(id) === null), elsewhere = all.filter((id) => lab.slotOf(id) !== null && !here.includes(id));
  const item = (id: PanelId) => <button key={id} role="menuitem" onClick={() => { lab.movePanel(id, slot); setOpen(false); }} className="block w-full cursor-pointer rounded px-2 py-1.5 text-left text-xs text-fg-soft hover:bg-surface-2">{PANELS[id].title}</button>;
  return (
    <div ref={box} className="relative flex shrink-0 items-stretch">
      <button aria-label="Add a tab to this group" aria-haspopup="menu" aria-expanded={open} title="Add a tab here" onClick={() => setOpen(!open)} className="cursor-pointer px-2 text-sm leading-none text-muted transition hover:text-fg">+</button>
      {open && <div role="menu" className="absolute right-0 top-full z-30 mt-1 max-h-[60vh] w-48 overflow-y-auto rounded-lg border border-border bg-bg p-1 shadow-lg">
        {closed.length > 0 && <><p className="px-2 pb-0.5 pt-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">Closed</p>{closed.map(item)}</>}
        {elsewhere.length > 0 && <><p className="px-2 pb-0.5 pt-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">Move here</p>{elsewhere.map(item)}</>}
        {!closed.length && !elsewhere.length && <p className="px-2 py-1.5 text-xs text-muted">Every panel is already in this group.</p>}
      </div>}
    </div>
  );
}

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
              {!PINNED.includes(id) && <button aria-label={`Close ${PANELS[id].title}`} title="Close. Reopen it from Panels." onClick={(e) => { e.stopPropagation(); lab.closePanel(id); }}
                className="grid h-4 w-4 place-items-center rounded text-[10px] text-muted opacity-0 transition hover:bg-surface-2 hover:text-fg focus-visible:opacity-100 group-hover:opacity-100">✕</button>}
            </div>
          ))}
        </div>
        <AddTab slot={slot} />
        <button aria-pressed={max} onClick={() => lab.maximize(slot)} title={max ? "Back to the workspace" : "Fill the workspace with this group"}
          className="shrink-0 px-2.5 font-mono text-[11px] text-muted transition hover:text-fg">{max ? "Restore" : "Maximise"}</button>
      </div>
      <div className="relative min-h-0 flex-1">
        {/* the chart, chat and editor keep their place when hidden; every other panel exists only while it is on screen */}
        {ids.filter((id) => active === id || FILL.includes(id)).map((id) => <div key={id} role="tabpanel" hidden={active !== id} className={`absolute inset-0 ${FILL.includes(id) ? "overflow-hidden" : "overflow-y-auto"}`}>{VIEWS[id]()}</div>)}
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
  if (!ready) return <div className="grid h-dvh place-items-center font-mono text-xs text-muted">Opening the lab…</div>;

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
    <div className="flex h-dvh flex-col">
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
        {(Object.keys(PANELS) as PanelId[]).filter((id) => ((seen.includes(id) && FILL.includes(id)) || id === cur) && !(pinned && id === "chart")).map((id) => (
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
        {bar.map((id) => <button key={id} role="tab" aria-selected={cur === id && !more} onClick={() => go(id)} className={`${tab} ${cur === id && !more ? "font-medium text-accent" : "text-muted"}`}><span aria-hidden className={`h-0.5 w-5 rounded-full ${cur === id && !more ? "bg-accent" : "bg-transparent"}`} /><span className="max-w-full truncate py-1">{PANELS[id].title}</span></button>)}
        <button role="tab" aria-selected={more || rest.includes(cur)} aria-haspopup="menu" onClick={() => setMore(!more)} className={`${tab} ${more || rest.includes(cur) ? "font-medium text-accent" : "text-muted"}`}><span aria-hidden className={`h-0.5 w-5 rounded-full ${more || rest.includes(cur) ? "bg-accent" : "bg-transparent"}`} /><span className="max-w-full truncate py-1">{rest.includes(cur) ? PANELS[cur].title : "More"}</span></button>
      </nav>
    </div>
  );
}

/** The site's navigation, folded into one button so the workspace can have the whole window. */
function SiteMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("pointerdown", away); addEventListener("keydown", esc);
    return () => { removeEventListener("pointerdown", away); removeEventListener("keydown", esc); };
  }, [open]);
  const theme = () => { const dark = !document.documentElement.classList.contains("dark"); document.documentElement.classList.toggle("dark", dark); localStorage.setItem("theme", dark ? "dark" : "light"); };
  const item = "flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-fg-soft hover:bg-surface-2";
  return (
    <div ref={box} className="relative shrink-0">
      <button aria-label="edgekit menu" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-8 items-center gap-1.5 rounded-md pl-0.5 pr-1.5 text-muted transition hover:bg-surface-2 hover:text-fg">
        <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden><rect x="1" y="1" width="30" height="30" rx="8" className="fill-accent-soft stroke-accent" strokeWidth="1.5" /><path d="M7 22 L13 16 L18 19 L25 9" className="stroke-accent" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /><circle cx="25" cy="9" r="2.4" className="fill-accent" /></svg>
        <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden><path d="M2 3.5 5 6.5 8 3.5" /></svg>
      </button>
      {open && (
        <div role="menu" className="absolute left-0 top-9 z-50 w-52 rounded-md border border-border bg-bg p-1.5 text-xs shadow-[var(--shadow)]">
          <p className="px-2 pb-1 pt-0.5 text-[13px] font-semibold tracking-tight text-fg">edgekit <span className="font-mono text-[10.5px] font-normal text-muted">playground</span></p>
          {([["Home", "/"], ["How the playground works", "/docs/guides/playground"], ["White paper", "/whitepaper"], ["Docs", "/docs"], ["Tutorials", "/tutorials"], ["Prob & Stats", "/probstats"]] as const).map(([label, href]) => <Link key={href} role="menuitem" href={href} className={item}>{label}</Link>)}
          <a role="menuitem" href="https://github.com/Atul-Ranjan12/edgekit" target="_blank" rel="noreferrer" className={item}>GitHub<span className="text-muted">↗</span></a>
          <div className="mt-1 border-t border-border pt-1"><button role="menuitem" className={item} onClick={theme}>Light or dark</button></div>
        </div>
      )}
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
              <button key={id} role="menuitemcheckbox" aria-checked={on} onClick={() => (on ? lab.closePanel(id) : lab.reveal(id))} disabled={on && PINNED.includes(id)} title={PINNED.includes(id) ? "Always shown" : undefined} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-fg-soft hover:bg-surface-2 disabled:cursor-default">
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
      <SiteMenu />
      <select aria-label="Market" className={sel} value={stocks && STOCK_IDEAS.includes(m.symbol) ? "s:" + m.symbol : m.symbol} disabled={locked} onChange={(e) => pickSymbol(e.target.value)}>
        {(csv || (stocks ? !STOCK_IDEAS.includes(m.symbol) : !SYMBOLS.includes(m.symbol))) && <option value={m.symbol}>{m.symbol}</option>}
        <optgroup label="Crypto">{SYMBOLS.map((s) => <option key={s} value={s}>{s.replace("USDT", " / USDT")}</option>)}</optgroup>
        <optgroup label={dataKeys.twelvedata ? "Stocks, forex, gold" : "Stocks, forex, gold (free data key)"}>
          {STOCK_IDEAS.map((s) => <option key={s} value={"s:" + s}>{s}</option>)}
          {!dataKeys.twelvedata && <option value="+key">Add a data key…</option>}
        </optgroup>
        <optgroup label="More"><option value="+other">Another symbol…</option><option value="+csv">Load a file (bars, trades, order book)…</option></optgroup>
      </select>
      <input ref={file} type="file" accept={FILE_TYPES} aria-label="Market data file" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void lab.loadCsv(f); }} />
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
        {engine.state === "ready" && <i role="img" aria-label="Runs on this computer" title="Runs on this computer: backtests, checks, simulations and charts are computed in this browser. Nothing is sent to an edgekit server unless you share a post or switch on account backup." className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent max-sm:hidden" />}
        {engine.state !== "ready" && <span aria-live="polite" className={`min-w-0 max-w-72 truncate text-[11px] max-sm:hidden ${engine.state === "error" ? "text-danger" : "text-muted"}`} title={engine.msg}>{engine.msg}{engine.state === "loading" ? "…" : ""}</span>}
        <PanelsMenu />
        <AccountButton />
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
      <ImportDialog />
    </div>
  );
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "strategy";
type OpenFile = { sid: string; kind: "draft" | "rules" } | { sid: string; kind: "version"; id: string };

/** The code as a small project: a folder for each strategy, its working file, its rules and every saved version. */
function CodePane() {
  const { current, strategies, versions, code, agentBusy, runs, busy } = useLab();
  const [tree, setTree] = useState(() => localStorage.getItem("playground-files") !== "0");
  const [picked, setPicked] = useState<OpenFile | null>(null);
  const [folds, setFolds] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState(false);
  const sid = current?.id ?? "", open: OpenFile = picked && picked.sid === sid ? picked : { sid, kind: "draft" };
  const mine = versions.filter((v) => v.strategyId === sid).sort((a, b) => b.n - a.n);
  const at = mine.find((v) => v.code.trim() === code.trim());
  const shown = open.kind === "version" ? mine.find((v) => v.id === open.id) : undefined;
  const hasRules = !!(current?.hypothesis || current?.plan || current?.conclusion);
  const file = open.kind === "version" && shown ? `versions/v${shown.n}.py` : open.kind === "rules" ? "rules.md" : "strategy.py";
  const showTree = (v: boolean) => { setTree(v); localStorage.setItem("playground-files", v ? "1" : "0"); };
  const locked = agentBusy || !!busy;
  const row = (active: boolean, depth: number) => `group flex w-full items-center gap-1.5 truncate py-[3px] pr-2 text-left font-mono text-[11.5px] transition ${active ? "bg-surface-2 text-fg" : "text-fg-soft hover:bg-surface"} ${["pl-2", "pl-5", "pl-8", "pl-11"][depth]}`;
  const act = "hidden h-4 w-4 shrink-0 place-items-center rounded text-[10px] text-muted hover:bg-border hover:text-fg group-hover:grid";
  return (
    <div className="flex h-full min-h-0">
      {tree && (
        <nav aria-label="Files" className="flex w-52 shrink-0 flex-col border-r border-border max-[520px]:w-40">
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-border pl-3 pr-1.5">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted">Files</span>
            <select aria-label="New strategy" value="" disabled={locked} onChange={(e) => void lab.newStrategy(e.target.value)} className="w-14 bg-transparent text-xs text-accent outline-none" title="Start a new strategy from a template">
              <option value="" disabled>+ New</option>{TEMPLATES.map((t) => <option key={t.id} value={t.id} title={t.blurb}>{t.name}</option>)}
            </select>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto py-1.5">
            <p className="px-2 pb-1 font-mono text-[11px] text-muted">strategies/</p>
            {strategies.map((s) => {
              const on = s.id === sid, vs = on ? mine : [], vOpen = folds[s.id] ?? false, tests = runs.filter((r) => r.strategyId === s.id).length;
              return (
                <div key={s.id}>
                  <div className={row(false, 0)}>
                    <button className="flex min-w-0 flex-1 items-center gap-1.5 truncate text-left" disabled={locked && !on} title={s.name} onClick={() => { if (!on) lab.selectStrategy(s.id); }}>
                      <span aria-hidden className="w-2.5 shrink-0 text-[9px] text-muted">{on ? "▾" : "▸"}</span>
                      <span className={`truncate ${on ? "font-semibold text-fg" : ""}`}>{slug(s.name)}/</span>
                      {tests > 0 && <span className="shrink-0 text-[10px] text-muted" title={tests + " saved tests"}>{tests}</span>}
                    </button>
                    {on && <button className={act} title="Rename" aria-label="Rename strategy" onClick={() => setEditing(true)}>✎</button>}
                    <button className={act} title="Duplicate" aria-label={"Duplicate " + s.name} disabled={locked} onClick={() => lab.duplicateStrategy(s.id)}>⧉</button>
                    <button className={act} title="Delete" aria-label={"Delete " + s.name} disabled={locked} onClick={() => { if (confirm(`Delete "${s.name}" with its ${tests} saved tests and every version? This cannot be undone.`)) void lab.removeStrategy(s.id); }}>✕</button>
                  </div>
                  {on && (
                    <>
                      <button className={row(open.kind === "draft", 1)} onClick={() => setPicked({ sid, kind: "draft" })}><span className="truncate">strategy.py</span>{!at && mine.length > 0 && <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-warn" title="Edited since the last saved version" />}</button>
                      {hasRules && <button className={row(open.kind === "rules", 1)} onClick={() => setPicked({ sid, kind: "rules" })}><span className="truncate">rules.md</span></button>}
                      {vs.length > 0 && (
                        <>
                          <button className={row(false, 1)} aria-expanded={vOpen} onClick={() => setFolds({ ...folds, [s.id]: !vOpen })}><span aria-hidden className="w-2.5 shrink-0 text-[9px] text-muted">{vOpen ? "▾" : "▸"}</span><span className="truncate">versions/</span><span className="text-[10px] text-muted">{vs.length}</span></button>
                          {vOpen && vs.map((v) => (
                            <button key={v.id} className={row(open.kind === "version" && open.id === v.id, 2)} title={(v.note ? v.note + ". " : "") + "Saved " + fmt.time(v.at)} onClick={() => setPicked({ sid, kind: "version", id: v.id })}>
                              <span className="truncate">v{v.n}.py</span><span className="ml-auto shrink-0 text-[10px] text-muted">{v.author === "agent" ? "agent" : "you"}</span>
                            </button>
                          ))}
                        </>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </nav>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-2 text-xs">
          <button aria-pressed={tree} aria-label="Show or hide the file list" title="Files" onClick={() => showTree(!tree)} className={`grid h-6 w-6 shrink-0 place-items-center rounded text-muted hover:bg-surface-2 hover:text-fg ${tree ? "bg-surface-2 text-fg" : ""}`}>
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M1.5 4.5h4l1.5 1.5h7.5v7h-13z" /></svg>
          </button>
          {editing ? (
            <input autoFocus aria-label="Strategy name" defaultValue={current?.name} onBlur={(e) => { lab.rename(e.target.value); setEditing(false); }}
              onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") setEditing(false); }} className="min-w-0 flex-1 rounded border border-accent! bg-bg px-1.5 py-0.5 outline-none" />
          ) : (
            <p className="min-w-0 truncate font-mono text-[11.5px] text-muted">
              <button className="hover:text-fg" title="Rename" onClick={() => setEditing(true)}>{slug(current?.name ?? "")}</button> / <span className="text-fg">{file}</span>
              {open.kind === "draft" && mine.length > 0 && <span className="ml-2">{at ? `same as v${at.n}` : "edited"}</span>}
            </p>
          )}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {!tree && mine.length > 0 && open.kind === "draft" && (
              <select aria-label="Version" value={at?.id ?? ""} disabled={agentBusy} onChange={(e) => { const v = mine.find((x) => x.id === e.target.value); if (v) lab.setCode(v.code); }} className="max-w-32 truncate bg-transparent text-muted outline-none">
                {!at && <option value="">Edited</option>}
                {mine.map((v) => <option key={v.id} value={v.id}>v{v.n}{v.author === "agent" ? " by the agent" : ""}</option>)}
              </select>
            )}
            <ShareLink />
          </div>
        </div>
        {open.kind === "version" && shown ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-border bg-surface px-3 py-1.5 text-[11px] text-muted">
              <span>Version {shown.n}, saved {fmt.time(shown.at)} by {shown.author === "agent" ? "the agent" : "you"}. Read-only.{shown.note ? " " + shown.note : ""}</span>
              <button disabled={agentBusy} className="ml-auto rounded border border-border bg-bg px-2 py-0.5 font-medium text-fg hover:border-border-strong! disabled:opacity-40" onClick={() => { lab.setCode(shown.code); setPicked({ sid, kind: "draft" }); }}>Make this the working file</button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto"><CodeBlock code={shown.code} fold={100000} /></div>
          </div>
        ) : open.kind === "rules" && current ? (
          <div className="min-h-0 flex-1 overflow-y-auto p-4"><Prose text={rulesText(current)} /></div>
        ) : <div className="min-h-0 flex-1"><Editor /></div>}
      </div>
    </div>
  );
}

/** A strategy's idea, plan and verdict as one readable page. */
function rulesText(s: { name: string; hypothesis?: { idea: string; mechanism: string; prediction: string; kill: string; parameters?: string }; plan?: { entry: string; stop: string; exit: string; avoid?: string }; conclusion?: { verdict: string; lesson: string } }) {
  const out = ["# " + s.name], h = s.hypothesis, p = s.plan, c = s.conclusion;
  if (h) out.push("# The rule\n" + h.idea, "# Why it might work\n" + h.mechanism, "# What to expect\n" + h.prediction, ...(h.parameters ? ["# Settings\n" + h.parameters] : []), "# What would prove it wrong\n" + h.kill);
  if (p) out.push("# Trade plan\n- **Enter:** " + p.entry + "\n- **Stop:** " + p.stop + "\n- **Exit:** " + p.exit + (p.avoid ? "\n- **Stay out:** " + p.avoid : ""));
  if (c) out.push("# Verdict\n**" + c.verdict + ".** " + c.lesson);
  return out.join("\n\n");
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
        <RuleFields />
        <div><p className="font-medium text-fg">Sealed from {fmt.day(s.sealDate)}</p><p className="text-muted">Set the first time you opened the playground and the same for every market, so switching coin or timeframe cannot leak it. Datasets too short for that date seal their last fifth instead.</p></div>
        <div><p className="font-medium text-fg">Where it runs</p><p className="text-muted">On this computer. Backtests, the gauntlet, simulations and charts are computed in this browser tab, on your processor. There is no edgekit server doing the work and nothing to upload. The only things that leave are the requests you can see in Privacy: prices from the market data source, and your chat to the AI provider you chose.</p></div>
        <div><p className="font-medium text-fg">Where things are kept</p><p className="text-muted">Prices, strategies, runs, conversations, memory and research are stored in this browser only. Clearing site data deletes them, so export now and then. <button className="text-accent hover:underline" onClick={() => { onClose(); lab.set({ hub: "privacy" }); }}>Privacy, export and delete</button></p></div>
      </div>
    </Dialog>
  );
}

/** The gauntlet's pass marks. Defaults are the house rules; anything changed is stamped on every verdict. */
function RuleFields() {
  const { settings } = useLab();
  const [open, setOpen] = useState(false);
  const custom = cleanRules(settings.rules), n = Object.keys(custom).length;
  const num = "mt-1 w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 font-mono text-xs outline-none focus:border-accent!";
  const put = (key: string, v: number) => lab.saveSettings({ rules: cleanRules({ ...custom, [key]: v }) });
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="font-medium text-fg">Gauntlet pass marks <span className="ml-1 font-normal text-muted">{n ? `${n} changed` : "house rules"}</span></p>
        <span className="flex gap-3">
          {n > 0 && <button type="button" className="cursor-pointer text-accent hover:underline" onClick={() => lab.saveSettings({ rules: {} })}>Reset</button>}
          <button type="button" className="cursor-pointer text-accent hover:underline" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide" : "Change"}</button>
        </span>
      </div>
      <p className="text-muted">How strict each test is. Making a mark easier does not make a strategy better, it makes the test easier, so changed marks are shown next to every verdict. <Link href="/whitepaper" target="_blank" className="text-accent hover:underline">Why these tests</Link></p>
      {open && (
        <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
          {RULE_FIELDS.map((f) => (
            <label key={f.key} title={f.hint} className={custom[f.key] != null ? "text-fg" : undefined}>{f.label}
              <input className={num} type="number" min={f.min} max={f.max} step={f.step} value={custom[f.key] ?? f.def}
                onChange={(e) => { const v = Number(e.target.value); if (e.target.value !== "" && Number.isFinite(v)) put(f.key, v); }} />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
