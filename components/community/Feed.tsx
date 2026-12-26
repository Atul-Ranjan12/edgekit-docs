"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, useSession } from "@/lib/community/client";
import type { Feed as Page, Post } from "@/lib/community/shared";
import { Composer } from "./Composer";
import { PostCard } from "./PostCard";
import { card } from "./bits";

/** A list of posts. The server can hand over the first page, so the posts are in the page itself for readers and search engines. */
export function FeedList({ query, empty, first, initial }: { query: string; empty: React.ReactNode; first?: Post | null; initial?: Page | null }) {
  const [posts, setPosts] = useState<Post[] | null>(initial?.posts ?? null), [next, setNext] = useState<string | null>(initial?.next ?? null), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const { me, loaded } = useSession(), who = me?.id ?? "", end = useRef<HTMLDivElement>(null), run = useRef(0);
  const load = useCallback(async (cursor: string | null) => {
    const mine = ++run.current; setBusy(true); setErr("");
    try {
      const r = await api<Page>("feed?" + query + (cursor ? "&cursor=" + encodeURIComponent(cursor) : ""));
      if (mine !== run.current) return;
      setPosts((p) => { const have = new Set(cursor ? (p ?? []).map((x) => x.id) : []); return [...(cursor ? p ?? [] : []), ...r.posts.filter((x) => !have.has(x.id))]; }); setNext(r.next);
    } catch (e) { if (mine === run.current) setErr((e as Error).message); }
    if (mine === run.current) setBusy(false);
  }, [query]);
  // what the server sent is right for a visitor; someone signed in needs their own likes and follows on it
  useEffect(() => { if (!loaded || (initial && !who)) return; if (!initial) setPosts(null); void load(null); }, [load, loaded, who, initial]);
  useEffect(() => { if (first) setPosts((p) => (p && !p.some((x) => x.id === first.id) ? [first, ...p] : p)); }, [first]);
  useEffect(() => {
    const el = end.current; if (!el || !next || busy) return;
    const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) void load(next); }, { rootMargin: "600px" });
    o.observe(el); return () => o.disconnect();
  }, [next, busy, load]);
  if (err && !posts) return <div className={card + " p-6 text-sm"}><p className="text-danger">{err}</p><button onClick={() => void load(null)} className="mt-2 cursor-pointer text-accent hover:underline">Try again</button></div>;
  if (!posts) return <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className={card + " h-36 animate-pulse bg-surface"} />)}</div>;
  if (!posts.length) return <div className={card + " p-8 text-center text-sm leading-6 text-fg-soft"}>{empty}</div>;
  return (
    <div className="space-y-3">
      {posts.map((p) => <PostCard key={p.id} post={p} onGone={(id) => setPosts((x) => (x ?? []).filter((y) => y.id !== id))} />)}
      <div ref={end} />
      {busy && <p className="py-3 text-center text-xs text-muted">Loading…</p>}
      {err && <p className="py-3 text-center text-xs text-danger">{err} <button className="cursor-pointer underline" onClick={() => void load(next)}>Retry</button></p>}
      {!next && posts.length > 6 && <p className="py-4 text-center text-xs text-muted">That is everything so far.</p>}
    </div>
  );
}

const TABS = [["trending", "Trending"], ["latest", "Latest"], ["following", "Following"]] as const;
export function HomeFeed({ initial }: { initial?: Page | null }) {
  const { me } = useSession();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("trending"), [fresh, setFresh] = useState<Post | null>(null);
  useEffect(() => { const t = localStorage.getItem("ek-feed"); if (t === "latest" || t === "following" || t === "trending") setTab(t); }, []);
  return (
    <div className="space-y-3">
      <Composer onPosted={(p) => { setFresh(p); if (tab === "trending") { setTab("latest"); } }} />
      <div role="tablist" className="sticky top-14 z-10 flex border-b border-border bg-bg/90 backdrop-blur-md">
        {TABS.map(([id, label]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => { setTab(id); localStorage.setItem("ek-feed", id); }}
          className={"flex-1 cursor-pointer border-b-2 px-3 py-3 text-sm transition " + (tab === id ? "border-accent font-semibold text-fg" : "border-transparent text-muted hover:text-fg")}>{label}</button>)}
      </div>
      <FeedList key={tab} query={"tab=" + tab} first={fresh} initial={tab === "trending" ? initial : undefined} empty={tab === "following"
        ? (me ? "Nobody you follow has posted yet. Find people in Trending and follow them: their posts land here, and rank higher for you everywhere." : "Sign in and follow people to build your own feed.")
        : "Nothing here yet. Be the first: share an idea, a chart, or a report from the playground."} />
    </div>
  );
}
