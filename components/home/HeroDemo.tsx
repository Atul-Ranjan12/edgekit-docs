"use client";

import { useEffect, useState } from "react";

// A scripted loop of what the playground does, laid out like the playground: chart and panels on the left, the chat on
// the right. The trading numbers are from a real run of this rule on BTC 4h, 2018 to 2025. The papers are real.
const ASK = "I buy when price breaks the high of the last 50 bars and sell short when it breaks the low. Stop 2 ATR. I hold until it breaks the other way.";
const CODE = [
  "class Breakout(ek.strategy.BaseStrategy):",
  "    def __init__(self, channel=50, exit_n=20, stop_mult=2.0):",
  "    def prepare(self, bars):",
  "        up, lo = donchian(h, l, self.channel)",
  "        return dict(up=lag(up), lo=lag(lo), atr=lag(atr(h, l, c, 20)))",
  "    def entry(self, bars, P, i):",
  "        if P[\"h\"][i] >= P[\"up\"][i]:",
  "            return EntryIntent(1, P[\"up\"][i], self.stop_mult * P[\"atr\"][i])",
];
const GATES: [string, "pass" | "warn" | "fail"][] = [
  ["No peeking at the future", "pass"], ["Enough trades", "pass"], ["Survives higher fees", "pass"], ["Works in different years", "warn"], ["More than riding the market", "warn"],
  ["Not tied to exact settings", "pass"], ["Works on other coins", "pass"], ["Beats random entries", "pass"], ["Better than luck", "pass"], ["Still good after every version tried", "fail"],
];
const N = 72;
function candles() { // a fixed walk, the same on the server and in the browser
  let a = 20260101, p = 100;
  const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
  return Array.from({ length: N }, (_, i) => {
    const drift = i > 14 && i < 34 ? 1.5 : i > 46 && i < 60 ? -1.3 : 0.05, o = p;
    p = Math.max(60, p + drift + (r() - 0.5) * 3.4);
    return { o, c: p, h: Math.max(o, p) + r() * 1.5, l: Math.min(o, p) - r() * 1.5 };
  });
}
const BARS = candles();
const TRADES = [{ e: 17, x: 36, d: 1 }, { e: 40, x: 44, d: 1 }, { e: 49, x: 62, d: -1 }];
const SOURCES: [string, string][] = [
  ["Time Series Momentum", "Moskowitz, Ooi, Pedersen · 2012"],
  ["A Century of Evidence on Trend-Following Investing", "Hurst, Ooi, Pedersen · 2017"],
  ["Two Centuries of Trend Following", "Lempérière and others · 2014"],
];
const SIZES: [string, number][] = [["0.1%", 0], ["0.25%", 13], ["0.5%", 45], ["1%", 72]];
const T = { ask: 46, research: 92, code: 126, chart: 200, gates: 256, sim: 316, end: 400 }; // ticks of 70 ms

