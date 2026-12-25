"use client";

import { useEffect } from "react";

/** Turns on scroll reveals for every [data-reveal] on the page. Without it, everything is simply visible. */
export function Reveal() {
  useEffect(() => {
    const root = document.documentElement;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
    const all = document.querySelectorAll("[data-reveal]");
    all.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-in"); else io.observe(el); });
    root.classList.add("reveal-on");
    return () => { io.disconnect(); root.classList.remove("reveal-on"); };
  }, []);
  return null;
}
