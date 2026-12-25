import type { Gate, Run } from "./types";

// Small SVG plots as strings, so the page and the saved HTML report draw from the same code.
// Inputs are numbers only; any text that came from a person or a model is escaped by the caller.
const f = (x: number) => (Number.isFinite(x) ? x.toFixed(1) : "0");
const open = (w: number, h: number, label: string) =>
  `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${label}" style="display:block;font:10px var(--font-mono,ui-monospace,monospace)">`;

export function equitySvg(series: { t: number[]; r: number[]; color: string }[], w = 640, h = 170): string {
  const all = series.filter((s) => s.r.length > 1);
  if (!all.length) return "";
  const t0 = Math.min(...all.map((s) => s.t[0])), t1 = Math.max(...all.map((s) => s.t[s.t.length - 1]));
  let lo = 0, hi = 0;
  for (const s of all) for (const v of s.r) { if (v < lo) lo = v; if (v > hi) hi = v; }
  if (hi - lo < 1e-9) hi = lo + 1;
  const L = 44, B = 18, T = 8;
  const x = (t: number) => L + ((t - t0) / Math.max(t1 - t0, 1)) * (w - L - 6), y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (h - B - T);
  const raw = (hi - lo) / 4, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map((k) => k * mag).find((k) => k >= raw)!;
  let g = open(w, h, "Cumulative result in R over time");
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) {
    g += `<line x1="${L}" x2="${w - 6}" y1="${f(y(v))}" y2="${f(y(v))}" stroke="var(--border${Math.abs(v) < 1e-9 ? "-strong" : ""})"/>` +
      `<text x="${L - 6}" y="${f(y(v) + 3)}" text-anchor="end" fill="var(--muted)">${Number(v.toPrecision(3))}R</text>`;
  }
  const y0 = new Date(t0 * 1000).getUTCFullYear(), y1 = new Date(t1 * 1000).getUTCFullYear(), every = Math.max(1, Math.ceil((y1 - y0) / 8));
  for (let yr = y0 + 1; yr <= y1; yr += every) g += `<text x="${f(x(Date.UTC(yr, 0, 1) / 1000))}" y="${h - 4}" fill="var(--muted)">${yr}</text>`;
  for (const s of all) {
    const k = Math.max(1, Math.floor(s.r.length / 900));
    const pts = s.r.map((v, i) => [s.t[i], v] as const).filter((_, i) => i % k === 0 || i === s.r.length - 1);
    g += `<path d="M${pts.map(([t, v]) => `${f(x(t))} ${f(y(v))}`).join("L")}" fill="none" stroke="${s.color}" stroke-width="1.6" stroke-linejoin="round"/>`;
  }
  return g + "</svg>";
}

export function barsSvg(rows: { label: string; v: number }[], w = 320, h = 84): string {
  if (!rows.length) return "";
  const lo = Math.min(0, ...rows.map((r) => r.v)), hi = Math.max(0, ...rows.map((r) => r.v)), span = hi - lo || 1;
  const y = (v: number) => 12 + (1 - (v - lo) / span) * (h - 38), bw = w / rows.length;
  let g = open(w, h, "Result in R per period");
  rows.forEach((r, i) => {
    const a = y(Math.max(r.v, 0)), b = y(Math.min(r.v, 0)), cx = i * bw + bw / 2;
    g += `<rect x="${f(i * bw + bw * 0.14)}" y="${f(a)}" width="${f(bw * 0.72)}" height="${f(Math.max(b - a, 1))}" rx="1.5" fill="var(${r.v >= 0 ? "--accent" : "--danger"})" opacity=".8"/>` +
      `<text x="${f(cx)}" y="${f(r.v >= 0 ? a - 3 : b + 10)}" text-anchor="middle" fill="var(--fg-soft)">${r.v >= 0 ? "+" : "−"}${Math.abs(r.v).toFixed(Math.abs(r.v) < 10 ? 1 : 0)}</text>` +
      `<text x="${f(cx)}" y="${h - 3}" text-anchor="middle" fill="var(--muted)">${r.label}</text>`;
  });
  return g + `<line x1="0" x2="${w}" y1="${f(y(0))}" y2="${f(y(0))}" stroke="var(--border-strong)"/></svg>`;
}

