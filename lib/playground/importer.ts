// Reads the market files people really have: bar exports from MetaTrader, cTrader, TradingView, Yahoo, Dukascopy,
// NinjaTrader, Stooq, Kraken and Binance, trade and tick files, and order-book recordings. It has no imports and
// touches no browser API beyond TextDecoder and Intl, so the same code runs in a worker and under plain node.
//
// Two steps. sniff() looks at the start (and end) of a file and proposes a Plan: the delimiter, which column is
// what, how dates are written. Importer then streams the whole file through that plan, a chunk at a time, so a
// file of hundreds of megabytes never sits in memory as text.

export type Kind = "bars" | "trades" | "quotes" | "book" | "updates" | "bands";
export type Role =
  | "skip" | "time" | "date" | "clock" | "open" | "high" | "low" | "close" | "volume" | "tickvol" | "buy" | "sell" | "delta" | "trades"
  | "price" | "size" | "side" | "maker" | "bid" | "ask" | "bidsize" | "asksize" | "level" | "snapshot" | "pct" | "depth" | "wide" | "x";
export type DateOrder = "ymd" | "dmy" | "mdy";

export type Plan = {
  name: string; sep: string; header: boolean; skip: number; cols: string[]; roles: Role[];
  /** For wide book files: the column of each level's price and size, best level first. */
  wide: { bp: number[]; bs: number[]; ap: number[]; as: number[] } | null;
  /** For Binance depth-band files already pivoted: column index by percent from the mid. */
  bandCols: Record<string, number> | null;
  kind: Kind; decimal: "." | ","; dateOrder: DateOrder; tz: string; tf: string; fileTf: string; symbol: string;
  format: string; sure: boolean; doubts: string[]; preview: string[][];
  /** The first lines of the file as text, so the dialog can show how a changed setting reads them. */
  sample: string;
};

export type Report = {
  rows: number; used: number; dropped: Record<string, number>; duplicates: number; newestFirst: boolean; unordered: boolean;
  gaps: number; from: number; to: number; bars: number; stepMs: number; unevenShare: number; notes: string[];
  hasFlow: boolean; hasTrades: boolean; bookCols: string[]; bookFrom: number; bookTo: number; bookBars: number; extra: string[]; capped: number;
};

export type BarCols = { t: Float64Array; o: Float64Array; h: Float64Array; l: Float64Array; c: Float64Array; v: Float64Array; bv?: Float64Array; n?: Float64Array; x?: Record<string, Float64Array> };
/** Book features kept as one-minute sums and counts, so they can be averaged onto bars of any longer timeframe. */
export type BookMinutes = { t: Float64Array; names: string[]; sum: Float64Array[]; cnt: Float64Array[]; levels: number; bandBps: number };
export type Imported = { kind: Kind; symbol: string; tf: string; stepMs: number; bars: BarCols | null; book: BookMinutes | null; report: Report };

const MIN = 60_000, HOUR = 3_600_000, DAY = 86_400_000;
export const IMPORT_TFS: Record<string, number> = {
  "1m": MIN, "5m": 5 * MIN, "15m": 15 * MIN, "30m": 30 * MIN, "1h": HOUR, "2h": 2 * HOUR, "4h": 4 * HOUR, "6h": 6 * HOUR, "8h": 8 * HOUR, "12h": 12 * HOUR, "1d": DAY,
};
export const MAX_IMPORT_BARS = 300_000, MIN_IMPORT_BARS = 300, BAND_BPS = 10, TOP_LEVELS = 10;
export const BOOK_COLUMNS: Record<string, string> = {
  spread_bps: "Gap between the best ask and the best bid, in hundredths of a percent of the price",
  book_imbalance: "(bid size − ask size) ÷ (bid size + ask size) over the best " + TOP_LEVELS + " prices a side. Above zero, more is waiting to buy",
  book_imbalance_top: "The same, at the best bid and ask only",
  book_bid_depth: "Size waiting to buy within " + BAND_BPS + " bps under the mid price",
  book_ask_depth: "Size waiting to sell within " + BAND_BPS + " bps above the mid price",
  micro_minus_mid_bps: "Size-weighted mid price minus the plain mid, in bps. It leans toward the thinner side",
  depth_bid_1pct: "Size waiting to buy within 1% under the price", depth_ask_1pct: "Size waiting to sell within 1% above the price",
  depth_imbalance_1pct: "(bid − ask) ÷ (bid + ask) of the size within 1% of the price",
  depth_bid_5pct: "Size waiting to buy within 5% under the price", depth_ask_5pct: "Size waiting to sell within 5% above the price",
  depth_imbalance_5pct: "(bid − ask) ÷ (bid + ask) of the size within 5% of the price",
  book_snapshots: "How many readings of the book fell inside the bar",
};
export const TIME_ZONES: [string, string][] = [
  ["UTC", "UTC (the usual choice)"], ["broker", "MetaTrader server time (New York + 7 hours)"], ["Europe/London", "London"], ["Europe/Berlin", "Central Europe (Berlin, Paris)"],
  ["Europe/Helsinki", "Eastern Europe (Athens, Helsinki)"], ["America/New_York", "New York"], ["America/Chicago", "Chicago"], ["America/Los_Angeles", "Los Angeles"],
  ["Asia/Dubai", "Dubai"], ["Asia/Kolkata", "India"], ["Asia/Singapore", "Singapore"], ["Asia/Hong_Kong", "Hong Kong"], ["Asia/Tokyo", "Tokyo"], ["Australia/Sydney", "Sydney"],
];
export const KIND_LABEL: Record<Kind, string> = {
  bars: "Price bars (open, high, low, close)", trades: "Trades or ticks (time, price, size)", quotes: "Best bid and ask", book: "Order book snapshots",
  updates: "Order book updates", bands: "Order book depth by percent (Binance bookDepth)",
};
export const ROLE_LABEL: Record<Role, string> = {
  skip: "Not used", time: "Date and time", date: "Date", clock: "Time of day", open: "Open", high: "High", low: "Low", close: "Close", volume: "Volume", tickvol: "Tick volume",
  buy: "Buy volume", sell: "Sell volume", delta: "Delta (buy − sell)", trades: "Number of trades", price: "Price", size: "Size", side: "Side (buy/sell or bid/ask)",
  maker: "Buyer was resting (true/false)", bid: "Best bid", ask: "Best ask", bidsize: "Bid size", asksize: "Ask size", level: "Book level", snapshot: "Snapshot flag",
  pct: "Percent from mid", depth: "Depth", wide: "Book level", x: "Keep as an extra column",
};
export const ROLES_FOR: Record<Kind, Role[]> = {
  bars: ["skip", "time", "date", "clock", "open", "high", "low", "close", "volume", "tickvol", "buy", "sell", "delta", "trades", "x"],
  trades: ["skip", "time", "date", "clock", "price", "size", "side", "maker"],
  quotes: ["skip", "time", "date", "clock", "bid", "ask", "bidsize", "asksize"],
  book: ["skip", "time", "date", "clock", "side", "price", "size", "level", "bid", "ask"],
  updates: ["skip", "time", "date", "clock", "side", "price", "size", "snapshot"],
  bands: ["skip", "time", "date", "clock", "pct", "depth"],
};

// ---------------------------------------------------------------- text
export function splitLine(line: string, sep: string): string[] {
  if (line.indexOf('"') < 0) return line.split(sep);
  const out: string[] = [];
  let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === sep) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

