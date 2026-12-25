"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BarSeries, BaselineSeries, CandlestickSeries, createChart, createSeriesMarkers, HistogramSeries, LineSeries,
  type IChartApi, type IPriceLine, type ISeriesApi, type ISeriesMarkersPluginApi, type SeriesMarker, type SeriesType, type Time, type UTCTimestamp,
} from "lightweight-charts";
import { lab, useLab } from "@/lib/playground/lab";
import { atr, bollinger, donchian, drawdown, ema, excursion, rsi, sma, type Line } from "@/lib/playground/ta";
import { download, fmt } from "@/lib/playground/util";

const LINES = ["#5b8def", "#d08b2c", "#a86fd6", "#2aa7a1", "#c96a8a", "#8a9a3b"];
const KINDS = { sma: "SMA", ema: "EMA", bb: "Bollinger", donchian: "Donchian", rsi: "RSI", atr: "ATR" } as const;
type Kind = keyof typeof KINDS;
type Ind = { kind: Kind; n: number };
type Prefs = { type: "candles" | "bars" | "line"; log: boolean; volume: boolean; trades: boolean; stops: boolean; equity: boolean; dd: boolean; inds: Ind[] };
const DEFAULTS: Prefs = { type: "candles", log: false, volume: true, trades: true, stops: true, equity: true, dd: false, inds: [] };
const SPEEDS = [0, 1, 4, 16, 64, 256]; // 0 is the quick sweep: the whole run in a few seconds, however long it is
const QUICK_SECONDS = 4;
const BARS_PER_SECOND = 6;

type Pt = { time: UTCTimestamp; [k: string]: unknown };
type Track = { s: ISeriesApi<SeriesType>; pts: Pt[]; k: number };
type Built = { price: Track; tracks: Track[]; marks: ISeriesMarkersPluginApi<Time>; markers: SeriesMarker<Time>[]; mk: number; quiet: boolean; legend: { label: string; color: string }[] };
type Replay = { i: number; playing: boolean; speed: number };

const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const readPrefs = (): Prefs => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem("playground-chart") ?? "{}") }; } catch { return DEFAULTS; } };
/** Number of points at or before a time. */
const upto = (pts: { time: unknown }[], t: number) => { let a = 0, b = pts.length; while (a < b) { const m = (a + b) >> 1; if ((pts[m].time as number) <= t) a = m + 1; else b = m; } return a; };

