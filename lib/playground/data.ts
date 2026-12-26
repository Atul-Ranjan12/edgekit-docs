import { db } from "./db";
import type { Dataset, Market } from "./types";
import { hash } from "./util";

const H = 3_600_000;
export const TIMEFRAMES: Record<string, number> = {
  "1m": H / 60, "5m": H / 12, "15m": H / 4, "30m": H / 2, "1h": H, "2h": 2 * H, "4h": 4 * H, "6h": 6 * H, "8h": 8 * H, "12h": 12 * H, "1d": 24 * H,
};
export const SYMBOLS = [
  "BTCUSDT", "ETHUSDT", "BNBUSDT", "SOLUSDT", "XRPUSDT", "ADAUSDT", "DOGEUSDT", "LTCUSDT", "LINKUSDT", "AVAXUSDT",
  "DOTUSDT", "TRXUSDT", "BCHUSDT", "ATOMUSDT", "UNIUSDT", "XLMUSDT", "ETCUSDT", "NEARUSDT", "FILUSDT", "AAVEUSDT",
];
export const PEERS = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT", "XRPUSDT"];
const MAX_BARS = 150_000;
const API = "https://data-api.binance.vision/api/v3/klines"; // public market data: no key, CORS open

type Row = [number, string, string, string, string, string, ...unknown[]];

async function page(symbol: string, tf: string, start: number, end: number, signal?: AbortSignal): Promise<Row[]> {
  const url = `${API}?symbol=${encodeURIComponent(symbol)}&interval=${tf}&startTime=${start}&endTime=${end}&limit=1000`;
  for (let attempt = 0; ; attempt++) {
    let r: Response;
    try {
      r = await fetch(url, { signal });
    } catch (e) {
      if (signal?.aborted) throw e;
      // Binance leaves the CORS header off its errors, so an unknown symbol looks like a network failure.
      // Asking for one that certainly exists tells the two apart.
      if (attempt === 0 && symbol !== "BTCUSDT" && (await fetch(`${API}?symbol=BTCUSDT&interval=1d&limit=1`, { signal }).then((x) => x.ok, () => false))) {
        throw new Error(`Binance does not list ${symbol}, or not for these dates.`);
      }
      if (attempt >= 3) throw new Error("Could not reach Binance. Check your connection, or load a CSV instead.");
      await new Promise((ok) => setTimeout(ok, 600 * 2 ** attempt));
      continue;
    }
    if (r.ok) return r.json();
    if (r.status === 400) throw new Error(`Binance does not list ${symbol}.`);
    if (attempt >= 4 || (r.status !== 429 && r.status < 500)) throw new Error(`Binance returned ${r.status}. Try again shortly.`);
    await new Promise((ok) => setTimeout(ok, 1500 * 2 ** attempt));
  }
}

async function range(symbol: string, tf: string, from: number, to: number, onProgress?: (p: number) => void, signal?: AbortSignal) {
  const span = TIMEFRAMES[tf] * 1000;
  const starts: number[] = [];
  for (let s = from; s < to; s += span) starts.push(s);
  const out: Row[][] = new Array(starts.length);
  let next = 0, done = 0;
  await Promise.all(Array.from({ length: Math.min(6, starts.length) }, async () => {
    while (next < starts.length) {
      const i = next++;
      out[i] = await page(symbol, tf, starts[i], Math.min(starts[i] + span, to) - 1, signal);
      onProgress?.(++done / starts.length);
    }
  }));
  return out.flat();
}

