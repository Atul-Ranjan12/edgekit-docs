"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
};

const I = {
  play: <path d="M7 4.5v15l12-7.5z" fill="currentColor" />,
  pause: <path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor" />,
  replay: <path d="M12 5a7 7 0 1 1-6.6 4.7M12 5V1.8M12 5 8.6 2.4M12 5 8.6 7.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  sound: <><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" /><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></>,
  muted: <><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" /><path d="m15.5 9.5 5 5m0-5-5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></>,
  full: <path d="M4.5 9.5v-5h5M14.5 4.5h5v5M19.5 14.5v5h-5M9.5 19.5h-5v-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
};
const Icon = ({ d }: { d: React.ReactNode }) => <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>{d}</svg>;

// The walkthrough player. It starts by itself, muted, when most of it is on screen, and pauses when it leaves.
// Once the visitor pauses it themselves it stays paused. Sound is one click.
export function WalkthroughPlayer({ src, poster, label }: { src: string; poster: string; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [buf, setBuf] = useState(0);

  const play = useCallback(() => {
    const v = vid.current;
    if (!v) return;
    v.play().catch(() => {
      v.muted = true;
      setMuted(true);
      v.play().catch(() => {});
    });
  }, []);

  const toggle = useCallback(() => {
    const v = vid.current;
    if (!v) return;
    if (v.paused || v.ended) {
      userPaused.current = false;
      if (v.ended) v.currentTime = 0;
      play();
    } else {
      userPaused.current = true;
      v.pause();
    }
  }, [play]);

  const toggleSound = useCallback(() => {
    const v = vid.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted && v.paused) { userPaused.current = false; play(); }
  }, [play]);

  const fullscreen = useCallback(() => {
    const el = box.current, v = vid.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!el || !v) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (el.requestFullscreen) void el.requestFullscreen().catch(() => {});
    else v.webkitEnterFullscreen?.();
  }, []);

  // Start when it is mostly on screen, pause when it leaves.
  useEffect(() => {
    const el = box.current, v = vid.current;
    if (!el || !v) return;
    if (v.duration) setDur(v.duration);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.6) {
        if (!calm && !userPaused.current && v.paused && !v.ended) play();
      } else if (e.intersectionRatio < 0.25 && !v.paused && !document.fullscreenElement) v.pause();
    }, { threshold: [0, 0.25, 0.6, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, [play]);

  const seekTo = (clientX: number) => {
    const v = vid.current, b = bar.current;
    if (!v || !b || !v.duration) return;
    const r = b.getBoundingClientRect();
    v.currentTime = Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * v.duration;
    setT(v.currentTime);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const v = vid.current;
    if (!v) return;
    if (e.key === " " || e.key === "k") { e.preventDefault(); toggle(); }
    else if (e.key === "m") toggleSound();
    else if (e.key === "f") fullscreen();
    else if (e.key === "ArrowRight") { e.preventDefault(); v.currentTime = Math.min(v.duration || 0, v.currentTime + 5); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); v.currentTime = Math.max(0, v.currentTime - 5); }
  };

  const pct = dur ? (t / dur) * 100 : 0;
  const btn = "grid h-9 w-9 cursor-pointer place-items-center rounded-md text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <div ref={box} role="group" aria-label={label} tabIndex={0} onKeyDown={onKey}
      className={"group overflow-hidden rounded-xl border border-border-strong bg-[#0d1117] shadow-[0_30px_80px_-36px_rgb(0_0_0/0.4)] outline-none focus-visible:ring-2 focus-visible:ring-accent"}>
      <div className="relative bg-black">
      <video ref={vid} muted playsInline preload="metadata" poster={poster} className="block aspect-video h-auto w-full cursor-pointer" onClick={toggle}
        onPlay={() => { setPlaying(true); setStarted(true); setEnded(false); }} onPause={() => setPlaying(false)}
        onEnded={() => { setEnded(true); setPlaying(false); }} onTimeUpdate={(e) => { setT(e.currentTarget.currentTime); if (e.currentTarget.duration) setDur(e.currentTarget.duration); }}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)} onDurationChange={(e) => setDur(e.currentTarget.duration)}
        onProgress={(e) => { const v = e.currentTarget; if (v.buffered.length && v.duration) setBuf((v.buffered.end(v.buffered.length - 1) / v.duration) * 100); }}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}>
        <source src={src} type="video/mp4" />
      </video>

      {(!started || ended) && (
        <button type="button" onClick={toggle} aria-label={ended ? "Play again" : "Play"} className="absolute inset-0 grid cursor-pointer place-items-center bg-black/25 transition hover:bg-black/15">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 text-black shadow-lg transition group-hover:scale-105"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden>{ended ? I.replay : I.play}</svg></span>
        </button>
      )}

      {started && !ended && muted && (
        <button type="button" onClick={toggleSound} className="absolute right-3 top-3 flex cursor-pointer items-center gap-2 rounded-full bg-black/65 px-2.5 py-1.5 font-mono text-[11px] text-white sm:px-3.5 sm:py-2 sm:text-[12px] backdrop-blur transition hover:bg-black/80">
          <Icon d={I.muted} /> Turn sound on
        </button>
      )}

      </div>

      <div className="border-t border-white/10 px-3 pb-1.5 pt-1">
        <div ref={bar} role="slider" tabIndex={0} aria-label="Position" aria-valuemin={0} aria-valuemax={Math.round(dur)} aria-valuenow={Math.round(t)} aria-valuetext={fmt(t) + " of " + fmt(dur)}
          className="group/bar relative h-4 cursor-pointer touch-none"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); seekTo(e.clientX); }} onPointerMove={(e) => { if (e.buttons === 1) seekTo(e.clientX); }}>
          <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-white/20 transition-[height] group-hover/bar:h-[5px]">
            <div className="absolute inset-y-0 left-0 bg-white/30" style={{ width: buf + "%" }} />
            <div className="absolute inset-y-0 left-0 bg-[#2ec26a]" style={{ width: pct + "%" }} />
          </div>
          <div className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 shadow transition-opacity group-hover/bar:opacity-100" style={{ left: pct + "%" }} />
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className={btn}><Icon d={playing ? I.pause : I.play} /></button>
          <button type="button" onClick={toggleSound} aria-label={muted ? "Turn sound on" : "Mute"} aria-pressed={!muted} className={btn}><Icon d={muted ? I.muted : I.sound} /></button>
          <span className="ml-1 font-mono text-[12px] tabular-nums text-white/85">{fmt(t)} <span className="text-white/50">/ {fmt(dur)}</span></span>
          <span className="flex-1" />
          <button type="button" onClick={fullscreen} aria-label="Full screen" className={btn}><Icon d={I.full} /></button>
        </div>
      </div>
    </div>
  );
}
