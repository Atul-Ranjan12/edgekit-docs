"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BarSeries, BaselineSeries, CandlestickSeries, createChart, createSeriesMarkers, HistogramSeries, LineSeries,
  type IChartApi, type ISeriesApi, type ISeriesMarkersPluginApi, type SeriesMarker, type SeriesType, type Time, type UTCTimestamp,
} from "lightweight-charts";
import { lab, useLab } from "@/lib/playground/lab";
import { account, usd } from "@/lib/playground/plain";
import { atrAt, hit, realStretch, settle, simulated, summary, type Fill, type PBars, type Position } from "@/lib/playground/practice";
import { atr, bollinger, donchian, drawdown, ema, excursion, rsi, sma, type Line } from "@/lib/playground/ta";
import { download, fmt, uid } from "@/lib/playground/util";

const LINES = ["#5b8def", "#d08b2c", "#a86fd6", "#2aa7a1", "#c96a8a", "#8a9a3b"];
const KINDS = { sma: "SMA", ema: "EMA", bb: "Bollinger", donchian: "Donchian", rsi: "RSI", atr: "ATR" } as const;
type Kind = keyof typeof KINDS;
type Ind = { kind: Kind; n: number };
type Prefs = { type: "candles" | "bars" | "line"; log: boolean; volume: boolean; trades: boolean; stops: boolean; equity: boolean; dd: boolean; delta: boolean; cvd: boolean; inds: Ind[] };
const DEFAULTS: Prefs = { type: "candles", log: false, volume: true, trades: true, stops: true, equity: true, dd: false, delta: false, cvd: false, inds: [] };
const SPEEDS = [0, 1, 4, 16, 64, 256]; // 0 is the quick sweep: the whole run in a few seconds, however long it is
const QUICK_SECONDS = 4;
const BARS_PER_SECOND = 6;
const WINDOW = 20_000; // bars drawn at first; older history is added as you scroll back to it
const PSPEEDS = [1, 3, 10, 30]; // bars a second when practising

type Pt = { time: UTCTimestamp; [k: string]: unknown };
/** A series with a point for every bar. Its points are only made for the part of history that is loaded. */
type Dense = { s: ISeriesApi<SeriesType>; at: (i: number) => Pt; arr: Pt[] };
/** A series with a few points in time order: a trade's line, the profit curve. */
type Sparse = { s: ISeriesApi<SeriesType>; pts: Pt[]; k: number };
type Label = { label: string; color: string };
type Built = {
  d: PBars; key: string; price: Dense; fixed: Dense[]; fixedSeries: ISeriesApi<SeriesType>[]; own: { dense: Dense[]; sparse: Sparse[] };
  marks: ISeriesMarkersPluginApi<Time>; markers: SeriesMarker<Time>[]; mk: number; quiet: boolean; tiny: boolean; none: boolean;
  lo: number; hi: number; tcut: number; legend: Label[]; hue: number; pane: number;
};
type Replay = { i: number; playing: boolean; speed: number };
type Practice = {
  bars: PBars; kind: "real" | "simulated"; blind: boolean; reveal: string; start: number; i: number;
  playing: boolean; speed: number; pos: Position | null; fills: Fill[]; done: boolean;
};

const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const readPrefs = (): Prefs => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem("playground-chart") ?? "{}") }; } catch { return DEFAULTS; } };
/** Number of points at or before a time. */
const upto = (pts: { time: unknown }[], t: number) => { let a = 0, b = pts.length; while (a < b) { const m = (a + b) >> 1; if ((pts[m].time as number) <= t) a = m + 1; else b = m; } return a; };
/** Number of points before a time. */
const below = (pts: { time: unknown }[], t: number) => { let a = 0, b = pts.length; while (a < b) { const m = (a + b) >> 1; if ((pts[m].time as number) < t) a = m + 1; else b = m; } return a; };
/** The bar at or after a moment. */
const barAt = (t: ArrayLike<number>, ms: number) => { let a = 0, b = t.length - 1; while (a < b) { const m = (a + b) >> 1; if (t[m] < ms) a = m + 1; else b = m; } return a; };
const every = (b: Built) => [b.price, ...b.fixed, ...b.own.dense];

/** Load older bars, back to "lo". */
function grow(b: Built, lo: number) {
  lo = Math.max(0, Math.floor(lo));
  if (lo >= b.lo) return false;
  for (const tr of every(b)) { const add: Pt[] = new Array(b.lo - lo); for (let i = lo; i < b.lo; i++) add[i - lo] = tr.at(i); tr.arr = add.concat(tr.arr); }
  b.lo = lo;
  return true;
}
function show(b: Built) {
  const a = below(b.markers, b.d.t[b.lo] / 1000);
  b.mk = Math.max(a, upto(b.markers, b.tcut));
  const m = b.markers.slice(a, b.mk);
  // Zoomed far out, hundreds of full-size arrows smear into one band and hide the price: shrink them to dots.
  b.marks.setMarkers(b.none ? [] : b.tiny ? m.map((x) => ({ ...x, text: undefined, shape: "circle" as const, size: 0.35 })) : b.quiet ? m.map((x) => ({ ...x, text: undefined })) : m);
}
/** Draw the loaded bars up to the cut, and whatever the strategy did up to the same moment. */
function paint(b: Built, what: "all" | "own" = "all") {
  const whole = b.hi >= b.d.t.length, len = Math.max(0, b.hi - b.lo);
  for (const tr of what === "all" ? every(b) : b.own.dense) tr.s.setData((whole ? tr.arr : tr.arr.slice(0, len)) as never);
  const t0 = b.d.t[b.lo] / 1000;
  for (const tr of b.own.sparse) { const a = below(tr.pts, t0); tr.k = Math.max(a, upto(tr.pts, b.tcut)); tr.s.setData(tr.pts.slice(a, tr.k) as never); }
  show(b);
}
/** Move forward by appending, which is what makes a replay cheap. "bars" also reveals new price bars. */
function advance(b: Built, i: number, bars: boolean) {
  const t = b.d.t[i] / 1000;
  if (bars) { for (const tr of every(b)) for (let k = b.hi; k <= i; k++) tr.s.update(tr.arr[k - b.lo] as never); b.hi = Math.max(b.hi, i + 1); }
  b.tcut = t;
  for (const tr of b.own.sparse) while (tr.k < tr.pts.length && tr.pts[tr.k].time <= t) tr.s.update(tr.pts[tr.k++] as never);
  if (upto(b.markers, t) !== b.mk) show(b);
}