function finish(base: Pick<Dataset, "source" | "symbol" | "tf" | "stepMs" | "requestedFrom">, cols: number[][]): Dataset {
  const order = cols[0].map((_, i) => i).sort((a, b) => cols[0][a] - cols[0][b]);
  const keep = order.filter((i, k) =>
    (k === 0 || cols[0][i] !== cols[0][order[k - 1]]) && [1, 2, 3, 4].every((j) => cols[j][i] > 0) && cols[2][i] >= cols[3][i]);
  const pick = (j: number) => Float64Array.from(keep, (i) => cols[j][i]);
  const [t, o, h, l, c, v] = [0, 1, 2, 3, 4, 5].map(pick);
  const flow = cols.length >= 8 && cols[6].length === cols[0].length ? { bv: pick(6), n: pick(7) } : {};
  let gaps = 0;
  if (base.source === "binance") for (let i = 1; i < t.length; i++) gaps += Math.max(0, Math.round((t[i] - t[i - 1]) / base.stepMs) - 1);
  return {
    ...base, key: `${base.source}:${base.symbol}:${base.tf}`, t, o, h, l, c, v, ...flow, gaps, fetchedAt: Date.now(),
    hash: hash(`${t.length}|${t[0]}|${t[t.length - 1]}|${Array.from(c.filter((_, i) => i % 97 === 0)).join()}`),
  };
}

/** Load a Binance market, reusing whatever this browser already has and fetching only what is missing. */
export async function loadBinance(m: Market, onProgress?: (p: number) => void, signal?: AbortSignal): Promise<Dataset> {
  const step = TIMEFRAMES[m.tf];
  const now = Math.floor(Date.now() / step) * step; // the current bar is still forming, so it is excluded
  const from = Math.max(Math.ceil(m.since / step) * step, now - MAX_BARS * step);
  const cached = await db.get<Dataset>("datasets", `binance:${m.symbol}:${m.tf}`);
  const old = cached?.bv && cached.n ? cached : undefined; // a copy saved before order flow was kept is fetched again
  // a kline row: 0 open time, 1-4 OHLC, 5 volume, 8 number of trades, 9 taker-buy volume
  const cols: number[][] = [[], [], [], [], [], [], [], []], FROM = [0, 1, 2, 3, 4, 5, 9, 8];
  const add = (rows: Row[]) => rows.forEach((r) => { for (let j = 0; j < 8; j++) cols[j].push(Number(r[FROM[j]]) || 0); });
  if (old && old.t.length) {
    if (from < old.requestedFrom) add(await range(m.symbol, m.tf, from, old.requestedFrom, onProgress, signal));
    [old.t, old.o, old.h, old.l, old.c, old.v, old.bv!, old.n!].forEach((a, j) => { for (const x of a) cols[j].push(x); });
    const tail = old.t[old.t.length - 1] + step;
    if (tail < now) add(await range(m.symbol, m.tf, tail, now, onProgress, signal));
  } else {
    add(await range(m.symbol, m.tf, from, now, onProgress, signal));
  }
  if (!cols[0].length) throw new Error(`No ${m.tf} bars for ${m.symbol} since that date.`);
  const full = finish({ source: "binance", symbol: m.symbol, tf: m.tf, stepMs: step, requestedFrom: Math.min(from, old?.requestedFrom ?? from) }, cols);
  await db.put("datasets", full);
  return slice(full, full.t.findIndex((t) => t >= from), full.t.length);
}

// ---- stocks, ETFs, forex and metals: Twelve Data, with the person's own (free) key ----
const TD: Record<string, string> = { "15m": "15min", "30m": "30min", "1h": "1h", "2h": "2h", "4h": "4h", "8h": "8h", "1d": "1day" };
export const STOCK_TFS = Object.keys(TD);
export const STOCK_IDEAS = ["SPY", "QQQ", "AAPL", "MSFT", "NVDA", "TSLA", "AMZN", "GOOGL", "META", "GLD", "EUR/USD", "GBP/USD", "USD/JPY", "XAU/USD"];
export const STOCK_PEERS = ["SPY", "QQQ", "AAPL", "MSFT"];

