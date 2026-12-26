// Checks the file importer against every format it claims to read. Run: node scripts/test-import.mjs
// With --write <folder> it also saves the fixture files, to try them by hand in the playground.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateRawSync, gzipSync } from "node:zlib";
import { describe, joinBook, missing, num, openFile, runImport, sniff, sniffFile, stamp, zone } from "../lib/playground/importer.ts";

const H = 3_600_000, T0 = Date.UTC(2024, 0, 1), N = 400;
// one deterministic market: hourly bars with volume, buy volume and trade counts
let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const BARS = [];
for (let i = 0, p = 1.1; i < N; i++) {
  const o = p, c = +(o * (1 + (rnd() - 0.5) * 0.004)).toFixed(5), h = +(Math.max(o, c) * (1 + rnd() * 0.001)).toFixed(5), l = +(Math.min(o, c) * (1 - rnd() * 0.001)).toFixed(5);
  const v = Math.round(100 + rnd() * 900), bv = Math.round(v * (0.3 + rnd() * 0.4));
  BARS.push({ t: T0 + i * H, o, h, l, c, v, bv, n: Math.round(10 + rnd() * 50) });
  p = c;
}
const pad = (x, n = 2) => String(x).padStart(n, "0");
const D = (t) => { const d = new Date(t); return { y: d.getUTCFullYear(), m: pad(d.getUTCMonth() + 1), d: pad(d.getUTCDate()), H: pad(d.getUTCHours()), M: pad(d.getUTCMinutes()), S: pad(d.getUTCSeconds()) }; };
const rows = (f, list = BARS) => list.map(f).join("\n") + "\n";
const comma = (x) => String(x).replace(".", ",");

const files = {}, checks = [];
let failed = 0, passed = 0;
const eq = (name, got, want, tol = 1e-9) => {
  const ok = typeof want === "number" ? Math.abs(got - want) <= tol * Math.max(1, Math.abs(want)) : JSON.stringify(got) === JSON.stringify(want);
  if (ok) passed++; else { failed++; console.log("  FAIL " + name + ": got " + JSON.stringify(got) + ", want " + JSON.stringify(want)); }
};
async function read(name, text, tweak) {
  const plan = sniff(text, name);
  if (tweak) tweak(plan);
  const out = await runImport(new Blob([text]).stream(), plan);
  return { plan, out, b: out.bars };
}
/** A bar file that must come back as the reference market. */
function bars(name, text, opt = {}) {
  files[name] = text;
  checks.push(async () => {
    const { plan, out, b } = await read(name, text, opt.tweak);
    if (!opt.unsure) eq(name + " needs no dialog", plan.sure, true);
    eq(name + " kind", plan.kind, "bars");
    if (opt.sep) eq(name + " delimiter", plan.sep, opt.sep);
    if (opt.order) eq(name + " date order", plan.dateOrder, opt.order);
    if (opt.decimal) eq(name + " decimal", plan.decimal, opt.decimal);
    const want = opt.want ?? BARS;
    eq(name + " bar count", b.t.length, want.length);
    eq(name + " first time", b.t[0], want[0].t);
    eq(name + " last time", b.t[b.t.length - 1], want[want.length - 1].t);
    eq(name + " timeframe", out.tf, opt.tf ?? "1h");
    for (const i of [0, 57, want.length - 1]) { eq(name + " open " + i, b.o[i], want[i].o); eq(name + " high " + i, b.h[i], want[i].h); eq(name + " low " + i, b.l[i], want[i].l); eq(name + " close " + i, b.c[i], want[i].c); }
    if (opt.volume !== false) eq(name + " volume 57", b.v[57], want[57].v);
    if (opt.flow) { eq(name + " has buy volume", !!b.bv, true); eq(name + " buy volume 57", b.bv[57], want[57].bv); }
    if (opt.trades) eq(name + " trades 57", b.n?.[57], want[57].n);
    if (opt.also) opt.also({ plan, out, b });
  });
}

// ---- bar formats ----------------------------------------------------------------------------------------------
const iso = (t) => { const d = D(t); return d.y + "-" + d.m + "-" + d.d + " " + d.H + ":" + d.M + ":" + d.S; };
const plain = (b) => [iso(b.t), b.o, b.h, b.l, b.c, b.v];
bars("generic.csv", "time,open,high,low,close,volume\n" + rows((b) => plain(b).join(",")));
bars("bom-crlf-quoted.csv", "\u{feff}\"Date\",\"Open\",\"High\",\"Low\",\"Close\",\"Volume\"\r\n" + BARS.map((b) => ['"' + iso(b.t) + '"', b.o, b.h, b.l, b.c, '"' + (b.v * 1000).toLocaleString("en-US") + '"'].join(",")).join("\r\n") + "\r\n",
  { also: ({ b }) => eq("quoted thousands", b.v[57], BARS[57].v * 1000), volume: false });
