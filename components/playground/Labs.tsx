"use client";

import { useEffect, useMemo, useState } from "react";
import { lab, useLab } from "@/lib/playground/lab";
import { useCalc } from "@/lib/playground/calc";
import { fanSvg, sweepSvg } from "@/lib/playground/plots";
import type { Params } from "@/lib/playground/types";
import { fmt } from "@/lib/playground/util";

const Plot = ({ svg }: { svg: string }) => <div dangerouslySetInnerHTML={{ __html: svg }} />; // numbers and fixed labels only, see plots.ts
const label = "font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted";
const pick = "mt-1 h-7 w-full rounded border border-border bg-bg px-1.5 font-mono text-[11px] text-fg outline-none focus:border-accent!";
const btn = "rounded-md border border-border px-2.5 py-1 text-xs text-fg-soft transition hover:border-border-strong! hover:text-fg disabled:opacity-40";
const Empty = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="grid h-full place-items-center p-6 text-center"><div className="max-w-sm"><p className="text-sm font-medium text-fg">{title}</p><p className="mt-1 text-xs leading-5 text-muted">{children}</p></div></div>
);
const Tile = ({ k, v, sub, tone }: { k: string; v: string; sub?: string; tone?: "good" | "bad" }) => (
  <div className="bg-bg px-3 py-2.5"><dt className={label}>{k}</dt><dd className={`mt-0.5 font-mono text-base font-semibold tabular-nums ${tone === "good" ? "text-accent" : tone === "bad" ? "text-danger" : "text-fg"}`}>{v}</dd>{sub && <dd className="text-[11px] text-muted">{sub}</dd>}</div>
);

