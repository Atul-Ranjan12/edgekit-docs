import type { Run } from "./types";

// An account, its rules, and what the strategy's trades would have done to it. Everything is derived from the
// run's R multiples, so the simulator needs no new backtest: change the rules and the answer changes at once.
export type SimRules = {
  balance: number; riskPct: number; sizing: "compound" | "fixed";
  maxDdPct: number; ddKind: "static" | "trailing"; dailyPct: number; targetPct: number;
  cautious: boolean; // reshuffled futures keep only half of the backtest's average edge
};
export const simDefaults = (): SimRules => ({ balance: 100_000, riskPct: 1, sizing: "compound", maxDdPct: 10, ddKind: "static", dailyPct: 0, targetPct: 0, cautious: true });
export const cleanRules = (r: Partial<SimRules> | undefined): SimRules => {
  const d = simDefaults(), n = (x: unknown, lo: number, hi: number, f: number) => (Number.isFinite(Number(x)) && x !== "" && x != null ? Math.min(hi, Math.max(lo, Number(x))) : f);
  return {
    balance: n(r?.balance, 100, 1e9, d.balance), riskPct: n(r?.riskPct, 0.01, 20, d.riskPct), sizing: r?.sizing === "fixed" ? "fixed" : "compound",
    maxDdPct: n(r?.maxDdPct, 0, 100, d.maxDdPct), ddKind: r?.ddKind === "trailing" ? "trailing" : "static", dailyPct: n(r?.dailyPct, 0, 100, 0), targetPct: n(r?.targetPct, 0, 1000, 0), cautious: r?.cautious !== false,
  };
};

export type SimPath = {
  t: number[]; bal: number[]; final: number; retPct: number; maxDdPct: number; worstDayPct: number; taken: number; total: number;
  ended: null | { why: "drawdown" | "daily" | "target"; at: number; trade: number }; floor: number;
};

/** The trades in the order they closed, applied to one account. Stops when a limit is broken or the target is reached. */
export function simulate(trades: { xt: number; r: number }[], rules: SimRules): SimPath {
  const tr = [...trades].sort((a, b) => a.xt - b.xt), start = rules.balance;
  let bal = start, peak = start, dd = 0, day = -1, dayStart = start, worstDay = 0, ended: SimPath["ended"] = null, taken = 0;
  const t: number[] = [], path: number[] = [];
  for (const x of tr) {
    const d = Math.floor(x.xt / 86_400);
    if (d !== day) { day = d; dayStart = bal; }
    bal = Math.max(0, bal + x.r * ((rules.sizing === "compound" ? bal : start) * rules.riskPct) / 100);
    taken++; t.push(x.xt); path.push(bal);
    if (bal > peak) peak = bal;
    dd = Math.max(dd, 1 - bal / peak);
    const dayLoss = dayStart > 0 ? 1 - bal / dayStart : 0;
    worstDay = Math.max(worstDay, dayLoss);
    const floor = (rules.ddKind === "trailing" ? peak : start) * (1 - rules.maxDdPct / 100);
    if (rules.maxDdPct > 0 && bal <= floor) { ended = { why: "drawdown", at: x.xt, trade: taken }; break; }
    if (rules.dailyPct > 0 && dayLoss * 100 >= rules.dailyPct) { ended = { why: "daily", at: x.xt, trade: taken }; break; }
    if (rules.targetPct > 0 && bal >= start * (1 + rules.targetPct / 100)) { ended = { why: "target", at: x.xt, trade: taken }; break; }
  }
  return { t, bal: path, final: bal, retPct: (bal / start - 1) * 100, maxDdPct: dd * 100, worstDayPct: worstDay * 100, taken, total: tr.length, ended, floor: start * (1 - rules.maxDdPct / 100) };
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const q = (s: number[], p: number) => s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))];

