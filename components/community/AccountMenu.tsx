"use client";
import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { signOut, useSession } from "@/lib/community/client";
import type { Me } from "@/lib/community/shared";
import { Avatar } from "./bits";

const item = "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] text-fg-soft outline-none transition hover:bg-surface hover:text-fg focus-visible:bg-surface focus-visible:text-fg";
const Chevron = () => <svg aria-hidden width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-muted"><path d="m6 9 6 6 6-6" /></svg>;

/** The account menu: who is signed in, the places that belong to them, and the way out.
 *  nav is the button in the site's top bar, icon the small one in the playground's toolbar, rail the row beside the community feed. */
export function AccountMenu({ me, variant = "nav", align = "right", newTab = false, dot = false, extra = [] }: {
  me: Me; variant?: "nav" | "icon" | "rail"; align?: "left" | "right"; newTab?: boolean; dot?: boolean; extra?: { label: string; dot?: boolean; onSelect: () => void }[];
}) {
  const { mail } = useSession();
  const [open, setOpen] = useState(false), id = useId();
  const box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), list = useRef<HTMLDivElement>(null);
  const items = () => [...(list.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
  const close = (refocus = false) => { setOpen(false); if (refocus) button.current?.focus(); };
  // the button can sit anywhere in a toolbar: the list is nudged sideways until all of it is inside the window
  useLayoutEffect(() => {
    const el = list.current;
    if (!open || !el) return;
    el.style.transform = "";
    const r = el.getBoundingClientRect(), edge = 8, wide = document.documentElement.clientWidth;
    const dx = r.left < edge ? edge - r.left : r.right > wide - edge ? wide - edge - r.right : 0;
    if (dx) el.style.transform = "translateX(" + Math.round(dx) + "px)";
  }, [open]);
  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("pointerdown", out);
    return () => removeEventListener("pointerdown", out);
  }, [open]);
  const keys = (e: React.KeyboardEvent) => {
    const all = items(), at = all.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => { e.preventDefault(); e.stopPropagation(); all[(i + all.length) % all.length]?.focus(); };
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); }
    else if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at < 0 ? -1 : at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(-1);
    else if (e.key === "Tab") setOpen(false);
  };
  const unverified = mail && !!me.email && !me.emailVerified, mark = dot || me.unread > 0 || extra.some((x) => x.dot);
  const tab = newTab ? { target: "_blank" as const } : {};
  const label = "Account menu, signed in as @" + me.username;
  const shared = { ref: button, "aria-haspopup": "menu" as const, "aria-expanded": open, "aria-controls": open ? id : undefined, "aria-label": label, title: open ? undefined : "Signed in as @" + me.username,
    onClick: () => setOpen(!open), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "ArrowDown" && !open) { e.preventDefault(); setOpen(true); } } };
  return (
    <div ref={box} className={"relative " + (variant === "rail" ? "w-full" : variant === "nav" ? "min-w-0 max-w-full" : "")}>
      {variant === "rail" ? (
        <button {...shared} className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left transition hover:bg-surface"><Avatar user={me} size={32} />
          <span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-[13px] font-semibold">{me.name}</span><span className="block truncate text-xs text-muted">@{me.username}</span></span><Chevron /></button>
      ) : variant === "icon" ? (
        <button {...shared} className="relative grid h-8 w-8 cursor-pointer place-items-center rounded-full"><Avatar user={me} size={24} />
          {mark && <i className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-accent ring-2 ring-bg" />}</button>
      ) : (
        <button {...shared} className="relative flex h-9 max-w-full cursor-pointer items-center gap-1.5 rounded-full text-[13px] text-fg-soft transition hover:text-fg sm:rounded-lg sm:border sm:border-border sm:pl-1 sm:pr-2 sm:hover:border-border-strong">
          <Avatar user={me} size={26} /><span className="hidden min-w-0 truncate xl:block">@{me.username}</span><span className="hidden sm:block"><Chevron /></span>
          {mark && <i className="absolute left-5 top-0.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-bg" />}</button>
      )}
      {open && (
        <div ref={list} id={id} role="menu" aria-label="Account" onKeyDown={keys} className={"absolute top-full z-50 mt-1.5 w-60 max-w-[calc(100vw-1.5rem)] rounded-xl border border-border bg-bg p-1.5 text-left shadow-lg " + (align === "left" ? "left-0" : "right-0")}>
          <div className="flex items-center gap-2.5 px-2.5 pb-2 pt-1.5"><Avatar user={me} size={32} />
            <p className="min-w-0 leading-tight"><span className="block text-[11px] text-muted">Signed in as</span><span className="block truncate text-[13px] font-semibold text-fg">@{me.username}</span></p></div>
          <div className="border-t border-border pt-1.5">
            <Link role="menuitem" tabIndex={-1} {...tab} href={"/community/u/" + me.username} onClick={() => setOpen(false)} className={item}>My profile</Link>
            <Link role="menuitem" tabIndex={-1} {...tab} href="/community/settings" onClick={() => setOpen(false)} className={item}>Settings</Link>
            <Link role="menuitem" tabIndex={-1} {...tab} href="/community/notifications" onClick={() => setOpen(false)} className={item}>Notifications{me.unread > 0 && <span className="ml-auto rounded-full bg-accent px-1.5 text-[11px] font-semibold text-accent-fg">{me.unread > 99 ? "99+" : me.unread}</span>}</Link>
            {unverified && <Link role="menuitem" tabIndex={-1} {...tab} href="/community/settings#email" onClick={() => setOpen(false)} className={item}>Email<span className="ml-auto rounded-full border border-warn/50 bg-warn-soft px-1.5 py-px text-[11px] font-medium text-warn">Not confirmed</span></Link>}
            {extra.map((x) => <button key={x.label} role="menuitem" tabIndex={-1} className={item} onClick={() => { setOpen(false); x.onSelect(); }}>{x.label}{x.dot && <i className="ml-auto h-2 w-2 rounded-full bg-accent" />}</button>)}
          </div>
          <div className="mt-1.5 border-t border-border pt-1.5">
            <button role="menuitem" tabIndex={-1} className={item} onClick={() => { close(true); void signOut(); }}>Sign out</button>
          </div>
        </div>
      )}
    </div>
  );
}