export function Chart() {
  const host = useRef<HTMLDivElement>(null);
  const chart = useRef<IChartApi | null>(null);
  const nRef = useRef(0); // bars on the chart, for restoring the view when a hidden chart is shown
  const built = useRef<Built | null>(null);
  const lines = useRef<IPriceLine[]>([]);
  const legend = useRef<HTMLDivElement>(null);
  const lastKey = useRef("");
  const { dev, run, sealAt, data, loading, dataError, focus, sel, replayAsk } = useLab();
  const [prefs, setPrefs] = useState<Prefs>(readPrefs);
  const [theme, setTheme] = useState(0);
  const [gen, setGen] = useState(0);
  const [names, setNames] = useState<Built["legend"]>([]);
  const [rp, setRp] = useState<Replay | null>(null);
  const [menu, setMenu] = useState(false);
  const rpRef = useRef<Replay | null>(null); // the replay position as the animation loop sees it; goto() keeps both in step

  const fits = !!run && !!dev && run.market.hash === dev.ds.hash && run.market.bars === dev.ds.t.length;
  const trades = useMemo(() => (fits ? run!.backtest.trades : []), [fits, run]);
  const cum = useMemo(() => trades.reduce<{ r: number; wins: number }[]>((a, t) => { const p = a[a.length - 1] ?? { r: 0, wins: 0 }; a.push({ r: p.r + t.r, wins: p.wins + (t.r > 0 ? 1 : 0) }); return a; }, []), [trades]);
  const save = (p: Partial<Prefs>) => setPrefs((old) => { const next = { ...old, ...p }; localStorage.setItem("playground-chart", JSON.stringify(next)); return next; });

  // ---- the chart itself, once ---------------------------------------------
  useEffect(() => {
    const c = createChart(host.current!, {
      autoSize: true, crosshair: { mode: 0 }, timeScale: { timeVisible: true, secondsVisible: false, rightOffset: 6, minBarSpacing: 0.02 },
      layout: { fontFamily: getComputedStyle(document.body).fontFamily, fontSize: 11, attributionLogo: true },
    });
    chart.current = c;
    const watch = new MutationObserver(() => setTheme((n) => n + 1));
    let wide = host.current!.clientWidth >= 40; // a chart built while its tab is hidden has no width, and its view collapses
    const shown = new ResizeObserver(() => {
      const now = (host.current?.clientWidth ?? 0) >= 40;
      if (now && !wide && nRef.current) requestAnimationFrame(() => c.timeScale().setVisibleLogicalRange({ from: Math.max(0, nRef.current - 260), to: nRef.current + 8 }));
      wide = now;
    });
    shown.observe(host.current!);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { shown.disconnect(); watch.disconnect(); c.remove(); chart.current = null; built.current = null; };
  }, []);

  const writeLegend = useCallback((i: number | null) => {
    const el = legend.current, d = lab.get().dev?.ds;
    if (!el || !d) return;
    const k = i === null || i < 0 || i >= d.t.length ? (rpRef.current ? rpRef.current.i : d.t.length - 1) : i;
    const ch = k > 0 ? d.c[k] / d.c[k - 1] - 1 : 0;
    el.textContent = `${fmt.stamp(d.t[k] / 1000)}   O ${fmt.price(d.o[k])}  H ${fmt.price(d.h[k])}  L ${fmt.price(d.l[k])}  C ${fmt.price(d.c[k])}  ${ch >= 0 ? "+" : "−"}${Math.abs(ch * 100).toFixed(2)}%  V ${fmt.int(d.v[k])}`;
    el.style.color = ch >= 0 ? "var(--accent)" : "var(--danger)";
  }, []);

  useEffect(() => {
    const c = chart.current!;
    const move = (p: { logical?: number | null }) => writeLegend(p.logical == null ? null : Math.round(p.logical));
    const click = (p: { logical?: number | null }) => {
      const s = lab.get(), list = s.run?.backtest.trades;
      if (rpRef.current || !list || p.logical == null) return;
      const i = Math.round(p.logical);
      let best = -1, gap = Infinity;
      list.forEach((t, k) => { if (i >= t.ei - 1 && i <= t.xi + 1) { const g = Math.min(Math.abs(i - t.ei), Math.abs(i - t.xi)); if (g < gap) { gap = g; best = k; } } });
      if (best >= 0) lab.set({ sel: best }); else if (s.sel !== null) lab.set({ sel: null });
    };
    // Labels on every marker are noise once many trades are in view, so they drop out as you zoom away.
    const zoom = (r: { from: number; to: number } | null) => {
      const b = built.current;
      if (!b || !r) return;
      const d = lab.get().dev?.ds;
      if (!d) return;
      const at = (i: number) => d.t[Math.max(0, Math.min(d.t.length - 1, Math.round(i)))] / 1000;
      const quiet = upto(b.markers, at(r.to)) - upto(b.markers, at(r.from) - 1) > 28;
      if (quiet !== b.quiet) { b.quiet = quiet; show(b); }
    };
    c.subscribeCrosshairMove(move);
    c.subscribeClick(click);
    c.timeScale().subscribeVisibleLogicalRangeChange(zoom);
    return () => { c.unsubscribeCrosshairMove(move); c.unsubscribeClick(click); c.timeScale().unsubscribeVisibleLogicalRangeChange(zoom); };
  }, [writeLegend]);

  // ---- every series, rebuilt when what it shows changes --------------------
  useEffect(() => {
    const c = chart.current;
    if (!c || !dev) return;
    const d = dev.ds, n = d.t.length, T = (i: number) => (d.t[i] / 1000) as UTCTimestamp;
    const up = css("--accent"), down = css("--danger"), grid = css("--border"), muted = css("--muted");
    const keep = lastKey.current === dev.key ? c.timeScale().getVisibleLogicalRange() : null;
    lastKey.current = dev.key;
    if (built.current) { for (const t of [built.current.price, ...built.current.tracks]) c.removeSeries(t.s); built.current = null; lines.current = []; }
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
    const price: Track = {
      s: ps, k: 0,
      pts: prefs.type === "line" ? Array.from(d.t, (_, i) => ({ time: T(i), value: d.c[i] })) : Array.from(d.t, (_, i) => ({ time: T(i), open: d.o[i], high: d.h[i], low: d.l[i], close: d.c[i] })),
    };
    const tracks: Track[] = [], labels: Built["legend"] = [];
    const add = (s: ISeriesApi<SeriesType>, pts: Pt[]) => { tracks.push({ s, pts, k: 0 }); return s; };
    const line = (v: Line, color: string, pane = 0, width: 1 | 2 = 1) =>
      add(c.addSeries(LineSeries, { color, lineWidth: width, priceLineVisible: false, lastValueVisible: pane > 0, crosshairMarkerVisible: false }, pane),
        v.map((y, i) => (y == null ? { time: T(i) } : { time: T(i), value: y })));
    let hue = 0;
    const color = () => LINES[hue++ % LINES.length];

    if (prefs.volume) {
      const v = add(c.addSeries(HistogramSeries, { priceScaleId: "", priceFormat: { type: "volume" }, priceLineVisible: false, lastValueVisible: false }),
        Array.from(d.t, (_, i) => ({ time: T(i), value: d.v[i], color: (d.c[i] >= d.o[i] ? up : down) + "44" })));
      v.priceScale().applyOptions({ scaleMargins: { top: 0.84, bottom: 0 } });
    }
    let pane = 1;
    for (const ind of prefs.inds) {
      const col = color(), label = `${KINDS[ind.kind]} ${ind.n}`;
      if (ind.kind === "sma") line(sma(d.c, ind.n), col);
      else if (ind.kind === "ema") line(ema(d.c, ind.n), col);
      else if (ind.kind === "bb") bollinger(d.c, ind.n).forEach((l) => line(l, col));
      else if (ind.kind === "donchian") donchian(d.h, d.l, ind.n).forEach((l) => line(l, col));
      else line(ind.kind === "rsi" ? rsi(d.c, ind.n) : atr(d.h, d.l, d.c, ind.n), col, pane++);
      labels.push({ label, color: col });
    }
    const markers: SeriesMarker<Time>[] = [], none = "rgba(0,0,0,0)";
    if (fits && run) {
      Object.entries(run.backtest.overlays ?? {}).forEach(([k, v]) => { const col = color(); line(v, col); labels.push({ label: k, color: col }); });
      const list = run.backtest.trades;
      if (prefs.trades) {
        // A point's colour paints the stretch that starts at it, so each exit is transparent and the trades stay apart.
        const seg: Pt[] = [], stop: Pt[] = [];
        const put = (p: Pt[], time: UTCTimestamp, value: number, color: string) => { const z = p[p.length - 1]; if (z && z.time >= time) z.color = color; else p.push({ time, value, color }); };
        list.forEach((t) => {
          const a = T(t.ei), b = T(t.xi), col = t.r > 0 ? up : down, s0 = t.stop0 ?? t.entry - t.dir * t.stop_dist;
          if (t.xi > t.ei) {
            put(seg, a, t.entry, col); put(seg, b, t.exit, none);
            put(stop, a, s0, down + "99"); put(stop, b, s0, none);
          }
          markers.push({ time: a, position: t.dir > 0 ? "belowBar" : "aboveBar", shape: t.dir > 0 ? "arrowUp" : "arrowDown", color: t.dir > 0 ? up : down, text: t.dir > 0 ? "Long" : "Short" },
            { time: b, position: t.dir > 0 ? "aboveBar" : "belowBar", shape: "circle", color: t.r > 0 ? up : down, text: fmt.r(t.r) });
        });
        add(c.addSeries(LineSeries, { lineWidth: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }), seg);
        if (prefs.stops) add(c.addSeries(LineSeries, { lineWidth: 1, lineStyle: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }), stop);
        markers.sort((x, y) => (x.time as number) - (y.time as number));
      }
      const eq = run.backtest.equity;
      if (prefs.equity && eq.t.length) {
        // Profit only changes when a trade closes, so it is drawn as steps from the first bar to the last, green above zero and red below.
        const pts: Pt[] = eq.t.map((x, i) => ({ time: x as UTCTimestamp, value: eq.r[i] })).filter((p, i, a) => i === a.length - 1 || a[i + 1].time > p.time);
        if (pts[0].time > T(0)) pts.unshift({ time: T(0), value: 0 });
        if (pts[pts.length - 1].time < T(n - 1)) pts.push({ time: T(n - 1), value: pts[pts.length - 1].value });
        add(c.addSeries(BaselineSeries, { baseValue: { type: "price", price: 0 }, lineType: 1, lineWidth: 2, topLineColor: up, topFillColor1: up + "33", topFillColor2: up + "05", bottomLineColor: down, bottomFillColor1: down + "05", bottomFillColor2: down + "33",
          title: "Profit", priceLineVisible: false, priceFormat: { type: "custom", formatter: (v: number) => fmt.r(v) } }, pane), pts);
        if (prefs.dd) {
          const dd = drawdown(eq.r);
          add(c.addSeries(BaselineSeries, { baseValue: { type: "price", price: 0 }, lineWidth: 1, topLineColor: none, topFillColor1: none, topFillColor2: none, bottomLineColor: down, bottomFillColor1: down + "11", bottomFillColor2: down + "44",
            priceLineVisible: false, lastValueVisible: false, priceFormat: { type: "custom", formatter: (v: number) => fmt.r(v) } }, pane),
            eq.t.map((x, i) => ({ time: x as UTCTimestamp, value: dd[i] })));
        }
        pane++;
      }
    }
    const panes = c.panes();
    panes[0]?.setStretchFactor(5);
    panes.slice(1).forEach((p) => p.setStretchFactor(1.5));

    const b: Built = { price, tracks, marks: createSeriesMarkers(ps, []), markers, mk: 0, quiet: false, legend: labels };
    built.current = b;
    seek(b, rpRef.current ? T(rpRef.current.i) : Infinity);
    nRef.current = n;
    c.timeScale().setVisibleLogicalRange(keep ?? { from: n - 260, to: n + 8 });
    writeLegend(null);
    setGen((g) => g + 1);
    setNames(labels);
  }, [dev, run, fits, prefs, theme, writeLegend]);

  // keep a picture of each run for the notebook and its report
  useEffect(() => {
    if (!run || !fits || run.chart || rp) return;
    const id = setTimeout(() => { if (host.current?.clientWidth && chart.current) lab.attachChart(run.id, chart.current.takeScreenshot().toDataURL("image/webp", 0.85)); }, 900);
    return () => clearTimeout(id);
  }, [run, fits, rp, gen]);

  useEffect(() => {
    if (!focus) return;
    const pad = Math.max(30, (focus.to - focus.from) * 0.6);
    chart.current?.timeScale().setVisibleLogicalRange({ from: focus.from - pad, to: focus.to + pad });
  }, [focus]);

  // ---- replay --------------------------------------------------------------
  const stopReplay = useCallback(() => {
    setRp(null);
    rpRef.current = null;
    if (built.current) seek(built.current, Infinity);
  }, []);
  const goto = useCallback((i: number, patch: Partial<Replay> = {}) => {
    const d = lab.get().dev?.ds, b = built.current, cur = rpRef.current;
    if (!d || !b) return;
    const to = Math.max(1, Math.min(d.t.length - 1, Math.round(i)));
    const t = d.t[to] / 1000;
    if (cur && to > cur.i && to - cur.i < 2000) step(b, t); else seek(b, t);
    const next = { i: to, playing: cur?.playing ?? false, speed: cur?.speed ?? 16, ...patch };
    if (to >= d.t.length - 1) {
      next.playing = false;
      if (next.speed === 0) { // the quick sweep ends on the finished chart, every trade in view
        setRp(null);
        rpRef.current = null;
        seek(b, Infinity);
        chart.current?.timeScale().setVisibleLogicalRange({ from: 0, to: d.t.length + 8 });
        return;
      }
    }
    rpRef.current = next;
    setRp(next);
  }, []);

  useEffect(() => {
    if (!replayAsk || !trades.length || !dev || !built.current) return;
    const from = Math.max(1, trades[0].ei - 40), n = dev.ds.t.length;
    rpRef.current = null;
    chart.current?.timeScale().setVisibleLogicalRange({ from: 0, to: n + 8 }); // the whole history, filled in left to right
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { seek(built.current, Infinity); return; }
    goto(from, { playing: true, speed: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- starts on request only
  }, [replayAsk]);
  useEffect(() => { if (rpRef.current && !fits) stopReplay(); }, [fits, stopReplay]);

  const playing = !!rp?.playing;
  useEffect(() => {
    if (!playing) return;
    let raf = 0, prev = performance.now(), acc = 0;
    const tick = (now: number) => {
      const cur = rpRef.current;
      if (!cur?.playing) return;
      const total = lab.get().dev?.ds.t.length ?? 0;
      acc += ((now - prev) / 1000) * (cur.speed === 0 ? total / QUICK_SECONDS : BARS_PER_SECOND * cur.speed);
      prev = now;
      const n = Math.floor(acc);
      if (n > 0) {
        acc -= n;
        goto(cur.i + n);
        // a new bar nudges the view along; the quick sweep holds the whole history still instead
        if (cur.speed !== 0) chart.current?.timeScale().scrollToRealTime(); else if (rpRef.current) chart.current?.timeScale().setVisibleLogicalRange({ from: 0, to: total + 8 });
        writeLegend(null);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, goto, writeLegend]);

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
    lines.current = made;
    return () => { if (built.current?.price.s === s) made.forEach((l) => s.removePriceLine(l)); };
  }, [shown, trades, gen, rp === null]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (k: number) => { if (trades.length) lab.selectTrade((k + trades.length) % trades.length); };
  const keys = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === "INPUT" || (e.target as HTMLElement).tagName === "SELECT") return;
    if (e.key === " " && rp) { e.preventDefault(); goto(rp.i, { playing: !rp.playing }); }
    else if (e.key === "Escape") { if (rp) stopReplay(); else lab.set({ sel: null }); }
    else if (e.key === "ArrowRight" && rp) { e.preventDefault(); goto(rp.i + 1, { playing: false }); }
    else if (e.key === "ArrowLeft" && rp) { e.preventDefault(); goto(rp.i - 1, { playing: false }); }
    else if (e.key === "ArrowRight" && sel !== null) { e.preventDefault(); pick(sel + 1); }
    else if (e.key === "ArrowLeft" && sel !== null) { e.preventDefault(); pick(sel - 1); }
  };
  const range = (bars: number | null) => {
    const d = dev?.ds, c = chart.current;
    if (!d || !c) return;
    const end = rp ? rp.i : d.t.length - 1;
    c.timeScale().setVisibleLogicalRange(bars === null ? { from: 0, to: end + 8 } : { from: end - bars, to: end + 8 });
  };
  const jump = (iso: string) => {
    const d = dev?.ds, c = chart.current, ms = Date.parse(iso);
    if (!d || !c || !Number.isFinite(ms)) return;
    const i = upto(Array.from(d.t, (t) => ({ time: t })), ms), r = c.timeScale().getVisibleLogicalRange(), w = r ? (r.to - r.from) / 2 : 130;
    if (rp) goto(i); else c.timeScale().setVisibleLogicalRange({ from: i - w, to: i + w });
  };
  const shot = () => chart.current?.takeScreenshot().toBlob((b) => { if (b) download(`${dev?.ds.symbol ?? "chart"}-${dev?.ds.tf ?? ""}.png`, b, "image/png"); });

  const sealed = data && dev ? data.t.length - dev.ds.t.length : 0;
  const step_ = dev?.ds.stepMs ?? 14_400_000, day = 86_400_000 / step_;
  const tb = "h-6 shrink-0 whitespace-nowrap rounded px-1.5 font-mono text-[11px] text-muted transition hover:bg-surface-2 hover:text-fg";
  const on = (v: boolean) => (v ? "bg-surface-2 text-fg!" : "");
  const t = trades[shown], x = t && dev ? excursion(dev.ds, t) : null;
  const closed = rp ? upto(trades.map((q) => ({ time: q.xi })), rp.i) : 0;

  return (
    <div className="flex h-full min-h-0 flex-col bg-bg outline-none" tabIndex={0} onKeyDown={keys}>
      <div className="relative z-20 flex h-8 shrink-0 items-center gap-0.5 overflow-x-auto border-b border-border px-2 [scrollbar-width:none]">
        <select aria-label="Chart type" value={prefs.type} onChange={(e) => save({ type: e.target.value as Prefs["type"] })} className={`${tb} bg-transparent outline-none`}>
          <option value="candles">Candles</option><option value="bars">Bars</option><option value="line">Line</option>
        </select>
        <button className={`${tb} ${on(menu)}`} aria-expanded={menu} onClick={() => setMenu(!menu)}>Indicators{prefs.inds.length ? ` ${prefs.inds.length}` : ""}</button>
        <span className="mx-1 h-3.5 w-px shrink-0 bg-border" />
        {([["volume", "Vol"], ["trades", "Trades"], ["stops", "Stops"], ["equity", "Equity"], ["dd", "Drawdown"], ["log", "Log"]] as const).map(([k, label]) => (
          <button key={k} aria-pressed={prefs[k]} className={`${tb} ${on(prefs[k])}`} onClick={() => save({ [k]: !prefs[k] })}>{label}</button>
        ))}
        <span className="mx-1 h-3.5 w-px shrink-0 bg-border" />
        {([["1M", 30 * day], ["3M", 91 * day], ["1Y", 365 * day], ["All", null]] as const).map(([label, bars]) => <button key={label} className={tb} onClick={() => range(bars)}>{label}</button>)}
        <input aria-label="Go to date" type="date" onChange={(e) => jump(e.target.value)} className={`${tb} w-[7.2rem] bg-transparent outline-none`} />
        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          {trades.length > 0 && !rp && <button className={`${tb} text-accent!`} onClick={() => lab.watch()}>▶ Replay</button>}
          <button className={tb} onClick={shot} title="Save the chart as an image">Image</button>        </div>
      </div>
      {menu && <Indicators inds={prefs.inds} onChange={(inds) => save({ inds })} onClose={() => setMenu(false)} />}
      <div className="relative min-h-0 flex-1">
        <div ref={host} className={`absolute inset-x-0 top-0 ${rp ? "bottom-[62px]" : "bottom-0"}`} />
        <div className="pointer-events-none absolute left-3 top-2 z-10 max-w-[75%] font-mono text-[11px]">
          <div ref={legend} className="whitespace-pre" />
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-muted">
            {names.map((l) => <span key={l.label} className="flex items-center gap-1.5"><i className="h-0.5 w-3" style={{ background: l.color }} />{l.label}</span>)}
          </div>
        </div>
        {sealed > 0 && !rp && (
          <div className="absolute right-20 top-2 z-10 rounded border border-border bg-bg px-2 py-1 font-mono text-[10.5px] text-muted max-sm:hidden"
            title="The newest data is withheld from the chart, the agent and every test, so there is something honest left to check against.">
            Sealed from {fmt.day(sealAt)}
          </div>
        )}
        {t && !rp && (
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
        {rp && dev && (
          <div className="absolute inset-x-0 bottom-0 z-10 border-t border-border bg-bg">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-3 py-1.5 font-mono text-[11px]">
              <span className="text-fg">{fmt.stamp(dev.ds.t[rp.i] / 1000)}</span>
              {trades[openIdx] ? <span className={trades[openIdx].dir > 0 ? "text-accent" : "text-danger"}>{trades[openIdx].dir > 0 ? "Long" : "Short"} from {fmt.price(trades[openIdx].entry)}, open {fmt.r((trades[openIdx].dir * (dev.ds.c[rp.i] - trades[openIdx].entry)) / trades[openIdx].stop_dist, 2)}</span> : <span className="text-muted">Flat</span>}
              <span className="text-muted">{closed} closed</span>
              {closed > 0 && <><span className={cum[closed - 1].r >= 0 ? "text-accent" : "text-danger"}>{fmt.r(cum[closed - 1].r)}</span><span className="text-muted">{Math.round((100 * cum[closed - 1].wins) / closed)}% wins</span>
                <span className="text-muted">last {fmt.r(trades[closed - 1].r, 2)} ({trades[closed - 1].reason})</span></>}
            </div>
            <div className="flex items-center gap-1 px-2 py-1">
              <button className={tb} aria-label="Back to the first trade" onClick={() => goto(Math.max(1, trades[0].ei - 40), { playing: false })}>⏮</button>
              <button className={`${tb} w-14 text-accent!`} onClick={() => goto(rp.i >= dev.ds.t.length - 1 ? Math.max(1, trades[0].ei - 40) : rp.i, { playing: !rp.playing })}>{rp.playing ? "Pause" : "Play"}</button>
              <button className={tb} title="Step one bar" onClick={() => goto(rp.i + 1, { playing: false, speed: rp.speed || 16 })}>+1</button>
              <button className={tb} title="Jump to the next entry" onClick={() => { const nx = trades.find((q) => q.ei > rp.i); if (nx) goto(nx.ei, { playing: false }); }}>Next trade</button>
              <input aria-label="Replay position" type="range" min={1} max={dev.ds.t.length - 1} value={rp.i} onChange={(e) => goto(Number(e.target.value), { playing: false })} className="mx-2 h-1 min-w-0 flex-1 accent-[var(--accent)]" />
              {SPEEDS.map((s) => <button key={s} aria-pressed={rp.speed === s} className={`${tb} ${on(rp.speed === s)}`} title={s === 0 ? "Sweep through the whole run in a few seconds" : "Bar by bar, following the price"}
                onClick={() => { goto(rp.i, { speed: s }); chart.current?.timeScale().setVisibleLogicalRange(s === 0 ? { from: 0, to: dev.ds.t.length + 8 } : { from: rp.i - 160, to: rp.i + 12 }); }}>{s === 0 ? "Quick" : `${s}×`}</button>)}
              <button className={tb} onClick={stopReplay}>Done</button>
            </div>
          </div>
        )}
        {run && !fits && loading === null && (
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

/** Show everything up to a time. Infinity shows it all. */
function seek(b: Built, t: number) {
  for (const tr of [b.price, ...b.tracks]) { tr.k = upto(tr.pts, t); tr.s.setData(tr.pts.slice(0, tr.k) as never); }
  b.mk = upto(b.markers, t);
  show(b);
}
function show(b: Built) {
  const m = b.markers.slice(0, b.mk);
  b.marks.setMarkers(b.quiet ? m.map((x) => ({ ...x, text: undefined })) : m);
}
/** Advance to a later time by appending, which is what makes a replay cheap. */
function step(b: Built, t: number) {
  for (const tr of [b.price, ...b.tracks]) while (tr.k < tr.pts.length && tr.pts[tr.k].time <= t) tr.s.update(tr.pts[tr.k++] as never);
  const mk = upto(b.markers, t);
  if (mk !== b.mk) { b.mk = mk; show(b); }
}

function Indicators({ inds, onChange, onClose }: { inds: Ind[]; onChange: (i: Ind[]) => void; onClose: () => void }) {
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
      <p className="mt-2 text-[11px] leading-4 text-muted">Drawn for the eye only. A strategy sees just what its own code computes, and whatever prepare() returns is drawn too.</p>
    </div>
  );
}