// ---- Monte Carlo ------------------------------------------------------------
export function MonteCarloView() {
  const { run } = useLab();
  const [o, setO] = useState({ years: 1, risk: 1, dd: 10, target: 10, block: 5, haircut: false });
  const r = useMemo(() => run?.backtest.trades.map((t) => t.r) ?? [], [run]);
  const perYear = run?.backtest.stats.per_year ?? 0;
  const horizon = o.years === 0 ? r.length : Math.max(10, Math.round(perYear * o.years));
  const input = useMemo(() => (r.length >= 10 ? { r, horizon, paths: 2000, block: o.block, risk: o.risk / 100, haircut: o.haircut ? 0.64 : 1, ddLimit: o.dd / 100, target: o.target / 100 } : null),
    [r, horizon, o]);
  const { value: m, busy: working } = useCalc("mc", input);
  if (run && input && !m && working) return <p className="p-4 font-mono text-[11px] text-muted" aria-live="polite">Reshuffling the trades…</p>;
  if (!run || !m) return <Empty title="Nothing to simulate yet">Monte Carlo reshuffles the trades of the open run into thousands of possible futures. It needs a run with at least 10 trades.</Empty>;
  const set = (p: Partial<typeof o>) => setO({ ...o, ...p });
  const sel = (k: keyof typeof o, name: string, opts: [number, string][]) => (
    <label className={label}>{name}<select className={pick} value={Number(o[k])} onChange={(e) => set({ [k]: Number(e.target.value) })}>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
  );
  return (
    <div className="space-y-4 p-4">
      <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-5">
        {sel("years", "Horizon", [[1, `1 year, ${Math.round(perYear)} trades`], [2, "2 years"], [3, "3 years"], [0, `As backtested, ${r.length}`]])}
        {sel("risk", "Risk a trade", [[0.25, "0.25%"], [0.5, "0.5%"], [1, "1%"], [2, "2%"]])}
        {sel("dd", "Drawdown limit", [[5, "5%"], [8, "8%"], [10, "10%"], [20, "20%"]])}
        {sel("target", "Profit target", [[5, "5%"], [8, "8%"], [10, "10%"], [20, "20%"]])}
        {sel("block", "Resampling", [[5, "Blocks of 5"], [10, "Blocks of 10"], [1, "One by one"]])}
      </div>
      <label className="flex items-start gap-2 text-xs leading-5 text-fg-soft"><input type="checkbox" className="mt-1 accent-[var(--accent)]" checked={o.haircut} onChange={(e) => set({ haircut: e.target.checked })} />
        <span>Haircut the edge to 64% of the backtest. <span className="text-muted">Edges decay once they are traded, and the backtest is the ceiling.</span></span></label>
      <Plot svg={fanSvg(m.steps, m.bands)} />
      <p className="-mt-2 font-mono text-[10.5px] text-muted">2,000 paths · middle line is the median · bands hold half and nine tenths of them</p>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-4">
        <Tile k="Median outcome" v={fmt.r(m.final.p50)} sub={`${fmt.r(m.final.p5)} to ${fmt.r(m.final.p95)}`} tone={m.final.p50 > 0 ? "good" : "bad"} />
        <Tile k="Chance of a loss" v={fmt.pct(m.lossProb)} sub={`over ${horizon} trades`} tone={m.lossProb > 0.25 ? "bad" : undefined} />
        <Tile k="Drawdown" v={`${m.ddR.p50.toFixed(1)}R`} sub={`1 in 20 paths: ${m.ddR.p95.toFixed(1)}R`} />
        <Tile k={`Account at ${o.risk}% risk`} v={`${m.growth.p50 >= 0 ? "+" : "−"}${Math.abs(m.growth.p50 * 100).toFixed(0)}%`} sub={`drawdown ${fmt.pct(m.ddPct.p50)}, bad case ${fmt.pct(m.ddPct.p95)}`} />
      </dl>
      <div>
        <h3 className="text-xs font-medium text-fg">Which comes first: −{o.dd}% or +{o.target}%?</h3>
        <div className="mt-2 flex h-2 overflow-hidden rounded-sm bg-surface-2" role="img" aria-label={`Target first ${fmt.pct(m.pass)}, limit first ${fmt.pct(m.breach)}`}>
          <div className="bg-accent" style={{ width: `${m.pass * 100}%` }} /><div className="bg-surface-2" style={{ width: `${m.neither * 100}%` }} /><div className="bg-danger" style={{ width: `${m.breach * 100}%` }} />
        </div>
        <p className="mt-1.5 font-mono text-[11px] text-fg-soft"><span className="text-accent">{fmt.pct(m.pass)}</span> reach the target first · <span className="text-danger">{fmt.pct(m.breach)}</span> hit the limit first · {fmt.pct(m.neither)} do neither in {horizon} trades</p>
      </div>
      <p className="max-w-prose text-[11px] leading-4 text-muted">These futures are built only from trades the backtest already produced, so they cannot contain a market it never saw. Blocks keep losing streaks together; drawing trades one by one makes drawdowns look milder than they are.</p>
    </div>
  );
}

// ---- Parameters -------------------------------------------------------------
type Metric = "sharpe" | "ev" | "total";
const METRICS: Record<Metric, string> = { sharpe: "Sharpe", ev: "Expectancy (R)", total: "Total (R)" };

