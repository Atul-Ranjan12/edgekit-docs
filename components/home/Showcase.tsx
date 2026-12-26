"use client";

import { useEffect, useRef, useState } from "react";

export type Show = { t: string; d: string; k?: string; img: string; alt: string };
const SECONDS = 5;

// Real screenshots of the playground, one per item, shown in turn. It moves on by itself while it is on screen,
// waits while the pointer is over it, and hands over to the visitor as soon as they pick an item.
export function Showcase({ items, variant }: { items: Show[]; variant: "steps" | "panels" }) {
  const [at, setAt] = useState(0), [auto, setAuto] = useState(true), [seen, setSeen] = useState(false), [hover, setHover] = useState(false), [still, setStill] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el); return () => io.disconnect();
  }, []);
  const running = auto && seen && !hover && !still;
  useEffect(() => { if (!running) return; const t = setTimeout(() => setAt((i) => (i + 1) % items.length), SECONDS * 1000); return () => clearTimeout(t); }, [running, at, items.length]);
  const pick = (i: number) => { setAt(i); setAuto(false); };
  const steps = variant === "steps";

  const stage = (
    <div className="overflow-hidden rounded-xl border border-border-strong bg-bg shadow-[0_30px_80px_-36px_rgb(0_0_0/0.4)]">
      <div className="flex h-8 items-center gap-1.5 border-b border-border px-3">
        <span className="h-2.5 w-2.5 rounded-full bg-border-strong" /><span className="h-2.5 w-2.5 rounded-full bg-border-strong" /><span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
        <span className="mx-auto font-mono text-[11px] text-muted">{items[at].k ?? items[at].t}</span>
        <button type="button" onClick={() => setAuto(!auto)} aria-label={auto ? "Stop changing pictures" : "Change pictures automatically"} className="cursor-pointer font-mono text-[11px] text-muted hover:text-fg">{auto && !still ? "Pause" : "Play"}</button>
      </div>
      <div className="relative aspect-[16/10]">
        {items.map((s, i) => (
          <div key={s.img} aria-hidden={i !== at} className={"absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(.2,.7,.2,1)] " + (i === at ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0")}>
            <img src={"/home/shots/" + s.img + "-light.jpg"} alt={i === at ? s.alt : ""} loading={i === 0 ? "eager" : "lazy"} decoding="async" className="h-full w-full object-cover object-top dark:hidden" />
            <img src={"/home/shots/" + s.img + "-dark.jpg"} alt="" loading="lazy" decoding="async" className="hidden h-full w-full object-cover object-top dark:block" />
          </div>
        ))}
      </div>
    </div>
  );
  const bar = (i: number) => (
    <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-border">
      {i === at && <span key={at + String(running)} className="block h-px origin-left bg-accent" style={running ? { animation: "showcase-fill " + SECONDS + "s linear forwards" } : { transform: "scaleX(1)" }} />}
    </span>
  );

  return (
    <div ref={box} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} className={"grid items-start gap-x-12 gap-y-8 " + (steps ? "lg:grid-cols-[1fr_1.25fr]" : "lg:grid-cols-[0.8fr_1.5fr]")}>
      <style>{"@keyframes showcase-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}"}</style>
      <ol className={"border-t border-border " + (steps ? "" : "lg:order-none")}>
        {items.map((s, i) => {
          const on = i === at;
          return (
            <li key={s.t} className="relative">
              <button type="button" onClick={() => pick(i)} onFocus={() => setAt(i)} aria-current={on ? "true" : undefined}
                className={"group grid w-full cursor-pointer grid-cols-[2.25rem_1fr] items-baseline gap-x-3 text-left transition-colors duration-300 " + (steps ? "py-5 sm:px-2 " : "py-3.5 ") + (on ? "" : "hover:bg-surface-2/60")}>
                <span className={"font-mono text-[11.5px] transition-colors " + (on ? "text-accent" : "text-muted")}>{steps ? "(" + String(i + 1).padStart(2, "0") + ")" : String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className={"block font-medium tracking-[-0.02em] transition-colors " + (steps ? "text-[clamp(1.35rem,2.2vw,1.9rem)] leading-none " : "text-[17px] ") + (on ? "text-fg" : "text-fg-soft group-hover:text-fg")}>{s.t}</span>
                  <span className={"grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] " + (on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                    <span className="overflow-hidden"><span className={"block max-w-[52ch] pt-2 leading-6 text-fg-soft " + (steps ? "text-[15px]" : "text-[14.5px]")}>{s.d}</span></span>
                  </span>
                </span>
              </button>
              {bar(i)}
            </li>
          );
        })}
      </ol>
      <div className="order-first lg:sticky lg:top-24 lg:order-none">{stage}</div>
    </div>
  );
}