bars("mt5.csv", "<DATE>\t<TIME>\t<OPEN>\t<HIGH>\t<LOW>\t<CLOSE>\t<TICKVOL>\t<VOL>\t<SPREAD>\n" + rows((b) => { const d = D(b.t); return [d.y + "." + d.m + "." + d.d, d.H + ":" + d.M + ":" + d.S, b.o, b.h, b.l, b.c, b.v, 0, 12].join("\t"); }),
  { sep: "\t", also: ({ plan }) => eq("mt5 format name", plan.format, "MetaTrader-style bars") });
bars("mt4-noheader.csv", rows((b) => { const d = D(b.t); return [d.y + "." + d.m + "." + d.d, d.H + ":" + d.M, b.o, b.h, b.l, b.c, b.v].join(","); }));
bars("metastock.txt", "<TICKER>,<DTYYYYMMDD>,<TIME>,<OPEN>,<HIGH>,<LOW>,<CLOSE>,<VOL>\n" + rows((b) => { const d = D(b.t); return ["EURUSD", d.y + d.m + d.d, d.H + d.M + d.S, b.o, b.h, b.l, b.c, b.v].join(","); }));
bars("ctrader.csv", "Date,Open,High,Low,Close,Volume\n" + rows((b) => { const d = D(b.t); return [d.d + "/" + d.m + "/" + d.y + " " + d.H + ":" + d.M, b.o, b.h, b.l, b.c, b.v].join(","); }), { order: "dmy" });
bars("us-dates.csv", "Date,Time,Open,High,Low,Close,Volume\n" + rows((b) => { const d = D(b.t), h12 = (+d.H % 12) || 12; return [+d.m + "/" + +d.d + "/" + d.y, h12 + ":" + d.M + " " + (+d.H < 12 ? "AM" : "PM"), b.o, b.h, b.l, b.c, b.v].join(","); }), { order: "mdy" });
bars("tradingview.csv", "time,open,high,low,close,Volume,MA\n" + rows((b) => [new Date(b.t).toISOString().replace(".000Z", "Z"), b.o, b.h, b.l, b.c, b.v, b.c].join(",")));
bars("tradingview-unix.csv", "time,open,high,low,close\n" + rows((b) => [b.t / 1000, b.o, b.h, b.l, b.c].join(",")), { volume: false, also: ({ out }) => eq("no-volume note", out.report.notes.some((x) => x.includes("no volume")), true) });
bars("dukascopy.csv", "Gmt time,Open,High,Low,Close,Volume\n" + rows((b) => { const d = D(b.t); return [d.d + "." + d.m + "." + d.y + " " + d.H + ":" + d.M + ":" + d.S + ".000", b.o, b.h, b.l, b.c, b.v].join(","); }), { order: "dmy" });
bars("ninjatrader.txt", rows((b) => { const d = D(b.t); return [d.y + d.m + d.d + " " + d.H + d.M + d.S, b.o, b.h, b.l, b.c, b.v].join(";"); }), { sep: ";" });
bars("semicolon-decimal-comma.csv", "Date;Time;Open;High;Low;Close;Volume\n" + rows((b) => { const d = D(b.t); return [d.d + "." + d.m + "." + d.y, d.H + ":" + d.M, comma(b.o), comma(b.h), comma(b.l), comma(b.c), comma((b.v * 1000.5).toFixed(1))].join(";"); }),
  { sep: ";", decimal: ",", order: "dmy", volume: false, also: ({ b }) => eq("decimal-comma volume", b.v[57], +(BARS[57].v * 1000.5).toFixed(1)) });
bars("foreign-names.csv", "Datum;Zeit;Eroeffnung;Hoch;Tief;Schluss;Volumen\n" + rows((b) => { const d = D(b.t); return [d.d + "." + d.m + "." + d.y, d.H + ":" + d.M, comma(b.o), comma(b.h), comma(b.l), comma(b.c), b.v].join(";"); }),
  { unsure: true, sep: ";", decimal: ",", tweak: (p) => { eq("unknown column names open the dialog", p.sure, false); eq("and it says what is missing", missing(p).length, 2); p.roles = ["date", "clock", "open", "high", "low", "close", "volume"]; } }); // the person maps them in the dialog
