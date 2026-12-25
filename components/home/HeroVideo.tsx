"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// A screen recording of the playground itself, in the visitor's colour scheme. The AI's replies in it are scripted so
// that no key is needed to record; the code, the backtest and the tests ran for real in the browser being recorded.
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [dark, setDark] = useState<boolean | null>(null);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const root = document.documentElement, read = () => setDark(root.classList.contains("dark"));
    read();
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  // play only while it is on screen
  useEffect(() => {
    const v = ref.current;
    if (!v || still) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !paused) void v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [dark, paused, still]);

  const name = dark ? "dark" : "light";
  const toggle = () => { const v = ref.current; if (!v) return; if (v.paused) { setPaused(false); void v.play().catch(() => {}); } else { setPaused(true); v.pause(); } };
  return (
    <figure className="relative">
      <div className="overflow-hidden rounded-xl border border-border-strong bg-surface shadow-[0_30px_80px_-30px_rgb(0_0_0/0.35)]">
        <div className="flex h-8 items-center gap-1.5 border-b border-border px-3">
          <span className="h-2.5 w-2.5 rounded-full bg-border-strong" /><span className="h-2.5 w-2.5 rounded-full bg-border-strong" /><span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
          <Link href="/playground" className="mx-auto rounded bg-bg px-3 py-0.5 font-mono text-[11px] text-muted hover:text-fg">edgekit.pro/playground</Link>
          <button onClick={toggle} aria-label={paused ? "Play the recording" : "Pause the recording"} className="font-mono text-[11px] text-muted hover:text-fg">{paused || still ? "Play" : "Pause"}</button>
        </div>
        <div className="relative aspect-[16/10] bg-bg">
          {dark !== null && (
            <video key={name} ref={ref} muted loop playsInline preload="metadata" autoPlay={!still} controls={still} poster={"/home/playground-" + name + ".jpg"} onClick={toggle}
              aria-label="Screen recording of the playground: a trader types a breakout idea, the AI writes it as code, runs it on eight years of Bitcoin prices, replays the trades on the chart, stress-tests it, asks how to size it and writes a trade plan."
              className="absolute inset-0 h-full w-full cursor-pointer object-cover">
              <source src={"/home/playground-" + name + ".mp4"} type="video/mp4" />
            </video>
          )}
        </div>
      </div>
    </figure>
  );
}