export type SimMany = {
  breach: number; target: number; final: { p5: number; p50: number; p95: number }; dd: { p50: number; p95: number };
  steps: number[]; bands: { p5: number[]; p25: number[]; p50: number[]; p75: number[]; p95: number[] }; paths: number;
};
/** The same trades in other orders (in blocks, so streaks survive), with part of the edge removed: the future is rarely as kind as the backtest. */
export function simMany(r: number[], rules: SimRules, o: { paths?: number; haircut?: number; seed?: number; bands?: boolean } = {}): SimMany | null {
  const n = r.length;
  if (n < 10) return null;
  const paths = o.paths ?? 1500, mean = r.reduce((a, b) => a + b, 0) / n, cut = o.haircut ?? (rules.cautious ? 0.5 : 0);
  const adj = r.map((x) => x - mean * cut), rand = rng(o.seed ?? 11), B = Math.max(1, Math.round(Math.sqrt(n) / 2)), start = rules.balance;
  const M = Math.min(n, 60), marks = Array.from({ length: M }, (_, i) => Math.round(((i + 1) * n) / M) - 1), cols = o.bands === false ? [] : marks.map(() => [] as number[]);
  const finals: number[] = [], dds: number[] = [];
  let breach = 0, target = 0;
  for (let p = 0; p < paths; p++) {
    let bal = start, peak = start, dd = 0, done = 0, mi = 0;
    for (let i = 0; i < n;) {
      const s = Math.floor(rand() * n);
      for (let k = 0; k < B && i < n; k++, i++) {
        if (!done) {
          bal = Math.max(0, bal + adj[(s + k) % n] * ((rules.sizing === "compound" ? bal : start) * rules.riskPct) / 100);
          if (bal > peak) peak = bal;
          dd = Math.max(dd, 1 - bal / peak);
          if (rules.maxDdPct > 0 && bal <= (rules.ddKind === "trailing" ? peak : start) * (1 - rules.maxDdPct / 100)) done = -1;
          else if (rules.targetPct > 0 && bal >= start * (1 + rules.targetPct / 100)) done = 1;
        }
        if (cols.length && i === marks[mi]) cols[mi++].push(bal);
      }
    }
    finals.push(bal); dds.push(dd * 100);
    if (done < 0) breach++; else if (done > 0) target++;
  }
  const s = (a: number[]) => [...a].sort((x, y) => x - y), F = s(finals), D = s(dds), sorted = cols.map(s), band = (p: number) => sorted.map((c) => q(c, p));
  return {
    breach: breach / paths, target: target / paths, final: { p5: q(F, 0.05), p50: q(F, 0.5), p95: q(F, 0.95) }, dd: { p50: q(D, 0.5), p95: q(D, 0.95) },
    steps: marks.map((x) => x + 1), bands: { p5: band(0.05), p25: band(0.25), p50: band(0.5), p75: band(0.75), p95: band(0.95) }, paths,
  };
}

export const RISKS = [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3];
export type Sizing = { rows: { risk: number; breach: number; median: number; dd95: number }[]; safe: number | null; kelly: number | null };
/** How the chance of breaking the drawdown limit grows with the risk taken on each trade. */
export function sizing(r: number[], rules: SimRules): Sizing | null {
  if (r.length < 10) return null;
  const rows = RISKS.map((risk) => {
    const m = simMany(r, { ...rules, riskPct: risk, targetPct: 0 }, { paths: 600, bands: false, seed: 23 })!;
    return { risk, breach: m.breach, median: (m.final.p50 / rules.balance - 1) * 100, dd95: m.dd.p95 };
  });
  const ok = rows.filter((x) => (rules.maxDdPct > 0 ? x.breach <= 0.05 : x.dd95 <= 20));
  const mean = r.reduce((a, b) => a + b, 0) / r.length, sq = r.reduce((a, b) => a + b * b, 0) / r.length;
  return { rows, safe: ok.length ? ok[ok.length - 1].risk : null, kelly: mean > 0 && sq > 0 ? (mean / sq) * 100 : null };
}

// ---- what makes a strategy good, one line each -------------------------------
export type Grade = "good" | "ok" | "weak" | "none";
export type Score = { id: string; label: string; value: string; grade: Grade; say: string };
const g3 = (x: number, good: number, ok: number): Grade => (x >= good ? "good" : x >= ok ? "ok" : "weak");