/** A number as people write it: 1234.5, 1,234.50, 1.234,50, 1 234,5, 12.3K. */
export function num(s: string | undefined, decimal: "." | "," = "."): number {
  if (s === undefined) return NaN;
  if (decimal === ".") { const n = +s; if (n - n === 0 && s !== "" && s.trim() !== "") return n; }
  let x = s.replace(/[\s\xa0'_$€£%"]/g, "");
  if (!x) return NaN;
  let mult = 1;
  const last = x.charCodeAt(x.length - 1) | 32;
  if (last === 107 || last === 109 || last === 98) { mult = last === 107 ? 1e3 : last === 109 ? 1e6 : 1e9; x = x.slice(0, -1); }
  x = decimal === "," ? x.replace(/\./g, "").replace(",", ".") : x.replace(/,/g, "");
  if (!x || x === "-") return NaN;
  const n = +x;
  return n - n === 0 ? n * mult : NaN;
}

const MONTHS: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const D1 = /^(\d{1,4})([-./])(\d{1,2}|[A-Za-z]{3,9})\2(\d{1,4})/, D2 = /^([A-Za-z]{3,9})\.? (\d{1,2}),? (\d{4})/, D3 = /^(\d{1,2}) ([A-Za-z]{3,9})\.?,? (\d{2,4})/;
const TM = /^[T ,_]*(\d{1,2}):(\d{2})(?::(\d{2})(?:[.,](\d{1,9}))?)?\s*(?:([AaPp])\.?[Mm]\.?)?\s*(Z|UTC|GMT)?\s*(?:([+-])(\d{1,2}):?(\d{2})?)?$/;
const TZONLY = /^\s*(Z|UTC|GMT)$/;
const COMPACT = /^(\d{4})(\d{2})(\d{2})(?:[ T_-]?(\d{2}):?(\d{2}):?(\d{2})?(?:[ .](\d{1,7}))?)?$/;
const NUMERIC = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/;

/** Set by stamp(): whether the text carried no zone of its own (so the chosen time zone applies) and no time of day. */
export const stampInfo = { wall: false, dateOnly: false };
const okDate = (y: number, m: number, d: number) => y >= 1900 && y <= 2200 && m >= 1 && m <= 12 && d >= 1 && d <= 31;

/** A moment in a market file, as UTC milliseconds, or NaN. Wall-clock text is read as if it were UTC; zone() shifts it. */
export function stamp(raw: string, order: DateOrder = "ymd"): number {
  const s = raw.trim();
  stampInfo.wall = false; stampInfo.dateOnly = false;
  if (!s) return NaN;
  if (NUMERIC.test(s)) {
    if (s.length === 8 || s.length === 12 || s.length === 14) {
      const m = COMPACT.exec(s);
      if (m && okDate(+m[1], +m[2], +m[3]) && +(m[4] ?? 0) < 24 && +(m[5] ?? 0) < 60) {
        stampInfo.wall = true; stampInfo.dateOnly = m[4] === undefined;
        return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0));
      }
    }
    const n = +s;
    if (n >= 1e17) return n / 1e6;
    if (n >= 1e14) return n / 1e3;
    if (n >= 1e11) return n;
    if (n >= 1e8) return n * 1e3;
    if (n > 20_000 && n < 80_000) { stampInfo.wall = true; stampInfo.dateOnly = Number.isInteger(n); return Math.round((n - 25_569) * DAY); } // a spreadsheet's day number
    return NaN;
  }
  let y = 0, mo = 0, d = 0, rest = "";
  let m = D1.exec(s);
  if (m) {
    const named = MONTHS[m[3].slice(0, 3).toLowerCase()];
    if (m[1].length === 4) { y = +m[1]; mo = named ?? +m[3]; d = +m[4]; }
    else {
      y = +m[4];
      if (m[4].length <= 2) y += y < 70 ? 2000 : 1900;
      if (named) { d = +m[1]; mo = named; } else if (order === "mdy") { mo = +m[1]; d = +m[3]; } else { d = +m[1]; mo = +m[3]; }
    }
    rest = s.slice(m[0].length);
  } else if ((m = D2.exec(s))) { mo = MONTHS[m[1].slice(0, 3).toLowerCase()] ?? 0; d = +m[2]; y = +m[3]; rest = s.slice(m[0].length); }
  else if ((m = D3.exec(s))) { d = +m[1]; mo = MONTHS[m[2].slice(0, 3).toLowerCase()] ?? 0; y = +m[3]; if (m[3].length <= 2) y += y < 70 ? 2000 : 1900; rest = s.slice(m[0].length); }
  else if ((m = COMPACT.exec(s))) {
    if (!okDate(+m[1], +m[2], +m[3])) return NaN;
    stampInfo.wall = true; stampInfo.dateOnly = m[4] === undefined;
    return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0), m[7] ? Math.floor(+("0." + m[7]) * 1000) : 0);
  } else return NaN;
  if (!okDate(y, mo, d)) return NaN;
  if (!rest || TZONLY.test(rest)) { stampInfo.wall = !rest; stampInfo.dateOnly = true; return Date.UTC(y, mo - 1, d); }
  const t = TM.exec(rest);
  if (!t) return NaN;
  let hh = +t[1];
  if (t[5]) { const pm = (t[5].charCodeAt(0) | 32) === 112; hh = (hh % 12) + (pm ? 12 : 0); }
  if (hh > 24 || +t[2] > 59) return NaN;
  let ms = Date.UTC(y, mo - 1, d, hh, +t[2], +(t[3] ?? 0), t[4] ? Math.floor(+("0." + t[4]) * 1000) : 0);
  if (t[7]) ms -= (t[7] === "-" ? -1 : 1) * (+t[8] * HOUR + +(t[9] ?? 0) * MIN);
  else if (!t[6]) stampInfo.wall = true;
  return ms;
}

/** Turns a wall-clock reading in a named zone into UTC. Offsets are looked up once an hour, so millions of rows stay fast. */
export function zone(tz: string): (wallMs: number) => number {
  if (!tz || tz === "UTC") return (x) => x;
  const lead = tz === "broker" ? 7 * HOUR : 0, name = tz === "broker" ? "America/New_York" : tz;
  let f: Intl.DateTimeFormat;
  try { f = new Intl.DateTimeFormat("en-US", { timeZone: name, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }); }
  catch { return (x) => x; }
  const cache = new Map<number, number>();
  const offset = (utc: number) => {
    const k = Math.floor(utc / HOUR);
    let o = cache.get(k);
    if (o === undefined) {
      const p: Record<string, number> = {};
      for (const part of f.formatToParts(new Date(k * HOUR))) if (part.type !== "literal") p[part.type] = +part.value;
      o = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - k * HOUR;
      cache.set(k, o);
    }
    return o;
  };
  return (wall) => { const w = wall - lead; return w - offset(w - offset(w)); };
}

// ---------------------------------------------------------------- column names
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const NAMES: Record<string, string[]> = {
  time: ["timestamp", "datetime", "time", "opentime", "klineopentime", "unix", "unixtime", "timeutc", "timeutcms", "gmttime", "localtime", "ts", "t", "transacttime", "transactiontime", "tradetime", "dt", "datetimeutc", "bartime", "candletime", "starttime", "start", "createtime", "eventtime", "exchangetime", "periodstart", "localtimestamp", "date"],
  date: ["date", "dtyyyymmdd", "day", "tradingday"], clock: ["time", "clock", "timeofday", "hhmmss", "hour"],
  open: ["open", "o", "openprice", "first", "openbid", "bidopen"], high: ["high", "h", "highprice", "max", "highbid", "bidhigh"], low: ["low", "l", "lowprice", "min", "lowbid", "bidlow"],
  close: ["close", "c", "closeprice", "closebid", "bidclose", "last", "price", "closelast"],
  volume: ["volume", "vol", "v", "volumes", "basevolume", "realvolume", "volumebase", "volumefrom", "totalvolume", "qty", "amount"],
  tickvol: ["tickvol", "tickvolume", "ticks", "tickcount"],
  buy: ["buyvolume", "takerbuyvolume", "takerbuybasevolume", "takerbuybaseassetvolume", "takerbuybase", "buyvol", "askvolume", "upvolume", "buy"],
  sell: ["sellvolume", "takersellvolume", "takersellbasevolume", "sellvol", "bidvolume", "downvolume", "sell"],
  delta: ["delta", "volumedelta", "deltavolume"], trades: ["trades", "numberoftrades", "numtrades", "tradecount", "count", "tradescount", "n"],
  price: ["price", "p", "last", "lastprice", "tradeprice", "px", "rate", "fillprice"],
  size: ["size", "qty", "quantity", "amount", "volume", "vol", "q", "lastsize", "tradesize", "sz", "lots", "baseqty", "v", "lastqty", "tradevolume", "homenotional"],
  side: ["side", "takerside", "aggressor", "aggressorside", "direction", "type", "buysell", "bs", "tradeside", "ordertype"],
  maker: ["isbuyermaker", "buyermaker", "m", "ism"],
  bid: ["bid", "bidprice", "bestbid", "bestbidprice", "bidpx", "b"], ask: ["ask", "askprice", "bestask", "bestaskprice", "askpx", "offer", "a"],
  bidsize: ["bidsize", "bidqty", "bestbidqty", "bestbidsize", "bidamount", "bidsz", "bidquantity", "bidvol"], asksize: ["asksize", "askqty", "bestaskqty", "bestasksize", "askamount", "asksz", "askquantity", "askvol"],
  level: ["level", "lvl", "depthlevel", "position", "rank", "idx"], snapshot: ["issnapshot", "snapshot"], pct: ["percentage", "percent", "pct"], depth: ["depth"],
};
const NEED: Record<Kind, Role[]> = {
  bars: ["open", "high", "low", "close", "volume", "tickvol", "buy", "sell", "delta", "trades"], trades: ["price", "size", "side", "maker"],
  quotes: ["bid", "ask", "bidsize", "asksize"], book: ["side", "price", "size", "level", "bid", "ask"], updates: ["side", "price", "size", "snapshot"], bands: ["pct", "depth"],
};