bars("pipe.csv", "timestamp|open|high|low|close|volume\n" + rows((b) => [b.t, b.o, b.h, b.l, b.c, b.v].join("|")), { sep: "|" });
bars("epoch-micro.csv", "open_time,open,high,low,close,volume\n" + rows((b) => [b.t * 1000, b.o, b.h, b.l, b.c, b.v].join(",")));
bars("epoch-nano.csv", "ts,o,h,l,c,v\n" + rows((b) => [String(b.t) + "000000", b.o, b.h, b.l, b.c, b.v].join(",")));
bars("kraken-ohlcvt.csv", rows((b) => [b.t / 1000, b.o, b.h, b.l, b.c, b.v, b.n].join(",")), { trades: true });
bars("binance-klines.csv", rows((b) => [b.t, b.o, b.h, b.l, b.c, b.v, b.t + H - 1, (b.v * b.c).toFixed(2), b.n, b.bv, (b.bv * b.c).toFixed(2), 0].join(",")), { flow: true, trades: true });
bars("binance-klines-micro.csv", rows((b) => [b.t * 1000, b.o, b.h, b.l, b.c, b.v, (b.t + H) * 1000 - 1, (b.v * b.c).toFixed(2), b.n, b.bv, (b.bv * b.c).toFixed(2), 0].join(",")), { flow: true, trades: true });
bars("newest-first.csv", "Date,Open,High,Low,Close,Volume\n" + rows((b) => plain(b).join(","), [...BARS].reverse()), { also: ({ out }) => eq("newest first noticed", out.report.newestFirst, true) });
bars("unordered-duplicates.csv", "Date,Open,High,Low,Close,Volume\n" + rows((b) => plain(b).join(","), [...BARS.slice(200), ...BARS.slice(0, 200), BARS[5], BARS[6], BARS[300]]) + "Total,,,,,\n\n",
  { unsure: true, also: ({ out }) => { eq("duplicates counted", out.report.duplicates, 3); eq("unordered noticed", out.report.unordered, true); eq("junk row dropped", Object.values(out.report.dropped).reduce((a, b) => a + b, 0), 1); } });
bars("sep-line.csv", "sep=;\nDate;Open;High;Low;Close;Volume\n" + rows((b) => plain(b).join(";")), { sep: ";" });
bars("title-line.csv", "Exported by SomeBroker 2024\nDate;Open;High;Low;Close;Volume\n" + rows((b) => plain(b).join(";")), { sep: ";" });
bars("flow-export.csv", (() => { let cvd = 0; return "time_utc,open,high,low,close,volume,buy_volume,sell_volume,delta,cvd,trades\n" + rows((b) => { const dl = 2 * b.bv - b.v; cvd += dl; return [iso(b.t), b.o, b.h, b.l, b.c, b.v, b.bv, b.v - b.bv, dl, cvd, b.n].join(","); }); })(), { flow: true, trades: true }); // what the Flow panel downloads
bars("delta-only.csv", "time,open,high,low,close,volume,delta\n" + rows((b) => [...plain(b), 2 * b.bv - b.v].join(",")), { flow: true });
bars("bid-ask-volume.csv", "DateTime,Open,High,Low,Close,Volume,BidVolume,AskVolume,NumberOfTrades\n" + rows((b) => [...plain(b), b.v - b.bv, b.bv, b.n].join(",")), { flow: true, trades: true });
bars("with-book-columns.csv", "time_utc,open,high,low,close,volume,spread_bps,book_imbalance\n" + rows((b) => [...plain(b), BARS.indexOf(b) < 100 ? "" : 1.5, BARS.indexOf(b) < 100 ? "" : 0.25].join(",")),
  { also: ({ b }) => { eq("book column kept", b.x?.spread_bps?.[150], 1.5); eq("book column empty where the file is empty", Number.isNaN(b.x?.book_imbalance?.[10]), true); } });