export function scorecard(run: Run): Score[] {
  const s = run.backtest.stats, out: Score[] = [], f = (x: number, d = 2) => x.toFixed(d);
  const loss = Math.abs(s.avg_loss) || 1, payoff = s.avg_win / loss, even = 1 / (1 + payoff);
  out.push({ id: "edge", label: "Edge per trade", value: `${s.ev_r >= 0 ? "+" : "−"}${f(Math.abs(s.ev_r))}R`, grade: g3(s.ev_r, 0.15, 0.04),
    say: s.ev_r > 0 ? `After costs, each trade makes ${f(s.ev_r)} times what it risks, on average. Everything else rests on this number.` : "After costs the average trade loses money. No sizing or exit rule repairs a negative edge." });
  out.push({ id: "rr", label: "Risk and reward", value: `${f(payoff, 1)} : 1, wins ${Math.round(s.win_rate * 100)}%`, grade: g3(s.win_rate - even, 0.05, 0.005),
    say: `Winners are ${f(payoff, 1)} times the size of losers, so it needs to win more than ${Math.round(even * 100)}% of the time to break even. It wins ${Math.round(s.win_rate * 100)}%.` });
  out.push({ id: "sharpe", label: "Smoothness (Sharpe)", value: f(s.sharpe), grade: g3(s.sharpe, 1, 0.5),
    say: `Sharpe compares the yearly return with how bumpy the ride is. Above 1 is good, under 0.5 is hard to sit through. Just holding the market scored ${f(s.hold_sharpe)}.` });
  const mar = s.max_dd_r > 0 ? s.ann_r / s.max_dd_r : 0;
  out.push({ id: "dd", label: "Worst drop", value: `${f(s.max_dd_r, 1)}R`, grade: g3(mar, 1, 0.4),
    say: s.ann_r > 0 ? `The deepest fall was ${f(s.max_dd_r, 1)} risk units, about ${Math.max(1, Math.round((s.max_dd_r / s.ann_r) * 12))} months of average profit. Size positions so this drop is one you can live with.` : `The deepest fall was ${f(s.max_dd_r, 1)} risk units and the strategy did not earn it back.` });
  out.push({ id: "sample", label: "Evidence", value: `${s.n} trades`, grade: g3(s.n, 100, 30),
    say: s.n >= 100 ? `${s.n} trades over ${f(s.years, 1)} years is enough to take the averages seriously.` : `${s.n} trades is a small sample. A few lucky trades can produce these numbers; treat them as a sketch.` });
  if (s.gross_ev_r > 0) {
    const share = 1 - s.ev_r / s.gross_ev_r;
    out.push({ id: "costs", label: "Cost drag", value: `${Math.round(Math.min(9.99, Math.max(0, share)) * 100)}% of the edge`, grade: share < 0.3 ? "good" : share < 0.6 ? "ok" : "weak",
      say: `Fees and slippage take ${Math.round(Math.max(0, share) * 100)}% of what the rules earn before costs. The more they take, the more a slightly worse fill hurts.` });
  }
  const yrs = run.backtest.years.filter((y) => y.n > 0), up = yrs.filter((y) => y.total > 0).length;
  if (yrs.length >= 2) out.push({ id: "years", label: "Consistency", value: `${up} of ${yrs.length} years up`, grade: g3(up / yrs.length, 0.7, 0.5),
    say: `It made money in ${up} of ${yrs.length} years. A strategy that earns everything in one year is a bet on that year coming back.` });
  if (run.gates) {
    const fail = run.gates.filter((x) => x.status === "fail").length, warn = run.gates.filter((x) => x.status === "warn").length;
    out.push({ id: "robust", label: "Stress tests", value: `${run.gates.filter((x) => x.status === "pass").length} of ${run.gates.length} passed`, grade: fail ? "weak" : warn > 1 ? "ok" : "good",
      say: fail ? "It failed at least one of the ten tests, which usually means the result is luck, the market, or a mistake." : warn ? "Nothing broke it, but some tests were inconclusive." : "It passed every test, including the ones built to catch luck." });
  } else out.push({ id: "robust", label: "Stress tests", value: "not run", grade: "none", say: "Run the gauntlet: it checks whether these numbers are more than luck, market drift or over-tuned settings." });
  return out;
}

