"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GATES, rulesLine } from "@/lib/playground/gauntlet";
import { forward, lab, useLab } from "@/lib/playground/lab";
import { fmtPc, GATE_PLAIN, gateName, money, usd, verdictLine } from "@/lib/playground/plain";
import { barsSvg, equitySvg, gateSvg, monthGrid } from "@/lib/playground/plots";
import { excursion } from "@/lib/playground/ta";
import type { Gate, GateStatus, Run } from "@/lib/playground/types";
import { download, errText, fmt } from "@/lib/playground/util";
import { Scorecard } from "./Hub";
import { BookReportDialog, ReportDialog } from "./ReportDialog";

// Plot strings are built from numbers and fixed labels only (see plots.ts), so this is safe to inline.
const Plot = ({ svg, className = "" }: { svg: string; className?: string }) => <div className={className} dangerouslySetInnerHTML={{ __html: svg }} />;
const btn = "rounded-md border border-border px-2.5 py-1 text-xs text-fg-soft transition hover:border-border-strong! hover:text-fg disabled:opacity-40";
const TONE: Record<string, string> = { pass: "text-accent", warn: "text-warn", fail: "text-danger", survived: "text-accent", unproven: "text-warn", killed: "text-danger" };

function Mark({ s }: { s: GateStatus }) {
  const label = { pass: "Passed", warn: "Warning", fail: "Failed", skip: "Not run", queued: "Waiting", running: "Running" }[s];
  if (s === "running") return <span role="img" aria-label={label} className="mt-1 h-3 w-3 animate-spin rounded-full border-2 border-border-strong! border-t-accent motion-reduce:animate-none" />;
  return <span role="img" aria-label={label} className={`w-3 text-center text-sm font-bold leading-5 ${TONE[s] ?? "text-muted"}`}>{{ pass: "✓", warn: "!", fail: "✕", skip: "–", queued: "·" }[s]}</span>;
}

const Empty = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="grid h-full place-items-center p-6 text-center"><div className="max-w-sm"><p className="text-sm font-medium text-fg">{title}</p><p className="mt-1 text-xs leading-5 text-muted">{children}</p></div></div>
);

const RunLine = ({ run }: { run: Run }) => (
  <div className="flex items-center gap-2 border-b border-border px-4 py-1.5 font-mono text-[10.5px] text-muted">
    <span className="min-w-0 truncate">{run.strategyName} v{run.versionN} · {run.market.symbol} {run.market.tf} · {run.costName} · {fmt.time(run.at)}</span>
    <button className={`ml-auto shrink-0 ${btn}`} onClick={() => lab.report(run.id)}>Report</button>
  </div>
);

export function ResultsView() {
  const { run, busy } = useLab();
  if (!run) return <Empty title={busy ? `${busy.label}…` : "No result yet"}>Run the code, or describe a strategy in the chat. Every run is kept in the notebook.</Empty>;
  return <div><RunLine run={run} /><Summary run={run} /><div className="px-4 pb-5"><Scorecard run={run} /></div></div>;
}
export function GauntletView() {
  const { run, gates } = useLab();
  return <Gauntlet gates={gates ?? run?.gates ?? null} run={gates ? null : run} />;
}
export function TradesView() {
  const { run } = useLab();
  return run?.backtest.trades.length ? <Trades run={run} /> : <Empty title="No trades to show">Trades from the open run appear here. Select one to see it on the chart.</Empty>;
}
export function NotebookView() { return <Notebook onReport={(r) => lab.report(r.id)} />; }
export function Reports() {
  const { reportFor, runs, bookView } = useLab();
  const run = runs.find((r) => r.id === reportFor);
  if (run) return <ReportDialog run={run} onClose={() => lab.report(null)} />;
  return bookView ? <BookReportDialog view={bookView} onClose={() => lab.showBook(null)} /> : null;
}

