// Trading by hand on a chart that only shows the past: the bookkeeping, and a simulated market to do it on.
import type { Cost, Dataset } from "./types";

export type PBars = Pick<Dataset, "t" | "o" | "h" | "l" | "c" | "v" | "bv"> & { key: string; symbol: string; tf: string; stepMs: number };
export type Position = { dir: 1 | -1; ei: number; entry: number; stop: number; stop0: number; dist: number; target: number | null };
export type Fill = { ei: number; xi: number; et: number; xt: number; dir: number; entry: number; exit: number; stop0: number; stop_dist: number; gross: number; cost: number; r: number; reason: string };
export type PracticeLog = {
  id: string; at: number; kind: "real" | "simulated"; symbol: string; tf: string; from: number; to: number; bars: number;
  n: number; wins: number; totalR: number; holdPct: number; fills: Fill[];
};

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const copy = (d: PBars | Dataset, a: number, b: number, k: number, key: string, symbol: string): PBars => {
  const f = (x: Float64Array) => (k === 1 ? x.slice(a, b) : x.slice(a, b).map((v) => v * k));
  return { key, symbol, tf: d.tf, stepMs: d.stepMs, t: d.t.slice(a, b), o: f(d.o), h: f(d.h), l: f(d.l), c: f(d.c), v: d.v.slice(a, b) };
};

/** A stretch of real history: some bars of context, then up to "len" bars to trade. Blind rescales prices to start at 100. */
export function realStretch(d: Dataset, start: number, blind: boolean, ctx = 400, len = 3000): { bars: PBars; i: number } {
  const s = Math.max(1, Math.min(d.t.length - 50, Math.round(start))), a = Math.max(0, s - ctx), b = Math.min(d.t.length, s + len);
  return { bars: copy(d, a, b, blind ? 100 / d.c[s] : 1, "practice-" + d.key + "-" + s + (blind ? "b" : ""), blind ? "Hidden market" : d.symbol), i: s - a };
}

/**
 * A market that never happened, built from this one's own bars: stretches of real candles, in a new order,
 * chained end to end. It moves the way the real market moves, but no one can have seen it before.
 */
export function simulated(d: Dataset, seed: number, ctx = 400, len = 3000, block = 48): { bars: PBars; i: number } {
  const n = d.t.length, total = ctx + len, rnd = rng(seed);
  const t = new Float64Array(total), o = new Float64Array(total), h = new Float64Array(total), l = new Float64Array(total), c = new Float64Array(total), v = new Float64Array(total);
  let price = 100, src = 1;
  for (let k = 0; k < total; k++) {
    if (k % block === 0 || src >= n - 1) src = 1 + Math.floor(rnd() * Math.max(1, n - block - 2)); else src++;
    const f = price / d.c[src - 1];
    o[k] = d.o[src] * f; h[k] = d.h[src] * f; l[k] = d.l[src] * f; c[k] = d.c[src] * f; v[k] = d.v[src];
    t[k] = Date.UTC(2000, 0, 3) + k * d.stepMs;
    price = c[k];
  }
  return { bars: { key: "practice-sim-" + seed, symbol: "Simulated market", tf: d.tf, stepMs: d.stepMs, t, o, h, l, c, v }, i: ctx };
}

/** Average true range over the last n bars: how far this market usually moves in one bar. */
export function atrAt(d: PBars, i: number, n = 14): number {
  let s = 0, k = 0;
  for (let j = Math.max(1, i - n + 1); j <= i; j++) { s += Math.max(d.h[j] - d.l[j], Math.abs(d.h[j] - d.c[j - 1]), Math.abs(d.l[j] - d.c[j - 1])); k++; }
  return k ? s / k : d.h[i] - d.l[i];
}

/** Did bar i close the position? If one bar touches both the stop and the target, the stop is assumed to come first. */
export function hit(d: PBars, p: Position, i: number): { price: number; reason: string } | null {
  if (p.dir > 0) {
    if (d.l[i] <= p.stop) return { price: Math.min(p.stop, d.o[i]), reason: p.stop === p.stop0 ? "stop" : "moved stop" };
    if (p.target !== null && d.h[i] >= p.target) return { price: Math.max(p.target, d.o[i]), reason: "target" };
  } else {
    if (d.h[i] >= p.stop) return { price: Math.max(p.stop, d.o[i]), reason: p.stop === p.stop0 ? "stop" : "moved stop" };
    if (p.target !== null && d.l[i] <= p.target) return { price: Math.min(p.target, d.o[i]), reason: "target" };
  }
  return null;
}

export function settle(d: PBars, p: Position, xi: number, exit: number, reason: string, cost: Cost): Fill {
  const days = ((xi - p.ei) * d.stepMs) / 86_400_000;
  const gross = (p.dir * (exit - p.entry)) / p.dist, fee = (p.entry * (cost.spread_rt + cost.swap_day * days)) / p.dist;
  return { ei: p.ei, xi, et: d.t[p.ei] / 1000, xt: d.t[xi] / 1000, dir: p.dir, entry: p.entry, exit, stop0: p.stop0, stop_dist: p.dist, gross, cost: fee, r: gross - fee, reason };
}

export function summary(fills: Fill[]) {
  const n = fills.length, wins = fills.filter((f) => f.r > 0), losses = fills.filter((f) => f.r <= 0);
  const sum = (a: Fill[]) => a.reduce((x, f) => x + f.r, 0);
  let peak = 0, eq = 0, dd = 0, run = 0, streak = 0;
  for (const f of fills) { eq += f.r; peak = Math.max(peak, eq); dd = Math.max(dd, peak - eq); run = f.r <= 0 ? run + 1 : 0; streak = Math.max(streak, run); }
  return {
    n, wins: wins.length, winRate: n ? wins.length / n : 0, totalR: sum(fills), avgWin: wins.length ? sum(wins) / wins.length : 0, avgLoss: losses.length ? sum(losses) / losses.length : 0,
    pf: losses.length && sum(losses) < 0 ? sum(wins) / -sum(losses) : null, maxDdR: dd, streak, costR: fills.reduce((x, f) => x + f.cost, 0),
  };
}
