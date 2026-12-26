"use client";
import Link from "next/link";
import { useState } from "react";
import { api, useSession } from "@/lib/community/client";
import { tagLabel, tagPath, type Author } from "@/lib/community/shared";

export const card = "rounded-xl border border-border bg-bg";
export const eyebrow = "font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted";
export const field = "w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-fg outline-none transition placeholder:text-muted focus:border-accent";
export const btn = "cursor-pointer rounded-lg border border-border px-3 py-1.5 text-[13px] font-medium text-fg-soft transition hover:border-border-strong hover:text-fg disabled:cursor-default disabled:opacity-40";
export const primary = "cursor-pointer rounded-lg bg-accent px-4 py-1.5 text-[13px] font-semibold text-accent-fg transition hover:opacity-90 disabled:cursor-default disabled:opacity-40";

const HUES = [152, 200, 262, 24, 338, 48, 180, 290];
export function Avatar({ user, size = 40 }: { user: Pick<Author, "username" | "avatar" | "name">; size?: number }) {
  const hue = HUES[[...user.username].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];
  return user.avatar ? (
     
    <img src={user.avatar} alt="" width={size} height={size} loading="lazy" referrerPolicy="no-referrer" className="shrink-0 rounded-full border border-border object-cover" style={{ width: size, height: size }} />
  ) : (
    <span aria-hidden className="grid shrink-0 select-none place-items-center rounded-full font-semibold uppercase text-white" style={{ width: size, height: size, fontSize: size * 0.42, background: "hsl(" + hue + " 42% 42%)" }}>{(user.name || user.username).slice(0, 1)}</span>
  );
}

// one pass over the text: links, @names, #topics and $TICKERS become links, everything else stays text
const TOKEN = /(https?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]])|(^|[^\w@/.])@([A-Za-z0-9_]{3,20})\b|(^|[^\w&/])#([A-Za-z][A-Za-z0-9_]{1,29})\b|(^|[^\w$/])\$([A-Za-z]{1,10}(?:[./][A-Za-z]{1,6})?)(?![\w])/g;
export function RichText({ text, known, className = "" }: { text: string; known?: string[]; className?: string }) {
  const out: React.ReactNode[] = [];
  let at = 0, k = 0;
  const link = "text-accent hover:underline";
  for (const m of text.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > at) out.push(text.slice(at, i));
    if (m[1]) {
      let host = ""; try { host = new URL(m[1]).host; } catch { /* shown as text */ }
      out.push(host ? <a key={k++} href={m[1]} target="_blank" rel="noopener noreferrer nofollow ugc" className={link}>{m[1].replace(/^https?:\/\/(www\.)?/, "").slice(0, 60)}{m[1].length > 68 ? "…" : ""}</a> : m[1]);
    } else if (m[3]) {
      const name = m[3].toLowerCase();
      out.push(m[2], !known || known.includes(name) ? <Link key={k++} href={"/community/u/" + name} className={link}>@{m[3]}</Link> : "@" + m[3]);
    } else if (m[5]) out.push(m[4], <Link key={k++} href={tagPath(m[5].toLowerCase())} className={link}>#{m[5]}</Link>);
    else if (m[7]) out.push(m[6], <Link key={k++} href={tagPath("$" + m[7].toLowerCase())} className={link + " font-mono text-[0.92em]"}>{tagLabel("$" + m[7].toLowerCase())}</Link>);
    at = i + m[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  return <p className={"whitespace-pre-wrap break-words " + className}>{out}</p>;
}

export function Spark({ values, w = 240, h = 44 }: { values: number[]; w?: number; h?: number }) {
  if (values.length < 2) return null;
  const lo = Math.min(...values), hi = Math.max(...values), span = hi - lo || 1;
  const pts = values.map((v, i) => (i / (values.length - 1) * w).toFixed(1) + "," + (h - 3 - ((v - lo) / span) * (h - 6)).toFixed(1)).join(" ");
  const up = values[values.length - 1] >= values[0];
  return (
    <svg viewBox={"0 0 " + w + " " + h} preserveAspectRatio="none" className="block h-11 w-full" role="img" aria-label={up ? "Result over time, ending higher" : "Result over time, ending lower"}>
      <polyline points={pts} fill="none" stroke={up ? "var(--accent)" : "var(--danger)"} strokeWidth="1.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function FollowButton({ username, following, onChange, small }: { username: string; following: boolean; onChange?: (on: boolean) => void; small?: boolean }) {
  const { me } = useSession();
  const [on, setOn] = useState(following), [busy, setBusy] = useState(false);
  if (me?.username === username) return null;
  const size = small ? "px-2.5 py-1 text-xs" : "px-4 py-1.5 text-[13px]";
  if (!me) return <Link href={"/community/join"} className={"rounded-full bg-fg font-semibold text-bg transition hover:opacity-85 " + size}>Follow</Link>;
  const flip = async () => {
    setBusy(true); setOn(!on);
    try { await api("u/" + username + "/follow", { json: { on: !on } }); onChange?.(!on); } catch { setOn(on); }
    setBusy(false);
  };
  return <button disabled={busy} onClick={flip} className={"group cursor-pointer rounded-full font-semibold transition " + size + (on ? " border border-border-strong text-fg hover:border-danger hover:text-danger" : " bg-fg text-bg hover:opacity-85")}>
    {on ? <><span className="group-hover:hidden">Following</span><span className="hidden group-hover:inline">Unfollow</span></> : "Follow"}</button>;
}

export function PersonRow({ user, right }: { user: Author & { bio?: string }; right?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <Link href={"/community/u/" + user.username}><Avatar user={user} size={36} /></Link>
      <Link href={"/community/u/" + user.username} className="min-w-0 flex-1 leading-tight">
        <span className="block truncate text-sm font-semibold hover:underline">{user.name}</span>
        <span className="block truncate text-xs text-muted">@{user.username}</span>
      </Link>
      {right}
    </div>
  );
}

export const Note = ({ children, tone = "muted" }: { children: React.ReactNode; tone?: "muted" | "danger" | "ok" }) =>
  <p role={tone === "danger" ? "alert" : undefined} className={"text-[13px] leading-5 " + (tone === "danger" ? "text-danger" : tone === "ok" ? "text-accent" : "text-muted")}>{children}</p>;