export async function loadTwelve(m: Market, key: string, onProgress?: (p: number) => void, signal?: AbortSignal): Promise<Dataset> {
  const interval = TD[m.tf];
  if (!interval) throw new Error(`${m.tf} bars are not available for this market. Use ${STOCK_TFS.join(", ")}.`);
  if (!key) throw new Error("Stocks and forex need a Twelve Data key. Add a free one under AI & keys.");
  const id = `twelvedata:${m.symbol}:${m.tf}`, old = await db.get<Dataset>("datasets", id);
  if (old && old.requestedFrom <= m.since && Date.now() - old.fetchedAt < 12 * H) return slice(old, Math.max(0, old.t.findIndex((t) => t >= m.since)), old.t.length);
  const cols: number[][] = [[], [], [], [], [], []], dayBars = m.tf === "1d";
  let end = "", pages = 0;
  for (; pages < 6; pages++) { // 5,000 bars a request, newest first; the free plan allows 8 requests a minute
    const u = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(m.symbol)}&interval=${interval}&outputsize=5000&timezone=UTC&start_date=${new Date(m.since).toISOString().slice(0, 10)}${end ? `&end_date=${encodeURIComponent(end)}` : ""}&apikey=${encodeURIComponent(key)}`;
    const r = await fetch(u, { signal });
    const j = (await r.json()) as { status?: string; message?: string; code?: number; values?: Record<string, string>[] };
    if (j.status === "error" || !r.ok) {
      if (pages && j.code === 429) break; // out of requests for this minute: keep what arrived
      throw new Error(j.code === 401 ? "Twelve Data rejected the key." : j.code === 429 ? "Twelve Data is rate limiting this key. Wait a minute and try again." : `Twelve Data: ${j.message ?? r.status}`);
    }
    const rows = j.values ?? [];
    for (const v of rows) {
      const t = Date.parse(v.datetime.length <= 10 ? `${v.datetime}T00:00:00Z` : `${v.datetime.replace(" ", "T")}Z`);
      if (!Number.isFinite(t)) continue;
      cols[0].push(t); cols[1].push(Number(v.open)); cols[2].push(Number(v.high)); cols[3].push(Number(v.low)); cols[4].push(Number(v.close)); cols[5].push(Number(v.volume) || 0);
    }
    onProgress?.(Math.min(0.95, (pages + 1) / 3));
    if (rows.length < 5000 || dayBars) break;
    end = rows[rows.length - 1].datetime; // the oldest bar of this page
    if (Date.parse(end.replace(" ", "T") + "Z") <= m.since) break;
  }
  if (!cols[0].length) throw new Error(`No ${m.tf} bars for ${m.symbol}. Check the symbol: stocks look like AAPL, forex like EUR/USD.`);
  const full = finish({ source: "twelvedata", symbol: m.symbol, tf: m.tf, stepMs: TIMEFRAMES[m.tf], requestedFrom: m.since }, cols);
  await db.put("datasets", full);
  return full;
}

export function slice(d: Dataset, a: number, b: number): Dataset {
  if (a <= 0 && b >= d.t.length) return d;
  const f = (x: Float64Array) => x.slice(Math.max(a, 0), b);
  // A later start is a different set of bars, so it needs its own fingerprint: the engine caches bars by it, and
  // two windows of equal length would otherwise be served each other's results.
  const id = a > 0 && a < d.t.length ? { hash: hash(d.hash + "|" + d.t[a]) } : {};
  return { ...d, ...id, t: f(d.t), o: f(d.o), h: f(d.h), l: f(d.l), c: f(d.c), v: f(d.v), ...(d.bv && d.n ? { bv: f(d.bv), n: f(d.n) } : {}) };
}

/** Parse an OHLC(V) CSV: header names or Binance's headerless export; epoch s/ms/us or dates (UTC). */
export function parseCsv(text: string, name: string): Dataset {
  const body = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const lines = body.split(/\r?\n/).filter((x) => x.trim());
  if (lines.length < 3) throw new Error("That file has no rows.");
  const sep = [",", ";", "\t"].reduce((a, b) => (lines[0].split(b).length > lines[0].split(a).length ? b : a));
  const split = (x: string) => x.split(sep).map((y) => y.trim().replace(/^"|"$/g, ""));
  const head = split(lines[0]).map((x) => x.toLowerCase());
  const headerless = head.every((x) => x !== "" && Number.isFinite(Number(x)));
  const find = (...names: string[]) => head.findIndex((x) => names.some((n) => x === n || x.replace(/[^a-z]/g, "") === n));
  const ix = headerless ? [0, 1, 2, 3, 4, 5]
    : [find("time", "timestamp", "date", "datetime", "opentime", "unix", "timeutc"), find("open", "o"), find("high", "h"),
       find("low", "l"), find("close", "c"), find("volume", "vol", "v", "tickvolume")];
  if (ix.slice(0, 5).some((i) => i < 0)) throw new Error("The CSV needs time, open, high, low and close columns.");
  const clock = headerless ? -1 : head.indexOf("time");
  const joined = clock >= 0 && head.includes("date") ? [head.indexOf("date"), clock] : null;
  const when = (row: string[]) => {
    const s = (joined ? `${row[joined[0]]} ${row[joined[1]]}` : row[ix[0]]) ?? "";
    const n = Number(s);
    if (s !== "" && Number.isFinite(n) && n > 1e8) return n > 1e14 ? n / 1000 : n > 1e11 ? n : n * 1000;
    const iso = s.replace(/^(\d{4})[./](\d\d)[./](\d\d)/, "$1-$2-$3").replace(" ", "T");
    return Date.parse(iso.length <= 10 || /[zZ]|[+-]\d\d:?\d\d$/.test(iso.slice(10)) ? iso : iso + "Z");
  };
  // order flow, when the file has it: a buy-volume column, or Binance's own kline export (taker-buy volume is column 10)
  const width = split(lines[0]).length;
  const buyIx = headerless ? (width >= 10 ? 9 : -1) : find("buyvolume", "takerbuyvolume", "takerbuybasevolume", "takerbuybaseassetvolume", "bidvolume", "buyvol");
  const cntIx = headerless ? (width >= 10 ? 8 : -1) : find("trades", "numberoftrades", "numtrades", "count", "tickcount");
  const cols: number[][] = buyIx >= 0 && ix[5] >= 0 ? [[], [], [], [], [], [], [], []] : [[], [], [], [], [], []];
  for (const line of headerless ? lines : lines.slice(1)) {
    const row = split(line);
    const vals = [when(row), ...ix.slice(1).map((i) => (i < 0 ? 0 : Number(row[i])))];
    if (cols.length === 8) vals.push(Number(row[buyIx]), cntIx >= 0 ? Number(row[cntIx]) : 0);
    if (vals.slice(0, 5).every(Number.isFinite)) vals.forEach((x, j) => cols[j].push(Number.isFinite(x) ? x : 0));
  }
  if (cols[0].length < 300) throw new Error(`Only ${cols[0].length} readable rows. At least 300 bars are needed.`);
  const t = [...cols[0]].sort((a, b) => a - b);
  const steps = t.slice(1).map((x, i) => x - t[i]).filter((x) => x > 0).sort((a, b) => a - b);
  const step = steps[steps.length >> 1];
  const tf = Object.entries(TIMEFRAMES).find(([, ms]) => ms === step)?.[0] ?? `${Math.round(step / 60_000)}m`;
  const symbol = name.replace(/\.[^.]+$/, "").slice(0, 40);
  return finish({ source: "csv", symbol, tf, stepMs: step, requestedFrom: t[0] }, cols);
}

/**
 * Where the sealed period begins. One calendar date covers every market, so switching coins or
 * timeframes cannot leak it. Short or old files that the date does not fit seal their last 20%.
 */
export function sealIndex(d: Dataset, sealDate: number): number {
  const n = d.t.length;
  let i = d.t.findIndex((t) => t >= sealDate);
  if (i < 0) i = n;
  const f = i / n;
  // The fallback is only for files the date does not fit at all. A date that lands early in the loaded
  // bars (a short timeframe, a late start) still seals from that date: moving it would open the sealed year.
  return i >= 400 && f <= 0.95 ? i : Math.floor(n * 0.8);
}
