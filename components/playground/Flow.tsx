"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { barFlow, feed, imbalance, microprice, nice, slippage, walls, type FlowState, type FpBar, type Level } from "@/lib/playground/flow";
import { coverage } from "@/lib/playground/data";
import { pickFile } from "@/lib/playground/import";
import { BOOK_COLUMNS } from "@/lib/playground/importer";
import { lab, useLab } from "@/lib/playground/lab";
import type { Dataset } from "@/lib/playground/types";
import { download, fmt } from "@/lib/playground/util";

const eyebrow = "font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted";
const btn = "rounded border border-border px-2 py-1 text-[11px] text-fg-soft transition hover:border-border-strong! hover:text-fg aria-pressed:bg-surface-2 aria-pressed:text-fg";
const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const qty = (q: number) => (q >= 1000 ? fmt.int(q) : q >= 100 ? q.toFixed(1) : q >= 1 ? q.toFixed(2) : q >= 0.01 ? q.toFixed(3) : q > 0 ? q.toPrecision(2) : "0");
const PX = [0, 2, 4, 6].map((d) => new Intl.NumberFormat("en-US", { minimumFractionDigits: d === 2 ? 2 : 0, maximumFractionDigits: d }));
/** A price to the cent (or finer for small prices): book levels sit closer together than a chart label shows. */
const px = (p: number) => PX[p >= 1000 ? 1 : p >= 1 ? 2 : 3].format(p);
const bps = (x: number) => (Number.isFinite(x) ? (Math.abs(x) < 0.1 ? x.toFixed(3) : x.toFixed(2)) + " bps" : "–");
const clock = (ms: number) => new Date(ms).toISOString().slice(11, 19);
const signed = (x: number, d = 2) => (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(d);

/** Live order flow and order book for the loaded market. It runs only while this panel is open. */
export function FlowView() {
  const { dev, data, settings } = useLab();
  const s = useSyncExternalStore(feed.subscribe, feed.get, feed.get);
  const m = settings.market, live = m.source === "binance";
  useEffect(() => {
    if (!live) return;
    feed.open(m.symbol);
    return () => feed.close();
  }, [live, m.symbol]);
  const hist = useMemo(() => (dev ? barFlow(dev.ds) : null), [dev]);

  if (!live) {
    return (
      <div className="p-4">
        <p className={eyebrow}>(Order flow) · {m.symbol} · {m.source === "csv" ? "from your file" : "no live feed"}</p>
        {dev && data && <FileFlow dev={dev.ds} all={data} hist={hist} />}
        <p className="mt-4 text-[11px] leading-4 text-muted">
          There is no live order book for this market: the live book and tape come from Binance&rsquo;s free public feed, so they work for crypto only. What is shown here comes from the bars and files loaded in this browser. Nothing was uploaded.
        </p>
      </div>
    );
  }
  const mid = s.bids.length && s.asks.length ? (s.bids[0][0] + s.asks[0][0]) / 2 : NaN;
  const deepB = s.deep?.bids ?? s.bids, deepA = s.deep?.asks ?? s.asks;
  const shown = s.bars.slice(-8), dl = s.bars.reduce((a, b) => a + b.buy - b.sell, 0), vol = s.bars.reduce((a, b) => a + b.buy + b.sell, 0), buyVol = s.bars.reduce((a, b) => a + b.buy, 0);
  const cost = slippage(deepA, 100_000), mp = microprice(s.bids, s.asks);
  const tile = (k: string, v: string, tone = "", title = "") => <div title={title} className="px-3 py-2 shadow-[0_0_0_0.5px_var(--border)]"><p className={`font-mono text-[13.5px] font-semibold ${tone || "text-fg"}`}>{v}</p><p className="mt-0.5 text-[10.5px] leading-4 text-muted">{k}</p></div>;
  const tone = (x: number) => (x > 0.05 ? "text-accent" : x < -0.05 ? "text-danger" : "");
  const base = Number.isFinite(mid) ? nice(mid * 0.0002) : s.tick;
  return (
    <div className="p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className={eyebrow}>(Order flow) · {m.symbol} · live</p>
        <span className="flex items-center gap-1.5 font-mono text-[11px] text-muted">
          <i className={`h-1.5 w-1.5 rounded-full ${s.status === "live" ? "bg-accent" : s.status === "error" ? "bg-danger" : "bg-warn"}`} />
          {s.status === "live" ? "Live" : s.status === "connecting" ? "Connecting" : s.status === "paused" ? "Paused" : s.status === "error" ? "Stopped" : "Off"}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          {([["1m", 60_000], ["5m", 300_000], ["15m", 900_000]] as const).map(([l, ms]) => <button key={l} aria-pressed={s.barMs === ms} className={btn} onClick={() => feed.open(m.symbol, ms)}>{l}</button>)}
          <select aria-label="Price step of the footprint" className={`${btn} bg-transparent`} value={String(s.tick)} onChange={(e) => feed.setTick(Number(e.target.value))}>
            {[...new Set([base / 5, base / 2, base, base * 2, base * 5, s.tick])].sort((a, b) => a - b).map((t) => <option key={t} value={String(t)}>step {fmt.price(t)}</option>)}
          </select>
          {s.status === "paused" || s.status === "error" ? <button className={btn} onClick={() => feed.open(m.symbol)}>Resume</button> : <button className={btn} onClick={() => feed.pause()}>Pause</button>}
        </div>
      </div>
      {s.error && <p role="alert" className="mt-2 rounded border border-danger/40! px-2.5 py-1.5 text-xs text-danger">{s.error}</p>}

      <div className="mt-3 grid grid-cols-2 overflow-hidden rounded-md sm:grid-cols-3 xl:grid-cols-6">
        {tile("Spread", Number.isFinite(mid) ? bps((s.asks[0][0] - s.bids[0][0]) / mid * 1e4) : "–", "", "Best ask minus best bid, in hundredths of a percent of the price.")}
        {tile("Book imbalance, top 20", s.bids.length ? signed(imbalance(s.bids, s.asks, 20)) : "–", tone(imbalance(s.bids, s.asks, 20)), "(bids − asks) ÷ (bids + asks) over the 20 best prices a side. Above zero, more size is waiting to buy.")}
        {tile(`Book imbalance, ${deepB.length + deepA.length} levels`, s.deep ? signed(imbalance(deepB, deepA)) : "–", tone(imbalance(deepB, deepA)), "The same measure over the whole snapshot.")}
        {tile("Microprice vs mid", Number.isFinite(mp) ? signed((mp / mid - 1) * 1e4) + " bps" : "–", tone((mp / mid - 1) * 2e4), "The mid weighted by the size at the best bid and ask. It leans toward the thinner side.")}
        {tile(`Delta, last ${s.bars.length} bars`, s.bars.length ? signed(dl) : "–", tone(vol > 0 ? dl / vol : 0), "Volume bought at the ask minus volume sold at the bid.")}
        {tile("Market buy of $100k", Number.isFinite(cost.bps) ? bps(cost.bps) + (cost.filled < 0.999 ? " (book too thin)" : "") : "–", "", "How far above the best ask the average fill would be, from the resting orders right now.")}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[13.5rem_minmax(0,1fr)_12.5rem]">
        <Ladder s={s} mid={mid} />
        <div className="min-w-0">
          <p className={eyebrow}>(Resting orders through time)</p>
          <Heat s={s} />
          <p className={`${eyebrow} mt-3`}>(Depth: cumulative size on each side)</p>
          <Depth bids={deepB} asks={deepA} />
          <Walls bids={deepB} asks={deepA} />
        </div>
        <Tape s={s} />
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <p className={eyebrow}>(Footprint: sold at the bid × bought at the ask, at each price)</p>
          {s.filled < 1 && <span className="font-mono text-[10.5px] text-muted">loading recent trades {Math.round(s.filled * 100)}%</span>}
          {vol > 0 && <span className="font-mono text-[10.5px] text-muted">{(buyVol / vol * 100).toFixed(0)}% of volume was bought at the ask</span>}
        </div>
        <Footprint bars={shown} tick={s.tick} />
      </div>

      {dev && data && <FileFlow dev={dev.ds} all={data} hist={hist} />}
      <p className="mt-3 text-[11px] leading-4 text-muted">
        Straight from Binance&rsquo;s public feed to this browser. Nothing here passes through an edgekit server, and it stops when you leave this panel. The live book cannot be backtested: no free source keeps its full history. Bar-level delta can, for the whole history.
      </p>
    </div>
  );
}

/** The loaded bars with their order flow and order-book columns, as a file that edgekit, pandas or a spreadsheet can read, and that loads back in here. */
function exportFlow(d: Dataset) {
  const extra = Object.keys(d.x ?? {}), bv = d.bv;
  const rows = [["time_utc,open,high,low,close,volume", ...(bv ? ["buy_volume,sell_volume,delta,cvd"] : []), ...(d.n ? ["trades"] : []), ...extra].join(",")];
  for (let i = 0, cvd = 0; i < d.t.length; i++) {
    const row: (string | number)[] = [new Date(d.t[i]).toISOString().slice(0, 19).replace("T", " "), d.o[i], d.h[i], d.l[i], d.c[i], d.v[i]];
    if (bv) { const dl = 2 * bv[i] - d.v[i]; cvd += dl; row.push(bv[i], +(d.v[i] - bv[i]).toFixed(8), +dl.toFixed(8), +cvd.toFixed(8)); }
    if (d.n) row.push(d.n[i]);
    for (const k of extra) { const q = d.x![k][i]; row.push(q === q ? +q.toPrecision(10) : ""); }
    rows.push(row.join(","));
  }
  download(`${d.symbol.replace(/[^A-Za-z0-9._-]/g, "_")}-${d.tf}-orderflow.csv`, rows.join("\n") + "\n", "text/csv");
}

const code = "font-mono text-[11px] text-fg";
const short = (x: number) => (Math.abs(x) >= 1000 ? fmt.int(x) : Math.abs(x) >= 10 ? x.toFixed(1) : Math.abs(x) >= 0.1 ? x.toFixed(2) : x.toPrecision(2));

/** Order flow and order-book readings that sit in the bars themselves: what is there, for which dates, and what it cannot do. */
function FileFlow({ dev, all, hist }: { dev: Dataset; all: Dataset; hist: ReturnType<typeof barFlow> }) {
  const cols = useMemo(() => Object.keys(all.x ?? {}).map((name) => ({ name, all: coverage(all, name), dev: coverage(dev, name) })).filter((c) => c.all), [all, dev]);
  const lead = cols.find((c) => c.name !== "book_snapshots") ?? cols[0];
  const link = "cursor-pointer text-accent underline-offset-2 hover:underline";
  return (
    <div className="mt-3 space-y-3 text-xs leading-5 text-fg-soft">
      {all.note && all.note.length > 0 && (
        <div className="rounded-md border border-border bg-surface px-3 py-2">
          <p className="font-medium text-fg">What {all.file ?? "this file"} gave</p>
          <ul className="mt-0.5 list-disc pl-4">{all.note.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
      )}
      {hist ? (
        <p className="rounded-md border border-border bg-surface px-3 py-2">
          On the loaded {dev.tf} bars (last {hist.bars}): {(hist.buy_share * 100).toFixed(1)}% of volume was bought at the ask, CVD moved {signed(hist.cvd, 0)} while price moved {signed(hist.price_change * 100, 1)}%.
          {" "}Every bar carries this, so strategies and the agent can use <code className={code}>bars[&quot;delta&quot;]</code>, <code className={code}>bars[&quot;buy_volume&quot;]</code> and <code className={code}>ek.orderflow.cvd(bars)</code>. Turn on Delta and CVD in the chart toolbar to see them.
        </p>
      ) : (
        <p className="rounded-md border border-border bg-surface px-3 py-2">
          These bars do not say how much of the volume was buying, so there is no delta or CVD here. A file of trades with a side (buy or sell), or bars with a <code className={code}>buy_volume</code> column, brings them.
        </p>
      )}
      {lead?.all ? (
        <div className="rounded-md border border-border px-3 py-2.5">
          <p className="font-medium text-fg">Order book columns from your file</p>
          <p>
            {fmt.int(lead.all.n)} of {fmt.int(all.t.length)} bars have a reading, from {fmt.day(lead.all.from)} to {fmt.day(lead.all.to)}. Bars outside those dates are empty, so a rule that uses these columns can only trade inside them.
            {lead.dev ? (lead.dev.n < lead.all.n ? ` ${fmt.int(lead.dev.n)} of them are in the part you test on. The rest are in the sealed stretch kept for the final check.` : "")
              : " All of them fall in the sealed stretch kept for the final check, so everyday tests cannot see them. To develop on this file, load it as its own market: it then seals only its last fifth."}
          </p>
          <div className="mt-2 grid grid-cols-2 overflow-hidden rounded-md sm:grid-cols-3 xl:grid-cols-6">
            {cols.map((c) => (
              <div key={c.name} title={BOOK_COLUMNS[c.name] ?? "A column from your file"} className="px-3 py-2 shadow-[0_0_0_0.5px_var(--border)]">
                <p className="font-mono text-[13px] font-semibold text-fg">{short(c.all!.mean)}</p>
                <p className="mt-0.5 break-all font-mono text-[10.5px] leading-4 text-muted">{c.name}</p>
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-muted">The figures are averages over the bars that have a reading. Hover a name for what it measures. In a strategy or indicator: <code className={code}>bars[&quot;{lead.name}&quot;]</code>.</p>
          <BookLine d={all} name={lead.name} />
        </div>
      ) : (
        <p className="rounded-md border border-border px-3 py-2">
          No order book file is loaded for this market. Past order books are not published free anywhere, so they have to come from a file you recorded or bought: snapshots of the book, or best bid and ask. Loading one adds spread, imbalance and depth as bar columns, for the dates the file covers and no others.
        </p>
      )}
      <p className="flex flex-wrap gap-x-4 gap-y-1">
        <button type="button" className={link} onClick={() => pickFile((f) => void lab.loadCsv(f))}>Load a trade or order book file</button>
        {(dev.bv || cols.length > 0) && <button type="button" className={link} onClick={() => exportFlow(dev)}>Download these bars with their columns (CSV)</button>}
        {lab.hasBookFile() && <button type="button" className="cursor-pointer text-muted underline-offset-2 hover:text-danger hover:underline" onClick={() => void lab.removeBookFile()}>Remove the order book columns</button>}
      </p>
    </div>
  );
}

/** One imported column over the bars that have it. */
function BookLine({ d, name }: { d: Dataset; name: string }) {
  const pts = useMemo(() => {
    const a = d.x?.[name], out: number[] = [];
    if (a) for (let i = 0; i < a.length; i++) if (a[i] === a[i]) out.push(a[i]);
    const step = Math.max(1, Math.ceil(out.length / 600));
    return out.filter((_, i) => i % step === 0);
  }, [d, name]);
  const ref = useCanvas((g, w, h) => {
    if (pts.length < 2) return;
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p < lo) lo = p; if (p > hi) hi = p; }
    if (hi === lo) { hi += 1; lo -= 1; }
    g.strokeStyle = css("--accent"); g.lineWidth = 1.2; g.beginPath();
    pts.forEach((p, i) => { const x = (i / (pts.length - 1)) * w, y = h - 12 - ((p - lo) / (hi - lo)) * (h - 20); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    g.stroke();
    g.font = "10px ui-monospace, monospace"; g.fillStyle = css("--muted");
    g.fillText(name + ", bar by bar where the file has it", 4, 10);
    const top = short(hi), low = short(lo);
    g.fillText(top, w - g.measureText(top).width - 4, 10); g.fillText(low, w - g.measureText(low).width - 4, h - 2);
  }, [pts, name]);
  if (pts.length < 2) return null;
  return <canvas ref={ref} role="img" aria-label={"The column " + name + " through time"} className="mt-2 h-20 w-full rounded-md border border-border bg-bg" />;
}

function Ladder({ s, mid }: { s: FlowState; mid: number }) {
  const rows = 14, asks = s.asks.slice(0, rows), bids = s.bids.slice(0, rows);
  const top = Math.max(1e-12, ...asks.map((l) => l[1]), ...bids.map((l) => l[1]));
  const row = (l: Level, side: "ask" | "bid") => (
    <li key={side + l[0]} className="relative flex justify-between px-2 py-px font-mono text-[11px] tabular-nums">
      <i className={`absolute inset-y-0 right-0 ${side === "ask" ? "bg-danger/15" : "bg-accent/15"}`} style={{ width: `${Math.min(100, l[1] / top * 100)}%` }} />
      <span className={`relative ${side === "ask" ? "text-danger" : "text-accent"}`}>{px(l[0])}</span><span className="relative text-fg-soft">{qty(l[1])}</span>
    </li>
  );
  return (
    <div>
      <p className={eyebrow}>(Order book)</p>
      <ul aria-label="Order book" className="mt-1.5 rounded-md border border-border py-1">
        {asks.length === 0 && <li className="px-2 py-6 text-center text-xs text-muted">Waiting for the book…</li>}
        {[...asks].reverse().map((l) => row(l, "ask"))}
        {Number.isFinite(mid) && <li className="my-0.5 border-y border-border bg-surface px-2 py-1 text-center font-mono text-[12px] font-semibold text-fg">{px(mid)}</li>}
        {bids.map((l) => row(l, "bid"))}
      </ul>
    </div>
  );
}

function Tape({ s }: { s: FlowState }) {
  const big = useMemo(() => { const q = s.tape.map((t) => t.q).sort((a, b) => a - b); return q.length ? q[Math.floor(q.length * 0.9)] : Infinity; }, [s.tape]);
  return (
    <div>
      <p className={eyebrow}>(Trades as they happen)</p>
      <ul aria-label="Recent trades" className="mt-1.5 max-h-[27rem] overflow-hidden rounded-md border border-border py-1">
        {s.tape.length === 0 && <li className="px-2 py-6 text-center text-xs text-muted">Waiting for trades…</li>}
        {s.tape.slice(0, 30).map((t, i) => (
          <li key={t.t + ":" + i} className={`flex justify-between gap-2 px-2 py-px font-mono text-[11px] tabular-nums ${t.q >= big ? (t.s > 0 ? "bg-accent/10" : "bg-danger/10") : ""}`}>
            <span className="text-muted">{clock(t.t)}</span><span className={t.s > 0 ? "text-accent" : "text-danger"}>{px(t.p)}</span><span className={t.q >= big ? "font-semibold text-fg" : "text-fg-soft"}>{qty(t.q)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-[10.5px] leading-4 text-muted">Green lifted the ask (a buyer in a hurry). Red hit the bid. Shaded rows are the largest tenth.</p>
    </div>
  );
}

function useCanvas(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[]) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const paint = () => {
      const r = el.getBoundingClientRect(), k = window.devicePixelRatio || 1;
      if (r.width < 10) return;
      if (el.width !== Math.round(r.width * k) || el.height !== Math.round(r.height * k)) { el.width = Math.round(r.width * k); el.height = Math.round(r.height * k); }
      const g = el.getContext("2d")!;
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, r.width, r.height);
      draw(g, r.width, r.height);
    };
    const id = requestAnimationFrame(paint), ro = new ResizeObserver(paint);
    ro.observe(el);
    return () => { cancelAnimationFrame(id); ro.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller lists what the picture depends on
  }, deps);
  return ref;
}

/** Depth heatmap: each column is one snapshot of the book, brightness is resting size, the line is the mid. */
function Heat({ s }: { s: FlowState }) {
  const ref = useCanvas((g, w, h) => {
    const snaps = s.heat;
    g.font = "10px ui-monospace, monospace";
    if (snaps.length < 2) { g.fillStyle = css("--muted"); g.fillText("Collecting snapshots of the book. A picture forms within a few seconds.", 8, 18); return; }
    const last = snaps[snaps.length - 1];
    let lo = Infinity, hi = -Infinity;
    for (const x of snaps) { if (x.mid < lo) lo = x.mid; if (x.mid > hi) hi = x.mid; }
    let reach = 0;
    for (let i = 0; i < last.px.length; i++) reach = Math.max(reach, Math.abs(last.px[i] - last.mid));
    lo -= reach * 0.9; hi += reach * 0.9;
    const step = last.px.length > 1 ? Math.abs(last.px[1] - last.px[0]) || 1 : 1, axis = 54;
    const slots = Math.max(snaps.length, 40), X = (i: number) => (i / slots) * (w - axis), Y = (p: number) => h - ((p - lo) / (hi - lo)) * h;
    const cw = (w - axis) / slots + 0.6, ch = Math.max(1.5, (step / (hi - lo)) * h + 0.5);
    const sizes = Array.from(last.sz).sort((a, b) => a - b), cap = sizes[Math.floor(sizes.length * 0.97)] || 1;
    const bid = css("--accent"), ask = css("--danger");
    snaps.forEach((x, i) => {
      for (let k = 0; k < x.px.length; k++) {
        const p = x.px[k];
        if (p < lo || p > hi) continue;
        g.globalAlpha = Math.min(1, Math.pow(x.sz[k] / cap, 0.6)) * 0.9;
        g.fillStyle = p < x.mid ? bid : ask;
        g.fillRect(X(i), Y(p) - ch, cw, ch);
      }
    });
    g.globalAlpha = 1; g.strokeStyle = css("--fg"); g.lineWidth = 1.2; g.beginPath();
    snaps.forEach((x, i) => (i ? g.lineTo(X(i) + cw / 2, Y(x.mid)) : g.moveTo(X(i) + cw / 2, Y(x.mid))));
    g.stroke();
    g.clearRect(w - axis, 0, axis, h);
    g.fillStyle = css("--muted");
    for (let k = 0; k <= 4; k++) { const p = lo + ((hi - lo) * k) / 4; g.fillText(fmt.price(p), w - axis + 4, Math.min(h - 3, Math.max(10, Y(p) + 3))); }
    g.fillText(clock(snaps[0].t), 4, h - 4);
  }, [s.heat]);
  return <canvas ref={ref} role="img" aria-label="Heatmap of resting orders by price through time" className="mt-1.5 h-56 w-full rounded-md border border-border bg-bg" />;
}

function Depth({ bids, asks }: { bids: Level[]; asks: Level[] }) {
  const ref = useCanvas((g, w, h) => {
    if (!bids.length || !asks.length) return;
    const lo = bids[bids.length - 1][0], hi = asks[asks.length - 1][0], axis = 14;
    let cb = 0, ca = 0;
    const B = bids.map(([p, q]) => [p, (cb += q)] as const), A = asks.map(([p, q]) => [p, (ca += q)] as const), top = Math.max(cb, ca) || 1;
    const X = (p: number) => ((p - lo) / (hi - lo)) * w, Y = (v: number) => (h - axis) - (v / top) * (h - axis - 6);
    const area = (pts: readonly (readonly [number, number])[], color: string) => {
      g.beginPath(); g.moveTo(X(pts[0][0]), Y(0));
      for (const [p, v] of pts) g.lineTo(X(p), Y(v));
      g.lineTo(X(pts[pts.length - 1][0]), Y(0)); g.closePath();
      g.globalAlpha = 0.2; g.fillStyle = color; g.fill();
      g.globalAlpha = 1; g.strokeStyle = color; g.lineWidth = 1.2; g.beginPath();
      pts.forEach(([p, v], i) => (i ? g.lineTo(X(p), Y(v)) : g.moveTo(X(p), Y(v)))); g.stroke();
    };
    area(B, css("--accent")); area(A, css("--danger"));
    g.font = "10px ui-monospace, monospace"; g.fillStyle = css("--muted");
    g.fillText(fmt.price(lo), 4, h - 3);
    const t = fmt.price(hi); g.fillText(t, w - g.measureText(t).width - 4, h - 3);
    g.fillText(qty(cb) + " bid", 4, 11);
    const a = qty(ca) + " offered"; g.fillText(a, w - g.measureText(a).width - 4, 11);
  }, [bids, asks]);
  return <canvas ref={ref} role="img" aria-label="Cumulative depth of the order book" className="mt-1.5 h-28 w-full rounded-md border border-border bg-bg" />;
}

function Walls({ bids, asks }: { bids: Level[]; asks: Level[] }) {
  const b = useMemo(() => walls(bids), [bids]), a = useMemo(() => walls(asks), [asks]);
  if (!b.length && !a.length) return null;
  return (
    <p className="mt-2 font-mono text-[11px] leading-5 text-muted">
      Largest resting orders:{" "}
      {b.map(([p, q]) => <span key={"b" + p} className="mr-3 text-accent">buy {qty(q)} at {px(p)}</span>)}
      {a.map(([p, q]) => <span key={"a" + p} className="mr-3 text-danger">sell {qty(q)} at {px(p)}</span>)}
    </p>
  );
}

function Footprint({ bars, tick }: { bars: FpBar[]; tick: number }) {
  const { prices, top, profile, most } = useMemo(() => {
    const total = new Map<number, number>();
    let top = 1e-12;
    for (const b of bars) for (const [p, [bid, ask]] of b.cells) { total.set(p, (total.get(p) ?? 0) + bid + ask); top = Math.max(top, bid, ask); }
    const prices = [...total.keys()].sort((x, y) => y - x);
    return { prices: prices.slice(0, 60), top, profile: total, most: Math.max(1e-12, ...total.values()) };
  }, [bars]);
  if (!bars.length) return <p className="mt-2 rounded-md border border-border px-3 py-6 text-center text-xs text-muted">Waiting for trades…</p>;
  const key = (p: number) => Math.round(p / tick);
  return (
    <div className="mt-1.5 overflow-x-auto rounded-md border border-border">
      <table className="w-full border-collapse font-mono text-[10.5px] tabular-nums">
        <thead>
          <tr className="border-b border-border text-muted">
            <th className="sticky left-0 bg-bg px-2 py-1 text-left font-normal">Price</th>
            {bars.map((b) => <th key={b.t} className="px-1 py-1 text-center font-normal">{clock(b.t).slice(0, 5)}</th>)}
            <th className="px-2 py-1 text-left font-normal">Volume at price</th>
          </tr>
        </thead>
        <tbody>
          {prices.map((p) => (
            <tr key={p}>
              <td className="sticky left-0 bg-bg px-2 py-px text-fg-soft">{fmt.price(p)}</td>
              {bars.map((b) => {
                const c = b.cells.get(p);
                if (!c) return <td key={b.t} className={`px-1 ${p <= b.h && p >= b.l - tick ? "bg-surface" : ""}`} />;
                const [bid, ask] = c, d = ask - bid;
                // diagonal comparison: bought here against sold one step lower, and the mirror
                const below = [...b.cells].find(([q]) => key(q) === key(p) - 1)?.[1][0] ?? 0, above = [...b.cells].find(([q]) => key(q) === key(p) + 1)?.[1][1] ?? 0;
                const buyImb = below > 0 && ask >= 3 * below, sellImb = above > 0 && bid >= 3 * above;
                return (
                  <td key={b.t} className="px-1 py-px text-center" style={{ background: `color-mix(in srgb, var(${d >= 0 ? "--accent" : "--danger"}) ${Math.round(Math.min(1, Math.abs(d) / top) * 42)}%, transparent)` }}>
                    <span className={sellImb ? "font-bold text-danger" : "text-fg-soft"}>{qty(bid)}</span><span className="px-0.5 text-muted">×</span><span className={buyImb ? "font-bold text-accent" : "text-fg-soft"}>{qty(ask)}</span>
                  </td>
                );
              })}
              <td className="px-2"><i className="block h-2 rounded-sm bg-fg-soft/40" style={{ width: `${Math.max(2, (profile.get(p) ?? 0) / most * 100)}%` }} /></td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-border">
            <td className="sticky left-0 bg-bg px-2 py-1 text-muted">Delta</td>
            {bars.map((b) => <td key={b.t} className={`px-1 py-1 text-center font-semibold ${b.buy - b.sell >= 0 ? "text-accent" : "text-danger"}`}>{signed(b.buy - b.sell)}</td>)}
            <td />
          </tr>
          <tr>
            <td className="sticky left-0 bg-bg px-2 pb-1 text-muted">Trades</td>
            {bars.map((b) => <td key={b.t} className="px-1 pb-1 text-center text-muted">{fmt.int(b.n)}</td>)}
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
