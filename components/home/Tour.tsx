"use client";

import { useEffect, useRef, useState } from "react";

const SHOTS: [string, string, string][] = [
  ["workspace", "Workspace", "Chart, chat and results in one window."],
  ["chart", "Chart", "Every trade on real candles, replayed bar by bar."],
  ["results", "Results", "What it made, the worst drop, and whether the code peeked at the future."],
  ["gauntlet", "Gauntlet", "The checks, each graded and explained in plain words."],
  ["sim", "Account sim", "Your balance, your risk and your loss limits applied to the trades."],
  ["montecarlo", "Monte Carlo", "Thousands of reshuffled futures drawn from the same trades."],
  ["plan", "Trade plan", "The rules, what to expect, and a position-size calculator."],
  ["code", "Code", "The strategy as Python you can read and edit."],
];

/** Real screens of the playground, shown in turn, for pages of text. */
export function Tour({ only }: { only?: string[] }) {
  const shots = only ? SHOTS.filter((s) => only.includes(s[0])) : SHOTS;
  const [at, setAt] = useState(0), [auto, setAuto] = useState(true), [seen, setSeen] = useState(false);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setAuto(false);
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 });
    io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => { if (!auto || !seen) return; const t = setTimeout(() => setAt((i) => (i + 1) % shots.length), 4500); return () => clearTimeout(t); }, [auto, seen, at, shots.length]);
  return (
    <figure ref={box} className="my-8">
      <div className="overflow-hidden rounded-xl border border-border-strong bg-bg">
        <div className="relative aspect-[16/10]">
          {shots.map(([id, label], i) => (
            <div key={id} aria-hidden={i !== at} className={"absolute inset-0 transition-opacity duration-700 " + (i === at ? "opacity-100" : "opacity-0")}>
              <img src={"/home/shots/" + id + "-light.jpg"} alt={i === at ? "The playground: " + label : ""} loading="lazy" decoding="async" className="h-full w-full object-cover object-top dark:hidden" />
              <img src={"/home/shots/" + id + "-dark.jpg"} alt="" loading="lazy" decoding="async" className="hidden h-full w-full object-cover object-top dark:block" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Screens of the playground">
        {shots.map(([id, label], i) => <button key={id} type="button" role="tab" aria-selected={i === at} onClick={() => { setAt(i); setAuto(false); }}
          className={"cursor-pointer rounded-full border px-3 py-1 text-xs transition " + (i === at ? "border-accent bg-accent-soft font-medium text-accent" : "border-border text-fg-soft hover:border-border-strong")}>{label}</button>)}
      </div>
      <figcaption className="mt-2 text-[13px] leading-5 text-muted">{shots[at][2]} Real screens from the playground.</figcaption>
    </figure>
  );
}