export function balanceSvg(p: SimPath, start: number, w = 640, h = 170): string {
  if (p.bal.length < 2) return "";
  const ys = [start, ...p.bal], lo = Math.min(...ys, p.floor > 0 && p.floor < start ? p.floor : start), hi = Math.max(...ys), span = hi - lo || 1;
  const x = (i: number) => 4 + (i / (ys.length - 1)) * (w - 60), y = (v: number) => 8 + (1 - (v - lo) / span) * (h - 22);
  const k = (v: number) => (Math.abs(v) >= 1e6 ? `$${(v / 1e6).toFixed(2)}m` : `$${Math.round(v / 1000)}k`);
  const line = ys.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const rule = (v: number, c: string, dash: string, label: string) => `<line x1="4" x2="${w - 56}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="${c}" stroke-width="1" stroke-dasharray="${dash}"/><text x="${w - 52}" y="${(y(v) + 3).toFixed(1)}" font-size="10" fill="${c}" font-family="ui-monospace,monospace">${label}</text>`;
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Account balance over the test">${rule(start, "var(--muted)", "2 3", k(start))}${p.floor > 0 && p.floor < start ? rule(p.floor, "var(--danger)", "4 3", "limit") : ""}<path d="${line}" fill="none" stroke="${p.ended?.why === "drawdown" || p.ended?.why === "daily" ? "var(--danger)" : "var(--accent)"}" stroke-width="1.6" stroke-linejoin="round"/><text x="${w - 52}" y="${Math.max(10, y(p.final) - 4).toFixed(1)}" font-size="10" fill="var(--fg)" font-family="ui-monospace,monospace">${k(p.final)}</text></svg>`;
}

/** The simulation as sentences, for the chat, the agent and the report. */
export function simWords(p: SimPath, m: SimMany | null, z: Sizing | null, rules: SimRules, day: (s: number) => string): string[] {
  const usd = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`, out: string[] = [];
  const how = `risking ${rules.riskPct}% of ${rules.sizing === "compound" ? "the current balance" : "the starting balance"} on each trade`;
  if (p.ended?.why === "drawdown") out.push(`Starting with ${usd(rules.balance)} and ${how}, the account broke its ${rules.maxDdPct}% drawdown limit on ${day(p.ended.at)}, after ${p.ended.trade} trades. It would have been stopped at ${usd(p.final)}.`);
  else if (p.ended?.why === "daily") out.push(`Starting with ${usd(rules.balance)} and ${how}, the account lost more than ${rules.dailyPct}% in one day on ${day(p.ended.at)}, after ${p.ended.trade} trades, and would have been stopped at ${usd(p.final)}.`);
  else if (p.ended?.why === "target") out.push(`Starting with ${usd(rules.balance)} and ${how}, the account reached its +${rules.targetPct}% target on ${day(p.ended.at)}, after ${p.ended.trade} trades, with a worst drop of ${p.maxDdPct.toFixed(1)}% on the way.`);
  else out.push(`Starting with ${usd(rules.balance)} and ${how}, the account ended at ${usd(p.final)} (${p.retPct >= 0 ? "+" : "−"}${Math.abs(p.retPct).toFixed(1)}%) after ${p.taken} trades. Its worst drop from a peak was ${p.maxDdPct.toFixed(1)}%${rules.maxDdPct > 0 ? (rules.ddKind === "trailing" ? `, inside the ${rules.maxDdPct}% limit` : `, and it never fell to the ${usd(p.floor)} floor that a ${rules.maxDdPct}% limit sets`) : ""}.`);
  if (m) out.push(`History happened once. Replaying the same trades in ${m.paths.toLocaleString("en-US")} other orders${rules.cautious ? ", with half of the average edge removed" : ", edge as backtested"}: ${rules.maxDdPct > 0 ? `${Math.round(m.breach * 100)}% of them broke the drawdown limit${rules.targetPct > 0 ? ` and ${Math.round(m.target * 100)}% reached the target first` : ""}. ` : ""}The middle outcome was ${usd(m.final.p50)}, a poor one ${usd(m.final.p5)}, and one path in twenty dropped ${m.dd.p95.toFixed(0)}% or more from a peak.`);
  if (z) out.push(z.safe === null
    ? `Even at ${RISKS[0]}% a trade, more than one path in twenty breaks the limit. These trades do not fit these rules.`
    : `Position size: ${z.safe}% a trade is the largest tested risk that ${rules.maxDdPct > 0 ? "keeps the chance of breaking the limit under 5%" : "keeps the bad-case drop under 20%"}${z.safe < rules.riskPct ? `, which is less than the ${rules.riskPct}% chosen here` : ""}.${z.kelly ? ` The mathematical ceiling (full Kelly) is about ${z.kelly.toFixed(1)}%; nobody sensible trades more than half of it.` : ""}`);
  return out;
}