/** Where the real result sits inside what shuffled markets produced. */
export function histSvg(null_: number[], real: number, w = 320, h = 84): string {
  if (null_.length < 5) return "";
  const lo = Math.min(real, ...null_), hi = Math.max(real, ...null_), n = 28, span = (hi - lo) || 1;
  const bins = new Array(n).fill(0);
  null_.forEach((v) => bins[Math.min(n - 1, Math.floor(((v - lo) / span) * n))]++);
  const top = Math.max(...bins), bw = (w - 4) / n, x = 2 + ((real - lo) / span) * (w - 4), right = x > w * 0.7;
  let g = open(w, h, "Results on shuffled markets, with the real result marked");
  bins.forEach((b, i) => { if (b) g += `<rect x="${f(2 + i * bw + 0.5)}" width="${f(bw - 1)}" y="${f(h - 14 - (b / top) * (h - 32))}" height="${f((b / top) * (h - 32))}" fill="var(--muted)" opacity=".45"/>`; });
  return g + `<line x1="${f(x)}" x2="${f(x)}" y1="6" y2="${h - 14}" stroke="var(--accent)" stroke-width="2"/>` +
    `<text x="${f(right ? x - 5 : x + 5)}" y="13" text-anchor="${right ? "end" : "start"}" fill="var(--accent)">real</text>` +
    `<text x="2" y="${h - 3}" fill="var(--muted)">${lo.toFixed(span < 5 ? 2 : 0)}R</text><text x="${w - 2}" y="${h - 3}" text-anchor="end" fill="var(--muted)">${hi.toFixed(span < 5 ? 2 : 0)}R</text></svg>`;
}

export function gateSvg(g: Gate): string {
  const d = g.data as Record<string, never>;
  if (g.id === "costs" && d.rows) return barsSvg((d.rows as { mult: number; total: number }[]).map((r) => ({ label: `${r.mult}x cost`, v: r.total })));
  if (g.id === "consistency" && d.blocks) return barsSvg((d.blocks as { from: string; r: number }[]).map((b) => ({ label: b.from.slice(2, 7), v: b.r })));
  if ((g.id === "permutation" || g.id === "random") && d.null) return histSvg(d.null, d.real);
  if (g.id === "transfer" && (d.rows as unknown[])?.length) return barsSvg((d.rows as { symbol: string; total: number }[]).map((r) => ({ label: r.symbol.replace("USDT", ""), v: r.total })));
  if (g.id === "plateau" && (d.points as unknown[])?.length) {
    const pts = [...(d.points as { sharpe: number }[])].map((p) => p.sharpe).sort((a, b) => a - b), base = d.base as number;
    const w = 320, h = 60, lo = Math.min(0, base, pts[0]), hi = Math.max(base, pts[pts.length - 1], 0.1), x = (v: number) => 8 + ((v - lo) / (hi - lo)) * (w - 16);
    return open(w, h, "Sharpe of neighbouring settings, with the chosen one marked") + `<line x1="8" x2="${w - 8}" y1="30" y2="30" stroke="var(--border-strong)"/>` +
      pts.map((p) => `<circle cx="${f(x(p))}" cy="30" r="4" fill="var(--muted)" opacity=".5"/>`).join("") +
      `<circle cx="${f(x(base))}" cy="30" r="5" fill="none" stroke="var(--accent)" stroke-width="2"/><text x="${f(Math.min(Math.max(x(base), 24), w - 24))}" y="15" text-anchor="middle" fill="var(--accent)">chosen</text>` +
      `<text x="${f(x(0))}" y="52" text-anchor="middle" fill="var(--muted)">0</text><text x="${w - 8}" y="52" text-anchor="end" fill="var(--muted)">Sharpe ${hi.toFixed(1)}</text></svg>`;
  }
  return "";
}