/** The result as a trader would say it: dollars on their account, and the two numbers that test their nerve. */
function Money({ run }: { run: Run }) {
  const { settings } = useLab(), m = money(run, settings), up = m.total > 0;
  return (
    <div className="rounded-lg border border-border px-3.5 py-3">
      <p className="text-[13px] leading-6 text-fg-soft">
        Risking <button className="font-mono text-fg underline decoration-dotted underline-offset-4" title="Change account size and risk" onClick={() => lab.reveal("plan")}>{fmtPc(m.risk)} of {usd(m.size)}</button> on every trade,
        this would have {up ? "made" : "lost"} <strong className={`font-mono text-base ${up ? "text-accent" : "text-danger"}`}>{usd(Math.abs(m.total))}</strong> ({fmtPc(m.totalPct, true)}) over {m.years.toFixed(1)} years,
        about {usd(m.year, true)} a year.
      </p>
      <p className="mt-1 text-[13px] leading-6 text-fg-soft">
        It won about <strong className="text-fg">{Math.round(m.wins * 10)} trades in 10</strong>. The average win was {usd(m.avgWin)} and the average loss {usd(Math.abs(m.avgLoss))}.
        The hard parts: a worst drop of <strong className="text-fg">{usd(m.drop)}</strong> ({fmtPc(m.dropPct)}) and <strong className="text-fg">{m.streak} losses in a row</strong>.
      </p>
      <p className="mt-1.5 text-[11px] text-muted">After fees, not compounded. The past is the best case, so read it as a ceiling. {!run.verdict && "It has not been stress-tested yet."}</p>
    </div>
  );
}

