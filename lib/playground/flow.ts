// Live order flow and order book, straight from the exchange's public feed to this browser. No key and no server
// of ours: the page opens a websocket to Binance for trades and the top of the book, and polls a deeper snapshot.
import type { Dataset } from "./types";

export type Level = [price: number, size: number];
export type Print = { t: number; p: number; q: number; s: 1 | -1 };
export type FpBar = { t: number; o: number; h: number; l: number; c: number; buy: number; sell: number; n: number; cells: Map<number, [bid: number, ask: number]> };
export type Snap = { t: number; mid: number; px: Float64Array; sz: Float32Array };
export type FlowState = {
  symbol: string; status: "off" | "connecting" | "live" | "paused" | "error"; error: string;
  bids: Level[]; asks: Level[]; deep: { bids: Level[]; asks: Level[]; t: number } | null;
  tape: Print[]; bars: FpBar[]; barMs: number; tick: number; heat: Snap[]; filled: number; since: number;
};

const REST = "https://data-api.binance.vision/api/v3", WS = "wss://data-stream.binance.vision/stream";
const TAPE = 80, BARS = 40, HEAT = 240, DEEP_MS = 3000;

/** A round price step near x: 1, 2 or 5 times a power of ten. */
export function nice(x: number) {
  const p = 10 ** Math.floor(Math.log10(x)), m = x / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}
const lv = (rows: [string, string][]): Level[] => rows.map(([p, q]) => [Number(p), Number(q)]);

// ---- what is read off a book: the same definitions as edgekit.orderflow ----
export const imbalance = (bids: Level[], asks: Level[], n = Infinity) => {
  let b = 0, a = 0;
  for (let i = 0; i < Math.min(n, bids.length); i++) b += bids[i][1];
  for (let i = 0; i < Math.min(n, asks.length); i++) a += asks[i][1];
  return a + b > 0 ? (b - a) / (a + b) : 0;
};
export const microprice = (bids: Level[], asks: Level[]) => {
  if (!bids.length || !asks.length) return NaN;
  const [b, qb] = bids[0], [a, qa] = asks[0];
  return qa + qb > 0 ? (a * qb + b * qa) / (qa + qb) : (a + b) / 2;
};
/** Walk one side with a market order worth `notional` in quote currency. */
export function slippage(levels: Level[], notional: number) {
  let left = notional, cost = 0, qty = 0;
  for (const [p, q] of levels) {
    const take = Math.min(q, left / p);
    cost += take * p; qty += take; left -= take * p;
    if (left <= 1e-9) break;
  }
  if (!levels.length || qty <= 0) return { bps: NaN, filled: 0 };
  return { bps: Math.abs(cost / qty / levels[0][0] - 1) * 1e4, filled: 1 - Math.max(0, left) / notional };
}
export function walls(levels: Level[], k = 3, ratio = 6) {
  if (levels.length < 10) return [];
  const sizes = levels.map((l) => l[1]).sort((a, b) => a - b), med = sizes[sizes.length >> 1] || 1e-12;
  return levels.filter((l) => l[1] >= ratio * med).sort((a, b) => b[1] - a[1]).slice(0, k);
}

/** Order flow that the loaded bars already carry: delta, CVD and how often price and CVD disagree. */
export function barFlow(d: Dataset, last = 200) {
  if (!d.bv) return null;
  const n = d.t.length, a = Math.max(0, n - last);
  let buy = 0, vol = 0, cvd = 0, up = 0, down = 0, hiC = -Infinity, loC = Infinity, hiV = -Infinity, loV = Infinity;
  const recent: number[] = [];
  for (let i = a; i < n; i++) {
    const dl = 2 * d.bv[i] - d.v[i];
    buy += d.bv[i]; vol += d.v[i]; cvd += dl;
    if (i - a >= 20) { if (d.c[i] > hiC && cvd <= hiV) down++; if (d.c[i] < loC && cvd >= loV) up++; }
    hiC = Math.max(hiC, d.c[i]); loC = Math.min(loC, d.c[i]); hiV = Math.max(hiV, cvd); loV = Math.min(loV, cvd);
    if (i >= n - 10) recent.push(dl);
  }
  return {
    bars: n - a, buy_share: vol > 0 ? Math.round((buy / vol) * 1e4) / 1e4 : 0.5, cvd: Math.round(cvd * 100) / 100, price_change: Math.round((d.c[n - 1] / d.c[a] - 1) * 1e4) / 1e4,
    highs_without_buying: down, lows_without_selling: up, last_10_deltas: recent.map((x) => Math.round(x * 100) / 100),
    trades_per_bar: d.n ? Math.round(Array.from(d.n.subarray(a)).reduce((s, x) => s + x, 0) / (n - a)) : null,
  };
}