export function HeroDemo() {
  const [t, setT] = useState(T.end - 1); // the finished frame is what a page without scripts or motion shows
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0, id = 0;
    const el = document.getElementById("hero-demo");
    const run = () => { id = window.setInterval(() => setT((n = (n + 1) % T.end)), 70); };
    const io = new IntersectionObserver(([e]) => { clearInterval(id); if (e.isIntersecting) run(); });
    if (el) io.observe(el);
    return () => { clearInterval(id); io.disconnect(); };
  }, []);

  const typed = ASK.slice(0, Math.round((Math.min(t, T.ask - 8) / (T.ask - 8)) * ASK.length));
  const found = t < T.ask ? 0 : Math.min(14, Math.floor((t - T.ask) / 2.6));
  const srcs = t < T.ask ? 0 : Math.min(SOURCES.length, Math.floor((t - T.ask) / 11));
  const lines = t < T.research ? 0 : Math.min(CODE.length, Math.floor((t - T.research) / 3.6));
  const shown = t < T.code ? 0 : Math.min(N, Math.floor(((t - T.code) / (T.chart - T.code - 6)) * N));
  const gates = t < T.chart ? 0 : Math.min(GATES.length, Math.floor((t - T.chart) / 5));
  const sizes = t < T.gates ? 0 : Math.min(SIZES.length, Math.floor((t - T.gates) / 9));
  const done = t >= T.sim;
  const phase = t < T.ask ? "listening" : t < T.research ? "researching" : t < T.code ? "writing" : t < T.chart ? "trading" : t < T.gates ? "testing" : t < T.sim ? "sizing" : "not proven";
  const tab = t < T.ask ? "Memory" : t < T.code ? "Research" : t < T.gates ? "Results" : "Account sim";

  const W = 560, H = 250, lo = Math.min(...BARS.map((b) => b.l)) - 2, hi = Math.max(...BARS.map((b) => b.h)) + 2;
  const x = (i: number) => 10 + (i + 0.5) * ((W - 20) / N), y = (v: number) => 12 + (1 - (v - lo) / (hi - lo)) * (H - 74);
  const closed = TRADES.filter((q) => q.x < shown);
  const r = closed.reduce((s, q) => s + (q.d * (BARS[q.x].c - BARS[q.e].c)) / 4, 0);
  const curve = BARS.slice(0, shown).reduce<{ eq: number; pts: string[] }>((a, _, i) => {
    const q = TRADES.find((k) => i > k.e && i <= k.x), eq = a.eq + (q ? (q.d * (BARS[i].c - BARS[i - 1].c)) / 4 : 0);
    return { eq, pts: [...a.pts, `${x(i).toFixed(1)} ${(H - 12 - Math.max(-8, eq) * 2.4).toFixed(1)}`] };
  }, { eq: 0, pts: [] }).pts;
  const step = "font-mono text-[11px] text-fg", dot = "mr-1.5 text-[8px]", note = "text-muted";

  return (
    <div id="hero-demo" className="overflow-hidden rounded-[6px] border border-border bg-bg shadow-[var(--shadow)]" role="img"
      aria-label="A recording of the playground. A trader describes a strategy; the AI checks the research, writes the code, trades it through history, stress-tests it and sizes it for a $100,000 account.">
      <div className="flex items-center gap-2 border-b border-border px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">
        <span className="rounded-[4px] border border-border px-1.5 py-0.5 text-fg">BTC / USDT</span><span className="rounded-[4px] border border-border px-1.5 py-0.5">4h</span><span className="hidden rounded-[4px] border border-border px-1.5 py-0.5 sm:inline">2018 to 2025</span>
        <span className="ml-auto flex items-center gap-1.5"><i className={`h-1.5 w-1.5 rounded-full ${done ? "bg-danger" : "bg-accent"}`} />{phase}</span>
        <span className="hidden rounded-[4px] bg-accent px-2 py-0.5 font-sans text-[10.5px] font-semibold normal-case tracking-normal text-accent-fg sm:inline">Run</span>
      </div>
      <div className="grid md:grid-cols-[1.25fr_1fr]">
        <div className="border-b border-border md:border-b-0 md:border-r">
          <div className="relative">
            <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-hidden>
              {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2={W} y1={12 + g * (H - 74)} y2={12 + g * (H - 74)} stroke="var(--border)" strokeWidth="1" />)}
              {BARS.slice(0, shown).map((b, i) => {
                const up = b.c >= b.o, col = up ? "var(--accent)" : "var(--danger)";
                return <g key={i}><line x1={x(i)} x2={x(i)} y1={y(b.h)} y2={y(b.l)} stroke={col} strokeWidth="1" /><rect x={x(i) - 2.4} width="4.8" y={y(Math.max(b.o, b.c))} height={Math.max(1, Math.abs(y(b.o) - y(b.c)))} fill={col} /></g>;
              })}
              {TRADES.filter((q) => q.e < shown).map((q) => {
                const end = Math.min(q.x, shown - 1), win = q.d * (BARS[q.x].c - BARS[q.e].c) > 0, col = q.x < shown ? (win ? "var(--accent)" : "var(--danger)") : "var(--muted)";
                return (
                  <g key={q.e}>
                    <line x1={x(q.e)} y1={y(BARS[q.e].c)} x2={x(end)} y2={y(BARS[end].c)} stroke={col} strokeWidth="2" />
                    <line x1={x(q.e)} x2={x(end)} y1={y(BARS[q.e].c - q.d * 5)} y2={y(BARS[q.e].c - q.d * 5)} stroke="var(--danger)" strokeWidth="1" strokeDasharray="3 3" opacity=".7" />
                    <path d={q.d > 0 ? `M${x(q.e) - 5} ${y(BARS[q.e].l) + 14}l5 -8l5 8z` : `M${x(q.e) - 5} ${y(BARS[q.e].h) - 14}l5 8l5 -8z`} fill={q.d > 0 ? "var(--accent)" : "var(--danger)"} />
                    {q.x < shown && <circle cx={x(q.x)} cy={y(BARS[q.x].c)} r="3.5" fill={col} />}
                  </g>
                );
              })}
              <line x1="0" x2={W} y1={H - 50} y2={H - 50} stroke="var(--border)" />
              {curve.length > 1 && <path d={`M${curve.join("L")}`} fill="none" stroke="var(--accent)" strokeWidth="1.6" />}
            </svg>
            <div className="absolute left-3 top-2 font-mono text-[10.5px] text-muted">{shown > 0 ? `${closed.length} closed · ${r >= 0 ? "+" : "−"}${Math.abs(r).toFixed(1)}R` : "waiting for a strategy"}</div>
          </div>
          <div className="flex gap-4 border-y border-border px-3 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
            {["Results", "Account sim", "Research", "Memory"].map((k) => <span key={k} className={`-mb-px border-b-2 py-1.5 ${k === tab ? "border-accent! text-fg" : "border-transparent!"} ${k === "Memory" ? "hidden sm:inline" : ""}`}>{k}</span>)}
          </div>
          <div className="h-[92px] overflow-hidden px-3 py-2.5 text-left text-[11.5px] leading-[1.55] text-fg-soft">
            {tab === "Memory" && <p><span className="mr-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">preference</span>I trade the 4h chart and risk 1% a trade.<br /><span className="mr-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">dead end</span>RSI bounce on ETH 1h: fees ate the whole edge.</p>}
            {tab === "Research" && (
              <ol>
                {SOURCES.slice(0, srcs).map(([title, who], i) => <li key={title} className="flex gap-2 truncate"><span className="font-mono text-[10px] text-accent">[{i + 1}]</span><span className="truncate text-fg">{title}</span><span className="hidden shrink-0 text-muted lg:inline">{who}</span></li>)}
                {srcs >= SOURCES.length && <li className="mt-1 text-muted">Trend rules have paid across a century of markets. Whether they survive crypto fees is what the test is for.</li>}
              </ol>
            )}
            {tab === "Results" && (shown >= N
              ? <p>On <span className="font-mono text-fg">$10,000</span>, risking 1% a trade: <span className="font-mono font-semibold text-accent">+$9,240</span> over 7.9 years.<br />Wins about 3 trades in 10. Winners are 3.8 times the size of losers.<br /><span className="text-muted">The hard part: a worst drop of $3,547 and 15 losses in a row.</span></p>
              : <p className="text-muted">Replaying every bar since 2018…</p>)}
            {tab === "Account sim" && (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">$100,000 account · 10% max drawdown · chance of breaking the limit</p>
                <div className="mt-1.5 grid grid-cols-4 gap-2">
                  {SIZES.map(([risk, pc], i) => (
                    <div key={risk} className={i < sizes ? "" : "opacity-0"}>
                      <div className="h-1 overflow-hidden rounded-full bg-surface-2"><div className={`h-full ${pc > 20 ? "bg-danger" : pc > 5 ? "bg-warn" : "bg-accent"}`} style={{ width: `${Math.max(4, pc)}%` }} /></div>
                      <p className="mt-1 font-mono text-[10.5px] text-fg">{risk} <span className={pc > 20 ? "text-danger" : pc > 5 ? "text-warn" : "text-accent"}>{pc}%</span></p>
                    </div>
                  ))}
                </div>
                {sizes >= SIZES.length && <p className="mt-1 text-muted">At 1% a trade it breaks the limit in 72 of 100 reshuffled histories. At 0.1% it never does.</p>}
              </div>
            )}
          </div>
        </div>
        <div className="flex h-[330px] flex-col justify-end gap-2.5 overflow-hidden p-3.5 text-left md:h-auto md:max-h-[414px]">
          <p className="ml-auto max-w-[92%] shrink-0 rounded-md bg-surface-2 px-2.5 py-1.5 text-[12px] leading-[1.5] text-fg">{typed}{t < T.ask - 8 && <span className="ml-px inline-block h-3 w-px translate-y-0.5 bg-fg" />}</p>
          {t >= T.ask && <p className={`${step} shrink-0`}><span className={`${dot} text-accent`}>●</span>Research <span className={note}>{found} sources{found >= 14 ? " · 2 ideas to test" : ""}</span></p>}
          {lines > 0 && (
            <div className="shrink-0">
              <p className={step}><span className={`${dot} text-accent`}>●</span>Write strategy.py</p>
              <pre className="mt-1 overflow-hidden rounded-[4px] bg-code-bg px-2 py-1.5 font-mono text-[9.5px] leading-[1.6] text-fg-soft">{CODE.slice(0, t >= T.chart ? 4 : lines).join("\n")}</pre>
            </div>
          )}
          {shown >= N && <p className={`${step} shrink-0`}><span className={`${dot} text-accent`}>●</span>Backtest <span className={note}>402 trades · on $10,000 </span><span className="text-accent">+$9,240</span></p>}
          {gates > 0 && (
            <div className="shrink-0">
              <p className={step}><span className={`${dot} ${gates === GATES.length ? "text-danger" : "text-warn"}`}>●</span>Gauntlet <span className={note}>{gates}/10</span>
                <span className="ml-2">{GATES.slice(0, gates).map(([k, s]) => <span key={k} title={k} className={`mr-1 ${s === "pass" ? "text-accent" : s === "warn" ? "text-warn" : "text-danger"}`}>{s === "pass" ? "✓" : s === "warn" ? "!" : "✕"}</span>)}</span></p>
            </div>
          )}
          {sizes > 0 && <p className={`${step} shrink-0`}><span className={`${dot} text-warn`}>●</span>Account simulation <span className={note}>$100,000 · 10% max drawdown</span></p>}
          {done && <p className="shrink-0 text-[12.5px] leading-[1.5] text-fg-soft"><span className="font-semibold text-danger">Do not trade this yet.</span> It made money, but after 19 versions tried it could still be luck, and at 1% a trade it would likely break your drawdown limit. If you trade it, trade it very small.</p>}
        </div>
      </div>
    </div>
  );
}
