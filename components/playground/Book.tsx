"use client";

import { useMemo, useState } from "react";
import { bookLegs, bookReport, bookWords, cleanBook, legKey, type BookRules } from "@/lib/playground/book";
import { PEERS } from "@/lib/playground/data";
import { lab, useLab } from "@/lib/playground/lab";
import { balanceSvg } from "@/lib/playground/sim";
import { download, fmt } from "@/lib/playground/util";

const eyebrow = "font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted";
const field = "w-full rounded-md border border-border bg-bg px-2.5 py-1.5 text-xs text-fg outline-none focus:border-accent!";
const btn = "rounded-md border border-border px-2.5 py-1.5 text-xs text-fg-soft transition hover:border-border-strong! hover:text-fg disabled:opacity-40";
const usd = (v: number) => (v < 0 ? "−" : "") + "$" + Math.abs(Math.round(v)).toLocaleString("en-US");
const pc = (v: number, d = 1) => (v < 0 ? "−" : "+") + Math.abs(v).toFixed(d) + "%";

/** Several strategies and markets on one account: the report a trader with a book actually needs. */
export function BookView() {
  const { runs, settings, busy, current, books } = useLab();
  const [saveAs, setSaveAs] = useState<string | null>(null);
  const rules = useMemo(() => cleanBook(settings.book), [settings.book]);
  const legs = useMemo(() => bookLegs(runs), [runs]);
  const report = useMemo(() => bookReport(legs, rules), [legs, rules]);
  const words = useMemo(() => (report ? bookWords(report, rules, (s) => fmt.day(s * 1000)) : []), [report, rules]);
  const [more, setMore] = useState("");
  const [working, setWorking] = useState("");
  const set = (p: Partial<BookRules>) => lab.saveSettings({ book: cleanBook({ ...rules, ...p }) });
  const crypto = settings.market.source === "binance";
  const suggest = useMemo(() => (crypto ? [settings.market.symbol, ...PEERS].filter((s, i, a) => a.indexOf(s) === i).slice(0, 5).join(", ") : ""), [crypto, settings.market.symbol]);
  const addMarkets = async () => {
    const list = (more || suggest).toUpperCase().split(/[\s,;]+/).filter((s) => /^[A-Z0-9./:-]{2,20}$/.test(s)).slice(0, 12);
    if (!list.length) return;
    setWorking("Testing " + list.length + (list.length === 1 ? " market" : " markets") + "…");
    const got = await lab.runOnMarkets(list);
    setWorking(got.failed.length ? "Did not load: " + got.failed.join(", ") : "");
    setMore("");
  };
  const tile = (k: string, v: string, tone = "") => <div className="px-3 py-2.5 shadow-[0_0_0_0.5px_var(--border)]"><p className={`font-mono text-[15px] font-semibold ${tone || "text-fg"}`}>{v}</p><p className="mt-0.5 text-[11px] text-muted">{k}</p></div>;
  const num = (label: string, value: number, step: number, suffix: string, on: (v: number) => void, hint?: string) => (
    <label className="block text-[11px] text-muted" title={hint}>{label}
      <span className="mt-1 flex items-center gap-1"><input type="number" className={field} defaultValue={value} key={label + value} step={step} min={0} onBlur={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && v !== value) on(v); }} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} /><span className="font-mono text-[11px]">{suffix}</span></span>
    </label>);
  const csv = () => {
    if (!report) return;
    const rows = ["time_utc,balance", ...report.path.t.map((t, i) => fmt.stamp(t) + "," + report.path.bal[i].toFixed(2))];
    download("book-balance.csv", rows.join("\n"), "text/csv");
  };
  const text = () => {
    if (!report) return "";
    return ["BOOK REPORT", "", ...words, "",
      "Return a year: " + pc(report.cagrPct) + "   Worst drop: " + report.maxDdPct.toFixed(1) + "%   Sharpe: " + report.sharpe.toFixed(2) + "   Trades: " + report.n,
      "", "LEGS", ...report.legs.map((x) => x.name + " · " + x.symbol + " " + x.tf + " · risk " + x.risk + "% · " + x.n + " trades · " + fmt.r(x.totalR) + " · " + usd(x.pnl)),
      "", "BY YEAR", ...report.byYear.map((y) => y.year + ": " + pc(y.retPct) + ", worst drop " + y.ddPct.toFixed(1) + "%, " + y.trades + " trades"),
      "", ...report.notes].join("\n");
  };
  return (
    <div className="p-4">
      <p className={eyebrow}>(Book) · several markets and strategies on one account</p>
      <p className="mt-2 max-w-prose text-xs leading-5 text-muted">One backtest is one market. A book takes every trade of every leg, in time order, and sizes each one as a share of the same account. The legs are the latest test of each strategy on each market, saved in this browser.</p>
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {num("Starting balance", rules.balance, 1000, "$", (v) => set({ balance: v }))}
        {num("Risk on each trade", rules.risk, 0.05, "%", (v) => set({ risk: v, legRisk: {} }), "The share of the account lost when one trade hits its stop. Applies to every leg unless you set a leg's own risk below.")}
        <label className="block text-[11px] text-muted">Position size from<select className={`mt-1 ${field}`} value={rules.sizing} onChange={(e) => set({ sizing: e.target.value as BookRules["sizing"] })}><option value="compound">Current balance (compounds)</option><option value="fixed">Starting balance (fixed)</option></select></label>
      </div>
      {crypto && (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="block min-w-56 flex-1 text-[11px] text-muted">Test {current?.name ? "“" + current.name + "”" : "the open strategy"} on more markets
            <input className={`mt-1 ${field}`} placeholder={suggest} value={more} onChange={(e) => setMore(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addMarkets(); }} aria-label="Markets to add, comma separated" />
          </label>
          <button className={btn} disabled={!!busy || working.startsWith("Testing")} onClick={addMarkets}>Run on these at {settings.market.tf}</button>
          {working && <span className="pb-1.5 font-mono text-[11px] text-muted" aria-live="polite">{working}</span>}
        </div>)}
      {!legs.length ? <div className="mx-auto max-w-md px-4 py-10 text-center"><p className="text-sm font-medium text-fg">No legs yet</p><p className="mt-1.5 text-xs leading-5 text-muted">Run a strategy on a market and it becomes a leg. Run it on a second market, or run a second strategy, and this panel combines them.</p></div> : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
            <span>Include</span>
            <button className={btn} onClick={() => set({ off: [] })}>All</button>
            <button className={btn} onClick={() => set({ off: legs.map(legKey) })}>None</button>
            {[...new Set(legs.map((r) => r.market.tf))].length > 1 && [...new Set(legs.map((r) => r.market.tf))].map((tf) => <button key={tf} className={btn} onClick={() => set({ off: legs.filter((r) => r.market.tf !== tf).map(legKey) })}>Only {tf}</button>)}
            {[...new Set(legs.map((r) => r.strategyName))].length > 1 && [...new Set(legs.map((r) => r.strategyName))].slice(0, 6).map((nm) => <button key={nm} className={btn} title={"Add or remove every leg of " + nm} onClick={() => { const mine = legs.filter((r) => r.strategyName === nm).map(legKey), on = mine.some((k) => !rules.off.includes(k)); set({ off: on ? [...new Set([...rules.off, ...mine])] : rules.off.filter((k) => !mine.includes(k)) }); }}>{nm.length > 22 ? nm.slice(0, 21) + "…" : nm}</button>)}
          </div>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-xs tabular-nums">
              <thead className="text-left text-muted"><tr className="border-y border-border">
                <th className="w-8 font-normal"><span className="sr-only">In the book</span></th><th className="px-2 py-1.5 font-normal">Leg</th>
                <th className="px-2 text-right font-normal">Risk %</th><th className="px-2 text-right font-normal">Trades</th><th className="px-2 text-right font-normal">Wins</th><th className="px-2 text-right font-normal">Total</th><th className="px-2 text-right font-normal">Profit</th>
              </tr></thead>
              <tbody>{legs.map((r) => {
                const k = legKey(r), on = !rules.off.includes(k), row = report?.legs.find((x) => x.key === k);
                return (
                  <tr key={k} className={`border-b border-border ${on ? "" : "opacity-50"}`}>
                    <td><input type="checkbox" aria-label={"Include " + r.strategyName + " on " + r.market.symbol} checked={on} className="accent-[var(--accent)]" onChange={() => set({ off: on ? [...rules.off, k] : rules.off.filter((x) => x !== k) })} /></td>
                    <td className="max-w-64 px-2 py-2"><button className="block max-w-full truncate text-left font-medium text-fg hover:underline" onClick={() => lab.showRun(r.id)}>{r.strategyName}</button>
                      <span className="text-[11px] text-muted">{r.market.symbol} {r.market.tf} · v{r.versionN}{r.audit?.status === "fail" ? " · sees the future" : ""}</span></td>
                    <td className="px-2 text-right"><input type="number" aria-label={"Risk percent for " + r.strategyName + " on " + r.market.symbol} className="w-16 rounded border border-border bg-bg px-1.5 py-1 text-right font-mono text-xs text-fg outline-none focus:border-accent!" step={0.05} min={0.01} key={k + (rules.legRisk[k] ?? rules.risk)} defaultValue={rules.legRisk[k] ?? rules.risk}
                      onBlur={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && v > 0 && v !== (rules.legRisk[k] ?? rules.risk)) set({ legRisk: { ...rules.legRisk, [k]: v } }); }} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} /></td>
                    <td className="px-2 text-right font-mono">{row ? row.n : "–"}</td>
                    <td className="px-2 text-right font-mono">{row && row.n ? Math.round((row.wins / row.n) * 100) + "%" : "–"}</td>
                    <td className="px-2 text-right font-mono">{row ? fmt.r(row.totalR) : "–"}</td>
                    <td className={`px-2 text-right font-mono font-semibold ${!row ? "" : row.pnl >= 0 ? "text-accent" : "text-danger"}`}>{row ? usd(row.pnl) : "–"}</td>
                  </tr>);
              })}</tbody>
            </table>
          </div>
          {!report ? <p className="mt-6 text-xs leading-5 text-muted">Tick at least one leg. Legs must share at least a month of dates.</p> : (
            <>
              <div className="mt-4 rounded-lg border border-border px-3.5 py-3">
                <p className={`text-sm font-semibold ${report.retPct >= 0 ? "text-fg" : "text-danger"}`}>{report.legs.length} {report.legs.length === 1 ? "leg" : "legs"}: {pc(report.cagrPct)} a year, worst drop {report.maxDdPct.toFixed(1)}%</p>
                {words.map((w, i) => <p key={i} className="mt-1.5 max-w-prose text-[13px] leading-6 text-fg-soft">{w}</p>)}
              </div>
              <div className="mt-3" dangerouslySetInnerHTML={{ __html: balanceSvg(report.path, rules.balance) }} />
              <div className="mt-3 grid grid-cols-2 overflow-hidden rounded-lg border border-border sm:grid-cols-4">
                {tile("Return a year", pc(report.cagrPct), report.cagrPct >= 0 ? "text-accent" : "text-danger")}
                {tile("Final balance", usd(report.final))}
                {tile("Worst drop, open positions included", report.maxDdPct.toFixed(1) + "%")}
                {tile("Worst single day", "−" + report.worstDayPct.toFixed(1) + "%")}
                {tile("Sharpe", report.sharpe.toFixed(2))}
                {tile("Trades, wins", report.n + ", " + Math.round(report.winRate * 100) + "%")}
                {tile("Most positions open", String(report.maxOpen))}
                {tile("Most at risk at once", report.maxHeatPct.toFixed(1) + "%")}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className={eyebrow}>(Year by year)</p>
                  <table className="mt-1.5 w-full text-xs tabular-nums"><thead className="text-muted"><tr className="border-y border-border"><th className="py-1 text-left font-normal">Year</th><th className="text-right font-normal">Return</th><th className="text-right font-normal">Worst drop</th><th className="text-right font-normal">Trades</th></tr></thead>
                    <tbody>{report.byYear.map((y) => <tr key={y.year} className="border-b border-border"><td className="py-1 font-mono">{y.year}</td><td className={`text-right font-mono ${y.retPct >= 0 ? "text-accent" : "text-danger"}`}>{pc(y.retPct)}</td><td className="text-right font-mono">{y.ddPct.toFixed(1)}%</td><td className="text-right font-mono">{y.trades}</td></tr>)}</tbody></table>
                </div>
                {report.legs.length > 1 && report.legs.length <= 8 && (
                  <div className="overflow-x-auto">
                    <p className={eyebrow}>(How much the legs move together, weekly)</p>
                    <table className="mt-1.5 text-[11px] tabular-nums"><tbody>{report.legs.map((a, i) => (
                      <tr key={a.key}><td className="max-w-40 truncate py-1 pr-2 text-muted">{a.symbol.replace(/USDT$/, "")} · {a.name}</td>
                        {report.corr[i].map((c, j) => <td key={j} className={`w-11 text-center font-mono ${i === j ? "text-muted" : c != null && c > 0.5 ? "text-danger" : c != null && c < 0.2 ? "text-accent" : "text-fg"}`}>{c == null ? "–" : i === j ? "·" : c.toFixed(2)}</td>)}</tr>))}</tbody></table>
                    <p className="mt-1.5 text-[11px] leading-4 text-muted">Near 0: they win and lose at different times. Above 0.5: the same bet twice.</p>
                  </div>)}
              </div>
              <ul className="mt-4 space-y-1 text-[11px] leading-5 text-muted">{report.notes.map((n, i) => <li key={i}>· {n}</li>)}</ul>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <button className="rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg" onClick={() => lab.showBook("live")}>Open full report</button>
                {saveAs === null ? <button className={btn} onClick={() => setSaveAs("")}>Save this book</button> : (
                  <form className="flex items-center gap-1.5" onSubmit={(e) => { e.preventDefault(); lab.saveBook(saveAs); setSaveAs(null); }}>
                    <input autoFocus aria-label="Name for this book" className={`${field} w-48`} placeholder="Name (optional)" value={saveAs} onChange={(e) => setSaveAs(e.target.value)} />
                    <button className={btn}>Save</button><button type="button" className={btn} onClick={() => setSaveAs(null)}>Cancel</button>
                  </form>)}
                <button className={btn} onClick={() => navigator.clipboard?.writeText(text())}>Copy as text</button><button className={btn} onClick={csv}>Balance as CSV</button>
              </div>
            </>)}
        </>)}
      {books.length > 0 && (
        <div className="mt-6">
          <p className={eyebrow}>(Saved books)</p>
          <ul className="mt-1.5 border-t border-border">
            {books.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border py-2 text-xs">
                <button className="min-w-0 max-w-full truncate text-left font-medium text-fg hover:underline" onClick={() => lab.showBook(b.id)}>{b.name}</button>
                <span className="font-mono text-[11px] text-muted">{b.legs.length} {b.legs.length === 1 ? "leg" : "legs"} · <span className={b.cagrPct >= 0 ? "text-accent" : "text-danger"}>{pc(b.cagrPct)} a year</span> · drop {b.maxDdPct.toFixed(1)}% · {fmt.time(b.at)}</span>
                <span className="ml-auto flex gap-1.5">
                  <button className={btn} onClick={() => lab.showBook(b.id)}>Open report</button>
                  <button className={btn} title="Put this book's legs, risk and balance back in the panel above" onClick={() => lab.useBook(b.id)}>Load</button>
                  <button className={btn} aria-label={"Delete saved book " + b.name} onClick={() => lab.removeBook(b.id)}>Delete</button>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-1.5 text-[11px] leading-4 text-muted">A saved book keeps its report as it was, even if you later re-run or delete the tests behind it. Saved in this browser; it travels with Export everything.</p>
        </div>)}
    </div>
  );
}