// daily files: dates only, weekends missing
const DAYS = BARS.map((b, i) => ({ ...b, t: T0 + i * 24 * H })).filter((b) => { const wd = new Date(b.t).getUTCDay(); return wd !== 0 && wd !== 6; });
const day = { want: DAYS, tf: "1d" };
bars("yahoo.csv", "Date,Open,High,Low,Close,Adj Close,Volume\n" + rows((b) => { const d = D(b.t); return [d.y + "-" + d.m + "-" + d.d, b.o, b.h, b.l, b.c, (b.c * 0.97).toFixed(5), b.v].join(","); }, DAYS), { ...day, also: ({ plan, out }) => { eq("yahoo format name", plan.format, "Yahoo Finance bars"); eq("weekend breaks counted", out.report.gaps > 50, true); } });
bars("stooq.csv", "Date,Open,High,Low,Close,Volume\n" + rows((b) => { const d = D(b.t); return [d.y + d.m + d.d, b.o, b.h, b.l, b.c, b.v].join(","); }, DAYS), day);
bars("stooq-ticker.txt", "<TICKER>,<PER>,<DATE>,<TIME>,<OPEN>,<HIGH>,<LOW>,<CLOSE>,<VOL>,<OPENINT>\n" + rows((b) => { const d = D(b.t); return ["SPY.US", "D", d.y + d.m + d.d, "000000", b.o, b.h, b.l, b.c, b.v, 0].join(","); }, DAYS), day);
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
bars("investing.csv", '"Date","Price","Open","High","Low","Vol.","Change %"\n' + rows((b) => { const d = D(b.t); return ['"' + MON[+d.m - 1] + " " + d.d + ", " + d.y + '"', '"' + b.c + '"', '"' + b.o + '"', '"' + b.h + '"', '"' + b.l + '"', '"' + (b.v / 1000).toFixed(3) + 'K"', '"0.10%"'].join(","); }, [...DAYS].reverse()), day);
files["day-first-low-days.csv"] = "Date,Open,High,Low,Close\n" + rows((b) => { const d = D(b.t); return [d.d + "/" + d.m + "/" + d.y, b.o, b.h, b.l, b.c].join(","); }, DAYS.slice(0, 8));
checks.push(async () => {
  const { plan, b } = await read("day-first-low-days.csv", files["day-first-low-days.csv"]);
  eq("days that never pass 12 still read day first (the first number changes faster)", plan.dateOrder, "dmy");
  eq("day-first last time", b.t[b.t.length - 1], DAYS[7].t);
});
// broker time: the clock in the file is New York + 7 hours (UTC+2 in January)
bars("broker-time.csv", "Date,Time,Open,High,Low,Close,Volume\n" + rows((b) => { const d = D(b.t + 2 * H); return [d.y + "." + d.m + "." + d.d, d.H + ":" + d.M, b.o, b.h, b.l, b.c, b.v].join(","); }), { tweak: (p) => { p.tz = "broker"; } });
// fifteen-minute bars joined into hours by the timeframe control
const QUARTERS = [];
for (const b of BARS.slice(0, 320)) for (let k = 0; k < 4; k++) QUARTERS.push({ t: b.t + k * 15 * 60_000, o: k === 0 ? b.o : b.c, h: k === 1 ? b.h : Math.max(b.o, b.c), l: k === 2 ? b.l : Math.min(b.o, b.c), c: b.c, v: b.v / 4 });
bars("resample-15m.csv", "time,open,high,low,close,volume\n" + rows((b) => plain(b).join(","), QUARTERS), { want: BARS.slice(0, 320), tweak: (p) => { eq("15m noticed", p.fileTf, "15m"); p.tf = "1h"; } });