/** A wide book column such as bids[0].price, bid_px_1, b0p, a3v or AskSize2: its side, level and whether it is a price or a size. */
function wideCol(name: string): { side: "b" | "a"; level: number; what: "p" | "s" } | null {
  const k = key(name), m = /^(bids?|asks?|b|a)([a-z]*)(\d+)([a-z]*)$/.exec(k);
  if (!m) return null;
  const word = m[2] + m[4], first = m[1][0] as "b" | "a";
  if (m[1].length === 1 && !word) return null;
  const what = /^(price|px|p|prc)?$/.test(word) ? "p" : /^(size|sz|qty|amount|vol|volume|q|v|s|quantity)$/.test(word) ? "s" : null;
  return what ? { side: first, level: +m[3], what } : null;
}

function assign(kind: Kind, cols: string[]): { roles: Role[]; wide: Plan["wide"]; bandCols: Plan["bandCols"] } {
  const keys = cols.map(key), roles: Role[] = cols.map(() => "skip");
  const take = (role: Role, names = NAMES[role]) => {
    for (const n of names) { const i = keys.findIndex((k, j) => k === n && roles[j] === "skip"); if (i >= 0) { roles[i] = role; return i; } }
    return -1;
  };
  // time first: a DATE column next to a TIME column is one moment written in two cells
  const di = keys.findIndex((k) => NAMES.date.includes(k)), ci = keys.findIndex((k, j) => j !== di && NAMES.clock.includes(k));
  if (di >= 0 && ci >= 0) { roles[di] = "date"; roles[ci] = "clock"; }
  else if (take("time") < 0) { const i = keys.findIndex((k) => /time|date/.test(k)); if (i >= 0) roles[i] = "time"; }
  let wide: Plan["wide"] = null, bandCols: Plan["bandCols"] = null;
  if (kind === "book") {
    const found = cols.map(wideCol), lv = [...new Set(found.filter((f) => f).map((f) => f!.level))].sort((a, b) => a - b);
    const pick = (side: "b" | "a", what: "p" | "s") => lv.map((L) => found.findIndex((f) => f && f.side === side && f.level === L && f.what === what));
    const w = { bp: pick("b", "p"), bs: pick("b", "s"), ap: pick("a", "p"), as: pick("a", "s") };
    if (w.bp.some((i) => i >= 0) && w.ap.some((i) => i >= 0)) { wide = w; found.forEach((f, i) => { if (f) roles[i] = "wide"; }); }
  }
  if (kind === "bands") {
    const b: Record<string, number> = {};
    cols.forEach((c, i) => { const n = +c; if (c.trim() !== "" && Number.isFinite(n) && Math.abs(n) <= 10 && n !== 0 && roles[i] === "skip") b[String(n)] = i; });
    if (Object.keys(b).length >= 2) { bandCols = b; for (const i of Object.values(b)) roles[i] = "wide"; }
  }
  for (const r of NEED[kind]) take(r);
  if (kind === "bars" && !roles.includes("volume")) { const i = keys.findIndex((k, j) => roles[j] === "skip" && /^vol/.test(k)); if (i >= 0) roles[i] = "volume"; }
  if (kind === "bars") for (let i = 0; i < cols.length; i++) if (roles[i] === "skip" && BOOK_COLUMNS[cols[i].trim().toLowerCase()]) roles[i] = "x";
  return { roles, wide, bandCols };
}

function guessKind(cols: string[], rows: string[][], name: string): Kind {
  const keys = cols.map(key), has = (r: string) => keys.some((k) => NAMES[r].includes(k));
  const wides = cols.map(wideCol).filter((x) => x);
  if (wides.some((w) => w!.side === "b" && w!.what === "p") && wides.some((w) => w!.side === "a" && w!.what === "p")) return "book";
  if (has("open") && has("high") && has("low")) return "bars";
  if (has("pct") && has("depth")) return "bands";
  if (cols.filter((c) => c.trim() !== "" && Number.isFinite(+c) && Math.abs(+c) <= 10).length >= 4) return "bands";
  const si = keys.findIndex((k) => NAMES.side.includes(k));
  if (si >= 0 && has("price")) {
    if (has("snapshot")) return "updates";
    const vals = rows.slice(0, 200).map((r) => (r[si] ?? "").trim().toLowerCase());
    if (has("level") || vals.some((v) => v === "bid" || v === "ask" || v === "bids" || v === "asks") || /book|depth|dom|lob|snapshot/i.test(name)) return "book";
    return "trades";
  }
  if (has("bid") && has("ask") && !has("open")) return "quotes";
  if (has("price") || has("maker")) return "trades";
  return "bars";
}

// ---------------------------------------------------------------- looking at a file
/** The delimiter: tab, semicolon or pipe when the lines agree on one (a comma may then be a decimal mark), else a comma. */
function pickSep(lines: string[]): string {
  for (const sep of ["\t", ";", "|"]) {
    const freq = new Map<number, number>();
    lines.forEach((l) => { const c = splitLine(l, sep).length; freq.set(c, (freq.get(c) ?? 0) + 1); });
    const [n, share] = [...freq].sort((a, b) => b[1] - a[1])[0] ?? [0, 0];
    if (n >= 2 && share >= lines.length * 0.8) return sep;
  }
  return ",";
}
const wordy = (s: string) => /[A-Za-z]/.test(s) && Number.isNaN(stamp(s, "dmy")) && !/^(true|false|buy|sell|bid|ask|b|s|a|nan|null|none|na|n\/a|-?inf)$/i.test(s.trim()) && Number.isNaN(num(s, ".")) && Number.isNaN(num(s, ","));
const clockOnly = (s: string) => /^\d{1,2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s.trim()) || /^\d{6}$/.test(s.trim());
const boolish = (s: string) => /^(true|false)$/i.test(s.trim());

function headerless(rows: string[][], dec: "." | ","): { cols: string[]; roles: Role[]; kind: Kind; format: string; sure: boolean } {
  const w = rows[0].length, cols = rows[0].map((_, i) => "Column " + (i + 1)), roles: Role[] = cols.map(() => "skip");
  const all = (i: number, f: (s: string) => boolean) => rows.every((r) => r[i] !== undefined && f(r[i]));
  const bool = (i: number) => all(i, boolish), epoch = (i: number) => all(i, (s) => NUMERIC.test(s.trim()) && +s >= 1e8 && s.trim().length !== 8);
  const set = (m: Record<number, Role>) => { for (const k in m) roles[+k] = m[k]; };
  if (w >= 11 && epoch(0) && epoch(6)) { set({ 0: "time", 1: "open", 2: "high", 3: "low", 4: "close", 5: "volume", 8: "trades", 9: "buy" }); return { cols: ["open_time", "open", "high", "low", "close", "volume", "close_time", "quote_volume", "trades", "taker_buy_volume", "taker_buy_quote", "ignore"].slice(0, w), roles, kind: "bars", format: "Binance bars (klines)", sure: true }; }
  if ((w === 7 || w === 8) && bool(6) && epoch(5)) { set({ 1: "price", 2: "size", 5: "time", 6: "maker" }); return { cols: ["trade_id", "price", "quantity", "first_id", "last_id", "time", "is_buyer_maker", "best_match"].slice(0, w), roles, kind: "trades", format: "Binance aggregated trades", sure: true }; }
  if ((w === 6 || w === 7) && bool(5) && epoch(4)) { set({ 1: "price", 2: "size", 4: "time", 5: "maker" }); return { cols: ["trade_id", "price", "quantity", "quote_quantity", "time", "is_buyer_maker", "best_match"].slice(0, w), roles, kind: "trades", format: "Binance trades", sure: true }; }
  // the general case: a time (or a date and a clock) and then numbers
  let at = 1;
  if (w >= 2 && all(1, clockOnly) && !epoch(0) && (all(0, (s) => /^\d{8}$/.test(s.trim())) || !all(1, (s) => /^\d{6}$/.test(s.trim())))) { roles[0] = "date"; roles[1] = "clock"; at = 2; } else roles[0] = "time";
  const nums: number[] = [];
  for (let i = at; i < w; i++) if (all(i, (s) => Number.isFinite(num(s, dec)))) nums.push(i);
  const ohlc = nums.length >= 4 && rows.every((r) => { const [o, h, l, c] = nums.slice(0, 4).map((i) => num(r[i], dec)); return h >= Math.max(o, c) - 1e-12 && l <= Math.min(o, c) + 1e-12 && l > 0; });
  if (ohlc) {
    const names: Role[] = ["open", "high", "low", "close", "volume"];
    nums.slice(0, 5).forEach((i, k) => { roles[i] = names[k]; });
    if (nums.length === 6 && at === 1 && all(nums[5], (s) => Number.isInteger(num(s, dec)))) roles[nums[5]] = "trades"; // Kraken: time, o, h, l, c, volume, trades
    return { cols, roles, kind: "bars", format: at === 2 ? "MetaTrader bars, no header" : "Bars, no header", sure: true };
  }
  if (nums.length >= 1 && nums.length <= 3) {
    roles[nums[0]] = "price"; if (nums[1] !== undefined) roles[nums[1]] = "size";
    const s = rows[0].findIndex((_, i) => i >= at && !nums.includes(i) && all(i, (x) => /^(buy|sell|b|s)$/i.test(x.trim())));
    if (s >= 0) roles[s] = "side";
    return { cols, roles, kind: "trades", format: "Trades, no header", sure: nums.length >= 2 };
  }
  return { cols, roles, kind: "bars", format: "Unknown layout", sure: false };
}

