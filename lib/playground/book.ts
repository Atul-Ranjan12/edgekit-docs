import type { Run } from "./types";
import type { SimPath } from "./sim";

// A book: several strategies and markets traded together on one account. Each leg is a saved backtest; the book
// is what the account would have done taking every trade of every leg, each sized at its own risk.
export type BookRules = { balance: number; sizing: "compound" | "fixed"; risk: number; legRisk: Record<string, number>; off: string[] };
export const bookDefaults = (): BookRules => ({ balance: 100_000, sizing: "compound", risk: 0.5, legRisk: {}, off: [] });
export const cleanBook = (b: Partial<BookRules> | undefined): BookRules => {
  const d = bookDefaults(), n = (x: unknown, lo: number, hi: number, f: number) => (Number.isFinite(Number(x)) && x !== "" && x != null ? Math.min(hi, Math.max(lo, Number(x))) : f);
  const legRisk: Record<string, number> = {};
  for (const [k, v] of Object.entries(b?.legRisk ?? {})) if (Number.isFinite(Number(v))) legRisk[k] = n(v, 0.01, 20, d.risk);
  return { balance: n(b?.balance, 100, 1e9, d.balance), sizing: b?.sizing === "fixed" ? "fixed" : "compound", risk: n(b?.risk, 0.01, 20, d.risk), legRisk, off: Array.isArray(b?.off) ? b.off.filter((x) => typeof x === "string") : [] };
};

export const legKey = (r: Run) => r.strategyId + "|" + r.market.symbol + "|" + r.market.tf;
/** The most recent test of each strategy on each market: the candidates for a book. */
export function bookLegs(runs: Run[]): Run[] {
  const seen = new Set<string>(), out: Run[] = [];
  for (const r of [...runs].sort((a, b) => b.at - a.at)) {
    if (r.kind === "holdout" || !r.backtest?.trades?.length) continue;
    // The same name on the same market counts once, newest first: a re-run under a second notebook entry must not double the leg.
    const k = legKey(r), same = r.strategyName.trim().toLowerCase() + "|" + r.market.symbol + "|" + r.market.tf;
    if (!seen.has(k) && !seen.has(same)) { seen.add(k); seen.add(same); out.push(r); }
  }
  return out.sort((a, b) => a.strategyName.localeCompare(b.strategyName) || a.market.symbol.localeCompare(b.market.symbol));
}

export type BookLeg = { key: string; runId: string; name: string; symbol: string; tf: string; risk: number; n: number; wins: number; totalR: number; pnl: number; share: number; lookahead: boolean };
export type BookReport = {
  legs: BookLeg[]; path: SimPath; from: number; to: number; years: number; n: number;
  final: number; retPct: number; cagrPct: number; maxDdPct: number; bookedDdPct: number; ddAt: number; worstDayPct: number; sharpe: number; winRate: number;
  byYear: { year: number; retPct: number; ddPct: number; trades: number }[];
  maxOpen: number; maxHeatPct: number; corr: (number | null)[][]; avgCorr: number | null; notes: string[];
};

/** A book as it stood when it was saved: the rules, the legs, the headline numbers and the whole report. */
export type BookSnap = {
  id: string; at: number; name: string; rules: BookRules; legs: { name: string; symbol: string; tf: string; risk: number; runId: string }[];
  cagrPct: number; maxDdPct: number; sharpe: number; n: number; from: number; to: number; html: string;
};

