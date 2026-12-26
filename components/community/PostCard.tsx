"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, useSession } from "@/lib/community/client";
import { ago, type Post } from "@/lib/community/shared";
import { Avatar, FollowButton, RichText, card } from "./bits";
import { AttachmentCard } from "./Cards";

export function Heart({ on }: { on: boolean }) {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" /></svg>;
}
const act = "flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] text-muted transition hover:bg-surface hover:text-fg";

function Pictures({ images }: { images: string[] }) {
  const [big, setBig] = useState<string | null>(null);
  useEffect(() => { if (!big) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") setBig(null); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [big]);
  return (
    <>
      <div className={"mt-3 grid gap-1.5 overflow-hidden rounded-xl " + (images.length === 1 ? "grid-cols-1" : "grid-cols-2")}>
        {images.map((u, i) => <button key={u} onClick={() => setBig(u)} aria-label="Open picture" className={"cursor-zoom-in overflow-hidden border border-border bg-surface " + (images.length === 1 ? "max-h-[32rem] rounded-xl" : "aspect-[4/3] rounded-lg") + (images.length === 3 && i === 0 ? " row-span-2 aspect-auto" : "")}>
          { }
          <img src={u} alt="" loading="lazy" referrerPolicy="no-referrer" className={"h-full w-full " + (images.length === 1 ? "object-contain" : "object-cover")} /></button>)}
      </div>
      {big && <div role="dialog" aria-label="Picture" onClick={() => setBig(null)} className="fixed inset-0 z-[120] grid cursor-zoom-out place-items-center bg-black/85 p-4">
        { }
        <img src={big} alt="" referrerPolicy="no-referrer" className="max-h-full max-w-full rounded-lg object-contain" /></div>}
    </>
  );
}

export function PostCard({ post, onGone, full }: { post: Post; onGone?: (id: string) => void; full?: boolean }) {
  const { me } = useSession();
  const [liked, setLiked] = useState(!!post.liked), [likes, setLikes] = useState(post.likes), [menu, setMenu] = useState(false), [said, setSaid] = useState(""), [more, setMore] = useState(!!full), [sure, setSure] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!menu) return; const f = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) { setMenu(false); setSure(false); } }; addEventListener("mousedown", f); return () => removeEventListener("mousedown", f); }, [menu]);
  const like = async () => {
    if (!me) { location.href = "/community/join"; return; }
    const on = !liked; setLiked(on); setLikes((n) => Math.max(0, n + (on ? 1 : -1)));
    try { const r = await api<{ likes: number }>("posts/" + post.id + "/like", { json: { on } }); setLikes(r.likes); } catch { setLiked(!on); setLikes((n) => Math.max(0, n + (on ? -1 : 1))); }
  };
  const url = "/community/post/" + post.id, long = post.text.length > 700 || post.text.split("\n").length > 12;
  const item = "block w-full cursor-pointer px-3 py-2 text-left text-[13px] hover:bg-surface";
  return (
    <article className={card + " p-4" + (post.hidden ? " opacity-60" : "")}>
      <div className="flex items-start gap-3">
        <Link href={"/community/u/" + post.author.username}><Avatar user={post.author} size={40} /></Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1 leading-tight">
              <Link href={"/community/u/" + post.author.username} className="text-sm font-semibold hover:underline">{post.author.name}</Link>
              <p className="truncate text-xs text-muted">@{post.author.username} · <Link href={url} className="hover:underline" suppressHydrationWarning><time dateTime={new Date(post.createdAt).toISOString()} suppressHydrationWarning>{ago(post.createdAt)}</time></Link>{post.hidden ? " · hidden after reports" : ""}</p>
            </div>
            {me && !post.mine && post.followed === false && post.author.id && <FollowButton small username={post.author.username} following={false} />}
            <div ref={box} className="relative">
              <button aria-label="More" aria-expanded={menu} onClick={() => setMenu(!menu)} className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface hover:text-fg">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg></button>
              {menu && <div role="menu" className="absolute right-0 top-9 z-20 w-52 overflow-hidden rounded-lg border border-border bg-bg shadow-lg">
                <button role="menuitem" className={item} onClick={() => { void navigator.clipboard.writeText(location.origin + url); setSaid("Link copied"); setMenu(false); }}>Copy link</button>
                {(post.mine || me?.admin) && (sure ? <button role="menuitem" className={item + " font-semibold text-danger"} onClick={async () => { try { await api("posts/" + post.id, { method: "DELETE" }); onGone?.(post.id); } catch (e) { setSaid((e as Error).message); } setMenu(false); }}>Yes, delete it for good</button>
                  : <button role="menuitem" className={item + " text-danger"} onClick={() => setSure(true)}>Delete post…</button>)}
                {me && !post.mine && <button role="menuitem" className={item} onClick={async () => { try { await api("posts/" + post.id + "/report", { json: { why: "" } }); setSaid("Reported. Thank you."); } catch (e) { setSaid((e as Error).message); } setMenu(false); }}>Report this post</button>}
                {me?.admin && <button role="menuitem" className={item} onClick={async () => { await api("posts/" + post.id + "/hidden", { json: { hidden: !post.hidden } }).catch(() => {}); setSaid(post.hidden ? "Shown again" : "Hidden"); setMenu(false); }}>{post.hidden ? "Show again (moderator)" : "Hide (moderator)"}</button>}
              </div>}
            </div>
          </div>
          {post.text && <div className="mt-2"><div className={!more && long ? "max-h-64 overflow-hidden [mask-image:linear-gradient(#000_70%,transparent)]" : ""}><RichText text={post.text} known={post.mentions} className="text-[15px] leading-6 text-fg" /></div>
            {!more && long && <button onClick={() => setMore(true)} className="mt-1 cursor-pointer text-[13px] font-medium text-accent hover:underline">Show more</button>}</div>}
          {post.images.length > 0 && <Pictures images={post.images} />}
          {post.attachment && <div className="mt-3"><AttachmentCard a={post.attachment} post={post} /></div>}
          <div className="-ml-2 mt-2 flex items-center gap-1">
            <button onClick={like} aria-pressed={liked} aria-label={liked ? "Unlike" : "Like"} className={act + (liked ? " text-danger! hover:text-danger!" : "")}><Heart on={liked} />{likes > 0 && <span>{likes}</span>}</button>
            <Link href={url + "#comments"} aria-label="Comments" className={act}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M20.5 11.5a8 8 0 0 1-11.8 7L4 20l1.4-4.3A8 8 0 1 1 20.5 11.5z" /></svg>{post.comments > 0 && <span>{post.comments}</span>}</Link>
            {said && <span className="ml-auto text-xs text-muted" aria-live="polite">{said}</span>}
          </div>
        </div>
      </div>
    </article>
  );
}