/** One deep snapshot, summarised for the agent. */
export async function bookSummary(symbol: string, signal?: AbortSignal) {
  const r = await fetch(`${REST}/depth?symbol=${encodeURIComponent(symbol)}&limit=1000`, { signal });
  if (!r.ok) throw new Error(`Binance returned ${r.status} for the order book.`);
  const j = (await r.json()) as { bids: [string, string][]; asks: [string, string][] };
  const bids = lv(j.bids), asks = lv(j.asks), mid = (bids[0][0] + asks[0][0]) / 2, r4 = (x: number) => Math.round(x * 1e4) / 1e4;
  const within = (pct: number) => { const b = bids.filter((l) => l[0] >= mid * (1 - pct)), a = asks.filter((l) => l[0] <= mid * (1 + pct)); return { bid_size: r4(b.reduce((s, l) => s + l[1], 0)), ask_size: r4(a.reduce((s, l) => s + l[1], 0)), imbalance: r4(imbalance(b, a)) }; };
  return {
    mid, spread_bps: r4((asks[0][0] - bids[0][0]) / mid * 1e4), microprice: microprice(bids, asks),
    imbalance_top_10: r4(imbalance(bids, asks, 10)), imbalance_top_100: r4(imbalance(bids, asks, 100)),
    within_5_bps: within(0.0005), within_20_bps: within(0.002), book_reaches_bps: r4((asks[asks.length - 1][0] / mid - 1) * 1e4),
    buy_walls: walls(bids).map(([p, q]) => ({ price: p, size: q })), sell_walls: walls(asks).map(([p, q]) => ({ price: p, size: q })),
    market_buy_cost_bps: { "10k": r4(slippage(asks, 1e4).bps), "100k": r4(slippage(asks, 1e5).bps), "1m": r4(slippage(asks, 1e6).bps) },
  };
}

class Feed {
  state: FlowState = { symbol: "", status: "off", error: "", bids: [], asks: [], deep: null, tape: [], bars: [], barMs: 60_000, tick: 1, heat: [], filled: 0, since: 0 };
  private subs = new Set<() => void>();
  private ws: WebSocket | null = null;
  private poll: ReturnType<typeof setInterval> | null = null;
  private due = 0;
  private stop: AbortController | null = null;
  private retry = 0;
  private lastId = 0;
  private userTick = 0;

  subscribe = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  get = () => this.state;
  private set(p: Partial<FlowState>, now = false) {
    Object.assign(this.next, p);
    if (now) return this.flush();
    if (!this.due) this.due = window.setTimeout(this.flush, 160); // the feed sends ~20 messages a second: paint 6
  }
  private next: Partial<FlowState> = {};
  private flush = () => {
    clearTimeout(this.due); this.due = 0;
    this.state = { ...this.state, ...this.next }; this.next = {};
    this.subs.forEach((f) => f());
  };
  private cur<K extends keyof FlowState>(k: K): FlowState[K] { return (k in this.next ? this.next[k] : this.state[k]) as FlowState[K]; }

  open(symbol: string, barMs = this.state.barMs) {
    if (this.state.symbol === symbol && this.state.barMs === barMs && (this.state.status === "live" || this.state.status === "connecting")) return;
    this.close();
    this.userTick = this.state.symbol === symbol ? this.userTick : 0;
    this.state = { ...this.state, symbol, barMs, status: "connecting", error: "", bids: [], asks: [], deep: null, tape: [], bars: [], heat: [], filled: 0, since: Date.now() };
    this.subs.forEach((f) => f());
    this.stop = new AbortController();
    this.connect();
    void this.deep();
    this.poll = setInterval(() => void this.deep(), DEEP_MS);
    void this.backfill(this.stop.signal);
  }
  close(status: FlowState["status"] = "off") {
    this.stop?.abort(); this.stop = null; this.pending = null; this.lastId = 0;
    if (this.poll) clearInterval(this.poll);
    this.poll = null;
    const w = this.ws; this.ws = null;
    if (w) { w.onclose = w.onmessage = w.onerror = null; w.close(); }
    if (this.state.status !== "off") this.set({ status }, true);
  }
  pause() { this.close("paused"); }
  setTick(t: number) { this.userTick = t; this.set({ tick: t, bars: this.cur("bars").map((b) => rebucket(b, t)) }, true); }

  private connect() {
    const s = this.state.symbol.toLowerCase(), mine = this.stop;
    const w = new WebSocket(`${WS}?streams=${s}@depth20@100ms/${s}@aggTrade`);
    this.ws = w;
    w.onmessage = (e) => {
      const m = JSON.parse(e.data as string) as { stream: string; data: Record<string, unknown> };
      if (m.stream.endsWith("@aggTrade")) {
        const d = m.data as { a: number; p: string; q: string; T: number; m: boolean };
        this.trade({ t: d.T, p: Number(d.p), q: Number(d.q), s: d.m ? -1 : 1 }, d.a);
      } else {
        const d = m.data as { bids: [string, string][]; asks: [string, string][] };
        this.set({ bids: lv(d.bids), asks: lv(d.asks), status: "live" });
        this.retry = 0;
      }
    };
    w.onerror = () => { /* onclose follows */ };
    w.onclose = () => {
      if (this.stop !== mine || !mine) return;
      if (++this.retry > 5) return this.set({ status: "error", error: "The live feed keeps dropping. Check your connection, then press Resume." }, true);
      this.set({ status: "connecting" });
      setTimeout(() => { if (this.stop === mine) this.connect(); }, 800 * this.retry);
    };
  }