export function Chart() {
  const host = useRef<HTMLDivElement>(null);
  const chart = useRef<IChartApi | null>(null);
  const built = useRef<Built | null>(null);
  const legend = useRef<HTMLDivElement>(null);
  const growing = useRef(false);
  const blind = useRef(false);
  const drag = useRef<"stop" | "target" | null>(null);
  const { dev, run, sealAt, data, loading, dataError, focus, sel, replayAsk, settings, conn, practice: past, indicators, indOut } = useLab();
  // custom indicators are redrawn when one is added, edited, switched on or off, or worked out for a new market
  const indKey = indicators.map((i) => i.id + i.at + (i.on ? 1 : 0) + (indOut[i.id]?.result ? indOut[i.id].key : "")).join("|");
  const [prefs, setPrefs] = useState<Prefs>(readPrefs);
  const [theme, setTheme] = useState(0);
  const [gen, setGen] = useState(0);   // the price series were rebuilt
  const [dgen, setDgen] = useState(0); // the strategy's drawings were rebuilt
  const [names, setNames] = useState<Label[]>([]);
  const [rp, setRp] = useState<Replay | null>(null);
  const [pr, setPr] = useState<Practice | null>(null);
  const [menu, setMenu] = useState<null | "ind" | "practice">(null);
  const [order, setOrder] = useState(() => { try { return { stop: 2, target: 0, ...JSON.parse(localStorage.getItem("playground-practice") ?? "{}") } as { stop: number; target: number }; } catch { return { stop: 2, target: 0 }; } });
  const rpRef = useRef<Replay | null>(null); // the replay position as the animation loop sees it; goto() keeps both in step
  const prRef = useRef<Practice | null>(null);

  const src: PBars | null = pr ? pr.bars : dev ? dev.ds : null, srcKey = pr ? pr.bars.key : dev?.key ?? "";
  const fits = !pr && !!run && !!dev && run.market.hash === dev.ds.hash && run.market.bars === dev.ds.t.length;
  const trades = useMemo(() => (fits ? run!.backtest.trades : []), [fits, run]);
  const cum = useMemo(() => trades.reduce<{ r: number; wins: number }[]>((a, t) => { const p = a[a.length - 1] ?? { r: 0, wins: 0 }; a.push({ r: p.r + t.r, wins: p.wins + (t.r > 0 ? 1 : 0) }); return a; }, []), [trades]);
  const save = (p: Partial<Prefs>) => setPrefs((old) => { const next = { ...old, ...p }; localStorage.setItem("playground-chart", JSON.stringify(next)); return next; });
  const pSet = useCallback((p: Practice | null) => { prRef.current = p; blind.current = !!p?.blind && !p.done; setPr(p); }, []);

  /** Show bars "from" to "to", loading older history first if the view reaches back past what is drawn. */
  const setRange = useCallback((from: number, to: number) => {
    const b = built.current, c = chart.current;
    if (!b || !c) return;
    if (from < b.lo && b.lo > 0 && grow(b, from - 300)) paint(b);
    c.timeScale().setVisibleLogicalRange({ from: from - b.lo, to: to - b.lo });
  }, []);

  // ---- the chart itself, once ---------------------------------------------
  useEffect(() => {
    const c = createChart(host.current!, {
      autoSize: true, crosshair: { mode: 0 },
      timeScale: { timeVisible: true, secondsVisible: false, rightOffset: 6, minBarSpacing: 0.002, tickMarkFormatter: () => (blind.current ? "" : null) },
      localization: { timeFormatter: (t: number) => (blind.current ? "" : fmt.stamp(t)) },
      layout: { fontFamily: getComputedStyle(document.body).fontFamily, fontSize: 11, attributionLogo: true },
    });
    chart.current = c;
    const watch = new MutationObserver(() => setTheme((n) => n + 1));
    let wide = host.current!.clientWidth >= 40; // a chart built while its tab is hidden has no width, and its view collapses
    const shown = new ResizeObserver(() => {
      const now = (host.current?.clientWidth ?? 0) >= 40, b = built.current;
      if (now && !wide && b) requestAnimationFrame(() => c.timeScale().setVisibleLogicalRange({ from: b.hi - b.lo - 260, to: b.hi - b.lo + 8 }));
      wide = now;
    });
    shown.observe(host.current!);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { shown.disconnect(); watch.disconnect(); c.remove(); chart.current = null; built.current = null; };
  }, []);

  const writeLegend = useCallback((i: number | null) => {
    const el = legend.current, b = built.current;
    if (!el || !b) return;
    const d = b.d, k = i === null || i < 0 || i >= b.hi ? b.hi - 1 : i;
    if (k < 0) return;
    const ch = k > 0 ? d.c[k] / d.c[k - 1] - 1 : 0, p = prRef.current;
    el.textContent = `${blind.current && p ? "Bar " + (k - p.start) : fmt.stamp(d.t[k] / 1000)}   O ${fmt.price(d.o[k])}  H ${fmt.price(d.h[k])}  L ${fmt.price(d.l[k])}  C ${fmt.price(d.c[k])}  ${ch >= 0 ? "+" : "−"}${Math.abs(ch * 100).toFixed(2)}%${blind.current ? "" : "  V " + fmt.int(d.v[k]) + (d.bv ? "  Δ " + (2 * d.bv[k] - d.v[k] >= 0 ? "+" : "−") + fmt.int(Math.abs(2 * d.bv[k] - d.v[k])) : "")}`;
    el.style.color = ch >= 0 ? "var(--accent)" : "var(--danger)";
  }, []);

  useEffect(() => {
    const c = chart.current!;
    const idx = (logical: number) => Math.round(logical) + (built.current?.lo ?? 0);
    const move = (p: { logical?: number | null }) => writeLegend(p.logical == null ? null : idx(p.logical));
    const click = (p: { logical?: number | null }) => {
      const s = lab.get(), list = s.run?.backtest.trades;
      if (rpRef.current || prRef.current || !list || p.logical == null) return;
      const i = idx(p.logical);
      let best = -1, gap = Infinity;
      list.forEach((t, k) => { if (i >= t.ei - 1 && i <= t.xi + 1) { const g = Math.min(Math.abs(i - t.ei), Math.abs(i - t.xi)); if (g < gap) { gap = g; best = k; } } });
      if (best >= 0) lab.set({ sel: best }); else if (s.sel !== null) lab.set({ sel: null });
    };
    const zoom = (r: { from: number; to: number } | null) => {
      const b = built.current;
      if (!b || !r) return;
      // Older history arrives as you scroll back to it, so a long history costs nothing until you look at it.
      if (r.from < 120 && b.lo > 0 && !growing.current) {
        growing.current = true;
        requestAnimationFrame(() => {
          growing.current = false;
          const now = built.current, view = c.timeScale().getVisibleLogicalRange();
          if (!now || now.lo === 0) return;
          const was = now.lo;
          grow(now, was - Math.max(WINDOW, now.d.t.length - was));
          paint(now);
          if (view) c.timeScale().setVisibleLogicalRange({ from: view.from + was - now.lo, to: view.to + was - now.lo });
        });
      }
      // Labels on every marker are noise once many trades are in view, so they drop out as you zoom away.
      const d = b.d, at = (l: number) => d.t[Math.max(0, Math.min(d.t.length - 1, Math.round(l) + b.lo))] / 1000;
      const seen = upto(b.markers, at(r.to)) - upto(b.markers, at(r.from) - 1);
      // Past a few hundred there is no room for even a dot each; the equity line below tells that story better.
      const quiet = seen > 28, tiny = seen > 160, none = seen > 500;
      if (quiet !== b.quiet || tiny !== b.tiny || none !== b.none) { b.quiet = quiet; b.tiny = tiny; b.none = none; show(b); }
    };
    c.subscribeCrosshairMove(move);
    c.subscribeClick(click);
    c.timeScale().subscribeVisibleLogicalRangeChange(zoom);
    return () => { c.unsubscribeCrosshairMove(move); c.unsubscribeClick(click); c.timeScale().unsubscribeVisibleLogicalRangeChange(zoom); };
  }, [writeLegend]);

  // ---- price, volume and indicators: rebuilt only when the market or the look changes ----
  useEffect(() => {
    const c = chart.current;
    if (!c || !src) return;
    const d = src, n = d.t.length, T = (i: number) => (d.t[i] / 1000) as UTCTimestamp, old = built.current;
    const up = css("--accent"), down = css("--danger"), grid = css("--border"), muted = css("--muted");
    const view = old && old.key === srcKey ? c.timeScale().getVisibleLogicalRange() : null;
    const keep = view && old ? { from: view.from + old.lo, to: view.to + old.lo } : null;
    if (old) for (const s of [...old.fixedSeries, ...old.own.dense.map((x) => x.s), ...old.own.sparse.map((x) => x.s)]) c.removeSeries(s);
    built.current = null;
    c.applyOptions({
      layout: { background: { color: css("--bg") }, textColor: muted, panes: { separatorColor: grid, separatorHoverColor: grid } },
      grid: { vertLines: { color: grid + "66" }, horzLines: { color: grid + "66" } },
      timeScale: { borderColor: grid }, rightPriceScale: { borderColor: grid, mode: prefs.log ? 1 : 0 },
    });
    const last = d.c[n - 1], precision = last >= 1000 ? 1 : last >= 10 ? 2 : last >= 1 ? 3 : 5;
    const fmtPrice = { type: "price" as const, precision, minMove: 10 ** -precision };
    const ps = prefs.type === "candles" ? c.addSeries(CandlestickSeries, { priceLineVisible: false, upColor: up, downColor: down, wickUpColor: up, wickDownColor: down, borderVisible: false, priceFormat: fmtPrice })
      : prefs.type === "bars" ? c.addSeries(BarSeries, { priceLineVisible: false, upColor: up, downColor: down, thinBars: true, priceFormat: fmtPrice })
        : c.addSeries(LineSeries, { priceLineVisible: false, color: css("--fg"), lineWidth: 1, priceFormat: fmtPrice });
    const price: Dense = { s: ps, arr: [], at: prefs.type === "line" ? (i) => ({ time: T(i), value: d.c[i] }) : (i) => ({ time: T(i), open: d.o[i], high: d.h[i], low: d.l[i], close: d.c[i] }) };
    const fixed: Dense[] = [], labels: Label[] = [];
    const line = (v: Line, color: string, pane = 0) =>
      fixed.push({ s: c.addSeries(LineSeries, { color, lineWidth: 1, priceLineVisible: false, lastValueVisible: pane > 0, crosshairMarkerVisible: false }, pane), arr: [], at: (i) => (v[i] == null ? { time: T(i) } : { time: T(i), value: v[i] }) });
    let hue = 0, pane = 1;
    if (prefs.volume) {
      const v = c.addSeries(HistogramSeries, { priceScaleId: "", priceFormat: { type: "volume" }, priceLineVisible: false, lastValueVisible: false });
      v.priceScale().applyOptions({ scaleMargins: { top: 0.84, bottom: 0 } });
      fixed.push({ s: v, arr: [], at: (i) => ({ time: T(i), value: d.v[i], color: (d.c[i] >= d.o[i] ? up : down) + "44" }) });
    }
    // order flow, when the market has it: buy-aggressor minus sell-aggressor volume per bar, and its running sum
    if (d.bv && (prefs.delta || prefs.cvd)) {
      const bv = d.bv, dl = (i: number) => 2 * bv[i] - d.v[i];
      if (prefs.delta) {
        const s = c.addSeries(HistogramSeries, { priceFormat: { type: "volume" }, priceLineVisible: false, lastValueVisible: false }, pane++);
        fixed.push({ s, arr: [], at: (i) => ({ time: T(i), value: dl(i), color: (dl(i) >= 0 ? up : down) + "aa" }) });
        labels.push({ label: "Delta", color: up });
      }
      if (prefs.cvd) {
        const cum = new Float64Array(n);
        for (let i = 0, a = 0; i < n; i++) cum[i] = a += dl(i);
        const col = LINES[hue++ % LINES.length];
        fixed.push({ s: c.addSeries(LineSeries, { color: col, lineWidth: 1, priceLineVisible: false, lastValueVisible: true, crosshairMarkerVisible: false, priceFormat: { type: "volume" } }, pane++), arr: [], at: (i) => ({ time: T(i), value: cum[i] }) });
        labels.push({ label: "CVD", color: col });
      }
    }
    for (const ind of prefs.inds) {
      const col = LINES[hue++ % LINES.length];
      if (ind.kind === "sma") line(sma(d.c, ind.n), col);
      else if (ind.kind === "ema") line(ema(d.c, ind.n), col);
      else if (ind.kind === "bb") bollinger(d.c, ind.n).forEach((l) => line(l, col));
      else if (ind.kind === "donchian") donchian(d.h, d.l, ind.n).forEach((l) => line(l, col));
      else line(ind.kind === "rsi" ? rsi(d.c, ind.n) : atr(d.h, d.l, d.c, ind.n), col, pane++);
      labels.push({ label: `${KINDS[ind.kind]} ${ind.n}`, color: col });
    }
    // custom indicators: Python the person or the assistant wrote, worked out for exactly these bars
    for (const ind of indicators) {
      const out = indOut[ind.id];
      if (!ind.on || !out?.result || out.key !== srcKey) continue;
      const usable = out.result.lines.filter((l) => !l.empty && l.values.length === n), name = (l: { name: string; repaints: boolean }) => (out.result!.lines.length === 1 ? ind.name : `${ind.name}: ${l.name}`) + (l.repaints ? " (repaints)" : "");
      for (const l of usable.filter((x) => x.pane === "price")) { const col = LINES[hue++ % LINES.length]; line(l.values, col); labels.push({ label: name(l), color: col }); }
      const own = usable.filter((x) => x.pane === "own");
      if (own.length) { const p = pane++; for (const l of own) { const col = LINES[hue++ % LINES.length]; line(l.values, col, p); labels.push({ label: name(l), color: col }); } }
    }
    const p = prRef.current, r = rpRef.current;
    const cur = p ? p.i : r && r.speed !== 0 ? r.i : null, hi = cur === null ? n : Math.min(n, cur + 1);
    const b: Built = {
      d, key: srcKey, price, fixed, fixedSeries: [ps, ...fixed.map((x) => x.s)], own: { dense: [], sparse: [] }, marks: createSeriesMarkers(ps, []), markers: [], mk: 0, quiet: false, tiny: false, none: false,
      lo: n, hi, tcut: r ? T(r.i) : Infinity, legend: labels, hue, pane,
    };
    grow(b, Math.min(hi - WINDOW, keep ? keep.from - 300 : Infinity));
    built.current = b;
    paint(b);
    c.timeScale().setVisibleLogicalRange(keep ? { from: keep.from - b.lo, to: keep.to - b.lo } : { from: hi - b.lo - 260, to: hi - b.lo + 8 });
    writeLegend(null);
    setGen((g) => g + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- srcKey names src
  }, [src, prefs.type, prefs.volume, prefs.log, prefs.delta, prefs.cvd, prefs.inds, indKey, theme, writeLegend]);

  // ---- what the strategy drew and did: rebuilt when the run changes, without touching the price ----
  useEffect(() => {
    const c = chart.current, b = built.current;
    if (!c || !b) return;
    for (const s of [...b.own.dense.map((x) => x.s), ...b.own.sparse.map((x) => x.s)]) c.removeSeries(s);
    b.own = { dense: [], sparse: [] };
    const d = b.d, n = d.t.length, T = (i: number) => (d.t[i] / 1000) as UTCTimestamp;
    const up = css("--accent"), down = css("--danger"), none = "rgba(0,0,0,0)";
    const markers: SeriesMarker<Time>[] = [], labels = [...b.legend];
    let hue = b.hue, pane = b.pane;
    const p = prRef.current;
    if (p) {
      for (const f of p.fills) markers.push({ time: T(f.ei), position: f.dir > 0 ? "belowBar" : "aboveBar", shape: f.dir > 0 ? "arrowUp" : "arrowDown", color: f.dir > 0 ? up : down, text: f.dir > 0 ? "Buy" : "Sell" },
        { time: T(f.xi), position: f.dir > 0 ? "aboveBar" : "belowBar", shape: "circle", color: f.r > 0 ? up : down, text: fmt.r(f.r) });
      if (p.pos) markers.push({ time: T(p.pos.ei), position: p.pos.dir > 0 ? "belowBar" : "aboveBar", shape: p.pos.dir > 0 ? "arrowUp" : "arrowDown", color: p.pos.dir > 0 ? up : down, text: p.pos.dir > 0 ? "Buy" : "Sell" });
    } else if (fits && run) {
      Object.entries(run.backtest.overlays ?? {}).forEach(([k, v]) => {
        const col = LINES[hue++ % LINES.length];
        const tr: Dense = { s: c.addSeries(LineSeries, { color: col, lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }), arr: [], at: (i) => (v[i] == null ? { time: T(i) } : { time: T(i), value: v[i] }) };
        tr.arr = new Array(n - b.lo);
        for (let i = b.lo; i < n; i++) tr.arr[i - b.lo] = tr.at(i);
        b.own.dense.push(tr);
        labels.push({ label: k, color: col });
      });
      const list = run.backtest.trades, sparse = (s: ISeriesApi<SeriesType>, pts: Pt[]) => b.own.sparse.push({ s, pts, k: 0 });
      if (prefs.trades) {
        // A point's colour paints the stretch that starts at it, so each exit is transparent and the trades stay apart.
        const seg: Pt[] = [], stop: Pt[] = [];
        const put = (q: Pt[], time: UTCTimestamp, value: number, color: string) => { const z = q[q.length - 1]; if (z && z.time >= time) z.color = color; else q.push({ time, value, color }); };
        list.forEach((t) => {
          const a = T(t.ei), z = T(t.xi), col = t.r > 0 ? up : down, s0 = t.stop0 ?? t.entry - t.dir * t.stop_dist;
          if (t.xi > t.ei) {
            put(seg, a, t.entry, col); put(seg, z, t.exit, none);
            put(stop, a, s0, down + "99"); put(stop, z, s0, none);
          }
          markers.push({ time: a, position: t.dir > 0 ? "belowBar" : "aboveBar", shape: t.dir > 0 ? "arrowUp" : "arrowDown", color: t.dir > 0 ? up : down, text: t.dir > 0 ? "Long" : "Short" },
            { time: z, position: t.dir > 0 ? "aboveBar" : "belowBar", shape: "circle", color: t.r > 0 ? up : down, text: fmt.r(t.r) });
        });
        sparse(c.addSeries(LineSeries, { lineWidth: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }), seg);
        if (prefs.stops) sparse(c.addSeries(LineSeries, { lineWidth: 1, lineStyle: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }), stop);
      }
      const eq = run.backtest.equity;
      if (prefs.equity && eq.t.length) {
        // Profit only changes when a trade closes, so it is drawn as steps from the first bar to the last, green above zero and red below.
        const pts: Pt[] = eq.t.map((x, i) => ({ time: x as UTCTimestamp, value: eq.r[i] })).filter((q, i, a) => i === a.length - 1 || a[i + 1].time > q.time);
        if (pts[0].time > T(0)) pts.unshift({ time: T(0), value: 0 });
        if (pts[pts.length - 1].time < T(n - 1)) pts.push({ time: T(n - 1), value: pts[pts.length - 1].value });
        sparse(c.addSeries(BaselineSeries, { baseValue: { type: "price", price: 0 }, lineType: 1, lineWidth: 2, topLineColor: up, topFillColor1: up + "33", topFillColor2: up + "05", bottomLineColor: down, bottomFillColor1: down + "05", bottomFillColor2: down + "33",
          title: "Profit", priceLineVisible: false, priceFormat: { type: "custom", formatter: (v: number) => fmt.r(v) } }, pane), pts);
        if (prefs.dd) {
          const dd = drawdown(eq.r);
          sparse(c.addSeries(BaselineSeries, { baseValue: { type: "price", price: 0 }, lineWidth: 1, topLineColor: none, topFillColor1: none, topFillColor2: none, bottomLineColor: down, bottomFillColor1: down + "11", bottomFillColor2: down + "44",
            priceLineVisible: false, lastValueVisible: false, priceFormat: { type: "custom", formatter: (v: number) => fmt.r(v) } }, pane),
            eq.t.map((x, i) => ({ time: x as UTCTimestamp, value: dd[i] })).filter((q, i, a) => i === a.length - 1 || a[i + 1].time > q.time));
        }
        pane++;
      }
    }
    markers.sort((x, y) => (x.time as number) - (y.time as number));
    b.markers = markers;
    const panes = c.panes();
    panes[0]?.setStretchFactor(5);
    panes.slice(1).forEach((q) => q.setStretchFactor(1.5));
    paint(b, "own");
    setNames(labels);
    setDgen((g) => g + 1);
  }, [gen, run, fits, prefs.trades, prefs.stops, prefs.equity, prefs.dd, pr?.fills, pr?.pos?.ei]);

  // keep a picture of each run for the notebook and its report
  useEffect(() => {
    if (!run || !fits || run.chart || rp || pr) return;
    const id = setTimeout(() => { if (host.current?.clientWidth && chart.current) lab.attachChart(run.id, chart.current.takeScreenshot().toDataURL("image/webp", 0.85)); }, 900);
    return () => clearTimeout(id);
  }, [run, fits, rp, pr, dgen]);

  useEffect(() => {
    if (!focus || prRef.current) return;
    const pad = Math.max(30, (focus.to - focus.from) * 0.6);
    setRange(focus.from - pad, focus.to + pad);
  }, [focus, setRange]);

  // ---- replay of a strategy's run -------------------------------------------
  const stopReplay = useCallback(() => {
    setRp(null);
    rpRef.current = null;
    const b = built.current;
    if (b) { b.hi = b.d.t.length; b.tcut = Infinity; paint(b); }
  }, []);
  const goto = useCallback((i: number, patch: Partial<Replay> = {}) => {
    const b = built.current, cur = rpRef.current;
    if (!b) return;
    const d = b.d, n = d.t.length, to = Math.max(1, Math.min(n - 1, Math.round(i)));
    const next = { i: to, playing: cur?.playing ?? false, speed: cur?.speed ?? 16, ...patch };
    if (next.speed === 0) { // the quick sweep leaves the prices alone and reveals only the trades, so it costs almost nothing
      if (b.hi < n) { b.hi = n; b.tcut = d.t[to] / 1000; paint(b); }
      else if (cur && to >= cur.i) advance(b, to, false);
      else { b.tcut = d.t[to] / 1000; paint(b, "own"); }
    } else {
      const loaded = to < b.lo + 60 && grow(b, to - 400);
      if (!loaded && cur && cur.speed !== 0 && b.hi === cur.i + 1 && to > cur.i && to - cur.i < 2000) advance(b, to, true);
      else { b.hi = to + 1; b.tcut = d.t[to] / 1000; paint(b); }
    }
    if (to >= n - 1) {
      next.playing = false;
      if (next.speed === 0) { // the quick sweep ends on the finished chart, every trade in view
        setRp(null);
        rpRef.current = null;
        b.tcut = Infinity;
        paint(b, "own");
        setRange(0, n + 8);
        return;
      }
    }
    rpRef.current = next;
    setRp(next);
  }, [setRange]);

  useEffect(() => {
    const b = built.current;
    if (!replayAsk || !trades.length || !b || prRef.current) return;
    const from = Math.max(1, trades[0].ei - 40), n = b.d.t.length;
    rpRef.current = null;
    setRange(0, n + 8); // the whole history, filled in left to right
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { b.hi = n; b.tcut = Infinity; paint(b, "own"); return; }
    goto(from, { playing: true, speed: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- starts on request only
  }, [replayAsk]);
  useEffect(() => { if (rpRef.current && !fits) stopReplay(); }, [fits, stopReplay]);

  const playing = !!rp?.playing;
  useEffect(() => {
    if (!playing) return;
    let raf = 0, prev = performance.now(), acc = 0;
    const tick = (now: number) => {
      const cur = rpRef.current, b = built.current;
      if (!cur?.playing || !b) return;
      const total = b.d.t.length;
      acc += ((now - prev) / 1000) * (cur.speed === 0 ? total / QUICK_SECONDS : BARS_PER_SECOND * cur.speed);
      prev = now;
      const n = Math.floor(acc);
      if (n > 0) {
        acc -= n;
        goto(cur.i + n);
        if (cur.speed !== 0) { chart.current?.timeScale().scrollToRealTime(); writeLegend(null); }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, goto, writeLegend]);

  // ---- practice: trade the chart by hand, one bar at a time -----------------
  const acct = account(settings), riskUsd = (acct.size * acct.risk) / 100;
  const startPractice = (o: { kind: "real" | "simulated"; blind: boolean; date: string }) => {
    const d = lab.get().dev?.ds;
    if (!d || d.t.length < 900) return;
    if (rpRef.current) stopReplay();
    lab.set({ sel: null });
    const ms = Date.parse(o.date), at = o.kind === "real" && Number.isFinite(ms) ? barAt(d.t, ms) : 400 + Math.floor(Math.random() * Math.max(1, d.t.length - 900));
    const made = o.kind === "simulated" ? simulated(d, Math.floor(Math.random() * 2 ** 31)) : realStretch(d, Math.max(60, at), o.blind);
    const end = Math.min(d.t.length - 1, at + 3000);
    pSet({ bars: made.bars, kind: o.kind, blind: o.kind === "simulated" || o.blind, reveal: o.kind === "simulated" ? "a simulated market built from " + d.symbol + " " + d.tf + " bars" : d.symbol + " " + d.tf + ", " + fmt.day(d.t[at]) + " to " + fmt.day(d.t[end]),
      start: made.i, i: made.i, playing: false, speed: 3, pos: null, fills: [], done: false });
    setMenu(null);
  };
  const pFinish = useCallback(() => {
    const p = prRef.current;
    if (!p || p.done) return;
    const cost = lab.cost, fills = p.pos ? [...p.fills, settle(p.bars, p.pos, p.i, p.bars.c[p.i], "end of session", cost)] : p.fills, s = summary(fills);
    pSet({ ...p, pos: null, fills, playing: false, done: true });
    if (p.i > p.start) lab.savePractice({ id: uid(), at: Date.now(), kind: p.kind, symbol: lab.get().dev?.ds.symbol ?? "", tf: p.bars.tf, from: p.bars.t[p.start], to: p.bars.t[p.i], bars: p.i - p.start,
      n: s.n, wins: s.wins, totalR: s.totalR, holdPct: (p.bars.c[p.i] / p.bars.c[p.start] - 1) * 100, fills });
  }, [pSet]);
  const pMove = useCallback((to: number) => {
    const p = prRef.current, b = built.current;
    if (!p || p.done || !b) return;
    const last = p.bars.t.length - 1, end = Math.min(to, last);
    let { pos, fills } = p, i = p.i, closed = false;
    while (i < end && !closed) {
      i++;
      const x = pos ? hit(p.bars, pos, i) : null;
      if (pos && x) { fills = [...fills, settle(p.bars, pos, i, x.price, x.reason, lab.cost)]; pos = null; closed = true; }
    }
    if (i === p.i) return;
    advance(b, i, true);
    writeLegend(null);
    pSet({ ...p, i, pos, fills, playing: p.playing && !closed && i < last });
    if (i >= last) pFinish();
  }, [pSet, pFinish, writeLegend]);
  const pOrder = (dir: 1 | -1) => {
    const p = prRef.current;
    if (!p || p.pos || p.done) return;
    const entry = p.bars.c[p.i], dist = Math.max(atrAt(p.bars, p.i) * Math.max(0.25, order.stop), entry * 0.0005);
    pSet({ ...p, pos: { dir, ei: p.i, entry, stop: entry - dir * dist, stop0: entry - dir * dist, dist, target: order.target > 0 ? entry + dir * dist * order.target : null } });
  };
  const pClose = () => {
    const p = prRef.current;
    if (!p?.pos || p.done) return;
    pSet({ ...p, pos: null, fills: [...p.fills, settle(p.bars, p.pos, p.i, p.bars.c[p.i], "closed by hand", lab.cost)] });
  };
  const setOrd = (o: Partial<typeof order>) => setOrder((old) => { const next = { ...old, ...o }; localStorage.setItem("playground-practice", JSON.stringify(next)); return next; });

  const pPlaying = !!pr?.playing;
  useEffect(() => {
    if (!pPlaying) return;
    let raf = 0, prev = performance.now(), acc = 0;
    const tick = (now: number) => {
      const p = prRef.current;
      if (!p?.playing) return;
      acc += ((now - prev) / 1000) * p.speed;
      prev = now;
      const n = Math.floor(acc);
      if (n > 0) { acc -= n; pMove(p.i + n); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [pPlaying, pMove]);
  useEffect(() => { chart.current?.timeScale().applyOptions({}); writeLegend(null); }, [pr?.blind, pr?.done, gen, writeLegend]); // redraw the dates when they are hidden or shown

  // the open position: entry, stop and target, with the stop and target draggable
  const pos = pr?.pos ?? null;
  useEffect(() => {
    const b = built.current;
    if (!b || !pos) return;
    const s = b.price.s, mk = (price: number, title: string, color: string, style = 2) => s.createPriceLine({ price, title, color, lineWidth: 1, lineStyle: style, axisLabelVisible: true });
    const made = [mk(pos.entry, pos.dir > 0 ? "Bought" : "Sold", css("--muted"), 0), mk(pos.stop, "Stop ↕", css("--danger"))];
    if (pos.target !== null) made.push(mk(pos.target, "Target ↕", css("--accent")));
    return () => { if (built.current?.price.s === s) made.forEach((l) => s.removePriceLine(l)); };
  }, [pos, gen]);
  const near = (y: number): "stop" | "target" | null => {
    const p = prRef.current, b = built.current;
    if (!p?.pos || p.done || !b) return null;
    const close = (price: number | null) => { if (price === null) return false; const py = b.price.s.priceToCoordinate(price); return py !== null && Math.abs(py - y) < 8; };
    return close(p.pos.stop) ? "stop" : close(p.pos.target) ? "target" : null;
  };
  const dragDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const which = near(e.clientY - e.currentTarget.getBoundingClientRect().top);
    if (!which) return;
    drag.current = which;
    chart.current?.applyOptions({ handleScroll: false, handleScale: false });
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const dragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = prRef.current, b = built.current, y = e.clientY - e.currentTarget.getBoundingClientRect().top;
    if (!drag.current) { if (p?.pos) e.currentTarget.style.cursor = near(y) ? "ns-resize" : ""; return; }
    const price = b?.price.s.coordinateToPrice(y);
    if (!p?.pos || !b || price == null) return;
    const now = p.bars.c[p.i], side = p.pos.dir * (drag.current === "stop" ? -1 : 1), min = now * 0.0003;
    // a stop stays on the losing side of the price and a target on the winning side, or it would fill at once
    const v = side > 0 ? Math.max(price, now + min) : Math.min(price, now - min);
    pSet({ ...p, pos: { ...p.pos, [drag.current]: v } });
  };
  const dragUp = () => { if (drag.current) { drag.current = null; chart.current?.applyOptions({ handleScroll: true, handleScale: true }); } };

  // ---- the trade in view: selected, or open during a replay -----------------
  const openIdx = rp ? trades.findIndex((t) => t.ei <= rp.i && rp.i < t.xi) : -1;
  const shown = rp ? openIdx : sel ?? -1;
  useEffect(() => {
    const b = built.current, t = trades[shown];
    if (!b || !t) return;
    const s = b.price.s, col = css("--muted");
    const mk = (price: number, title: string, color: string, style = 2) => s.createPriceLine({ price, title, color, lineWidth: 1, lineStyle: style, axisLabelVisible: true });
    const made = [mk(t.entry, t.dir > 0 ? "Long" : "Short", col, 0), mk(t.stop0 ?? t.entry - t.dir * t.stop_dist, "Stop", css("--danger"))];
    if (!rp) made.push(mk(t.exit, "Exit", t.r > 0 ? css("--accent") : css("--danger")));
    return () => { if (built.current?.price.s === s) made.forEach((l) => s.removePriceLine(l)); };
  }, [shown, trades, gen, rp === null]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (k: number) => { if (trades.length) lab.selectTrade((k + trades.length) % trades.length); };
  const keys = (e: React.KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (pr && !pr.done) {
      const k = e.key.toLowerCase();
      if (e.key === "ArrowRight") { e.preventDefault(); pSet({ ...pr, playing: false }); pMove(pr.i + 1); }
      else if (e.key === " ") { e.preventDefault(); pSet({ ...pr, playing: !pr.playing }); }
      else if (k === "b") pOrder(1); else if (k === "s") pOrder(-1); else if (k === "c") pClose();
      else if (e.key === "Escape") pFinish();
      return;
    }
    if (e.key === " " && rp) { e.preventDefault(); goto(rp.i, { playing: !rp.playing }); }
    else if (e.key === "Escape") { if (pr) pSet(null); else if (rp) stopReplay(); else lab.set({ sel: null }); }
    else if (e.key === "ArrowRight" && rp) { e.preventDefault(); goto(rp.i + 1, { playing: false }); }
    else if (e.key === "ArrowLeft" && rp) { e.preventDefault(); goto(rp.i - 1, { playing: false }); }
    else if (e.key === "ArrowRight" && sel !== null) { e.preventDefault(); pick(sel + 1); }
    else if (e.key === "ArrowLeft" && sel !== null) { e.preventDefault(); pick(sel - 1); }
  };
  const range = (bars: number | null) => {
    const b = built.current;
    if (!b) return;
    const end = b.hi - 1;
    setRange(bars === null ? (pr ? Math.max(0, pr.start - 400) : 0) : end - bars, end + 8);
  };
  const jump = (iso: string) => {
    const b = built.current, c = chart.current, ms = Date.parse(iso);
    if (!b || !c || !Number.isFinite(ms) || pr) return;
    const i = barAt(b.d.t, ms), r = c.timeScale().getVisibleLogicalRange(), w = r ? (r.to - r.from) / 2 : 130;
    if (rp) goto(i); else setRange(i - w, i + w);
  };
  const shot = () => chart.current?.takeScreenshot().toBlob((b) => { if (b) download(`${pr ? "practice" : dev?.ds.symbol ?? "chart"}-${src?.tf ?? ""}.png`, b, "image/png"); });

  const sealed = data && dev ? data.t.length - dev.ds.t.length : 0;
  const step_ = src?.stepMs ?? 14_400_000, day = 86_400_000 / step_;
  const tb = "h-6 shrink-0 whitespace-nowrap rounded px-1.5 font-mono text-[11px] text-muted transition hover:bg-surface-2 hover:text-fg";
  const on = (v: boolean) => (v ? "bg-surface-2 text-fg!" : "");
  const t = trades[shown], x = t && dev ? excursion(dev.ds, t) : null;
  const closed = rp ? upto(trades.map((q) => ({ time: q.xi })), rp.i) : 0;
  const ps = pr ? summary(pr.fills) : null;
  const openR = pr?.pos ? (pr.pos.dir * (pr.bars.c[pr.i] - pr.pos.entry)) / pr.pos.dist : 0;
  const big = "h-7 shrink-0 rounded-md px-3 text-xs font-semibold transition disabled:opacity-40";
  const num = "h-6 w-12 rounded border border-border bg-bg px-1 text-right font-mono text-[11px] text-fg outline-none focus:border-accent!";

  return (
    <div className="flex h-full min-h-0 flex-col bg-bg outline-none" tabIndex={0} onKeyDown={keys}>
      <div className="relative z-20 flex h-8 shrink-0 items-center gap-0.5 overflow-x-auto border-b border-border px-2 [scrollbar-width:none]">
        <select aria-label="Chart type" value={prefs.type} onChange={(e) => save({ type: e.target.value as Prefs["type"] })} className={`${tb} bg-transparent outline-none`}>
          <option value="candles">Candles</option><option value="bars">Bars</option><option value="line">Line</option>
        </select>
        <button aria-expanded={menu === "ind"} className={`${tb} ${on(menu === "ind" || prefs.inds.length > 0 || indicators.some((i) => i.on))}`} onClick={() => setMenu(menu === "ind" ? null : "ind")}>Indicators{prefs.inds.length + indicators.filter((i) => i.on).length ? ` ${prefs.inds.length + indicators.filter((i) => i.on).length}` : ""}</button>
        <span className="mx-1 h-3.5 w-px shrink-0 bg-border" />
        {([["volume", "Vol"], ["trades", "Trades"], ["stops", "Stops"], ["equity", "Equity"], ["dd", "Drawdown"], ["delta", "Delta"], ["cvd", "CVD"], ["log", "Log"]] as const).filter(([k]) => (!pr || k === "volume" || k === "log") && ((k !== "delta" && k !== "cvd") || !!src?.bv)).map(([k, label]) => (
          <button key={k} aria-pressed={prefs[k]} className={`${tb} ${on(prefs[k])}`} onClick={() => save({ [k]: !prefs[k] })}>{label}</button>
        ))}
        <span className="mx-1 h-3.5 w-px shrink-0 bg-border" />
        {([["1M", 30 * day], ["3M", 91 * day], ["1Y", 365 * day], ["All", null]] as const).map(([label, bars]) => <button key={label} className={tb} onClick={() => range(bars)}>{label}</button>)}
        {!pr && <input aria-label="Go to date" type="date" onChange={(e) => jump(e.target.value)} className={`${tb} w-[7.2rem] bg-transparent outline-none`} />}
        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          {trades.length > 0 && !rp && !pr && <button className={`${tb} text-accent!`} onClick={() => lab.watch()}>▶ Replay</button>}
          {!pr && dev && <button aria-expanded={menu === "practice"} className={`${tb} ${on(menu === "practice")}`} title="Trade this chart by hand, one bar at a time" onClick={() => setMenu(menu === "practice" ? null : "practice")}>Practice</button>}
          <button className={tb} onClick={shot} title="Save the chart as an image">Image</button>
        </div>
      </div>
      {menu === "ind" && <Indicators inds={prefs.inds} custom={indicators} onChange={(inds) => save({ inds })} onClose={() => setMenu(null)} />}
      {menu === "practice" && dev && <PracticeStart bars={dev.ds.t.length} from={dev.ds.t[0]} to={dev.ds.t[dev.ds.t.length - 1]} past={past} onStart={startPractice} onClose={() => setMenu(null)} />}
      <div className="relative min-h-0 flex-1">
        <div ref={host} className={`absolute inset-x-0 top-0 ${pr && !pr.done ? "bottom-[76px]" : rp ? "bottom-[62px]" : "bottom-0"}`} onPointerDownCapture={dragDown} onPointerMoveCapture={dragMove} onPointerUpCapture={dragUp} onPointerCancelCapture={dragUp} />
        <div className="pointer-events-none absolute left-3 top-2 z-10 max-w-[75%] font-mono text-[11px]">
          <div ref={legend} className="whitespace-pre" />
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-muted">
            {pr && <span className="text-fg-soft">{pr.blind && !pr.done ? (pr.kind === "simulated" ? "Simulated market" : "Hidden market") : pr.reveal}</span>}
            {names.map((l) => <span key={l.label} className="flex items-center gap-1.5"><i className="h-0.5 w-3" style={{ background: l.color }} />{l.label}</span>)}
          </div>
        </div>
        {sealed > 0 && !rp && !pr && (
          <div className="absolute right-20 top-2 z-10 rounded border border-border bg-bg px-2 py-1 font-mono text-[10.5px] text-muted max-sm:hidden"
            title="The newest data is withheld from the chart, the agent and every test, so there is something honest left to check against.">
            Sealed from {fmt.day(sealAt)}
          </div>
        )}
        {t && !rp && !pr && (
          <div className="absolute bottom-9 left-3 z-10 w-80 rounded-md border border-border bg-bg/95 text-xs shadow-sm backdrop-blur">
            <div className="flex items-center gap-2 border-b border-border px-3 py-1.5">
              <span className="whitespace-nowrap font-mono text-[11px] text-muted">Trade {shown + 1}/{trades.length}</span>
              <span className={`font-medium ${t.dir > 0 ? "text-accent" : "text-danger"}`}>{t.dir > 0 ? "Long" : "Short"}</span>
              <span className={`ml-auto font-mono font-semibold ${t.r > 0 ? "text-accent" : "text-danger"}`}>{fmt.r(t.r, 2)}</span>
              <button aria-label="Previous trade" className={tb} onClick={() => pick(shown - 1)}>←</button>
              <button aria-label="Next trade" className={tb} onClick={() => pick(shown + 1)}>→</button>
              <button aria-label="Close" className={tb} onClick={() => lab.set({ sel: null })}>✕</button>
            </div>
            <dl className="grid grid-cols-[6.5rem_1fr] gap-x-2 gap-y-1 px-3 py-2 font-mono text-[11px]">
              <dt className="text-muted">Entry</dt><dd>{fmt.price(t.entry)} <span className="text-muted">{fmt.stamp(t.et)}</span></dd>
              <dt className="text-muted">Exit</dt><dd>{fmt.price(t.exit)} <span className="text-muted">{fmt.stamp(t.xt)}</span></dd>
              <dt className="text-muted">Stop</dt><dd>{fmt.price(t.stop0 ?? t.entry - t.dir * t.stop_dist)} <span className="text-muted">1R = {fmt.price(t.stop_dist)}</span></dd>
              <dt className="text-muted">Closed by</dt><dd>{t.reason} <span className="text-muted">after {t.xi - t.ei} bars</span></dd>
              <dt className="text-muted">Gross, cost</dt><dd>{fmt.r(t.gross, 2)} <span className="text-muted">less {t.cost.toFixed(3)}R</span></dd>
              {x && <><dt className="text-muted">Went as far</dt><dd><span className="text-accent">{fmt.r(x.mfe, 2)}</span> <span className="text-muted">for,</span> <span className="text-danger">{fmt.r(x.mae, 2)}</span> <span className="text-muted">against</span></dd></>}
            </dl>
          </div>
        )}
        {rp && src && !pr && (
          <div className="absolute inset-x-0 bottom-0 z-10 border-t border-border bg-bg">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-3 py-1.5 font-mono text-[11px]">
              <span className="text-fg">{fmt.stamp(src.t[rp.i] / 1000)}</span>
              {trades[openIdx] ? <span className={trades[openIdx].dir > 0 ? "text-accent" : "text-danger"}>{trades[openIdx].dir > 0 ? "Long" : "Short"} from {fmt.price(trades[openIdx].entry)}, open {fmt.r((trades[openIdx].dir * (src.c[rp.i] - trades[openIdx].entry)) / trades[openIdx].stop_dist, 2)}</span> : <span className="text-muted">Flat</span>}
              <span className="text-muted">{closed} closed</span>
              {closed > 0 && <><span className={cum[closed - 1].r >= 0 ? "text-accent" : "text-danger"}>{fmt.r(cum[closed - 1].r)}</span><span className="text-muted">{Math.round((100 * cum[closed - 1].wins) / closed)}% wins</span>
                <span className="text-muted">last {fmt.r(trades[closed - 1].r, 2)} ({trades[closed - 1].reason})</span></>}
            </div>
            <div className="flex items-center gap-1 px-2 py-1">
              <button className={tb} aria-label="Back to the first trade" onClick={() => goto(Math.max(1, trades[0].ei - 40), { playing: false })}>⏮</button>
              <button className={`${tb} w-14 text-accent!`} onClick={() => goto(rp.i >= src.t.length - 1 ? Math.max(1, trades[0].ei - 40) : rp.i, { playing: !rp.playing })}>{rp.playing ? "Pause" : "Play"}</button>
              <button className={tb} title="Step one bar" onClick={() => goto(rp.i + 1, { playing: false, speed: rp.speed || 16 })}>+1</button>
              <button className={tb} title="Jump to the next entry" onClick={() => { const nx = trades.find((q) => q.ei > rp.i); if (nx) goto(nx.ei, { playing: false }); }}>Next trade</button>
              <input aria-label="Replay position" type="range" min={1} max={src.t.length - 1} value={rp.i} onChange={(e) => goto(Number(e.target.value), { playing: false })} className="mx-2 h-1 min-w-0 flex-1 accent-[var(--accent)]" />
              {SPEEDS.map((s) => <button key={s} aria-pressed={rp.speed === s} className={`${tb} ${on(rp.speed === s)}`} title={s === 0 ? "Sweep through the whole run in a few seconds" : "Bar by bar, following the price"}
                onClick={() => { goto(rp.i, { speed: s }); if (s === 0) setRange(0, src.t.length + 8); else setRange(rp.i - 160, rp.i + 12); }}>{s === 0 ? "Quick" : `${s}×`}</button>)}
              <button className={tb} onClick={stopReplay}>Done</button>
            </div>
          </div>
        )}
        {pr && !pr.done && ps && (
          <div className="absolute inset-x-0 bottom-0 z-10 border-t border-border bg-bg" aria-label="Practice trading">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-3 py-1.5 font-mono text-[11px]">
              <span className="text-fg">{pr.blind ? "Bar " + (pr.i - pr.start) : fmt.stamp(pr.bars.t[pr.i] / 1000)}</span>
              {pr.pos ? <span className={openR >= 0 ? "text-accent" : "text-danger"}>{pr.pos.dir > 0 ? "Long" : "Short"} from {fmt.price(pr.pos.entry)}, open {fmt.r(openR, 2)} ({usd(openR * riskUsd, true)})</span> : <span className="text-muted">No position</span>}
              <span className="text-muted">{ps.n} closed</span>
              {ps.n > 0 && <><span className={ps.totalR >= 0 ? "text-accent" : "text-danger"}>{fmt.r(ps.totalR, 2)} ({usd(ps.totalR * riskUsd, true)})</span><span className="text-muted">{Math.round(ps.winRate * 100)}% wins</span></>}
              <span className="ml-auto text-muted max-xl:hidden">→ next bar · space play · B buy · S sell · C close</span>
              <button className={`${tb} max-xl:ml-auto border border-border`} title="End the session and see how you did" onClick={pFinish}>Finish</button>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto px-2 py-1.5 [scrollbar-width:none]">
              {pr.pos ? (
                <>
                  <button className={`${big} border border-border-strong! text-fg`} onClick={pClose}>Close at {fmt.price(pr.bars.c[pr.i])}</button>
                  <button className={tb} title="Move the stop to your entry price, so the trade can no longer lose" disabled={pr.pos.dir * (pr.bars.c[pr.i] - pr.pos.entry) <= 0} onClick={() => pSet({ ...pr, pos: { ...pr.pos!, stop: pr.pos!.entry } })}>Stop to entry</button>
                  <span className="shrink-0 font-mono text-[11px] text-muted">stop {fmt.price(pr.pos.stop)}{pr.pos.target !== null ? " · target " + fmt.price(pr.pos.target) : ""} · drag the lines to move them</span>
                </>
              ) : (
                <>
                  <button className={`${big} bg-accent text-accent-fg hover:opacity-90`} onClick={() => pOrder(1)}>Buy</button>
                  <button className={`${big} bg-danger text-white hover:opacity-90`} onClick={() => pOrder(-1)}>Sell</button>
                  <label className="flex shrink-0 items-center gap-1 font-mono text-[11px] text-muted" title="How far away the stop goes, in multiples of the market's usual one-bar move (ATR)">Stop<input aria-label="Stop distance in ATR" className={num} type="number" min={0.25} step={0.25} value={order.stop} onChange={(e) => setOrd({ stop: Number(e.target.value) || 2 })} />× ATR</label>
                  <label className="flex shrink-0 items-center gap-1 font-mono text-[11px] text-muted" title="Take profit at this many times the risk. 0 means no target: you close by hand or by the stop.">Target<input aria-label="Target in R" className={num} type="number" min={0} step={0.5} value={order.target} onChange={(e) => setOrd({ target: Math.max(0, Number(e.target.value) || 0) })} />R</label>
                  <span className="shrink-0 font-mono text-[11px] text-muted max-lg:hidden">risking {usd(riskUsd)} a trade</span>
                </>
              )}
              <span className="mx-1 h-4 w-px shrink-0 bg-border" />
              <button className={`${tb} text-fg!`} onClick={() => { pSet({ ...pr, playing: false }); pMove(pr.i + 1); }}>Next bar →</button>
              <button className={`${tb} w-12 text-accent!`} onClick={() => pSet({ ...pr, playing: !pr.playing })}>{pr.playing ? "Pause" : "Play"}</button>
              {PSPEEDS.map((s) => <button key={s} aria-pressed={pr.speed === s} className={`${tb} ${on(pr.speed === s)}`} title={s + " bars a second"} onClick={() => pSet({ ...pr, speed: s })}>{s}×</button>)}            </div>
          </div>
        )}
        {pr?.done && ps && (
          <div className="absolute inset-0 z-20 grid place-items-center bg-bg/70 p-4 backdrop-blur-[2px]">
            <div role="dialog" aria-label="Practice result" className="w-full max-w-md rounded-lg border border-border bg-bg p-4 text-sm shadow-[var(--shadow)]">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted">(Practice result)</p>
              <p className="mt-1.5 text-[15px] font-semibold text-fg">{ps.n === 0 ? "No trades taken" : ps.totalR > 0 ? `You made ${fmt.r(ps.totalR, 1)}, about ${usd(ps.totalR * riskUsd)}` : `You lost ${fmt.r(ps.totalR, 1).replace("−", "")}, about ${usd(Math.abs(ps.totalR * riskUsd))}`}</p>
              <p className="mt-1 text-xs leading-5 text-fg-soft">This was {pr.reveal}. You played {fmt.int(pr.i - pr.start)} bars, risking {usd(riskUsd)} a trade. Just holding over the same stretch: {(pr.bars.c[pr.i] / pr.bars.c[pr.start] - 1) >= 0 ? "+" : "−"}{Math.abs((pr.bars.c[pr.i] / pr.bars.c[pr.start] - 1) * 100).toFixed(1)}%.</p>
              {ps.n > 0 && (
                <dl className="mt-3 grid grid-cols-3 overflow-hidden rounded-md border border-border text-center">
                  {([["Trades", String(ps.n)], ["Wins", Math.round(ps.winRate * 100) + "%"], ["Average win", ps.wins ? fmt.r(ps.avgWin, 2) : "–"], ["Average loss", ps.wins < ps.n ? fmt.r(ps.avgLoss, 2) : "–"], ["Worst drop", ps.maxDdR.toFixed(1) + "R"], ["Fees paid", ps.costR.toFixed(2) + "R"]] as const).map(([k, v]) => (
                    <div key={k} className="px-2 py-2 shadow-[0_0_0_0.5px_var(--border)]"><dd className="font-mono text-[13px] font-semibold text-fg">{v}</dd><dt className="mt-0.5 text-[10.5px] text-muted">{k}</dt></div>
                  ))}
                </dl>
              )}
              {ps.n > 0 && ps.n < 20 && <p className="mt-2 text-[11px] leading-4 text-muted">{ps.n} trades is too few to tell skill from luck. Thirty or more starts to mean something.</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button className={`${big} bg-accent text-accent-fg`} onClick={() => { pSet(null); setMenu("practice"); }}>Practise again</button>
                {conn && ps.n >= 3 && <button className={`${big} border border-border text-fg`} onClick={() => { const text = practiceNote(pr, ps); pSet(null); lab.reveal("chat"); void lab.send(text); }}>Turn my trading into rules</button>}
                <button className={`${big} ml-auto text-muted hover:text-fg`} onClick={() => pSet(null)}>Back to the chart</button>
              </div>
            </div>
          </div>
        )}
        {run && !fits && !pr && loading === null && (
          <div className="absolute inset-x-0 bottom-10 z-10 flex justify-center">
            <div className="flex items-center gap-3 rounded-md border border-border bg-bg px-3 py-2 text-xs text-fg-soft shadow-sm">
              This run used {run.market.symbol} {run.market.tf}{run.market.symbol === dev?.ds.symbol && run.market.tf === dev?.ds.tf ? " with different data" : ""}.
              {run.market.source === "binance" && !(run.market.symbol === dev?.ds.symbol && run.market.tf === dev?.ds.tf) && (
                <button className="font-medium text-accent hover:underline" onClick={async () => {
                  const id = run.id;
                  if (await lab.setMarket({ symbol: run.market.symbol, tf: run.market.tf })) lab.showRun(id);
                }}>Load it</button>
              )}
            </div>
          </div>
        )}
        {(loading !== null || dataError) && (
          <div className="absolute inset-0 z-20 grid place-items-center bg-bg/80">
            {dataError ? (
              <div className="max-w-xs text-center text-sm">
                <p className="text-fg">{dataError}</p>
                <button className="mt-3 rounded-md border border-border px-3 py-1.5 text-xs hover:border-border-strong!" onClick={() => void lab.loadMarket()}>Try again</button>
              </div>
            ) : (
              <div className="w-48 text-center text-xs text-muted">
                Loading bars
                <div className="mt-2 h-1 overflow-hidden rounded bg-surface-2"><div className="h-full bg-accent transition-[width]" style={{ width: `${(loading ?? 0) * 100}%` }} /></div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** What the person did by hand, in words a model can turn into rules. */
function practiceNote(p: Practice, s: ReturnType<typeof summary>) {
  const d = p.bars, rows = p.fills.slice(0, 40).map((f, k) => {
    const a = atrAt(d, f.ei), back = Math.max(0, f.ei - 20), move = ((d.c[f.ei] / d.c[back] - 1) * 100).toFixed(1);
    return `${k + 1}. ${f.dir > 0 ? "long" : "short"}, held ${f.xi - f.ei} bars, ${fmt.r(f.r, 2)}, closed by ${f.reason}; the 20 bars before entry moved ${move}%, stop was ${(f.stop_dist / a).toFixed(1)} ATR away`;
  });
  return `I practised trading by hand on ${p.reveal}: ${s.n} trades over ${p.i - p.start} bars, ${Math.round(s.winRate * 100)}% wins, ${fmt.r(s.totalR, 1)} in total, average win ${fmt.r(s.avgWin, 2)}, average loss ${fmt.r(s.avgLoss, 2)}.

My trades:
${rows.join("\n")}

Look for the pattern in what I did, write it as exact rules, and backtest those rules on the real market so I can see whether my way of trading holds up.`;
}

function PracticeStart({ bars, from, to, past, onStart, onClose }: { bars: number; from: number; to: number; past: { id: string; at: number; kind: string; symbol: string; tf: string; n: number; totalR: number }[];
  onStart: (o: { kind: "real" | "simulated"; blind: boolean; date: string }) => void; onClose: () => void }) {
  const [kind, setKind] = useState<"real" | "simulated">("real");
  const [blind, setBlind] = useState(true);
  const [date, setDate] = useState("");
  const short = bars < 900, iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const opt = (v: boolean) => `flex-1 rounded px-2 py-1.5 text-center text-[11px] transition ${v ? "bg-surface-2 font-medium text-fg" : "text-muted hover:text-fg"}`;
  return (
    <div role="dialog" aria-label="Practice trading" className="absolute right-2 top-9 z-30 w-72 rounded-md border border-border bg-bg p-3 text-xs shadow-[var(--shadow)]">
      <div className="flex items-center justify-between"><span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted">Practice trading</span><button className="text-muted hover:text-fg" onClick={onClose} aria-label="Close">✕</button></div>
      <p className="mt-1.5 leading-5 text-fg-soft">The chart stops at a point in the past. You buy and sell by hand and move forward one bar at a time, with pretend money.</p>
      <div className="mt-2.5 flex gap-1 rounded-md border border-border p-0.5">
        <button aria-pressed={kind === "real"} className={opt(kind === "real")} onClick={() => setKind("real")}>Real history</button>
        <button aria-pressed={kind === "simulated"} className={opt(kind === "simulated")} onClick={() => setKind("simulated")}>Simulated market</button>
      </div>
      {kind === "real" ? (
        <div className="mt-2 space-y-2">
          <label className="flex items-center justify-between gap-2 text-muted">Start from<input aria-label="Practice start date" type="date" value={date} min={iso(from)} max={iso(to)} onChange={(e) => setDate(e.target.value)} className="h-7 rounded border border-border bg-bg px-1.5 font-mono text-[11px] text-fg outline-none focus:border-accent!" /></label>
          <p className="text-[11px] leading-4 text-muted">{date ? "Starts on that day." : "Leave the date empty to start at a random point."}</p>
          <label className="flex items-start gap-2 leading-4 text-fg-soft"><input type="checkbox" className="mt-0.5 accent-[var(--accent)]" checked={blind} onChange={(e) => setBlind(e.target.checked)} /><span>Hide the dates and the price level <span className="text-muted">so you cannot remember what happened next</span></span></label>
        </div>
      ) : <p className="mt-2 text-[11px] leading-4 text-muted">A market that never happened, built by rearranging stretches of this market&apos;s real candles. It moves the same way, but nobody has seen it before.</p>}
      <button disabled={short} className="mt-3 h-8 w-full rounded-md bg-accent text-xs font-semibold text-accent-fg disabled:opacity-40" onClick={() => onStart({ kind, blind, date })}>Start practising</button>
      {short && <p className="mt-1.5 text-[11px] text-muted">This market has too little history loaded to practise on.</p>}
      {past.length > 0 && (
        <ul className="mt-3 border-t border-border">
          {past.slice(0, 4).map((p) => (
            <li key={p.id} className="flex items-center justify-between border-b border-border py-1.5 font-mono text-[11px] text-muted"><span>{fmt.time(p.at)} · {p.kind === "simulated" ? "simulated" : p.symbol + " " + p.tf}</span><span className={p.totalR >= 0 ? "text-accent" : "text-danger"}>{p.n} trades, {fmt.r(p.totalR)}</span></li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Indicators({ inds, custom, onChange, onClose }: { inds: Ind[]; custom: { id: string; name: string; on: boolean }[]; onChange: (i: Ind[]) => void; onClose: () => void }) {
  const [kind, setKind] = useState<Kind>("sma");
  const [n, setN] = useState(50);
  const add = () => { const v = Math.max(2, Math.min(1000, Math.round(n) || 20)); if (!inds.some((i) => i.kind === kind && i.n === v) && inds.length < 8) onChange([...inds, { kind, n: v }]); };
  const inp = "h-7 rounded border border-border bg-bg px-2 font-mono text-[11px] text-fg outline-none focus:border-accent!";
  return (
    <div className="absolute left-2 top-9 z-30 w-64 rounded-md border border-border bg-bg p-3 text-xs shadow-[var(--shadow)]">
      <div className="flex items-center justify-between"><span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted">Indicators</span><button className="text-muted hover:text-fg" onClick={onClose} aria-label="Close">✕</button></div>
      <form className="mt-2 flex gap-1.5" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <select aria-label="Indicator" className={`${inp} min-w-0 flex-1`} value={kind} onChange={(e) => { const k = e.target.value as Kind; setKind(k); setN(k === "rsi" || k === "atr" ? 14 : k === "bb" || k === "donchian" ? 20 : 50); }}>
          {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <input aria-label="Length" className={`${inp} w-16`} type="number" min={2} max={1000} value={n} onChange={(e) => setN(Number(e.target.value))} />
        <button className="h-7 rounded bg-accent px-2.5 text-[11px] font-semibold text-accent-fg">Add</button>
      </form>
      {inds.length > 0 && (
        <ul className="mt-2 border-t border-border">
          {inds.map((i) => (
            <li key={i.kind + i.n} className="flex items-center justify-between border-b border-border py-1.5 font-mono text-[11px] text-fg-soft">
              {KINDS[i.kind]} {i.n}<button className="text-muted hover:text-danger" aria-label={`Remove ${KINDS[i.kind]} ${i.n}`} onClick={() => onChange(inds.filter((x) => x !== i))}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex items-center justify-between"><span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted">Your own</span><button className="text-[11px] text-accent hover:underline" onClick={() => { lab.reveal("indicators"); onClose(); }}>Write one →</button></div>
      {custom.length > 0 && (
        <ul className="mt-1.5 border-t border-border">
          {custom.map((i) => (
            <li key={i.id} className="border-b border-border py-1.5 text-[11px] text-fg-soft">
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-[var(--accent)]" checked={i.on} onChange={() => lab.toggleIndicator(i.id)} /><span className="min-w-0 truncate">{i.name}</span></label>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-[11px] leading-4 text-muted">Drawn for the eye only. A strategy sees just what its own code computes, and whatever prepare() returns is drawn too.</p>
    </div>
  );
}
