"use client";

import { useState } from "react";
import { lab, useLab } from "@/lib/playground/lab";
import { fmtPc, money, usd } from "@/lib/playground/plain";
import { equitySvg } from "@/lib/playground/plots";
import type { Run } from "@/lib/playground/types";
import { fmt } from "@/lib/playground/util";

const COLORS = ["var(--accent)", "#3b82f6", "#d97706", "#a855f7", "#ef4444", "#14b8a6"];
const OUT: Record<string, [string, string]> = { killed: ["Do not trade yet", "text-danger"], unproven: ["Not proven", "text-warn"], survived: ["Held up", "text-accent"] };
type Key = "year" | "total" | "drop" | "wins" | "n" | "streak";

/** Every strategy you have tested, side by side, on your account size. One row each: its most recent test. */
export function CompareView() {
  const { strategies, runs, settings, run: open, chats } = useLab();
  const [off, setOff] = useState<string[]>([]);
  const [sort, setSort] = useState<Key>("year");
  const rows = strategies.map((s) => runs.find((r) => r.strategyId === s.id && r.kind !== "holdout" && r.backtest.stats.n > 0)).filter((r): r is Run => !!r)
    .map((r) => ({ r, m: money(r, settings) }));
  const val = (x: (typeof rows)[number], k: Key) => (k === "n" ? x.r.backtest.stats.n : k === "drop" ? -x.m.drop : k === "streak" ? -x.m.streak : x.m[k]);
  rows.sort((a, b) => val(b, sort) - val(a, sort));
  const drawn = rows.filter((x) => !off.includes(x.r.id)).slice(0, COLORS.length);
  if (!rows.length) return <div className="grid h-full place-items-center p-8 text-center"><div><p className="text-sm font-medium text-fg">Nothing to compare yet</p><p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-muted">Every strategy you test is saved in this browser, with its chat, code and trades. Test two and they appear here side by side.</p></div></div>;
  const th = (k: Key, label: string) => <th className="px-2 py-1.5 text-right font-normal"><button className={`hover:text-fg ${sort === k ? "text-fg" : ""}`} onClick={() => setSort(k)}>{label}{sort === k ? " ↓" : ""}</button></th>;
  return (
    <div>
      <p className="px-4 pt-3 text-xs leading-5 text-muted">
        {rows.length} saved {rows.length === 1 ? "strategy" : "strategies"} and {chats.length} {chats.length === 1 ? "conversation" : "conversations"}, kept in this browser. Money is for {usd(money(rows[0].r, settings).size)} risking {fmtPc(money(rows[0].r, settings).risk)} a trade.
        Different markets or date ranges are not like for like.
      </p>
      {drawn.length > 0 && <div className="px-4 pt-3" dangerouslySetInnerHTML={{ __html: equitySvg(drawn.map((x, i) => ({ ...x.r.backtest.equity, color: COLORS[i] })), 640, 160) }} />}
      <table className="mt-2 w-full text-xs tabular-nums">
        <thead className="text-left text-muted"><tr className="border-y border-border">
          <th className="w-8 pl-4 font-normal"><span className="sr-only">Draw</span></th><th className="px-2 py-1.5 font-normal">Strategy</th>
          {th("year", "A year")}{th("total", "Made")}{th("drop", "Worst drop")}{th("wins", "Wins")}{th("n", "Trades")}{th("streak", "Losing streak")}<th className="px-2 pr-4 font-normal">Test result</th>
        </tr></thead>
        <tbody>{rows.map((x) => {
          const { r, m } = x, k = drawn.indexOf(x), v = r.verdict ? OUT[r.verdict.verdict] : r.audit?.status === "fail" ? ["Sees the future", "text-danger"] : ["Not stress-tested", "text-muted"];
          return (
            <tr key={r.id} onClick={() => lab.showRun(r.id)} className={`cursor-pointer border-b border-border transition-colors hover:bg-surface ${open?.id === r.id ? "bg-surface" : ""}`}>
              <td className="pl-4" onClick={(e) => e.stopPropagation()}><input type="checkbox" aria-label={`Draw ${r.strategyName}`} checked={!off.includes(r.id)} onChange={() => setOff((o) => (o.includes(r.id) ? o.filter((y) => y !== r.id) : [...o, r.id]))} style={{ accentColor: k >= 0 ? COLORS[k] : undefined }} /></td>
              <td className="max-w-56 px-2 py-2"><span className="flex items-center gap-2"><i className="h-0.5 w-3 shrink-0" style={{ background: k >= 0 ? COLORS[k] : "transparent" }} /><span className="truncate font-medium text-fg">{r.strategyName}</span></span>
                <span className="pl-5 text-[11px] text-muted">{r.market.symbol} {r.market.tf} · {m.years.toFixed(1)} years · {fmt.time(r.at)}</span></td>
              <td className={`px-2 text-right font-mono font-semibold ${m.year > 0 ? "text-accent" : "text-danger"}`}>{usd(m.year, true)}</td>
              <td className="px-2 text-right font-mono">{usd(m.total, true)}</td><td className="px-2 text-right font-mono">{usd(-m.drop)}</td>
              <td className="px-2 text-right font-mono">{Math.round(m.wins * 10)} in 10</td><td className="px-2 text-right font-mono">{r.backtest.stats.n}</td><td className="px-2 text-right font-mono">{m.streak}</td>
              <td className={`px-2 pr-4 ${v[1]}`}>{v[0]}</td>
            </tr>);
        })}</tbody>
      </table>
      <p className="px-4 py-3 text-[11px] text-muted">Click a row to open that test on the chart. Every single run, including older versions, is in the Notebook.</p>
    </div>
  );
}