  private pending: { x: Print; id: number }[] | null = null; // live trades held back while the history downloads

  private trade(x: Print, id: number) {
    if (id <= this.lastId) return;
    this.lastId = id;
    this.set({ tape: [x, ...this.cur("tape")].slice(0, TAPE) });
    if (this.pending) this.pending.push({ x, id }); else this.add(x);
  }

  private add(x: Print) {
    const barMs = this.state.barMs, t0 = Math.floor(x.t / barMs) * barMs;
    let tick = this.cur("tick");
    if (!this.userTick && !this.cur("bars").length) tick = nice(x.p * 0.0002);
    const bars = this.cur("bars").slice();
    let b = bars[bars.length - 1];
    if (b && t0 < b.t) return;
    if (!b || b.t !== t0) { b = { t: t0, o: x.p, h: x.p, l: x.p, c: x.p, buy: 0, sell: 0, n: 0, cells: new Map() }; bars.push(b); if (bars.length > BARS) bars.shift(); }
    else b = bars[bars.length - 1] = { ...b, cells: b.cells };
    b.h = Math.max(b.h, x.p); b.l = Math.min(b.l, x.p); b.c = x.p; b.n++;
    if (x.s > 0) b.buy += x.q; else b.sell += x.q;
    const key = Math.floor(x.p / tick + 1e-9) * tick, cell = b.cells.get(key) ?? [0, 0];
    b.cells.set(key, x.s > 0 ? [cell[0], cell[1] + x.q] : [cell[0] + x.q, cell[1]]);
    this.set({ bars, tick });
  }

  /** The last few bars of trades, so the footprint is not empty when the panel opens. */
  private async backfill(signal: AbortSignal) {
    const sym = encodeURIComponent(this.state.symbol), barMs = this.state.barMs, now = Date.now();
    const from = Math.floor(now / barMs) * barMs - 7 * barMs;
    type Row = { a: number; p: string; q: string; T: number; m: boolean };
    const all: Row[] = [];
    this.pending = [];
    try {
      let rows = (await (await fetch(`${REST}/aggTrades?symbol=${sym}&startTime=${from}&endTime=${Math.min(now, from + 3_599_000)}&limit=1000`, { signal })).json()) as Row[];
      for (let page = 0; Array.isArray(rows) && rows.length && page < 40; page++) {
        all.push(...rows);
        this.set({ filled: Math.min(0.99, (rows[rows.length - 1].T - from) / Math.max(1, now - from)) });
        if (rows.length < 1000) break;
        rows = (await (await fetch(`${REST}/aggTrades?symbol=${sym}&fromId=${rows[rows.length - 1].a + 1}&limit=1000`, { signal })).json()) as Row[];
      }
    } catch { /* show what the live feed gives */ }
    if (signal.aborted) return;
    const held = this.pending ?? [], lastHist = all.length ? all[all.length - 1].a : 0;
    this.pending = null;
    for (const r of all) this.add({ t: r.T, p: Number(r.p), q: Number(r.q), s: r.m ? -1 : 1 });
    for (const h of held) if (h.id > lastHist) this.add(h.x);
    this.lastId = Math.max(this.lastId, lastHist);
    this.set({ filled: 1 }, true);
  }

  private async deep() {
    const mine = this.stop;
    if (!mine || document.hidden) return;
    try {
      const r = await fetch(`${REST}/depth?symbol=${encodeURIComponent(this.state.symbol)}&limit=1000`, { signal: mine.signal });
      if (!r.ok) { if (r.status === 400) this.set({ status: "error", error: `Binance has no order book for ${this.state.symbol}.` }, true); return; }
      const j = (await r.json()) as { bids: [string, string][]; asks: [string, string][] };
      if (this.stop !== mine) return;
      const bids = lv(j.bids), asks = lv(j.asks), mid = (bids[0][0] + asks[0][0]) / 2;
      const step = nice(mid * 0.00004), cells = new Map<number, number>();
      for (const [p, q] of bids) { const k = Math.floor(p / step) * step; cells.set(k, (cells.get(k) ?? 0) + q); }
      for (const [p, q] of asks) { const k = Math.floor(p / step) * step; cells.set(k, (cells.get(k) ?? 0) + q); }
      const px = Float64Array.from(cells.keys()), sz = Float32Array.from(cells.values());
      this.set({ deep: { bids, asks, t: Date.now() }, heat: [...this.cur("heat"), { t: Date.now(), mid, px, sz }].slice(-HEAT) });
    } catch { /* the next poll tries again */ }
  }
}

function rebucket(b: FpBar, tick: number): FpBar {
  const cells = new Map<number, [number, number]>();
  for (const [p, [bid, ask]] of b.cells) { const k = Math.floor(p / tick + 1e-9) * tick, c = cells.get(k) ?? [0, 0]; cells.set(k, [c[0] + bid, c[1] + ask]); }
  return { ...b, cells };
}
export const feed = new Feed();