const DAY = 86_400;
/** Every trade of every leg, in time order, on one account. Positions are sized when they open and booked when they close. */
export function bookReport(runs: Run[], rules: BookRules): BookReport | null {
  const legs = runs.filter((r) => !rules.off.includes(legKey(r)));
  if (!legs.length) return null;
  // Only the dates every leg was tested on: outside them the book would be missing a leg without saying so.
  const from = Math.max(...legs.map((r) => r.market.from)) / 1000, to = Math.min(...legs.map((r) => r.market.to)) / 1000;
  if (!(to - from > 30 * DAY)) return null;
  type Ev = { t: number; open: boolean; leg: number; id: number; r: number };
  const ev: Ev[] = [], rows: BookLeg[] = [];
  let id = 0;
  legs.forEach((run, li) => {
    const risk = rules.legRisk[legKey(run)] ?? rules.risk;
    let n = 0, wins = 0, totalR = 0;
    for (const t of run.backtest.trades) {
      if (t.et < from || t.xt > to) continue;
      ev.push({ t: t.et, open: true, leg: li, id, r: 0 }, { t: t.xt, open: false, leg: li, id, r: t.r });
      id++; n++; totalR += t.r; if (t.r > 0) wins++;
    }
    rows.push({ key: legKey(run), runId: run.id, name: run.strategyName, symbol: run.market.symbol, tf: run.market.tf, risk, n, wins, totalR, pnl: 0, share: 0, lookahead: run.audit?.status === "fail" });
  });
  if (ev.length < 2) return null;
  ev.sort((a, b) => a.t - b.t || Number(a.open) - Number(b.open)); // at the same moment, closes are booked before new positions are sized
  // First pass, trade by trade: how many positions were open at once, how much was at risk, and the drop on closed trades alone.
  const start = rules.balance, staked = new Map<number, number>();
  let b = start, peak = start, dd = 0, open = 0, maxOpen = 0, heat = 0, maxHeat = 0, wins = 0, n = 0;
  for (const e of ev) {
    if (e.open) {
      const stake = ((rules.sizing === "compound" ? b : start) * rows[e.leg].risk) / 100;
      staked.set(e.id, stake); open++; heat += stake;
      maxOpen = Math.max(maxOpen, open); if (b > 0) maxHeat = Math.max(maxHeat, heat / b);
      continue;
    }
    const stake = staked.get(e.id) ?? 0;
    staked.delete(e.id); open--; heat -= stake;
    b = Math.max(0, b + e.r * stake); n++; if (e.r > 0) wins++;
    if (b > peak) peak = b;
    dd = Math.max(dd, 1 - b / peak);
  }
  const years = (to - from) / (365.25 * DAY), d0 = Math.floor(from / DAY), days = Math.max(1, Math.floor(to / DAY) - d0);
  const bookedDd = dd * 100;
  // The account itself is marked to market once a day, open positions included: a drop that only counts closed trades
  // looks far smaller than the one you would have lived through. Each leg's daily result in R comes from its own backtest;
  // the stake follows the balance day by day, which for a compounding account is within a hair of sizing at entry.
  const vec = legs.map((run) => {
    const v = new Float64Array(days + 1), e = run.backtest.equity;
    for (let i = 0; i < e.t.length; i++) { const k = Math.floor(e.t[i] / DAY) - d0; if (k >= 0 && k <= days) v[k] += e.r[i] - (i ? e.r[i - 1] : 0); }
    return v;
  });
  const t: number[] = [], bal: number[] = [];
  let m = start, mPeak = start, mDd = 0, mDdAt = from, mWorst = 0, s1 = 0, s2 = 0;
  const yr = new Map<number, { start: number; peak: number; dd: number; end: number }>();
  for (const x of rows) x.pnl = 0;
  for (let k = 0; k <= days; k++) {
    const base = rules.sizing === "compound" ? m : start, was = m, y = new Date((d0 + k) * DAY * 1000).getUTCFullYear();
    const Y = yr.get(y) ?? { start: m, peak: m, dd: 0, end: m };
    for (let li = 0; li < vec.length; li++) { const pnl = (vec[li][k] * rows[li].risk * base) / 100; rows[li].pnl += pnl; m += pnl; }
    m = Math.max(0, m);
    const ret = was > 0 ? m / was - 1 : 0;
    s1 += ret; s2 += ret * ret; mWorst = Math.max(mWorst, -ret);
    if (m > mPeak) mPeak = m;
    if (1 - m / mPeak > mDd) { mDd = 1 - m / mPeak; mDdAt = (d0 + k) * DAY; }
    Y.peak = Math.max(Y.peak, m); Y.dd = Math.max(Y.dd, 1 - m / Y.peak); Y.end = m; yr.set(y, Y);
    t.push((d0 + k) * DAY); bal.push(m);
  }
  const n1 = days + 1, mu = s1 / n1, sd = Math.sqrt(Math.max(0, s2 / n1 - mu * mu));
  const total = rows.reduce((a, x) => a + Math.abs(x.pnl), 0) || 1;
  for (const x of rows) x.share = x.pnl / total;
  const pearson = (a: Float64Array, c: Float64Array) => {
    let sa = 0, sc = 0; const k = a.length;
    for (let i = 0; i < k; i++) { sa += a[i]; sc += c[i]; }
    const ma = sa / k, mc = sc / k; let va = 0, vc = 0, cov = 0;
    for (let i = 0; i < k; i++) { const x = a[i] - ma, y = c[i] - mc; va += x * x; vc += y * y; cov += x * y; }
    return va > 0 && vc > 0 ? cov / Math.sqrt(va * vc) : null;
  };
  // Weekly sums, so that legs which gain and give back over the same days are seen to move together.
  const weekly = vec.map((v) => { const w = new Float64Array(Math.ceil(v.length / 7)); v.forEach((x, i) => { w[Math.floor(i / 7)] += x; }); return w; });
  const corr = weekly.map((a, i) => weekly.map((c, j) => (i === j ? 1 : pearson(a, c))));
  const offs = corr.flatMap((row, i) => row.filter((_, j) => j > i)).filter((x): x is number => x != null);
  const notes: string[] = [];
  const tfs = new Set(legs.map((r) => r.market.tf));
  if (tfs.size > 1) notes.push("The legs use different timeframes (" + [...tfs].join(", ") + "). That is allowed, but check it is what you meant.");
  if (rows.some((x) => x.lookahead)) notes.push("At least one leg failed the look-ahead check, so its results, and the book's, cannot be trusted.");
  const span = legs.map((r) => (r.market.to - r.market.from) / 1000), longest = Math.max(...span);
  if (longest > (to - from) * 1.15) notes.push("The legs were tested over different dates. The book uses only the dates they all share.");
  if (maxHeat > 0.1) notes.push("At its busiest the book had " + (maxHeat * 100).toFixed(1) + "% of the account at risk at once, across " + maxOpen + " open positions.");
  notes.push("The worst drop counts open positions, valued once a day. Counting closed trades only, the way many backtest reports do, it would read " + bookedDd.toFixed(1) + "%.");
  notes.push("Every leg is a backtest, which is the best case. Nothing here has been through the gauntlet as a book.");
  const path: SimPath = { t, bal, final: m, retPct: (m / start - 1) * 100, maxDdPct: mDd * 100, worstDayPct: mWorst * 100, taken: n, total: n, ended: null, floor: 0 };
  const tradesIn = new Map<number, number>();
  for (const e of ev) if (!e.open) { const y = new Date(e.t * 1000).getUTCFullYear(); tradesIn.set(y, (tradesIn.get(y) ?? 0) + 1); }
  return {
    legs: rows, path, from, to, years, n, final: m, retPct: path.retPct, cagrPct: years > 0 && m > 0 ? (Math.pow(m / start, 1 / years) - 1) * 100 : -100,
    maxDdPct: mDd * 100, bookedDdPct: bookedDd, ddAt: mDdAt, worstDayPct: mWorst * 100, sharpe: sd > 0 ? (mu / sd) * Math.sqrt(365) : 0, winRate: n ? wins / n : 0,
    byYear: [...yr.entries()].sort((a, c) => a[0] - c[0]).map(([year, Y]) => ({ year, retPct: Y.start > 0 ? (Y.end / Y.start - 1) * 100 : 0, ddPct: Y.dd * 100, trades: tradesIn.get(year) ?? 0 })),
    maxOpen, maxHeatPct: maxHeat * 100, corr, avgCorr: offs.length ? offs.reduce((a, x) => a + x, 0) / offs.length : null, notes,
  };
}