/** Percentile bands of simulated futures, with the middle path drawn through them. */
export function fanSvg(steps: number[], b: { p5: number[]; p25: number[]; p50: number[]; p75: number[]; p95: number[] }, w = 640, h = 190): string {
  if (steps.length < 2) return "";
  const lo = Math.min(0, ...b.p5), hi = Math.max(0, ...b.p95), span = hi - lo || 1, L = 44, B = 18, T = 8, n = steps[steps.length - 1];
  const x = (s: number) => L + (s / n) * (w - L - 6), y = (v: number) => T + (1 - (v - lo) / span) * (h - B - T);
  const area = (a: number[], c: number[]) => `M${L} ${f(y(0))}L${steps.map((s, i) => `${f(x(s))} ${f(y(a[i]))}`).join("L")}L${[...steps].reverse().map((s, i) => `${f(x(s))} ${f(y(c[steps.length - 1 - i]))}`).join("L")}L${L} ${f(y(0))}Z`;
  const raw = span / 4, mag = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 5, 10].map((k) => k * mag).find((k) => k >= raw)!;
  let g = open(w, h, "Range of simulated outcomes in R by number of trades");
  for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) {
    g += `<line x1="${L}" x2="${w - 6}" y1="${f(y(v))}" y2="${f(y(v))}" stroke="var(--border${Math.abs(v) < 1e-9 ? "-strong" : ""})"/><text x="${L - 6}" y="${f(y(v) + 3)}" text-anchor="end" fill="var(--muted)">${Number(v.toPrecision(3))}R</text>`;
  }
  g += `<path d="${area(b.p95, b.p5)}" fill="var(--accent)" opacity=".12"/><path d="${area(b.p75, b.p25)}" fill="var(--accent)" opacity=".22"/>` +
    `<path d="M${L} ${f(y(0))}L${steps.map((s, i) => `${f(x(s))} ${f(y(b.p50[i]))}`).join("L")}" fill="none" stroke="var(--accent)" stroke-width="1.8"/>` +
    `<text x="${L}" y="${h - 4}" fill="var(--muted)">now</text><text x="${w - 6}" y="${h - 4}" text-anchor="end" fill="var(--muted)">${n} trades</text>`;
  return g + "</svg>";
}

/** One number against a swept setting: a flat top is a plateau, a spike is luck. */
export function sweepSvg(rows: { x: number; y: number; n: number }[], chosen: number | null, label: string, w = 640, h = 170): string {
  if (rows.length < 2) return "";
  const xs = rows.map((r) => r.x), lo = Math.min(0, ...rows.map((r) => r.y)), hi = Math.max(0.1, ...rows.map((r) => r.y)), L = 44, B = 20, T = 12;
  const x0 = Math.min(...xs), x1 = Math.max(...xs), x = (v: number) => L + ((v - x0) / (x1 - x0 || 1)) * (w - L - 12), y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (h - B - T);
  let g = open(w, h, `${label} across the swept values`) + `<line x1="${L}" x2="${w - 6}" y1="${f(y(0))}" y2="${f(y(0))}" stroke="var(--border-strong)"/>` +
    `<text x="${L - 6}" y="${f(y(hi) + 3)}" text-anchor="end" fill="var(--muted)">${hi.toFixed(2)}</text><text x="${L - 6}" y="${f(y(0) + 3)}" text-anchor="end" fill="var(--muted)">0</text>`;
  if (lo < 0) g += `<text x="${L - 6}" y="${f(y(lo) + 3)}" text-anchor="end" fill="var(--muted)">${lo.toFixed(2)}</text>`;
  g += `<path d="M${rows.map((r) => `${f(x(r.x))} ${f(y(r.y))}`).join("L")}" fill="none" stroke="var(--muted)" stroke-width="1.2"/>`;
  for (const r of rows) {
    const on = chosen !== null && Math.abs(r.x - chosen) < 1e-9;
    g += `<circle cx="${f(x(r.x))}" cy="${f(y(r.y))}" r="${on ? 5 : 3.5}" fill="${on ? "none" : r.y > 0 ? "var(--accent)" : "var(--danger)"}" stroke="${on ? "var(--accent)" : "none"}" stroke-width="2"/>` +
      `<text x="${f(x(r.x))}" y="${h - 5}" text-anchor="middle" fill="var(--${on ? "accent" : "muted"})">${Number(r.x.toPrecision(4))}</text>`;
  }
  return g + "</svg>";
}

/** Result by calendar month, from the daily equity curve. */
export function monthGrid(eq: { t: number[]; r: number[] }): { year: number; months: (number | null)[]; total: number }[] {
  const by = new Map<number, (number | null)[]>();
  for (let i = 0; i < eq.t.length; i++) {
    const d = new Date(eq.t[i] * 1000), y = d.getUTCFullYear(), m = d.getUTCMonth(), row = by.get(y) ?? new Array(12).fill(null);
    row[m] = (row[m] ?? 0) + (eq.r[i] - (i ? eq.r[i - 1] : 0));
    by.set(y, row);
  }
  return [...by].sort((a, b) => a[0] - b[0]).map(([year, months]) => ({ year, months, total: months.reduce((a: number, b) => a + (b ?? 0), 0) }));
}

export function runEquity(r: Run) { return equitySvg([{ ...r.backtest.equity, color: "var(--accent)" }]); }