export function ParamsView() {
  const { code, busy, agentBusy, sweeps, current, dev, engine } = useLab();
  const [info, setInfo] = useState<{ name: string; params: Params } | null>(null);
  const [err, setErr] = useState("");
  const [base, setBase] = useState<Record<string, number>>({});
  const [live, setLive] = useState(false);
  const [param, setParam] = useState("");
  const [metric, setMetric] = useState<Metric>("sharpe");
  const [span, setSpan] = useState({ from: 0, to: 0, steps: 7 });

  useEffect(() => { // read the parameters out of the code a moment after it stops changing
    if (engine.state !== "ready") return;
    const id = setTimeout(() => lab.checkCode(code).then((r) => { setInfo(r); setErr(""); }, (e: Error) => setErr(e.message)), 350);
    return () => clearTimeout(id);
  }, [code, engine.state]);

  const nums = useMemo(() => Object.entries(info?.params ?? {}).filter((e): e is [string, number] => typeof e[1] === "number"), [info]);
  useEffect(() => { // slider ranges are anchored to the first value seen for each name
    setBase((b) => { const next = { ...b }; let changed = false; for (const [k, v] of nums) if (!(k in next) && v !== 0) { next[k] = v; changed = true; } return changed ? next : b; });
    if (nums.length && !nums.some(([k]) => k === param)) setParam(nums[0][0]);
  }, [nums, param]);
  const cur = nums.find(([k]) => k === param)?.[1];
  useEffect(() => { if (cur !== undefined) { const int = Number.isInteger(cur); setSpan((s) => ({ ...s, from: int ? Math.max(1, Math.round(cur * 0.5)) : Number((cur * 0.5).toPrecision(3)), to: int ? Math.round(cur * 1.5) + 1 : Number((cur * 1.5).toPrecision(3)) })); } }, [param]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { // live mode: test a moment after the last change
    if (!live || busy || agentBusy || !dev) return;
    const id = setTimeout(() => void lab.backtest(), 700);
    return () => clearTimeout(id);
  }, [code, live]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!info) return <Empty title={err ? "The code does not load" : "Reading the strategy"}>{err || "Parameters are read from the defaults in __init__."}</Empty>;
  if (!nums.length) return <Empty title="No parameters">{info.name} has no numeric defaults in __init__. Give it some, such as def __init__(self, n=20, stop_mult=2.0), and they appear here.</Empty>;

  const values = (() => {
    const int = cur !== undefined && Number.isInteger(cur), n = Math.max(3, Math.min(12, span.steps));
    const out = Array.from({ length: n }, (_, i) => span.from + ((span.to - span.from) * i) / (n - 1)).map((v) => (int ? Math.round(v) : Number(v.toPrecision(4))));
    return [...new Set(out)].filter((v) => Number.isFinite(v) && (!int || v >= 1));
  })();
  const last = sweeps.find((s) => s.strategyId === current?.id && s.param === param && s.symbol === dev?.ds.symbol && s.tf === dev?.ds.tf);
  const locked = !!busy || agentBusy;
  const trials = lab.ledger().trials;
  const num = "h-7 w-20 rounded border border-border bg-bg px-2 text-right font-mono text-[11px] text-fg outline-none focus:border-accent!";
  return (
    <div className="space-y-5 p-4">
      <div>
        <div className="flex items-center gap-3"><h3 className="text-xs font-medium text-fg">{info.name}</h3>
          <label className="ml-auto flex items-center gap-1.5 text-[11px] text-fg-soft"><input type="checkbox" className="accent-[var(--accent)]" checked={live} onChange={(e) => setLive(e.target.checked)} />Backtest as I change</label>
          <button className={btn} disabled={locked || !dev} onClick={() => void lab.backtest()}>Run</button></div>
        <ul className="mt-2 border-t border-border">
          {nums.map(([k, v]) => {
            const b = base[k] ?? (v || 1), int = Number.isInteger(b) && Number.isInteger(v), lo = int ? 1 : b * 0.2, hi = int ? Math.max(Math.round(b * 3), 4) : b * 3;
            const put = (x: number) => { if (Number.isFinite(x)) lab.setParam(k, int ? Math.max(1, Math.round(x)) : Number(x.toPrecision(4))); };
            return (
              <li key={k} className="flex items-center gap-3 border-b border-border py-2">
                <span className="w-28 shrink-0 truncate font-mono text-[11.5px] text-fg" title={k}>{k}</span>
                <input aria-label={`${k} slider`} type="range" disabled={locked} min={lo} max={hi} step={int ? 1 : (hi - lo) / 200} value={v} onChange={(e) => put(Number(e.target.value))} className="h-1 min-w-0 flex-1 accent-[var(--accent)]" />
                <input aria-label={k} type="number" disabled={locked} step={int ? 1 : "any"} value={v} onChange={(e) => put(Number(e.target.value))} className={num} />
                {b !== v && <button className="font-mono text-[10.5px] text-muted hover:text-fg" disabled={locked} onClick={() => put(b)} title="Back to where it started">{b}</button>}
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-[11px] leading-4 text-muted">Changing a value rewrites its default in the code, so the code is always the record of what ran. Every distinct setting you test is counted: {fmt.int(trials)} so far on {dev?.ds.symbol ?? "this market"}, and each one raises the bar the gauntlet sets.</p>
      </div>
      <div>
        <h3 className="text-xs font-medium text-fg">Sweep one parameter</h3>
        <form className="mt-2 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (values.length >= 3) void lab.sweep(param, values); }}>
          <label className={label}>Parameter<select className={`${pick} w-32`} value={param} onChange={(e) => setParam(e.target.value)}>{nums.map(([k]) => <option key={k}>{k}</option>)}</select></label>
          <label className={label}>From<input className={`${pick} w-20`} type="number" step="any" value={span.from} onChange={(e) => setSpan({ ...span, from: Number(e.target.value) })} /></label>
          <label className={label}>To<input className={`${pick} w-20`} type="number" step="any" value={span.to} onChange={(e) => setSpan({ ...span, to: Number(e.target.value) })} /></label>
          <label className={label}>Values<input className={`${pick} w-16`} type="number" min={3} max={12} value={span.steps} onChange={(e) => setSpan({ ...span, steps: Number(e.target.value) })} /></label>
          <button className="h-7 rounded bg-accent px-3 text-[11px] font-semibold text-accent-fg disabled:opacity-40" disabled={locked || !dev || values.length < 3}>{busy?.kind === "sweep" ? "Sweeping…" : `Sweep ${values.length} values`}</button>
        </form>
        {last ? (
          <div className="mt-3">
            <div className="mb-1 flex items-center gap-1">{(Object.keys(METRICS) as Metric[]).map((k) => <button key={k} aria-pressed={metric === k} onClick={() => setMetric(k)} className={`rounded px-2 py-0.5 font-mono text-[11px] ${metric === k ? "bg-surface-2 text-fg" : "text-muted hover:text-fg"}`}>{METRICS[k]}</button>)}</div>
            <Plot svg={sweepSvg(last.rows.map((r) => ({ x: r.value, y: r[metric], n: r.n })), cur ?? null, METRICS[metric])} />
            <table className="mt-2 w-full text-xs tabular-nums">
              <thead className="text-left text-muted"><tr><th className="py-1 font-normal">{param}</th><th className="text-right font-normal">Trades</th><th className="text-right font-normal">Expectancy</th><th className="text-right font-normal">Sharpe</th><th className="text-right font-normal">Total</th><th /></tr></thead>
              <tbody>{last.rows.map((r) => (
                <tr key={r.value} className={`border-t border-border ${r.value === cur ? "bg-accent-soft" : ""}`}>
                  <td className="py-1.5 font-mono">{r.value}</td><td className="text-right font-mono">{r.n}</td><td className="text-right font-mono">{fmt.r(r.ev, 3)}</td><td className="text-right font-mono">{fmt.n(r.sharpe)}</td>
                  <td className={`text-right font-mono ${r.total > 0 ? "text-accent" : "text-danger"}`}>{fmt.r(r.total)}</td>
                  <td className="text-right">{r.error ? <span className="text-danger" title={r.error}>failed</span> : r.value !== cur && <button className="text-fg-soft hover:underline" disabled={locked} onClick={() => lab.setParam(param, r.value)}>Use</button>}</td>
                </tr>))}</tbody>
            </table>
            <p className="mt-2 text-[11px] leading-4 text-muted">Look for a flat stretch and sit in the middle of it. One tall value between poor neighbours is noise, and choosing it is how a backtest learns the past by heart.</p>
          </div>
        ) : <p className="mt-2 text-[11px] leading-4 text-muted">A sweep runs the same code at each value and draws the result, so a plateau or a lone spike is plain to see. Each value counts as a configuration tried.</p>}
      </div>
    </div>
  );
}