const money = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
const pct = (v: number, d = 1) => (v < 0 ? "−" : "+") + Math.abs(v).toFixed(d) + "%";
/** The report in sentences, for the panel and for the assistant. */
export function bookWords(r: BookReport, rules: BookRules, day: (s: number) => string): string[] {
  const best = [...r.legs].sort((a, b) => b.pnl - a.pnl), losers = r.legs.filter((x) => x.pnl < 0);
  const out = [
    "Starting with " + money(rules.balance) + " and taking every trade of " + r.legs.length + (r.legs.length === 1 ? " leg" : " legs") + " from " + day(r.from) + " to " + day(r.to) + ", the account ended at " + money(r.final) + ": " + pct(r.cagrPct) + " a year" + (rules.sizing === "compound" ? ", compounded" : ", not compounded") + ". Its worst drop from a peak, open positions included, was " + r.maxDdPct.toFixed(1) + "%, reached on " + day(r.ddAt) + ".",
    best.length > 1 ? "Most of the profit came from " + best[0].name + " on " + best[0].symbol + " (" + money(best[0].pnl) + ")." + (losers.length ? " " + losers.length + (losers.length === 1 ? " leg" : " legs") + " lost money: " + losers.map((x) => x.name + " on " + x.symbol).join(", ") + "." : " Every leg made money.") : "",
    r.avgCorr != null ? "Week by week the legs move together with an average correlation of " + r.avgCorr.toFixed(2) + (r.avgCorr > 0.5 ? ": mostly the same bet repeated, so the drop will not shrink much by adding more of them." : r.avgCorr > 0.2 ? ": partly the same bet, partly different." : ": they tend to win and lose at different times, which is what makes a book smoother than its parts.") : "",
  ];
  return out.filter(Boolean);
}