// ---- trades ---------------------------------------------------------------------------------------------------
// four trades inside each hour: the open, the high, the low, the close; the first is the only buy
const TR = [];
BARS.forEach((b, i) => [b.o, b.h, b.l, b.c].forEach((p, k) => TR.push({ id: i * 4 + k, t: b.t + k * 600_000 + 137, p, q: k === 0 ? b.bv : (b.v - b.bv) / 3, buy: k === 0 })));
function trades(name, text, opt = {}) {
  files[name] = text;
  checks.push(async () => {
    const { plan, out, b } = await read(name, text, (p) => { p.tf = "1h"; });
    eq(name + " kind", plan.kind, "trades");
    eq(name + " bar count", b.t.length, N); eq(name + " first time", b.t[0], T0);
    for (const i of [0, 57, N - 1]) { eq(name + " open " + i, b.o[i], BARS[i].o); eq(name + " high " + i, b.h[i], BARS[i].h); eq(name + " low " + i, b.l[i], BARS[i].l); eq(name + " close " + i, b.c[i], BARS[i].c); eq(name + " volume " + i, b.v[i], BARS[i].v, 1e-6); }
    eq(name + " trades a bar", b.n[57], 4);
    if (opt.side === false) eq(name + " has no buy volume", b.bv, undefined); else eq(name + " buy volume", b.bv[57], BARS[57].bv, 1e-6);
    eq(name + " says whether delta works", describe(out).some((x) => x.includes("delta")), true);
  });
}
trades("binance-aggTrades-spot.csv", rows((x) => [x.id, x.p, x.q, x.id, x.id, x.t * 1000, x.buy ? "False" : "True", "True"].join(","), TR));
trades("binance-aggTrades-futures.csv", "agg_trade_id,price,quantity,first_trade_id,last_trade_id,transact_time,is_buyer_maker\n" + rows((x) => [x.id, x.p, x.q, x.id, x.id, x.t, x.buy ? "false" : "true"].join(","), TR));
trades("binance-trades.csv", rows((x) => [x.id, x.p, x.q, (x.p * x.q).toFixed(4), x.t, x.buy ? "False" : "True", "True"].join(","), TR));
trades("generic-trades.csv", "time,price,size,side\n" + rows((x) => [new Date(x.t).toISOString(), x.p, x.q, x.buy ? "buy" : "sell"].join(","), TR));
trades("tardis-trades.csv", "exchange,symbol,timestamp,local_timestamp,id,side,price,amount\n" + rows((x) => ["binance", "BTCUSDT", x.t * 1000, x.t * 1000 + 900, x.id, x.buy ? "buy" : "sell", x.p, x.q].join(","), TR));
trades("trades-newest-first.csv", "timestamp;price;qty;is_buyer_maker\n" + rows((x) => [x.t, comma(x.p), comma(x.q), x.buy ? 0 : 1].join(";"), [...TR].reverse()));
trades("kraken-trades.csv", rows((x) => [(x.t / 1000).toFixed(3), x.p, x.q].join(","), TR), { side: false });
trades("ninjatrader-ticks.txt", rows((x) => { const d = D(x.t); return [d.y + d.m + d.d + " " + d.H + d.M + d.S + " 1370000", x.p, x.q].join(";"); }, TR), { side: false });

// ---- order book -----------------------------------------------------------------------------------------------
// a book every 20 seconds for 400 minutes: spread 2 bps, five levels a side one bps apart, bids twice the size of asks
const SNAP = [];
for (let i = 0; i < N * 3; i++) {
  const mid = 100 + Math.floor(i / 3) * 0.01, half = mid * 1e-4;
  SNAP.push({ t: T0 + i * 20_000, bids: [0, 1, 2, 3, 4].map((k) => [+(mid - half - k * mid * 1e-4).toFixed(6), 2 + k]), asks: [0, 1, 2, 3, 4].map((k) => [+(mid + half + k * mid * 1e-4).toFixed(6), 1 + k / 2]) });
}
function book(name, text, opt = {}) {
  files[name] = text;
  checks.push(async () => {
    const { plan, out, b } = await read(name, text);
    eq(name + " kind", plan.kind, opt.kind ?? "book");
    eq(name + " asks before importing", plan.sure, false);
    eq(name + " bars from the mid", b.t.length, N); eq(name + " mid close", b.c[57], 100.57, 1e-7);
    const j = joinBook(out.book, b.t, out.stepMs);
    eq(name + " every bar covered", j.covered, N);
    eq(name + " readings a bar", j.x.book_snapshots[57], 3);
    eq(name + " spread_bps", j.x.spread_bps[57], 2, 1e-4);
    if (opt.sizes !== false) {
      eq(name + " book_imbalance_top", j.x.book_imbalance_top[57], 1 / 3, 1e-6);
      eq(name + " micro_minus_mid_bps", j.x.micro_minus_mid_bps[57], 1 / 3, 1e-3); // (ask x 2 + bid x 1) / 3 sits a third of a bps above the mid
    } else eq(name + " no imbalance without sizes", j.x.book_imbalance_top, undefined);
    if (opt.deep !== false && opt.sizes !== false) {
      eq(name + " book_imbalance", j.x.book_imbalance[57], (20 - 10) / 30, 1e-6);
      eq(name + " book_bid_depth", j.x.book_bid_depth[57], 20, 1e-6); eq(name + " book_ask_depth", j.x.book_ask_depth[57], 10, 1e-6);
    } else eq(name + " no depth from one level", j.x.book_bid_depth, undefined);
    const t5 = Float64Array.from({ length: 80 }, (_, i) => T0 + i * 300_000), j5 = joinBook(out.book, t5, 300_000); // a five-minute bar averages its minutes
    eq(name + " 5m join count", j5.x.book_snapshots[3], 15); eq(name + " 5m join spread", j5.x.spread_bps[3], 2, 1e-4);
    const early = joinBook(out.book, Float64Array.from([T0 - 3 * H, T0 - 2 * H, T0 - H, T0]), H); // a market that starts before the file
    eq(name + " nothing invented before the file starts", Number.isNaN(early.x.spread_bps[1]), true); eq(name + " covered from the file's first hour", early.covered, 1);
    eq(name + " says the columns are partial", describe(out).some((x) => x.includes("Order book columns")), true);
  });
}
const wideHead = (lv, f) => Array.from({ length: lv }, (_, k) => f(k)).join(",");
book("book-wide-tardis.csv", "exchange,symbol,timestamp,local_timestamp," + wideHead(5, (k) => "asks[" + k + "].price,asks[" + k + "].amount") + "," + wideHead(5, (k) => "bids[" + k + "].price,bids[" + k + "].amount") + "\n" +
  rows((s) => ["binance", "BTCUSDT", s.t * 1000, s.t * 1000, ...s.asks.flat(), ...s.bids.flat()].join(","), SNAP)); // also what edgekit.orderflow.record_depth writes