const STEP_NAMES: [number, string][] = [[DAY * 7, "w"], [DAY, "d"], [HOUR, "h"], [MIN, "m"], [1000, "s"]];
export function tfName(step: number): string {
  for (const [k, ms] of Object.entries(IMPORT_TFS)) if (ms === step) return k;
  if (step >= 28 * DAY && step <= 31 * DAY) return "1mo";
  for (const [ms, u] of STEP_NAMES) if (step >= ms && step % ms === 0) return step / ms + u;
  return Math.max(1, Math.round(step / 1000)) + "s";
}
const symbolFrom = (name: string) => name.replace(/(\.(csv|txt|tsv|gz|prn|dat))+$/gi, "").replace(/[^A-Za-z0-9._/-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) || "MY_FILE";

/** Look at the beginning (and, when there is one, the end) of a file and work out how to read it. */
export function sniff(head: string, name: string, tail = ""): Plan {
  const text = head.charCodeAt(0) === 0xfeff ? head.slice(1) : head;
  let lines = text.split(/\r\n|\n|\r/);
  if (lines.length > 2 && tail) lines = lines.slice(0, -1); // the last line of a sample may be cut in half
  lines = lines.filter((l) => l.trim() !== "");
  if (lines.length < 2) throw new Error("That file has no rows.");
  let skip = 0, sep = "";
  const declared = /^sep=(.)\s*$/i.exec(lines[0]);
  if (declared) { sep = declared[1]; skip = 1; }
  if (!sep) sep = pickSep(lines.slice(Math.min(1, lines.length - 1), 60));
  const width = (l: string) => splitLine(l, sep).length, freq = new Map<number, number>();
  lines.slice(skip, 200).forEach((l) => freq.set(width(l), (freq.get(width(l)) ?? 0) + 1));
  const usual = [...freq].sort((a, b) => b[1] - a[1])[0][0];
  if (usual < 2) throw new Error("That does not look like a table of prices: its lines are not split into columns. A market file needs a date or time column and at least one price column.");
  while (skip < lines.length - 2 && width(lines[skip]) < usual) skip++; // titles and notes above the table
  const clean = (l: string) => splitLine(l, sep).map((c) => c.trim());
  const first = clean(lines[skip]), words = first.filter(wordy).length;
  const hasHeader = words >= Math.max(1, first.length / 2) || (words >= 1 && !first.some((c) => num(c, ".") - num(c, ".") === 0 || !Number.isNaN(stamp(c, "dmy"))));
  const body = lines.slice(skip + (hasHeader ? 1 : 0), skip + 4000).map(clean).filter((r) => r.length >= Math.min(usual, 2));
  if (!body.length) throw new Error("That file has a header but no rows.");
  const tailRows = tail ? tail.split(/\r\n|\n|\r/).slice(1).filter((l) => l.trim() !== "").map(clean).filter((r) => r.length === body[0].length) : [];
  const doubts: string[] = [];

  // decimal style, read from the cells themselves
  let commaDec = 0, dotDec = 0, vague = 0;
  for (const r of body.slice(0, 400)) for (const c of r) {
    if (!/^-?[\d.,\s\xa0']+$/.test(c) || !/\d/.test(c)) continue;
    const lc = c.lastIndexOf(","), ld = c.lastIndexOf(".");
    if (lc >= 0 && ld >= 0) { if (lc > ld) commaDec++; else dotDec++; }
    else if (lc >= 0) { if (c.indexOf(",") !== lc) dotDec++; else if (c.length - lc - 1 !== 3) commaDec++; else vague++; }
    else if (ld >= 0 && c.indexOf(".") === ld) dotDec++;
  }
  let decimal: "." | "," = commaDec > dotDec ? "," : ".";
  if (sep === ",") decimal = commaDec > dotDec * 3 && commaDec > 20 ? "," : ".";
  else if (!commaDec && !dotDec && vague > 0) { decimal = ","; doubts.push("Numbers such as 1,234 could mean one thousand or one point two. They are read as decimals: check the prices below."); }

  let cols: string[], roles: Role[], kind: Kind, format: string, sure = true, wide: Plan["wide"] = null, bandCols: Plan["bandCols"] = null;
  if (hasHeader) {
    cols = first.map((c, i) => c.replace(/^<|>$/g, "") || "Column " + (i + 1));
    kind = guessKind(cols, body, name);
    ({ roles, wide, bandCols } = assign(kind, cols));
    const k = cols.map(key);
    format = kind === "bars" ? (/^<.*>$/.test(first[0]) ? "MetaTrader-style bars" : k.includes("gmttime") ? "Dukascopy bars" : k.includes("adjclose") ? "Yahoo Finance bars" : roles.includes("buy") ? "Bars with order flow" : "Price bars")
      : kind === "trades" ? (k.includes("isbuyermaker") ? "Binance trades" : "Trades") : kind === "quotes" ? "Best bid and ask" : kind === "book" ? (wide ? "Order book snapshots, one row each" : "Order book snapshots, one row a level")
      : kind === "updates" ? "Order book updates" : "Binance depth by percent";
  } else {
    const g = headerless(body.slice(0, 300), decimal);
    ({ cols, roles, kind, format } = g);
    if (!g.sure) { sure = false; doubts.push("The file has no header row, so the columns are a guess. Check them below."); }
  }
  // the volume column MetaTrader leaves at zero
  const vi = roles.indexOf("volume"), ti = roles.indexOf("tickvol");
  if (kind === "bars" && vi >= 0 && ti >= 0 && body.slice(0, 300).every((r) => !(num(r[vi], decimal) > 0))) { roles[vi] = "skip"; roles[ti] = "volume"; }
  else if (kind === "bars" && vi < 0 && ti >= 0) roles[ti] = "volume";

  // dates: day first or month first, decided by the numbers when they can decide it
  const tI = roles.indexOf("time"), dI = roles.indexOf("date"), cI = roles.indexOf("clock");
  const text0 = (r: string[]) => (tI >= 0 ? r[tI] ?? "" : dI >= 0 ? (r[dI] ?? "") + (cI >= 0 ? " " + (r[cI] ?? "") : "") : "");
  let dateOrder: DateOrder = "ymd", a12 = false, b12 = false, moveA = 0, moveB = 0, prevA = -1, prevB = -1, slashes = false, shaped = 0;
  for (const r of [...body, ...tailRows]) {
    const m = D1.exec(text0(r).trim());
    if (!m || m[1].length === 4 || !/^\d+$/.test(m[3])) continue;
    shaped++; slashes = m[2] === "/";
    const a = +m[1], b = +m[3];
    if (a > 12) a12 = true;
    if (b > 12) b12 = true;
    if (prevA >= 0) { if (a !== prevA) moveA++; if (b !== prevB) moveB++; }
    prevA = a; prevB = b;
  }
  if (shaped) {
    if (a12 !== b12) dateOrder = a12 ? "dmy" : "mdy";
    else if (moveA !== moveB) dateOrder = moveA > moveB ? "dmy" : "mdy"; // the day changes more often than the month
    else { dateOrder = slashes ? "mdy" : "dmy"; sure = false; doubts.push("The dates could be day first or month first. Pick the right one below."); }
  }
  // the gap between rows
  const times = [...body, ...tailRows].map((r) => stamp(text0(r), dateOrder)).filter((x) => x === x);
  if (tI < 0 && dI < 0) sure = false;
  else if (times.length < body.length * 0.9) { sure = false; doubts.push("Some dates could not be read. Check the date column and the day/month order."); }
  const diffs = new Map<number, number>();
  for (let i = 1; i < Math.min(times.length, body.length); i++) { const d = Math.abs(times[i] - times[i - 1]); if (d > 0) diffs.set(d, (diffs.get(d) ?? 0) + 1); }
  const top = [...diffs].sort((a, b) => b[1] - a[1])[0], total = [...diffs.values()].reduce((s, x) => s + x, 0);
  const fileStep = top ? top[0] : 0, fileTf = kind === "bars" && fileStep ? tfName(fileStep) : "";
  if (kind === "bars") {
    if (top && top[1] < total * 0.5) { sure = false; doubts.push("The time between rows is not steady, so these may not be regular bars."); }
  }
  let tf = fileTf;
  if (kind !== "bars") {
    let lo = Infinity, hi = -Infinity;
    for (const x of times) { if (x < lo) lo = x; if (x > hi) hi = x; }
    tf = "1m";
    for (const [k, ms] of Object.entries(IMPORT_TFS)) if ((hi - lo) / ms >= 1500) tf = k;
  }
  const plan: Plan = { name, sep, header: hasHeader, skip: skip + (hasHeader ? 1 : 0), cols, roles, wide, bandCols, kind, decimal, dateOrder, tz: "UTC", tf, fileTf, symbol: symbolFrom(name), format, sure: false, doubts, preview: [], sample: "" };
  const lacks = missing(plan).length > 0;
  return { ...plan, format: lacks || format === "Unknown layout" ? "" : format, sure: sure && !lacks && kind === "bars" && doubts.length === 0, preview: body.slice(0, 8), sample: lines.slice(0, skip + 400).join("\n") + "\n" };
}

/** What the plan still lacks before the file can be read, in plain words. Empty when it is ready. */
export function missing(plan: Plan): string[] {
  const has = (r: Role) => plan.roles.includes(r), out: string[] = [];
  if (!has("time") && !has("date")) out.push("Say which column holds the date and time.");
  const need: Role[] = plan.kind === "bars" ? ["open", "high", "low", "close"] : plan.kind === "trades" ? ["price"] : plan.kind === "quotes" ? ["bid", "ask"]
    : plan.kind === "updates" || (plan.kind === "book" && !plan.wide) ? ["side", "price", "size"] : plan.kind === "bands" && !plan.bandCols ? ["pct", "depth"] : [];
  const lack = need.filter((r) => !has(r));
  if (lack.length) out.push("Say which column holds the " + lack.map((r) => ROLE_LABEL[r].toLowerCase().replace(/ \(.*/, "")).join(", ") + ", or choose another kind of file.");
  return out;
}

/** After the person changes the kind of file in the dialog: map the columns again for that kind. */
export function remap(plan: Plan, kind: Kind): Plan {
  const a = plan.header ? assign(kind, plan.cols) : { roles: plan.roles.map((r) => (ROLES_FOR[kind].includes(r) ? r : "skip")) as Role[], wide: null, bandCols: null };
  return { ...plan, kind, ...a, tf: kind === "bars" ? plan.fileTf : IMPORT_TFS[plan.tf] ? plan.tf : "1m" };
}

// ---------------------------------------------------------------- reading the whole file
class Vec {
  a = new Float64Array(4096); n = 0;
  push(x: number) { if (this.n === this.a.length) { const b = new Float64Array(this.n * 2); b.set(this.a); this.a = b; } this.a[this.n++] = x; }
  done() { return this.a.subarray(0, this.n); }
}
type Lv = [number, number];
const sideOf = (s: string): number => {
  const c = s.trim().toLowerCase();
  return c === "buy" || c === "b" || c === "1" || c === "+1" || c === "long" || c === "bid" || c === "bids" || c === "bull" ? 1 : c === "sell" || c === "s" || c === "-1" || c === "0" || c === "short" || c === "ask" || c === "asks" || c === "a" || c === "offer" || c === "bear" ? -1 : 0;
};
const truthy = (s: string) => { const c = s.trim().toLowerCase(); return c === "true" || c === "1" || c === "t" || c === "yes" || c === "y"; };

export class Importer {
  readonly plan: Plan;
  private left = ""; private lineNo = 0; private idx: Record<string, number> = {}; private xIdx: [string, number][] = [];
  private toUtc: (x: number) => number;
  private drop: Record<string, number> = {}; private rows = 0; private used = 0; private prevT = -Infinity; private down = 0; private up = 0;
  // bars as written
  private B: Vec[] = []; private X: Vec[] = [];
  // one-minute buckets for trades and books
  private slot = new Map<number, number>(); private lastKey = NaN; private lastSlot = -1;
  private mt = new Vec(); private mo = new Vec(); private mh = new Vec(); private ml = new Vec(); private mc = new Vec(); private mv = new Vec(); private mb = new Vec(); private mn = new Vec(); private mf = new Vec(); private mz = new Vec();
  private feats: string[] = []; private fs: Vec[] = []; private fc: Vec[] = [];
  private sided = 0; private unsided = 0; private sizes = false; private levels = 0; private lastBid = NaN; private lastAsk = NaN;
  // a book being put together from several rows
  private gT = NaN; private gB: Lv[] = []; private gA: Lv[] = []; private gBand: Record<string, number> = {};
  private bookB = new Map<number, number>(); private bookA = new Map<number, number>(); private lastSample = -Infinity; private wasSnap = false; private seeded = false;

  constructor(plan: Plan) {
    this.plan = plan;
    plan.roles.forEach((r, i) => { if (r === "x") this.xIdx.push([plan.cols[i].trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "extra_" + i, i]); else if (r !== "skip" && r !== "wide" && !(r in this.idx)) this.idx[r] = i; });
    this.toUtc = zone(plan.tz);
    if (plan.kind === "bars") { this.B = Array.from({ length: 8 }, () => new Vec()); this.X = this.xIdx.map(() => new Vec()); }
    const f = plan.kind === "bands" ? ["depth_bid_1pct", "depth_ask_1pct", "depth_imbalance_1pct", "depth_bid_5pct", "depth_ask_5pct", "depth_imbalance_5pct"]
      : plan.kind === "bars" || plan.kind === "trades" ? [] : ["spread_bps", "book_imbalance", "book_imbalance_top", "book_bid_depth", "book_ask_depth", "micro_minus_mid_bps"];
    this.feats = f; this.fs = f.map(() => new Vec()); this.fc = f.map(() => new Vec());
  }

  private bad(why: string) { this.drop[why] = (this.drop[why] ?? 0) + 1; }

  push(chunk: string) {
    const text = this.left + chunk;
    let at = 0;
    for (;;) {
      let end = text.indexOf("\n", at);
      if (end < 0) { const r = text.indexOf("\r", at); if (r >= 0 && r < text.length - 1) end = r; else break; }
      let line = text.slice(at, end);
      at = end + 1;
      if (line.charCodeAt(line.length - 1) === 13) line = line.slice(0, -1);
      this.line(line);
    }
    this.left = text.slice(at);
  }

  private line(raw: string) {
    let line = raw;
    if (this.lineNo === 0 && line.charCodeAt(0) === 0xfeff) line = line.slice(1);
    if (line.indexOf("\r") >= 0) { for (const part of line.split("\r")) this.line1(part); return; }
    this.line1(line);
  }
  private line1(line: string) {
    if (line.trim() === "") return;
    if (this.lineNo++ < this.plan.skip) return;
    this.rows++;
    const r = splitLine(line, this.plan.sep), p = this.plan, I = this.idx;
    const raw = I.time !== undefined ? r[I.time] : I.date !== undefined ? (r[I.date] ?? "") + (I.clock !== undefined ? " " + (r[I.clock] ?? "").trim() : "") : undefined;
    if (raw === undefined) return this.bad("no date");
    let t = stamp(raw, p.dateOrder);
    if (t !== t) return this.bad(this.rows > 1 && wordy(raw) ? "a repeated header or a note" : "a date that could not be read");
    if (stampInfo.wall && !stampInfo.dateOnly) t = this.toUtc(t);
    if (t < this.prevT) this.down++; else if (t > this.prevT && this.prevT > -Infinity) this.up++;
    this.prevT = t;
    const d = p.decimal, N = (role: string) => (I[role] === undefined ? NaN : num(r[I[role]], d));
    switch (p.kind) {
      case "bars": {
        const o = N("open"), h = N("high"), l = N("low"), c = N("close");
        if (!(o === o && h === h && l === l && c === c)) return this.bad("a missing price");
        if (!(o > 0 && h > 0 && l > 0 && c > 0)) return this.bad("a price of zero or less");
        if (h < l) return this.bad("a high below the low");
        let v = N("volume"), buy = N("buy");
        const sell = N("sell"), dl = N("delta");
        if (v !== v && buy === buy && sell === sell) v = buy + sell;
        if (buy !== buy && v === v) buy = sell === sell ? v - sell : dl === dl ? (v + dl) / 2 : NaN;
        const B = this.B;
        B[0].push(t); B[1].push(o); B[2].push(Math.max(h, o, c)); B[3].push(Math.min(l, o, c)); B[4].push(c); B[5].push(v === v && v >= 0 ? v : 0); B[6].push(buy === buy ? Math.min(Math.max(buy, 0), v === v ? v : buy) : NaN); B[7].push(N("trades"));
        for (let k = 0; k < this.xIdx.length; k++) this.X[k].push(num(r[this.xIdx[k][1]], d));
        break;
      }
      case "trades": {
        const px = N("price");
        if (!(px > 0)) return this.bad("a missing price");
        let q = N("size");
        if (!(q >= 0)) q = I.size === undefined ? 0 : NaN;
        if (q !== q) return this.bad("a missing size");
        const s = I.maker !== undefined ? (truthy(r[I.maker] ?? "") ? -1 : 1) : I.side !== undefined ? sideOf(r[I.side] ?? "") : 0;
        if (s) this.sided++; else this.unsided++;
        const k = this.bucket(t, px);
        this.mv.a[k] += q; this.mn.a[k] += 1;
        if (s > 0) this.mb.a[k] += q;
        break;
      }
      case "quotes": {
        let b = N("bid"), a = N("ask"); // a tick file may write only the side that changed
        if (b > 0) this.lastBid = b; else b = this.lastBid;
        if (a > 0) this.lastAsk = a; else a = this.lastAsk;
        if (!(b > 0 && a > 0)) return this.bad("a missing bid or ask");
        if (!this.book(t, [[b, N("bidsize")]], [[a, N("asksize")]])) return;
        break;
      }
      case "book": {
        if (p.wide) {
          const side = (ps: number[], ss: number[]) => { const out: Lv[] = []; for (let i = 0; i < ps.length; i++) { const px = ps[i] >= 0 ? num(r[ps[i]], d) : NaN; if (px > 0) out.push([px, ss[i] >= 0 ? num(r[ss[i]], d) : NaN]); } return out; };
          let bids = side(p.wide.bp, p.wide.bs), asks = side(p.wide.ap, p.wide.as);
          if (!bids.length || !asks.length) { const b = N("bid"), a = N("ask"); if (b > 0 && a > 0) { bids = [[b, NaN]]; asks = [[a, NaN]]; } else return this.bad("an empty book"); }
          if (!this.book(t, bids, asks)) return;
        } else {
          if (t !== this.gT) { this.flush(); this.gT = t; }
          const s = sideOf(r[I.side] ?? ""), px = N("price"), q = N("size");
          if (!s || !(px > 0)) return this.bad("a row with no side or price");
          (s > 0 ? this.gB : this.gA).push([px, q]);
        }
        break;
      }
      case "updates": {
        const s = sideOf(r[I.side] ?? ""), px = N("price"), q = N("size");
        if (!s || !(px > 0) || q !== q) return this.bad("a row with no side, price or size");
        const snap = I.snapshot !== undefined && truthy(r[I.snapshot] ?? "");
        if (snap && !this.wasSnap) { this.bookB.clear(); this.bookA.clear(); this.seeded = true; }
        this.wasSnap = snap;
        if (t - this.lastSample >= 1000 && !snap) { this.sample(t); this.lastSample = t; }
        const m = s > 0 ? this.bookB : this.bookA;
        if (q > 0) m.set(px, q); else m.delete(px);
        break;
      }
      case "bands": {
        if (p.bandCols) { const g: Record<string, number> = {}; for (const k in p.bandCols) g[k] = num(r[p.bandCols[k]], d); this.band(t, g); }
        else {
          if (t !== this.gT) { this.flush(); this.gT = t; }
          const pc = N("pct"), dp = N("depth");
          if (pc === pc && dp === dp) this.gBand[String(pc)] = dp; else return this.bad("a missing depth");
        }
        break;
      }
    }
    this.used++;
  }

  /** The one-minute bucket this moment falls in, opened if it is new; a price updates its open, high, low and close. */
  private bucket(t: number, px: number): number {
    const k = Math.floor(t / MIN) * MIN;
    let i = k === this.lastKey ? this.lastSlot : this.slot.get(k);
    if (i === undefined) {
      i = this.mt.n; this.slot.set(k, i);
      this.mt.push(k); this.mo.push(px); this.mh.push(px); this.ml.push(px); this.mc.push(px); this.mv.push(0); this.mb.push(0); this.mn.push(0); this.mf.push(t); this.mz.push(t);
      for (let f = 0; f < this.fs.length; f++) { this.fs[f].push(0); this.fc[f].push(0); }
    } else {
      if (px > this.mh.a[i]) this.mh.a[i] = px;
      if (px < this.ml.a[i]) this.ml.a[i] = px;
      if (t < this.mf.a[i]) { this.mf.a[i] = t; this.mo.a[i] = px; }
      if (t >= this.mz.a[i]) { this.mz.a[i] = t; this.mc.a[i] = px; }
    }
    this.lastKey = k; this.lastSlot = i;
    return i;
  }

  /** One reading of the book: bids and asks, best first. False when the reading makes no sense. */
  private book(t: number, bids: Lv[], asks: Lv[]): boolean {
    const bb = bids[0][0], ba = asks[0][0];
    if (ba < bb) { this.bad("a crossed book (best bid above best ask)"); return false; }
    const mid = (bb + ba) / 2, k = this.bucket(t, mid);
    this.mn.a[k] += 1;
    const add = (f: number, x: number) => { if (x - x === 0) { this.fs[f].a[k] += x; this.fc[f].a[k] += 1; } };
    add(0, ((ba - bb) / mid) * 1e4);
    const qb = bids[0][1], qa = asks[0][1];
    if (qb === qb && qa === qa && qb + qa > 0) {
      this.sizes = true;
      let sb = 0, sa = 0, db = 0, da = 0;
      const deep = Math.max(bids.length, asks.length), lo = mid * (1 - BAND_BPS / 1e4), hi = mid * (1 + BAND_BPS / 1e4);
      for (let i = 0; i < bids.length; i++) { const q = bids[i][1]; if (q !== q) continue; if (i < TOP_LEVELS) sb += q; if (bids[i][0] >= lo) db += q; }
      for (let i = 0; i < asks.length; i++) { const q = asks[i][1]; if (q !== q) continue; if (i < TOP_LEVELS) sa += q; if (asks[i][0] <= hi) da += q; }
      if (deep > this.levels) this.levels = deep;
      add(2, (qb - qa) / (qb + qa)); add(5, (((ba * qb + bb * qa) / (qb + qa) - mid) / mid) * 1e4);
      if (deep > 1) { add(1, sb + sa > 0 ? (sb - sa) / (sb + sa) : NaN); add(3, db); add(4, da); }
    }
    return true;
  }
  private band(t: number, g: Record<string, number>) {
    const k = this.bucket(t, 1);
    this.mn.a[k] += 1;
    const add = (f: number, x: number) => { if (x - x === 0) { this.fs[f].a[k] += x; this.fc[f].a[k] += 1; } };
    [1, 5].forEach((pc, j) => { const b = g[String(-pc)], a = g[String(pc)]; add(j * 3, b); add(j * 3 + 1, a); add(j * 3 + 2, b + a > 0 ? (b - a) / (b + a) : NaN); });
  }
  private flush() {
    if (this.plan.kind === "bands") { if (Object.keys(this.gBand).length) this.band(this.gT, this.gBand); this.gBand = {}; return; }
    if (this.gB.length && this.gA.length) { this.gB.sort((x, y) => y[0] - x[0]); this.gA.sort((x, y) => x[0] - y[0]); this.book(this.gT, this.gB, this.gA); }
    else if (this.gB.length || this.gA.length) this.bad("a one-sided book");
    this.gB = []; this.gA = [];
  }
  private sample(t: number) {
    if (!this.bookB.size || !this.bookA.size) return;
    let bb = -Infinity, ba = Infinity;
    for (const p of this.bookB.keys()) if (p > bb) bb = p;
    for (const p of this.bookA.keys()) if (p < ba) ba = p;
    const reach = ((bb + ba) / 2) * 0.01, bids: Lv[] = [], asks: Lv[] = [];
    for (const [p, q] of this.bookB) if (p >= bb - reach) bids.push([p, q]);
    for (const [p, q] of this.bookA) if (p <= ba + reach) asks.push([p, q]);
    bids.sort((x, y) => y[0] - x[0]); asks.sort((x, y) => x[0] - y[0]);
    this.book(t, bids, asks);
  }

  end(): Imported {
    if (this.left.trim()) { const last = this.left; this.left = ""; this.line(last); }
    const p = this.plan;
    if (p.kind === "book" || p.kind === "bands") this.flush();
    if (p.kind === "updates") this.sample(this.prevT);
    const notes: string[] = [], rep: Report = { rows: this.rows, used: this.used, dropped: this.drop, duplicates: 0, newestFirst: this.down > 0 && this.up === 0, unordered: this.down > 0 && this.up > 0,
      gaps: 0, from: 0, to: 0, bars: 0, stepMs: 0, unevenShare: 0, notes, hasFlow: false, hasTrades: false, bookCols: [], bookFrom: 0, bookTo: 0, bookBars: 0, extra: [], capped: 0 };
    let bars: BarCols | null = null, book: BookMinutes | null = null, stepMs = IMPORT_TFS[p.tf] ?? 0;

    if (p.kind === "bars") {
      const cols = this.B.map((v) => v.done()), xs = this.X.map((v) => v.done()), n = cols[0].length;
      if (!n) throw new Error(this.rows ? "No row could be read. " + why(this.drop) : "That file has no rows.");
      let order: Uint32Array | null = null;
      if (this.down > 0) { order = new Uint32Array(n); for (let i = 0; i < n; i++) order[i] = this.up === 0 ? n - 1 - i : i; if (this.up > 0) order.sort((a, b) => cols[0][a] - cols[0][b] || a - b); }
      const keep: number[] = [];
      for (let k = 0, last = NaN; k < n; k++) { const i = order ? order[k] : k; if (cols[0][i] === last) { rep.duplicates++; continue; } last = cols[0][i]; keep.push(i); }
      const take = (a: Float64Array) => { const out = new Float64Array(keep.length); for (let k = 0; k < keep.length; k++) out[k] = a[keep[k]]; return out; };
      let [t, o, h, l, c, v, bv, nn]: Float64Array[] = cols.map(take), x: Float64Array[] = xs.map(take);
      const diffs = new Map<number, number>();
      for (let i = 1; i < t.length; i++) { const d = t[i] - t[i - 1]; diffs.set(d, (diffs.get(d) ?? 0) + 1); }
      const top = [...diffs].sort((a, b) => b[1] - a[1])[0];
      const fileStep = top ? top[0] : DAY;
      rep.unevenShare = top && t.length > 1 ? 1 - top[1] / (t.length - 1) : 0;
      if (!stepMs || stepMs < fileStep) stepMs = fileStep;
      if (stepMs > fileStep) {
        const g = regroup(t, stepMs);
        const sum = (a: Float64Array, nanOk = false) => { const out = new Float64Array(g.n), seen = new Uint8Array(g.n); for (let i = 0; i < a.length; i++) if (a[i] === a[i]) { out[g.of[i]] += a[i]; seen[g.of[i]] = 1; } if (nanOk) for (let k = 0; k < g.n; k++) if (!seen[k]) out[k] = NaN; return out; };
        const O = new Float64Array(g.n), H = new Float64Array(g.n).fill(-Infinity), L = new Float64Array(g.n).fill(Infinity), C = new Float64Array(g.n), filled = new Uint8Array(g.n);
        for (let i = 0; i < t.length; i++) { const k = g.of[i]; if (!filled[k]) { O[k] = o[i]; filled[k] = 1; } if (h[i] > H[k]) H[k] = h[i]; if (l[i] < L[k]) L[k] = l[i]; C[k] = c[i]; }
        const lastOf = (a: Float64Array) => { const out = new Float64Array(g.n).fill(NaN); for (let i = 0; i < a.length; i++) if (a[i] === a[i]) out[g.of[i]] = a[i]; return out; };
        v = sum(v); bv = sum(bv, true); nn = sum(nn, true); x = x.map(lastOf); t = g.t; o = O; h = H; l = L; c = C;
        notes.push("Bars were joined from " + tfName(fileStep) + " into " + tfName(stepMs) + ".");
      }
      for (let i = 1; i < t.length; i++) if (t[i] - t[i - 1] > stepMs * 1.5) rep.gaps++;
      const hasBuy = bv.some((q) => q === q), hasN = nn.some((q) => q === q);
      if (hasBuy) for (let i = 0; i < bv.length; i++) if (bv[i] !== bv[i]) bv[i] = v[i] / 2; // a bar with no reading counts as balanced
      if (hasN) for (let i = 0; i < nn.length; i++) if (nn[i] !== nn[i]) nn[i] = 0;
      bars = { t, o, h, l, c, v, ...(hasBuy ? { bv } : {}), ...(hasN ? { n: nn } : {}) };
      if (x.length) { const kept: Record<string, Float64Array> = {}; this.xIdx.forEach(([name], k) => { if (x[k].some((q) => q === q)) kept[name] = x[k]; }); if (Object.keys(kept).length) bars.x = kept; rep.extra = Object.keys(kept); }
      if (this.idx.volume === undefined && this.idx.buy === undefined) notes.push("The file has no volume column, so volume is zero and volume-based rules will not work on it.");
    } else {
      const n = this.mt.n;
      if (!n) throw new Error(this.rows ? "No row could be read. " + why(this.drop) : "That file has no rows.");
      const order = new Uint32Array(n);
      for (let i = 0; i < n; i++) order[i] = i;
      const mt = this.mt.done();
      order.sort((a, b) => mt[a] - mt[b]);
      const take = (v: Vec) => { const a = v.a, out = new Float64Array(n); for (let k = 0; k < n; k++) out[k] = a[order[k]]; return out; };
      const t1 = take(this.mt), o1 = take(this.mo), h1 = take(this.mh), l1 = take(this.ml), c1 = take(this.mc), v1 = take(this.mv), b1 = take(this.mb), n1 = take(this.mn);
      if (!stepMs) stepMs = MIN;
      if (p.kind !== "bands") {
        const g = regroup(t1, stepMs), O = new Float64Array(g.n), H = new Float64Array(g.n).fill(-Infinity), L = new Float64Array(g.n).fill(Infinity), C = new Float64Array(g.n), V = new Float64Array(g.n), BV = new Float64Array(g.n), NN = new Float64Array(g.n), filled = new Uint8Array(g.n);
        for (let i = 0; i < n; i++) { const k = g.of[i]; if (!filled[k]) { O[k] = o1[i]; filled[k] = 1; } if (h1[i] > H[k]) H[k] = h1[i]; if (l1[i] < L[k]) L[k] = l1[i]; C[k] = c1[i]; V[k] += p.kind === "trades" ? v1[i] : n1[i]; BV[k] += b1[i]; NN[k] += n1[i]; }
        const flow = p.kind === "trades" && this.sided > 0;
        bars = { t: g.t, o: O, h: H, l: L, c: C, v: V, ...(flow ? { bv: BV } : {}), ...(p.kind === "trades" ? { n: NN } : {}) };
        for (let i = 1; i < g.t.length; i++) if (g.t[i] - g.t[i - 1] > stepMs * 1.5) rep.gaps++;
        if (p.kind === "trades") {
          if (!this.sided) notes.push("The file does not say which side started each trade, so the bars have volume but no buy volume, delta or CVD.");
          else if (this.unsided) notes.push(this.unsided.toLocaleString("en-US") + " trades had no readable side. Their size counts as volume but not as buying.");
          if (this.idx.size === undefined) notes.push("The file has no size column, so volume is zero.");
        } else notes.push("Prices are the mid between the best bid and ask. Volume is the number of book readings in the bar, not traded size.");
      }
      if (p.kind !== "trades") {
        const live = this.feats.map((_, f) => this.fc[f].a.subarray(0, n).some((q) => q > 0));
        const names = this.feats.filter((_, f) => live[f]), sum = this.fs.filter((_, f) => live[f]).map(take), cnt = this.fc.filter((_, f) => live[f]).map(take);
        book = { t: t1, names: [...names, "book_snapshots"], sum: [...sum, n1], cnt: [...cnt, n1.map(() => 1)], levels: Math.max(1, this.levels), bandBps: BAND_BPS };
        rep.bookCols = book.names; rep.bookFrom = t1[0]; rep.bookTo = t1[n - 1] + MIN;
        if (!this.sizes && p.kind !== "bands") notes.push("The file has prices but no sizes, so only the spread can be worked out, not imbalance or depth.");
        else if (p.kind === "quotes") notes.push("The file has the best bid and ask only, so imbalance is for that one level and there is no depth beyond it.");
        if (p.kind === "updates" && !this.seeded) notes.push("The file has updates but no full snapshot to start from, so the book is only as complete as the updates seen so far. Early readings are less reliable.");
        if (p.kind === "bands") notes.push("This file gives depth by percent from the price and no prices of its own, so it can only add columns to a market that is already loaded.");
      }
    }
    if (bars) {
      const total = bars.t.length;
      if (total > MAX_IMPORT_BARS) {
        const a = total - MAX_IMPORT_BARS, cut = (q: Float64Array) => q.slice(a);
        rep.capped = a;
        bars = { t: cut(bars.t), o: cut(bars.o), h: cut(bars.h), l: cut(bars.l), c: cut(bars.c), v: cut(bars.v), ...(bars.bv ? { bv: cut(bars.bv) } : {}), ...(bars.n ? { n: cut(bars.n) } : {}), ...(bars.x ? { x: Object.fromEntries(Object.entries(bars.x).map(([k, q]) => [k, cut(q)])) } : {}) };
      }
      rep.bars = bars.t.length; rep.from = bars.t[0]; rep.to = bars.t[bars.t.length - 1]; rep.hasFlow = !!bars.bv; rep.hasTrades = !!bars.n;
      if (book) rep.bookBars = joinBook(book, bars.t, stepMs).covered;
    } else if (book) { rep.from = book.t[0]; rep.to = book.t[book.t.length - 1]; }
    rep.stepMs = stepMs;
    return { kind: p.kind, symbol: p.symbol.trim() || symbolFrom(p.name), tf: tfName(stepMs), stepMs, bars, book, report: rep };
  }
}

const why = (drop: Record<string, number>) => { const e = Object.entries(drop).sort((a, b) => b[1] - a[1])[0]; return e ? "Most rows had " + e[0] + "." : ""; };

/** Which longer bar each time falls in. Times must be ascending. */
function regroup(t: Float64Array, step: number): { t: Float64Array; of: Uint32Array; n: number } {
  const of = new Uint32Array(t.length), out: number[] = [];
  for (let i = 0, last = NaN; i < t.length; i++) { const k = Math.floor(t[i] / step) * step; if (k !== last) { out.push(k); last = k; } of[i] = out.length - 1; }
  return { t: Float64Array.from(out), of, n: out.length };
}

/** Average one-minute book readings onto bars. A bar with no reading gets NaN: nothing is invented. */
export function joinBook(b: BookMinutes, t: Float64Array, stepMs: number): { x: Record<string, Float64Array>; covered: number; from: number; to: number } {
  const x: Record<string, Float64Array> = {}, n = t.length, span = Math.max(stepMs, MIN);
  let covered = 0, from = 0, to = 0;
  const hit = new Uint8Array(n);
  b.names.forEach((name, f) => {
    const out = new Float64Array(n).fill(NaN), sum = b.sum[f], cnt = b.cnt[f], total = name === "book_snapshots";
    let j = 0;
    for (let i = 0; i < n; i++) {
      while (j < b.t.length && b.t[j] < t[i]) j++;
      let s = 0, c = 0;
      const end = i + 1 < n ? Math.min(t[i] + span, t[i + 1]) : t[i] + span;
      for (let k = j; k < b.t.length && b.t[k] < end; k++) { s += sum[k]; c += cnt[k]; }
      if (c > 0) { out[i] = total ? s : s / c; hit[i] = 1; }
    }
    x[name] = out;
  });
  for (let i = 0; i < n; i++) if (hit[i]) { if (!covered) from = t[i]; to = t[i]; covered++; }
  return { x, covered, from, to };
}

export type Source = { name: string; size: number; packed: boolean; stream: (onBytes?: (n: number) => void) => ReadableStream<Uint8Array>; tail: () => Promise<string> };
type Bytes = ReadableStream<Uint8Array>;

/** Open a file for reading: plain text, a .gz, or the first file inside a .zip (how Binance publishes its history). */
export async function openFile(file: Blob, name: string): Promise<Source> {
  const sig = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const counted = (body: Blob, onBytes?: (n: number) => void): Bytes => {
    let seen = 0;
    return (body.stream() as Bytes).pipeThrough(new TransformStream<Uint8Array, Uint8Array>({ transform(chunk, ctl) { seen += chunk.byteLength; onBytes?.(seen); ctl.enqueue(chunk); } }));
  };
  const unpack = (s: Bytes, how: "gzip" | "deflate-raw") => s.pipeThrough(new DecompressionStream(how) as unknown as TransformStream<Uint8Array, Uint8Array>);
  if (sig[0] === 0x1f && sig[1] === 0x8b) return { name: name.replace(/\.gz$/i, ""), size: file.size, packed: true, stream: (f) => unpack(counted(file, f), "gzip"), tail: async () => "" };
  if (sig[0] === 0x50 && sig[1] === 0x4b && sig[2] === 3 && sig[3] === 4) {
    const h = new DataView(await file.slice(0, 30).arrayBuffer()), flags = h.getUint16(6, true), method = h.getUint16(8, true), n = h.getUint16(26, true), start = 30 + n + h.getUint16(28, true);
    let size = h.getUint32(18, true);
    const inner = new TextDecoder().decode(await file.slice(30, 30 + n).arrayBuffer());
    if (flags & 8 || !size) { // the sizes are written at the end of the archive instead
      const end = new DataView(await file.slice(Math.max(0, file.size - 65_558)).arrayBuffer());
      let at = end.byteLength - 22;
      while (at >= 0 && end.getUint32(at, true) !== 0x06054b50) at--;
      if (at < 0) throw new Error("That zip file could not be read. Unzip it and load the file inside.");
      const dir = end.getUint32(at + 16, true);
      size = new DataView(await file.slice(dir, dir + 46).arrayBuffer()).getUint32(20, true);
    }
    if (method !== 0 && method !== 8) throw new Error("That zip file uses a compression this page cannot read. Unzip it and load the file inside.");
    const body = file.slice(start, start + size);
    return { name: inner.split("/").pop() || name, size, packed: method === 8, stream: (f) => (method === 8 ? unpack(counted(body, f), "deflate-raw") : counted(body, f)), tail: async () => "" };
  }
  const TAIL = 120_000;
  return { name, size: file.size, packed: false, stream: (f) => counted(file, f), tail: async () => (file.size > 600_000 ? await file.slice(file.size - TAIL).text() : "") };
}

/** The first part of a file as text, without reading the rest. */
export async function readHead(src: Source, bytes = 400_000): Promise<{ text: string; whole: boolean }> {
  const reader = src.stream().getReader(), dec = new TextDecoder("utf-8");
  let text = "", got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return { text: text + dec.decode(), whole: true };
    got += value.byteLength;
    text += dec.decode(value, { stream: true });
    if (got >= bytes) { void reader.cancel().catch(() => {}); return { text, whole: false }; }
  }
}

/** Open a file and work out how to read it. */
export async function sniffFile(file: Blob, name: string): Promise<Plan> {
  const src = await openFile(file, name), head = await readHead(src);
  if (head.text.indexOf("\0") >= 0) throw new Error("That is not a text file. Export it as CSV first.");
  return sniff(head.text, src.name, head.whole ? "" : (await src.tail()) || " ");
}

/** Read a whole file through a plan, a piece at a time. */
export async function runImport(stream: ReadableStream<Uint8Array>, plan: Plan, onProgress?: (bytes: number) => void): Promise<Imported> {
  const imp = new Importer(plan), dec = new TextDecoder("utf-8"), reader = stream.getReader();
  let bytes = 0, shown = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    imp.push(dec.decode(value, { stream: true }));
    if (bytes - shown > 4_000_000) { shown = bytes; onProgress?.(bytes); }
  }
  imp.push(dec.decode());
  return imp.end();
}

/** What a finished import means, in plain words. */
export function describe(r: Imported): string[] {
  const rep = r.report, day = (ms: number) => new Date(ms).toISOString().slice(0, 10), int = (x: number) => x.toLocaleString("en-US"), out: string[] = [];
  if (r.bars) out.push(int(rep.bars) + " bars of " + r.tf + ", " + day(rep.from) + " to " + day(rep.to) + ".");
  else out.push("Book readings from " + day(rep.from) + " to " + day(rep.to) + ".");
  const dropped = Object.entries(rep.dropped);
  if (dropped.length) out.push("Left out: " + dropped.map(([k, n]) => int(n) + " row" + (n === 1 ? "" : "s") + " with " + k).join("; ") + ".");
  if (rep.duplicates) out.push(int(rep.duplicates) + " repeated time" + (rep.duplicates === 1 ? " was" : "s were") + " left out (the first row of each is kept).");
  if (rep.newestFirst) out.push("The file ran newest first. It was turned around.");
  else if (rep.unordered) out.push("Rows were out of order. They were sorted by time.");
  if (rep.gaps) out.push(int(rep.gaps) + " break" + (rep.gaps === 1 ? "" : "s") + " longer than one bar (weekends, holidays or missing data). Nothing is filled in.");
  if (rep.capped) out.push("Only the latest " + int(rep.bars) + " bars are kept. Choose a longer timeframe to cover more history.");
  if (rep.hasFlow) out.push("Buy volume is known, so delta and CVD work on this market.");
  if (rep.bookCols.length) out.push("Order book columns: " + rep.bookCols.join(", ") + (r.bars ? ". They exist for " + int(rep.bookBars) + " of the " + int(rep.bars) + " bars; the rest are empty." : "."));
  if (rep.extra.length) out.push("Extra columns kept: " + rep.extra.join(", ") + ".");
  return [...out, ...rep.notes];
}
