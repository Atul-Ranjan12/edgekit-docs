"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, useSession } from "@/lib/community/client";
import { LIMITS, ago, type Comment } from "@/lib/community/shared";
import { MentionBox } from "./Composer";
import { Heart } from "./PostCard";
import { Avatar, Note, RichText, card, primary } from "./bits";

function Write({ postId, parentId, start = "", onDone, autoFocus }: { postId: string; parentId?: string; start?: string; onDone: (c: Comment) => void; autoFocus?: boolean }) {
  const { me, loaded } = useSession();
  const [text, setText] = useState(start), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  if (!me) return loaded ? <p className="text-sm text-fg-soft"><Link href="/community/signin" className="text-accent hover:underline">Sign in</Link> or <Link href="/community/join" className="text-accent hover:underline">join</Link> to comment.</p> : null;
  const send = async () => {
    if (!text.trim() || busy || text.length > LIMITS.comment) return;
    setBusy(true); setErr("");
    try { const r = await api<{ comment: Comment }>("posts/" + postId + "/comments", { json: { text, parentId } }); setText(""); onDone(r.comment); } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };
  return (
    <div className="flex gap-3">
      <Avatar user={me} size={parentId ? 28 : 34} />
      <div className="min-w-0 flex-1">
        <div className="rounded-lg border border-border px-3 py-2 focus-within:border-accent"><MentionBox value={text} onChange={setText} max={LIMITS.comment} rows={1} autoFocus={autoFocus} onSubmit={send} placeholder={parentId ? "Write a reply" : "Add a comment"} /></div>
        {err && <div className="mt-1"><Note tone="danger">{err}</Note></div>}
        {(text.trim() || parentId) && <div className="mt-2 flex items-center justify-end gap-3"><span className={"text-xs " + (text.length > LIMITS.comment ? "text-danger" : "text-muted")}>{text.length > LIMITS.comment - 200 ? LIMITS.comment - text.length : ""}</span><button disabled={busy || !text.trim() || text.length > LIMITS.comment} onClick={send} className={primary}>{parentId ? "Reply" : "Comment"}</button></div>}
      </div>
    </div>
  );
}

function One({ c, postId, onReply, onGone, small }: { c: Comment; postId: string; onReply: () => void; onGone: () => void; small?: boolean }) {
  const { me } = useSession();
  const [liked, setLiked] = useState(!!c.liked), [likes, setLikes] = useState(c.likes);
  if (c.deleted) return <p className="py-1 text-[13px] italic text-muted">This comment was deleted.</p>;
  const like = async () => {
    if (!me) { location.href = "/community/join"; return; }
    const on = !liked; setLiked(on); setLikes((n) => Math.max(0, n + (on ? 1 : -1)));
    try { const r = await api<{ likes: number }>("posts/" + postId + "/comments/" + c.id + "/like", { json: { on } }); setLikes(r.likes); } catch { setLiked(!on); }
  };
  const quiet = "cursor-pointer text-xs text-muted hover:text-fg";
  return (
    <div className="flex gap-3">
      <Link href={"/community/u/" + c.author.username}><Avatar user={c.author} size={small ? 28 : 34} /></Link>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] leading-tight"><Link href={"/community/u/" + c.author.username} className="font-semibold hover:underline">{c.author.name}</Link> <span className="text-muted" suppressHydrationWarning>@{c.author.username} · {ago(c.createdAt)}</span></p>
        <RichText text={c.text} className="mt-1 text-sm leading-6 text-fg" />
        <div className="mt-1 flex items-center gap-4">
          <button onClick={like} aria-pressed={liked} className={"flex cursor-pointer items-center gap-1 text-xs " + (liked ? "text-danger" : "text-muted hover:text-fg")}><span className="scale-75"><Heart on={liked} /></span>{likes > 0 ? likes : ""}</button>
          {me && <button onClick={onReply} className={quiet}>Reply</button>}
          {(c.mine || me?.admin) && <button onClick={async () => { await api("posts/" + postId + "/comments/" + c.id, { method: "DELETE" }).then(onGone).catch(() => {}); }} className={quiet}>Delete</button>}
        </div>
      </div>
    </div>
  );
}

export function Comments({ postId, initial }: { postId: string; initial?: Comment[] | null }) {
  const [list, setList] = useState<Comment[] | null>(initial ?? null), [err, setErr] = useState(""), [replyTo, setReplyTo] = useState<{ root: string; name: string } | null>(null);
  const { me } = useSession(), who = me?.id ?? "";
  useEffect(() => { if (initial && !who) return; api<{ comments: Comment[] }>("posts/" + postId + "/comments").then((r) => setList(r.comments)).catch((e) => setErr(e.message)); }, [postId, who, initial]);
  const gone = (id: string) => setList((l) => (l ?? []).map((x) => (x.id === id ? { ...x, deleted: true, text: "" } : x)));
  const roots = (list ?? []).filter((c) => !c.parentId), kids = (id: string) => (list ?? []).filter((c) => c.parentId === id);
  return (
    <section id="comments" className={card + " scroll-mt-20 space-y-5 p-4"}>
      <Write postId={postId} onDone={(c) => setList((l) => [...(l ?? []), c])} />
      {err && <Note tone="danger">{err}</Note>}
      {list === null && !err && <p className="text-sm text-muted">Loading comments…</p>}
      {list && !roots.length && <p className="text-sm text-muted">No comments yet.</p>}
      {roots.filter((c) => !c.deleted || kids(c.id).some((k) => !k.deleted)).map((c) => (
        <div key={c.id} className="space-y-3">
          <One c={c} postId={postId} onGone={() => gone(c.id)} onReply={() => setReplyTo({ root: c.id, name: c.author.username })} />
          {(kids(c.id).length > 0 || replyTo?.root === c.id) && (
            <div className="ml-[17px] space-y-3 border-l border-border pl-[29px]">
              {kids(c.id).filter((k) => !k.deleted).map((k) => <One key={k.id} c={k} small postId={postId} onGone={() => gone(k.id)} onReply={() => setReplyTo({ root: c.id, name: k.author.username })} />)}
              {replyTo?.root === c.id && <Write key={replyTo.name} autoFocus postId={postId} parentId={c.id} start={"@" + replyTo.name + " "} onDone={(n) => { setList((l) => [...(l ?? []), n]); setReplyTo(null); }} />}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
