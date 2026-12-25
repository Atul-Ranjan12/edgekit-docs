// Chart-side maths. The engine has its own indicators in Python; these only draw lines for the eye.
import type { Dataset, Trade } from "./types";

type A = ArrayLike<number>;
export type Line = (number | null)[];

export function sma(x: A, n: number): Line {
  const out: Line = new Array(x.length).fill(null);
  let s = 0;
  for (let i = 0; i < x.length; i++) {
    s += x[i];
    if (i >= n) s -= x[i - n];
    if (i >= n - 1) out[i] = s / n;
  }
  return out;
}

export function ema(x: A, n: number): Line {
  const out: Line = new Array(x.length).fill(null), k = 2 / (n + 1);
  let e = 0;
  for (let i = 0; i < x.length; i++) {
    e = i === 0 ? x[0] : e + k * (x[i] - e);
    if (i >= n - 1) out[i] = e;
  }
  return out;
}

export function bollinger(x: A, n: number, mult = 2): [Line, Line, Line] {
  const mid = sma(x, n), up: Line = new Array(x.length).fill(null), lo: Line = new Array(x.length).fill(null);
  let s = 0, q = 0;
  for (let i = 0; i < x.length; i++) {
    s += x[i]; q += x[i] * x[i];
    if (i >= n) { s -= x[i - n]; q -= x[i - n] * x[i - n]; }
    if (i >= n - 1) {
      const sd = Math.sqrt(Math.max(q / n - (s / n) ** 2, 0));
      up[i] = mid[i]! + mult * sd; lo[i] = mid[i]! - mult * sd;
    }
  }
  return [mid, up, lo];
}

export function donchian(h: A, l: A, n: number): [Line, Line] {
  const up: Line = new Array(h.length).fill(null), lo: Line = new Array(h.length).fill(null);
  for (let i = n - 1; i < h.length; i++) {
    let a = -Infinity, b = Infinity;
    for (let k = i - n + 1; k <= i; k++) { if (h[k] > a) a = h[k]; if (l[k] < b) b = l[k]; }
    up[i] = a; lo[i] = b;
  }
  return [up, lo];
}

export function rsi(c: A, n: number): Line {
  const out: Line = new Array(c.length).fill(null);
  let g = 0, d = 0;
  for (let i = 1; i < c.length; i++) {
    const ch = c[i] - c[i - 1], up = Math.max(ch, 0), dn = Math.max(-ch, 0);
    if (i <= n) { g += up / n; d += dn / n; } else { g = (g * (n - 1) + up) / n; d = (d * (n - 1) + dn) / n; }
    if (i >= n) out[i] = d === 0 ? 100 : 100 - 100 / (1 + g / d);
  }
  return out;
}

export function atr(h: A, l: A, c: A, n: number): Line {
  const out: Line = new Array(c.length).fill(null);
  let a = 0;
  for (let i = 0; i < c.length; i++) {
    const tr = i === 0 ? h[0] - l[0] : Math.max(h[i] - l[i], Math.abs(h[i] - c[i - 1]), Math.abs(l[i] - c[i - 1]));
    a = i < n ? a + tr / n : (a * (n - 1) + tr) / n;
    if (i >= n - 1) out[i] = a;
  }
  return out;
}

/** How far a trade went for and against, in R, before it closed. */
export function excursion(d: Dataset, t: Trade): { mfe: number; mae: number } {
  let best = 0, worst = 0;
  for (let i = t.ei; i <= Math.min(t.xi, d.h.length - 1); i++) {
    const up = (t.dir > 0 ? d.h[i] - t.entry : t.entry - d.l[i]) / t.stop_dist;
    const dn = (t.dir > 0 ? d.l[i] - t.entry : t.entry - d.h[i]) / t.stop_dist;
    if (up > best) best = up;
    if (dn < worst) worst = dn;
  }
  return { mfe: best, mae: worst };
}

/** Drawdown from the running peak of an equity curve. */
export function drawdown(r: number[]): number[] {
  let peak = -Infinity;
  return r.map((x) => { peak = Math.max(peak, x); return x - peak; });
}