book("DOM_XAUUSD_20240101.csv", "time_utc_ms,bid,ask,ticks," + wideHead(5, (k) => "b" + k + "p,b" + k + "v") + "," + wideHead(5, (k) => "a" + k + "p,a" + k + "v") + "\n" +
  rows((s) => [s.t, s.bids[0][0], s.asks[0][0], 3, ...s.bids.flat(), ...s.asks.flat()].join(","), SNAP)); // a cTrader depth recorder
book("book-long.csv", "time,side,price,size,level\n" + rows((s) => [...s.bids.map(([p, q], k) => [new Date(s.t).toISOString(), "bid", p, q, k].join(",")), ...s.asks.map(([p, q], k) => [new Date(s.t).toISOString(), "ask", p, q, k].join(","))].join("\n"), SNAP));
book("bookTicker.csv", "update_id,best_bid_price,best_bid_qty,best_ask_price,best_ask_qty,transaction_time,event_time\n" + rows((s) => [SNAP.indexOf(s), s.bids[0][0], s.bids[0][1], s.asks[0][0], s.asks[0][1], s.t, s.t + 3].join(","), SNAP), { kind: "quotes", deep: false });
book("TICK_EURUSD_20240101_20240102.csv", "time_utc_ms,bid,ask\n" + rows((s) => [s.t, s.bids[0][0], s.asks[0][0]].join(","), SNAP), { kind: "quotes", sizes: false }); // a cTrader tick exporter
book("mt5-ticks.csv", "<DATE>\t<TIME>\t<BID>\t<ASK>\t<LAST>\t<VOLUME>\t<FLAGS>\n" + rows((s) => { const d = D(s.t), i = SNAP.indexOf(s); return [d.y + "." + d.m + "." + d.d, d.H + ":" + d.M + ":" + d.S + ".000", i % 3 === 1 ? "" : s.bids[0][0], i % 3 === 2 ? "" : s.asks[0][0], "", "", 6].join("\t"); }, SNAP), { kind: "quotes", sizes: false }); // only the side that changed is written
// updates: a full snapshot, then changes
files["book-updates.csv"] = "exchange,symbol,timestamp,local_timestamp,is_snapshot,side,price,amount\n" + (() => {
  const s0 = SNAP[0], out = [], row = (t, snap, side, p, q) => ["x", "BTCUSDT", t * 1000, t * 1000, snap, side, p, q].join(",");
  for (const [p, q] of s0.bids) out.push(row(T0, "true", "bid", p, q));
  for (const [p, q] of s0.asks) out.push(row(T0, "true", "ask", p, q));
  out.push(row(T0 + 500, "false", "bid", 50, 9)); // far from the market: outside the depth band
  for (let i = 1; i <= 1500; i++) out.push(row(T0 + i * 20_000, "false", "ask", s0.asks[4][0], i % 2 ? 3.5 : 3)); // the fifth ask flickers
  out.push(row(T0 + 1500 * 20_000 + 10, "false", "ask", s0.asks[0][0], 0)); // the best ask is pulled
  out.push(row(T0 + 1506 * 20_000, "false", "ask", s0.asks[4][0], 3));
  return out.join("\n") + "\n";
})();
checks.push(async () => {
  const { plan, out, b } = await read("book-updates.csv", files["book-updates.csv"]);
  eq("updates kind", plan.kind, "updates");
  const j = joinBook(out.book, b.t, out.stepMs);
  eq("updates spread before", j.x.spread_bps[10], 2, 1e-3); eq("updates top imbalance", j.x.book_imbalance_top[10], 1 / 3, 1e-6); eq("updates bid depth ignores the far order", j.x.book_bid_depth[10], 20, 1e-6);
  eq("updates spread after the best ask is pulled", j.x.spread_bps[b.t.length - 1], 3, 1e-3);
});
// Binance futures bookDepth: resting size by percent from the price
const bandRows = [];
for (let i = 0; i < N; i++) for (const pc of [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) bandRows.push([iso(T0 + i * 60_000 + 8000), pc, pc < 0 ? 300 * -pc : 100 * pc, 1e6].join(","));
files["BTCUSDT-bookDepth-2024-01-01.csv"] = "timestamp,percentage,depth,notional\n" + bandRows.join("\n") + "\n";
checks.push(async () => {
  const { plan, out } = await read("BTCUSDT-bookDepth-2024-01-01.csv", files["BTCUSDT-bookDepth-2024-01-01.csv"]);
  eq("bands kind", plan.kind, "bands"); eq("bands make no bars of their own", out.bars, null);
  const j = joinBook(out.book, Float64Array.from({ length: 100 }, (_, i) => T0 + i * 60_000), 60_000);
  eq("bands depth_bid_1pct", j.x.depth_bid_1pct[7], 300); eq("bands depth_ask_5pct", j.x.depth_ask_5pct[7], 500); eq("bands depth_imbalance_1pct", j.x.depth_imbalance_1pct[7], 0.5);
});

// ---- the small parts ------------------------------------------------------------------------------------------
checks.push(async () => {
  const t = Date.UTC(2024, 2, 5, 14, 30, 15);
  for (const [s, order] of [["2024-03-05 14:30:15", "ymd"], ["2024-03-05T14:30:15Z", "ymd"], ["2024-03-05T14:30:15.000+00:00", "ymd"], ["2024-03-05T16:30:15+02:00", "ymd"], ["2024.03.05 14:30:15", "ymd"], ["2024/03/05 14:30:15", "ymd"],
    ["05.03.2024 14:30:15.000", "dmy"], ["05/03/2024 14:30:15", "dmy"], ["03/05/2024 14:30:15", "mdy"], ["3/5/24 2:30:15 PM", "mdy"], ["05-Mar-2024 14:30:15", "dmy"], ["Mar 5, 2024 14:30:15", "ymd"], ["5 Mar 2024 14:30:15", "ymd"],
    ["20240305 143015", "ymd"], ["20240305143015", "ymd"], ["05.03.2024 14:30:15.000 GMT-0000", "dmy"], [String(t / 1000), "ymd"], [String(t), "ymd"], [String(t) + "000", "ymd"], [String(t) + "000000", "ymd"], [(t / 1000).toFixed(3), "ymd"]])
    eq("stamp " + s, stamp(s, order), t);
  eq("stamp date only", stamp("2024-03-05"), Date.UTC(2024, 2, 5)); eq("stamp yyyymmdd", stamp("20240305"), Date.UTC(2024, 2, 5)); eq("stamp junk", Number.isNaN(stamp("hello")), true); eq("stamp month 13", Number.isNaN(stamp("2024-13-05")), true);
  eq("num plain", num("1234.5"), 1234.5); eq("num thousands", num("1,234,567.5"), 1234567.5); eq("num decimal comma", num("1.234,5", ","), 1234.5); eq("num spaces", num("1 234,5", ","), 1234.5); eq("num K", num("12.5K"), 12500); eq("num M", num("1.2M"), 1.2e6);
  eq("num empty", Number.isNaN(num("")), true); eq("num text", Number.isNaN(num("abc")), true); eq("num infinity", Number.isNaN(num("Infinity")), true);
  eq("New York winter", zone("America/New_York")(Date.UTC(2024, 0, 15, 9, 30)), Date.UTC(2024, 0, 15, 14, 30)); eq("New York summer", zone("America/New_York")(Date.UTC(2024, 6, 15, 9, 30)), Date.UTC(2024, 6, 15, 13, 30));
  eq("broker summer", zone("broker")(Date.UTC(2024, 6, 15, 0, 0)), Date.UTC(2024, 6, 14, 21, 0)); eq("India", zone("Asia/Kolkata")(Date.UTC(2024, 0, 1, 5, 30)), Date.UTC(2024, 0, 1));
});
// packed files: .gz, and a .zip the way Binance publishes its history
checks.push(async () => {
  const text = files["binance-klines.csv"], raw = Buffer.from(text), packed = deflateRawSync(raw), name = Buffer.from("BTCUSDT-1h-2024-01.csv");
  const zip = (flags, sizes) => {
    const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(flags, 6); local.writeUInt16LE(8, 8);
    if (sizes) { local.writeUInt32LE(packed.length, 18); local.writeUInt32LE(raw.length, 22); }
    local.writeUInt16LE(name.length, 26);
    const central = Buffer.alloc(46); central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(8, 10); central.writeUInt32LE(packed.length, 20); central.writeUInt32LE(raw.length, 24); central.writeUInt16LE(name.length, 28);
    const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(46 + name.length, 12); end.writeUInt32LE(30 + name.length + packed.length, 16);
    return new Blob([local, name, packed, central, name, end]);
  };
  for (const [label, blob] of [["gz", new Blob([gzipSync(raw)])], ["zip", zip(0, true)], ["zip with sizes at the end", zip(8, false)]]) {
    const plan = await sniffFile(blob, "download." + (label === "gz" ? "csv.gz" : "zip")), src = await openFile(blob, "x");
    const out = await runImport(src.stream(), plan);
    eq(label + " bars", out.bars.t.length, N); eq(label + " close", out.bars.c[57], BARS[57].c); eq(label + " buy volume", out.bars.bv[57], BARS[57].bv);
    if (label !== "gz") eq(label + " takes its name from the file inside", plan.symbol, "BTCUSDT-1h-2024-01");
  }
  let threw = "";
  try { await sniffFile(new Blob([new Uint8Array([0x25, 0x50, 0x44, 0x46, 0, 0, 1, 2, 0, 0])]), "report.pdf"); } catch (e) { threw = e.message; }
  eq("a file that is not text is refused in plain words", threw.includes("not a text file") || threw.includes("no rows"), true);
  threw = "";
  try { sniff("hello\nworld\nagain\n", "notes.csv"); } catch (e) { threw = e.message; }
  eq("a file that is not a table is refused in plain words", threw.includes("not look like a table"), true);
});
// a large file must stream: 1.2 million rows in pieces, without holding the text
checks.push(async () => {
  const n = 1_200_000, enc = new TextEncoder(), t0 = Date.now();
  let i = 0;
  const stream = new ReadableStream({ pull(ctl) {
    if (i >= n) return ctl.close();
    let s = i === 0 ? "time,price,size,side\n" : "";
    for (const end = Math.min(n, i + 20_000); i < end; i++) s += (T0 + i * 250) + "," + (100 + (i % 97) * 0.01) + ",0.5," + (i % 3 ? "sell" : "buy") + "\n";
    ctl.enqueue(enc.encode(s));
  } });
  const plan = sniff("time,price,size,side\n" + T0 + ",100,0.5,buy\n" + (T0 + 250) + ",100.01,0.5,sell\n", "big.csv");
  plan.tf = "1m";
  const out = await runImport(stream, plan);
  eq("big file bars", out.bars.t.length, n / 240); eq("big file volume", out.bars.v[100], 120); eq("big file buy volume", out.bars.bv[100], 40);
  console.log("  1.2 million trades streamed in " + (Date.now() - t0) + " ms");
});

const at = process.argv.indexOf("--write");
if (at > 0) {
  const dir = process.argv[at + 1];
  mkdirSync(dir, { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  writeFileSync(join(dir, "generic.csv.gz"), gzipSync(files["generic.csv"]));
  console.log("wrote " + (Object.keys(files).length + 1) + " fixture files to " + dir);
}
for (const c of checks) { try { await c(); } catch (e) { failed++; console.log("  FAIL (threw) " + (e?.stack ?? e)); } }
console.log(passed + " checks passed, " + failed + " failed, " + Object.keys(files).length + " formats");
process.exit(failed ? 1 : 0);
