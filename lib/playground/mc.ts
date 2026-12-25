// Monte Carlo over a run's trades. Resampling is in blocks by default: trend trades come in
// streaks, and shuffling them one by one understates the drawdowns that streaks produce.
export type McInput = { r: number[]; horizon: number; paths: number; block: number; risk: number; haircut: number; ddLimit: number; target: number; seed?: number };
export type McResult = {
  steps: number[]; bands: { p5: number[]; p25: number[]; p50: number[]; p75: number[]; p95: number[] };
  finals: number[]; final: { p5: number; p50: number; p95: number }; lossProb: number;
  ddR: { p50: number; p95: number }; ddPct: { p50: number; p95: number }; breach: number; pass: number; neither: number;
  growth: { p5: number; p50: number; p95: number };
};

function rng(seed: number) { // mulberry32: small and repeatable, so the same inputs draw the same fan
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const q = (sorted: number[], p: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(p * (sorted.length - 1))))];

export function monteCarlo(m: McInput): McResult | null {
  const n = m.r.length;
  if (n < 10) return null;
  const mean = m.r.reduce((a, b) => a + b, 0) / n;
  const r = m.r.map((x) => x - mean * (1 - m.haircut)); // a haircut removes part of the average edge, not the spread
  const rand = rng(m.seed ?? 7), H = Math.max(5, Math.round(m.horizon)), B = Math.max(1, Math.round(m.block));
  const marks = Array.from({ length: Math.min(H, 80) }, (_, i) => Math.round(((i + 1) * H) / Math.min(H, 80)) - 1);
  const cols = marks.map(() => [] as number[]);
  const finals: number[] = [], ddR: number[] = [], ddPct: number[] = [], growth: number[] = [];
  let breach = 0, pass = 0;
  for (let p = 0; p < m.paths; p++) {
    let cum = 0, peak = 0, dd = 0, eq = 1, epeak = 1, edd = 0, done = 0, mi = 0;
    for (let i = 0; i < H;) {
      const start = Math.floor(rand() * n);
      for (let k = 0; k < B && i < H; k++, i++) {
        const x = r[(start + k) % n];
        cum += x; if (cum > peak) peak = cum; if (peak - cum > dd) dd = peak - cum;
        eq *= Math.max(0, 1 + m.risk * x); if (eq > epeak) epeak = eq; if (1 - eq / epeak > edd) edd = 1 - eq / epeak;
        if (!done) { if (eq <= 1 - m.ddLimit) done = -1; else if (eq >= 1 + m.target) done = 1; }
        if (i === marks[mi]) cols[mi++].push(cum);
      }
    }
    finals.push(cum); ddR.push(dd); ddPct.push(edd); growth.push(eq - 1);
    if (done < 0) breach++; else if (done > 0) pass++;
  }
  const s = (a: number[]) => [...a].sort((x, y) => x - y);
  const sorted = cols.map(s), F = s(finals), D = s(ddR), E = s(ddPct), G = s(growth);
  const band = (p: number) => sorted.map((c) => q(c, p));
  return {
    steps: marks.map((x) => x + 1), bands: { p5: band(0.05), p25: band(0.25), p50: band(0.5), p75: band(0.75), p95: band(0.95) },
    finals: F, final: { p5: q(F, 0.05), p50: q(F, 0.5), p95: q(F, 0.95) }, lossProb: F.filter((x) => x < 0).length / F.length,
    ddR: { p50: q(D, 0.5), p95: q(D, 0.95) }, ddPct: { p50: q(E, 0.5), p95: q(E, 0.95) },
    breach: breach / m.paths, pass: pass / m.paths, neither: 1 - (breach + pass) / m.paths, growth: { p5: q(G, 0.05), p50: q(G, 0.5), p95: q(G, 0.95) },
  };
}
