"use client";

import { useState } from "react";
import { forward, lab, useLab } from "@/lib/playground/lab";
import { account, fmtPc, money, usd, verdictLine } from "@/lib/playground/plain";
import { download, fmt } from "@/lib/playground/util";

const num = "mt-1 w-full rounded-md border border-border bg-bg px-2.5 py-1.5 font-mono text-xs text-fg outline-none focus:border-accent!";
const btn = "rounded-md border border-border px-2.5 py-1 text-xs text-fg-soft transition hover:border-border-strong! hover:text-fg";
const H = ({ children }: { children: React.ReactNode }) => <h3 className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">{children}</h3>;

/** Account size and risk per trade. Used everywhere a result is shown in money. */
export function AccountFields({ className = "" }: { className?: string }) {
  const { settings } = useLab(), a = account(settings);
  return (
    <div className={`grid grid-cols-2 gap-3 ${className}`}>
      <label className="text-xs text-fg-soft">Account size, $<input className={num} type="number" min={100} step={100} defaultValue={a.size} onChange={(e) => lab.saveSettings({ account: Math.max(100, Math.min(1e9, Number(e.target.value) || 10_000)) })} /></label>
      <label className="text-xs text-fg-soft">Risk on each trade, %<input className={num} type="number" min={0.1} max={10} step={0.25} defaultValue={a.risk} onChange={(e) => lab.saveSettings({ riskPct: Math.max(0.05, Math.min(10, Number(e.target.value) || 1)) })} /></label>
    </div>
  );
}

/** How big a position is when the distance to the stop is the whole risk. */
function Sizer() {
  const { settings, dev, run } = useLab(), a = account(settings);
  const last = dev ? dev.ds.c[dev.ds.c.length - 1] : 0, t = run?.backtest.trades.at(-1);
  const gap = t ? t.stop_dist / t.entry : 0.03; // a typical stop distance for this strategy, as a share of price
  const [entry, setEntry] = useState(""), [stop, setStop] = useState("");
  const e = Number(entry) || last, s = Number(stop) || e * (1 - gap), dist = Math.abs(e - s), risk = (a.size * a.risk) / 100;
  const units = dist > 0 ? risk / dist : 0, value = units * e;
  return (
    <div>
      <H>Position size</H>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <label className="text-xs text-fg-soft">Entry price<input className={num} type="number" value={entry} placeholder={last ? String(Number(last.toPrecision(6))) : ""} onChange={(ev) => setEntry(ev.target.value)} /></label>
        <label className="text-xs text-fg-soft">Stop price<input className={num} type="number" value={stop} placeholder={e ? String(Number((e * (1 - gap)).toPrecision(6))) : ""} onChange={(ev) => setStop(ev.target.value)} /></label>
      </div>
      {e > 0 && dist > 0 ? (
        <p className="mt-2.5 text-[13px] leading-6 text-fg-soft">
          {s < e ? "Long" : "Short"}: <strong className="font-mono text-fg">{Number(units.toPrecision(4)).toLocaleString("en-US")}</strong> units, worth <strong className="font-mono text-fg">{usd(value)}</strong>.
          If the stop is hit you lose about <strong className="font-mono text-fg">{usd(risk)}</strong> ({fmtPc(a.risk)} of the account) before fees and slippage.
          {value > a.size && <span className="text-warn"> That is {(value / a.size).toFixed(1)}× the account, so it needs leverage. A gap through the stop loses more than planned.</span>}
        </p>
      ) : <p className="mt-2 text-xs text-muted">Enter the price you would get in at and where the stop goes.</p>}
    </div>
  );
}