function Summary({ run }: { run: Run }) {
  const b = run.backtest, s = b.stats;
  const tiles: [string, string, string?][] = [
    ["Average trade", fmt.r(s.ev_r, 3), `${fmt.r(s.gross_ev_r, 3)} before fees. 1R = your risk`], ["Profit factor", fmt.n(s.pf), `won ÷ lost. ${fmt.pct(s.win_rate)} wins`],
    ["Sharpe", fmt.n(s.sharpe), `smoothness. Just holding: ${fmt.n(s.hold_sharpe)}`], ["Per year", fmt.r(s.ann_r), `${fmt.int(s.per_year)} trades a year`],
    ["Worst drop", `${s.max_dd_r.toFixed(1)}R`, `peak to bottom, open trades included`], ["Trades", fmt.int(s.n), `in market ${fmt.pct(s.exposure)}`],
  ];
  const leak = run.audit?.status === "fail";
  return (
    <div className="space-y-5 p-4">
      {leak && (
        <div role="alert" className="rounded-lg border border-danger/40! px-3.5 py-3">
          <p className="text-sm font-semibold text-danger">This strategy sees the future</p>
          {(run.audit!.data.problems as string[]).map((p) => <p key={p} className="mt-1 text-xs leading-5 text-fg-soft">{p}</p>)}
          <p className="mt-1 text-xs leading-5 text-muted">Ignore the numbers below until this is fixed. A missing lag() is the usual cause.</p>
        </div>
      )}
      {!leak && s.n > 0 && <Money run={run} />}
      <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3 2xl:grid-cols-6 ${leak ? "opacity-50" : ""}`}>
        {tiles.map(([k, v, sub]) => (
          <div key={k} className="bg-bg px-3 py-2.5"><dt className="text-[11px] text-muted">{k}</dt><dd className="font-mono text-base font-semibold tabular-nums text-fg">{v}</dd><dd className="text-[11px] text-muted">{sub}</dd></div>
        ))}
      </dl>
      {(b.notes.length > 0 || !leak) && (
        <ul className="space-y-1.5 text-xs leading-5 text-fg-soft">
          {b.notes.map((n) => <li key={n} className="flex gap-2"><span className="font-bold text-warn">!</span>{n}</li>)}
          {!leak && run.audit && <li className="flex gap-2"><span className="font-bold text-accent">✓</span>No look-ahead found. {run.audit.summary}</li>}
        </ul>
      )}
      <Plot svg={equitySvg([{ ...b.equity, color: "var(--accent)" }], 640, 150)} />
      <div className="grid gap-5 md:grid-cols-2">
        <div><h3 className="mb-1 text-xs font-medium text-fg">By year</h3><Plot svg={barsSvg(b.years.map((y) => ({ label: String(y.year), v: y.total })), 360, 100)} /></div>
        <div>
          <h3 className="mb-1 text-xs font-medium text-fg">By side</h3>
          <table className="w-full text-xs tabular-nums"><thead><tr className="text-left text-muted"><th className="py-1 font-normal" /><th className="text-right font-normal">Trades</th><th className="text-right font-normal">Expectancy</th><th className="text-right font-normal">Total</th></tr></thead>
            <tbody>{([["Long", s.long], ["Short", s.short]] as const).map(([k, x]) => (
              <tr key={k} className="border-t border-border"><td className="py-1.5">{k}</td><td className="text-right font-mono">{x.n}</td><td className="text-right font-mono">{fmt.r(x.ev, 3)}</td><td className="text-right font-mono">{fmt.r(x.total)}</td></tr>
            ))}</tbody></table>
          <p className="mt-2 text-[11px] leading-4 text-muted">1R is the initial risk of a trade. {fmt.int(run.trials)} configuration{run.trials === 1 ? "" : "s"} counted so far on {run.market.symbol}.</p>
        </div>
      </div>
      {b.equity.t.length > 40 && <Months eq={b.equity} />}
      {b.stdout && <div><h3 className="mb-1 text-xs font-medium text-fg">Printed output</h3><pre className="max-h-40 overflow-auto rounded-lg bg-code-bg p-3 font-mono text-[11px]">{b.stdout}</pre></div>}
    </div>
  );
}

function Gauntlet({ gates, run }: { gates: Gate[] | null; run: Run | null }) {
  const { busy } = useLab();
  if (!gates) {
    return (
      <div className="p-4">
        <p className="max-w-prose text-xs leading-5 text-fg-soft">Almost any idea looks good on a single backtest. The gauntlet asks {GATES.length} questions that separate a real edge from luck, cheapest first. One failure is enough to stop.</p>
        <ol className="mt-3 grid gap-x-6 gap-y-1 text-xs text-muted sm:grid-cols-2">{GATES.map(([id, t], i) => <li key={id} title={t}><span className="mr-2 font-mono">{i + 1}</span>{GATE_PLAIN[id] ?? t}</li>)}</ol>
        <button disabled={!!busy} onClick={() => void lab.gauntlet()} className="mt-4 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-fg disabled:opacity-40">Run the gauntlet</button>
      </div>
    );
  }
  return (
    <div>
      {run?.verdict && (
        <div className="border-b border-border px-4 py-3">
          <p className={`text-base font-semibold ${TONE[run.verdict.verdict]}`}>{verdictLine(run.verdict, gates).title}</p>
          <p className="mt-0.5 max-w-prose text-xs leading-5 text-fg-soft">{verdictLine(run.verdict, gates).body}</p>
          {run.verdict.custom_rules && Object.keys(run.verdict.custom_rules).length > 0 && <p className="mt-1 max-w-prose font-mono text-[10.5px] leading-4 text-warn">Judged with changed pass marks, {rulesLine(run.verdict.custom_rules)}</p>}
          <p className="mt-1 font-mono text-[10.5px] text-muted">{run.verdict.headline}</p>
          {run.verdict.verdict !== "killed" && (() => { const f = forward(run); return (
            <p className="mt-2 text-xs leading-5 text-fg-soft">Plan around <b className="font-mono font-semibold text-fg">{fmt.r(f.plan_around_r_per_year)}</b> a year, not the backtest&apos;s {fmt.r(f.backtest_r_per_year)}. R is one unit of risk: what you lose when the stop is hit. <span className="text-muted">{f.why}</span></p>); })()}
        </div>
      )}
      <ol>
        {gates.map((g) => {
          const svg = gateSvg(g);
          return (
            <li key={g.id} className="flex gap-3 border-b border-border px-4 py-3">
              <Mark s={g.status} />
              <div className="min-w-0 flex-1">
                <p className={`text-xs font-medium ${g.status === "queued" || g.status === "skip" ? "text-muted" : "text-fg"}`}>{gateName(g)} <span className="ml-1.5 font-mono text-[10.5px] font-normal text-muted">{g.title}</span></p>
                {g.summary && <p className="mt-0.5 text-xs leading-5 text-muted">{g.summary}</p>}
                {g.status === "running" && g.progress !== undefined && <div className="mt-2 h-1 max-w-60 overflow-hidden rounded bg-surface-2"><div className="h-full bg-accent transition-[width]" style={{ width: `${g.progress * 100}%` }} /></div>}
              </div>
              {svg && <Plot svg={svg} className="hidden w-56 shrink-0 sm:block" />}
            </li>
          );
        })}
      </ol>
      {run?.gates && <Sealed run={run} />}
    </div>
  );
}

function Sealed({ run }: { run: Run }) {
  const { sealAt, busy } = useLab();
  const [ask, setAsk] = useState(false);
  const h = run.holdout, opened = lab.ledger(run.market.symbol).opened;
  if (h) {
    return (
      <div className="p-4">
        <p className={`text-base font-semibold ${TONE[h.status]}`}>{h.headline}</p>
        <p className="mt-1 text-xs leading-5 text-fg-soft">
          {h.sealed.n} sealed trades returned {fmt.r(h.sealed.total)}, or {fmt.r(h.sealed.ev, 3)} each against {fmt.r(h.dev.ev, 3)} in development.
          {h.band && <> Development data suggested somewhere between {fmt.r(h.band[0])} and {fmt.r(h.band[2])}.</>}
        </p>
        {h.times && <Plot className="mt-3" svg={equitySvg([{ t: [Math.min(run.market.sealedFrom / 1000, h.times[0]), ...h.times], r: [0, ...h.equity], color: "var(--accent)" }], 640, 130)} />}
        <p className="mt-2 text-xs leading-5 text-muted">{run.market.symbol}&apos;s sealed period has been opened {opened} time{opened === 1 ? "" : "s"}. If you change the strategy because of this result, the period is no longer unseen.</p>
      </div>
    );
  }
  const dead = run.verdict?.verdict === "killed", same = lab.eligible()?.id === run.id;
  return (
    <div className="p-4">
      <h3 className="text-sm font-semibold text-fg">Sealed data</h3>
      <p className="mt-1 max-w-prose text-xs leading-5 text-muted">
        {dead ? "Stays sealed. A strategy that failed the gauntlet has nothing to gain from it, and looking would spend it for the next one."
          : `Everything from ${fmt.day(sealAt)} has been withheld. Opening it is the last test, and it only works once: after you look, it is ordinary data.`}
        {!dead && opened > 0 && ` It has already been opened ${opened} time${opened === 1 ? "" : "s"} on ${run.market.symbol}, so treat a pass with more caution.`}
      </p>
      {!dead && (!same ? <p className="mt-2 text-xs text-fg-soft">The editor holds different code or a different market than this run. Restore this run, or run the gauntlet again.</p>
        : ask ? (
          <div className="mt-3 flex items-center gap-2"><button disabled={!!busy} onClick={() => { setAsk(false); void lab.openSealed(); }} className="rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg">Open it now</button><button className={btn} onClick={() => setAsk(false)}>Keep it sealed</button></div>
        ) : <button className={`mt-3 ${btn}`} onClick={() => setAsk(true)}>Open sealed data</button>)}
    </div>
  );
}

function Months({ eq }: { eq: { t: number[]; r: number[] } }) {
  const rows = monthGrid(eq), peak = Math.max(1e-9, ...rows.flatMap((r) => r.months.map((m) => Math.abs(m ?? 0))));
  const cell = (v: number | null) => (v == null ? {} : { background: `color-mix(in srgb, var(${v >= 0 ? "--accent" : "--danger"}) ${Math.round(8 + 52 * Math.min(1, Math.abs(v) / peak))}%, transparent)` });
  return (
    <div>
      <h3 className="mb-1 text-xs font-medium text-fg">By month, in R</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] border-separate border-spacing-px font-mono text-[10.5px] tabular-nums">
          <thead><tr className="text-muted"><th className="w-10 text-left font-normal" />{"JFMAMJJASOND".split("").map((m, i) => <th key={i} className="font-normal">{m}</th>)}<th className="pl-2 text-right font-normal">Year</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.year}><td className="text-muted">{r.year}</td>
              {r.months.map((m, i) => <td key={i} style={cell(m)} className="rounded-[2px] py-1 text-center text-fg" title={m == null ? "" : `${fmt.r(m, 2)}`}>{m == null ? "" : Math.abs(m) < 0.05 ? "0" : m.toFixed(1)}</td>)}
              <td className={`pl-2 text-right font-semibold ${r.total >= 0 ? "text-accent" : "text-danger"}`}>{fmt.r(r.total)}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}

const FILTERS = { all: "All", wins: "Wins", losses: "Losses", long: "Long", short: "Short" } as const;
type SortKey = "n" | "r" | "held" | "mfe" | "mae";

const STEP = 150;
function Trades({ run }: { run: Run }) {
  const { sel, dev } = useLab();
  const [filter, setFilter] = useState<keyof typeof FILTERS>("all");
  const [sort, setSort] = useState<{ k: SortKey; up: boolean }>({ k: "n", up: false });
  const all = run.backtest.trades, d = dev && dev.ds.hash === run.market.hash && run.market.bars <= dev.ds.t.length ? dev.ds : null;
  const rows = useMemo(() => {
    const list = all.map((t, n) => ({ t, n, held: t.xi - t.ei, ...(d ? excursion(d, t) : { mfe: 0, mae: 0 }) }))
      .filter(({ t }) => filter === "wins" ? t.r > 0 : filter === "losses" ? t.r <= 0 : filter === "long" ? t.dir > 0 : filter === "short" ? t.dir < 0 : true);
    const key = (x: (typeof list)[number]) => (sort.k === "n" ? x.n : sort.k === "r" ? x.t.r : x[sort.k]);
    return list.sort((a, b) => (sort.up ? key(a) - key(b) : key(b) - key(a)));
  }, [all, d, filter, sort]);
  const total = rows.reduce((a, x) => a + x.t.r, 0), wins = rows.filter((x) => x.t.r > 0).length;
  // Rows are drawn as you scroll to them: a few thousand table rows at once is slow to build and slower to restyle.
  const [lim, setLim] = useState({ rows, n: STEP });
  const limit = lim.rows === rows ? lim.n : STEP;
  const more = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = more.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) setLim((l) => ({ rows, n: (l.rows === rows ? l.n : STEP) + STEP })); }, { rootMargin: "600px" });
    io.observe(el);
    return () => io.disconnect();
  }, [rows, limit]);
  const at = sel === null ? -1 : rows.findIndex((x) => x.n === sel), shown = Math.max(limit, at + 20);
  const csv = () => download(`${run.strategyName}-v${run.versionN}-trades.csv`, ["trade,entry_time,exit_time,side,entry,exit,stop_distance,gross_r,cost_r,net_r,bars,reason",
    ...all.map((t, i) => [i + 1, fmt.stamp(t.et), fmt.stamp(t.xt), t.dir > 0 ? "long" : "short", t.entry, t.exit, t.stop_dist, t.gross, t.cost, t.r, t.xi - t.ei, t.reason].join(","))].join("\n"), "text/csv");
  const th = (label: string, k?: SortKey, right = true) => (
    <th className={`px-2 py-1.5 font-normal first:pl-4 last:pr-4 ${right ? "text-right" : ""}`}>
      {k ? <button className={`hover:text-fg ${sort.k === k ? "text-fg" : ""}`} onClick={() => setSort({ k, up: sort.k === k ? !sort.up : false })}>{label}{sort.k === k ? (sort.up ? " ↑" : " ↓") : ""}</button> : label}
    </th>
  );
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5 px-4 py-2 text-[11px] text-muted">
        {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={`rounded px-2 py-0.5 font-mono transition ${filter === f ? "bg-surface-2 text-fg" : "hover:text-fg"}`}>{FILTERS[f]}</button>
        ))}
        <span className="ml-2 font-mono">{rows.length} trades · {fmt.r(total)} · {rows.length ? Math.round((100 * wins) / rows.length) : 0}% wins</span>
        <button className={`ml-auto ${btn}`} onClick={() => lab.watch(run.id)}>▶ Replay</button>
        <button className={btn} onClick={csv}>CSV</button>
      </div>
      <table className="w-full text-xs tabular-nums">
        <thead className="sticky top-0 z-10 bg-bg text-left text-muted"><tr>{th("#", "n", false)}{th("Entered (UTC)", undefined, false)}{th("Side", undefined, false)}{th("Entry")}{th("Exit")}{th("Closed by", undefined, false)}{th("Bars", "held")}{d && th("Best", "mfe")}{d && th("Worst", "mae")}{th("Result", "r")}</tr></thead>
        <tbody>{rows.slice(0, shown).map(({ t, n, held, mfe, mae }) => (
          <tr key={n} onClick={() => lab.selectTrade(n)} aria-selected={sel === n} className={`cursor-pointer border-t border-border hover:bg-surface ${sel === n ? "bg-accent-soft" : ""}`}>
            <td className="py-1.5 pl-4 font-mono text-muted">{n + 1}</td><td className="px-2 font-mono">{fmt.stamp(t.et)}</td>
            <td className={`px-2 ${t.dir > 0 ? "text-accent" : "text-danger"}`}>{t.dir > 0 ? "Long" : "Short"}</td>
            <td className="px-2 text-right font-mono">{fmt.price(t.entry)}</td><td className="px-2 text-right font-mono">{fmt.price(t.exit)}</td>
            <td className="px-2 text-muted">{t.reason}</td><td className="px-2 text-right font-mono">{held}</td>
            {d && <td className="px-2 text-right font-mono text-muted">{fmt.r(mfe, 1)}</td>}{d && <td className="px-2 text-right font-mono text-muted">{fmt.r(mae, 1)}</td>}
            <td className={`pr-4 text-right font-mono font-medium ${t.r > 0 ? "text-accent" : "text-danger"}`}>{fmt.r(t.r, 2)}</td>
          </tr>))}</tbody>
      </table>
      {rows.length > shown && <div ref={more} className="px-4 py-3 font-mono text-[11px] text-muted">{fmt.int(rows.length - shown)} more…</div>}
    </div>
  );
}

const COMPARE = ["var(--accent)", "#5b8def", "#d08b2c", "#a86fd6"];

function Notebook({ onReport }: { onReport: (r: Run) => void }) {
  const { runs, run: open, strategies, data } = useLab();
  const [picked, setPicked] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const l = lab.ledger();
  const shown = picked.map((id) => runs.find((r) => r.id === id)).filter((r) => r !== undefined);
  const lessons = strategies.filter((s) => s.conclusion);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id].slice(-4)));
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 text-xs text-muted">
        <span className="mr-auto">{data ? <>{fmt.int(l.trials)} configuration{l.trials === 1 ? "" : "s"} counted on {data.symbol}. Each one raises the bar.</> : null} {msg}</span>
        <button className={btn} onClick={() => download(`edgekit-notebook-${new Date().toISOString().slice(0, 10)}.json`, lab.exportAll(), "application/json")}>Export</button>
        <button className={btn} onClick={() => file.current?.click()}>Import</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) try { await lab.importAll(await f.text()); setMsg("Imported."); } catch (x) { setMsg(errText(x)); }
        }} />
      </div>
      {shown.length > 1 && (
        <div className="border-t border-border px-4 py-3">
          <Plot svg={equitySvg(shown.map((r, i) => ({ ...r.backtest.equity, color: COMPARE[i] })), 640, 150)} />
          <div className="mt-1 flex flex-wrap gap-3 text-[11px] text-fg-soft">{shown.map((r, i) => <span key={r.id} className="flex items-center gap-1.5"><i className="h-0.5 w-3" style={{ background: COMPARE[i] }} />{r.strategyName} v{r.versionN}, {r.market.symbol} {r.market.tf}</span>)}</div>
        </div>
      )}
      {runs.length === 0 ? <Empty title="The notebook is empty">Every test you or the agent runs is saved here, in this browser, with its code, trades and chart.</Empty> : (
        <table className="w-full text-xs tabular-nums">
          <thead className="text-left text-muted"><tr className="border-t border-border"><th className="w-8 pl-4 font-normal"><span className="sr-only">Compare</span></th>{["Strategy", "Market", "Trades", "Expect.", "Sharpe", "Drawdown", "Outcome", ""].map((h, i) => <th key={i} className={`px-2 py-1.5 font-normal ${i >= 2 && i <= 5 ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
          <tbody>{runs.slice(0, 400).map((r) => {
            const s = r.backtest.stats, leak = r.audit?.status === "fail";
            const [out, tone] = r.holdout ? [{ pass: "Held up on sealed data", warn: "Inconclusive on sealed data", fail: "Failed on sealed data" }[r.holdout.status], r.holdout.status]
              : r.verdict ? [{ killed: "Killed", unproven: "Unproven", survived: "Survived" }[r.verdict.verdict], r.verdict.verdict] : leak ? ["Look-ahead", "fail"] : ["Backtest", ""];
            return (
              <tr key={r.id} className={`border-t border-border hover:bg-surface ${open?.id === r.id ? "bg-surface" : ""}`}>
                <td className="pl-4"><input type="checkbox" aria-label={`Compare ${r.strategyName} v${r.versionN}`} checked={picked.includes(r.id)} onChange={() => toggle(r.id)} className="accent-[var(--accent)]" /></td>
                <td className="max-w-52 px-2 py-1.5"><button className="block max-w-full truncate text-left font-medium text-fg hover:underline" title={r.note} onClick={() => lab.showRun(r.id)}>{r.strategyName} <span className="font-normal text-muted">v{r.versionN}</span></button><span className="text-[11px] text-muted">{fmt.time(r.at)}{r.by === "agent" ? ", by the agent" : ""}</span></td>
                <td className="px-2">{r.market.symbol} {r.market.tf}</td><td className="px-2 text-right font-mono">{s.n}</td><td className="px-2 text-right font-mono">{fmt.r(s.ev_r, 3)}</td>
                <td className="px-2 text-right font-mono">{fmt.n(s.sharpe)}</td><td className="px-2 text-right font-mono">{s.max_dd_r.toFixed(1)}R</td><td className={`px-2 ${TONE[tone] ?? "text-muted"}`}>{out}</td>
                <td className="whitespace-nowrap pr-4 text-right"><button className="px-1.5 py-1 text-fg-soft hover:underline" onClick={() => lab.restore(r.id)}>Restore</button><button className="px-1.5 py-1 text-fg-soft hover:underline" onClick={() => onReport(r)}>Report</button></td>
              </tr>);
          })}</tbody>
        </table>
      )}
      {lessons.length > 0 && (
        <div className="border-t border-border p-4"><h3 className="text-xs font-medium text-fg">Lessons</h3>
          <ul className="mt-2 space-y-2 text-xs leading-5 text-fg-soft">{lessons.map((s) => <li key={s.id}><b className="font-medium text-fg">{s.name}</b> ({s.conclusion!.verdict}). {s.conclusion!.lesson}</li>)}</ul></div>
      )}
    </div>
  );
}