export function PlanView() {
  const { current, run, settings, dev } = useLab();
  const p = current?.plan, h = current?.hypothesis, m = run && run.backtest.stats.n ? money(run, settings) : null;
  const v = run?.verdict ? verdictLine(run.verdict, run.gates) : null, tone = run?.verdict ? { killed: "text-danger", unproven: "text-warn", survived: "text-accent" }[run.verdict.verdict] : "text-fg";
  const fwd = run?.verdict && run.verdict.verdict !== "killed" ? forward(run) : null;
  const rules: [string, string | undefined][] = p ? [["Enter", p.entry], ["Stop", p.stop], ["Exit", p.exit], ["Stand aside", p.avoid]] : h ? [["The rule", h.idea], ["Settings", h.parameters]] : [];
  const expect: [string, string][] = m ? [
    ["Wins", `about ${Math.round(m.wins * 10)} trades in 10`], ["Average win", usd(m.avgWin, true)], ["Average loss", usd(m.avgLoss)],
    ["Trades", m.perMonth >= 1 ? `about ${m.perMonth.toFixed(0)} a month` : `about ${(m.perMonth * 12).toFixed(0)} a year`],
    ["Longest losing streak", `${m.streak} in a row (${usd(-m.streak * m.one)})`], ["Worst drop", `${usd(-m.drop)} (${fmtPc(-m.dropPct)})`],
    ["Backtest, a year", `${usd(m.year, true)} (${fmtPc(m.yearPct, true)})`], ...(fwd ? [["Plan around, a year", usd(fwd.plan_around_r_per_year * m.one, true)] as [string, string]] : []),
  ] : [];
  const text = () => [
    `TRADE PLAN: ${current?.name ?? ""}`, dev ? `Market: ${dev.ds.symbol} ${dev.ds.tf}` : "", "",
    ...rules.filter(([, t]) => t).map(([k, t]) => `${k.toUpperCase()}: ${t}`), "",
    v ? `TEST RESULT: ${v.title}. ${v.body}` : "TEST RESULT: not stress-tested yet.", "",
    ...(m ? [`WHAT TO EXPECT (risking ${usd(m.one)} a trade on ${usd(m.size)}, from the backtest ${run ? fmt.day(run.at) : ""})`, ...expect.map(([k, t]) => `- ${k}: ${t}`)] : []), "",
    "A backtest is the best case, not a promise. This is not investment advice. Made with edgekit.pro",
  ].join("\n");

  if (!current) return null;
  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <H>Trade plan</H>
          <p className="mt-1 text-lg font-semibold tracking-tight text-fg">{current.name}{dev && <span className="ml-2 font-mono text-xs font-normal text-muted">{dev.ds.symbol} {dev.ds.tf}</span>}</p>
        </div>
        <div className="flex gap-2">
          <button className={btn} onClick={() => void navigator.clipboard.writeText(text())}>Copy</button>
          <button className={btn} onClick={() => download(`${current.name.replace(/[^\w-]+/g, "_")}_plan.txt`, text(), "text/plain")}>Download</button>
        </div>
      </div>

      <div className="rounded-md border border-border px-3.5 py-3">
        <p className={`text-sm font-semibold ${tone}`}>{v ? v.title : run ? "Backtested, not stress-tested" : "Nothing tested yet"}</p>
        <p className="mt-1 text-xs leading-5 text-fg-soft">{v ? v.body : run ? "A backtest alone flatters almost any idea. Run the gauntlet to see whether this one is luck." : "Describe your strategy in the chat, or run the code, and the plan fills in."}</p>
        {run && !v && <button className={`mt-2 ${btn}`} onClick={() => void lab.gauntlet()}>Run the gauntlet</button>}
      </div>

      <div>
        <H>The rules</H>
        {rules.length ? (
          <dl className="mt-2 divide-y divide-border border-y border-border">
            {rules.filter(([, t]) => t).map(([k, t]) => (
              <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3 py-2.5"><dt className="text-xs font-medium text-fg">{k}</dt><dd className="text-[13px] leading-6 text-fg-soft">{t}</dd></div>
            ))}
          </dl>
        ) : <p className="mt-2 text-xs leading-5 text-muted">No written rules yet. Ask in the chat: &ldquo;write the trade plan&rdquo;. Until then the code is the rule: <button className="text-accent hover:underline" onClick={() => lab.reveal("code")}>open it</button>.</p>}
        {!p && h && <p className="mt-2 text-xs text-muted">Ask the chat to &ldquo;write the trade plan&rdquo; for step-by-step entry, stop and exit rules.</p>}
      </div>

      <div>
        <H>Your account</H>
        <AccountFields className="mt-2 max-w-sm" />
      </div>

      {m && (
        <div>
          <H>What to expect</H>
          <dl className="mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-4">
            {expect.map(([k, t]) => <div key={k} className="bg-bg px-3 py-2.5"><dt className="text-[11px] text-muted">{k}</dt><dd className="mt-0.5 font-mono text-[13px] font-semibold tabular-nums text-fg">{t}</dd></div>)}
          </dl>
          <p className="mt-2 text-xs leading-5 text-muted">From {m.years.toFixed(1)} years of history, risking {usd(m.one)} on every trade, not compounded. Expect real trading to do worse: fills slip, and an edge fades once it is traded. The losing streak is the part people underestimate.</p>
        </div>
      )}

      <Sizer />

      <div>
        <H>Before you trade it</H>
        <ul className="mt-2 space-y-1.5 text-[13px] leading-6 text-fg-soft">
          {["Trade it on paper or at the smallest size first, and compare your fills with the backtest.", "Decide now what would make you stop: for example a drop deeper than the worst one above.",
            "Take every signal. Skipping the ones that feel wrong is a different, untested strategy.", "Never move the stop further away once you are in."].map((t) => <li key={t} className="flex gap-2"><span aria-hidden className="text-muted">□</span>{t}</li>)}
        </ul>
        <p className="mt-3 text-xs leading-5 text-muted">edgekit tests rules. It does not know your finances and this is not investment advice.</p>
      </div>
    </div>
  );
}
