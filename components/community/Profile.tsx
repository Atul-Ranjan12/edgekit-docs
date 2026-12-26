"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, useSession } from "@/lib/community/client";
import type { Author, Feed, PublicUser } from "@/lib/community/shared";
import { Dialog } from "@/components/playground/Dialog";
import { FeedList } from "./Feed";
import { Avatar, FollowButton, PersonRow, RichText, btn, card } from "./bits";

function People({ username, which, onClose }: { username: string; which: "followers" | "following"; onClose: () => void }) {
  const [list, setList] = useState<Author[] | null>(null);
  useEffect(() => { api<{ people: Author[] }>("u/" + username + "/" + which).then((r) => setList(r.people)).catch(() => setList([])); }, [username, which]);
  return <Dialog title={which === "followers" ? "Followers" : "Following"} onClose={onClose}><div className="space-y-3 p-4">{list === null ? <p className="text-sm text-muted">Loading…</p> : list.length ? list.map((u) => <PersonRow key={u.id} user={u} />) : <p className="text-sm text-muted">Nobody yet.</p>}</div></Dialog>;
}

export function Profile({ username, initial, feed }: { username: string; initial: PublicUser | null; feed: Feed | null }) {
  const { me, loaded } = useSession(), who = me?.id ?? "";
  const [user, setUser] = useState<PublicUser | null>(initial), [err, setErr] = useState(""), [open, setOpen] = useState<null | "followers" | "following">(null);
  useEffect(() => { if (!loaded || (initial && !who)) return; api<{ user: PublicUser }>("u/" + username).then((r) => setUser(r.user)).catch((e) => setErr(e.message)); }, [username, loaded, who, initial]);
  if (!user) return <div className={card + " p-8 text-center text-sm text-fg-soft"}>{err || "Loading…"}{err && <p className="mt-2"><Link href="/community" className="text-accent hover:underline">Back to the feed</Link></p>}</div>;
  const mine = me?.username === user.username;
  const count = (n: number, one: string, many: string, k?: "followers" | "following") => <button disabled={!k} onClick={() => k && setOpen(k)} className={k ? "cursor-pointer hover:underline" : ""}><b className="font-semibold text-fg">{n.toLocaleString("en-US")}</b> <span className="text-muted">{n === 1 ? one : many}</span></button>;
  return (
    <div className="space-y-3">
      <header className={card + " p-5"}>
        <div className="flex items-start gap-4">
          <Avatar user={user} size={76} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start gap-2">
              <div className="mr-auto min-w-0"><h1 className="truncate text-xl font-semibold tracking-tight">{user.name}</h1><p className="text-sm text-muted">@{user.username}{user.followsYou ? " · follows you" : ""}</p></div>
              {mine ? <Link href="/community/settings" className={btn}>Edit profile</Link> : <FollowButton key={String(user.isFollowing)} username={user.username} following={!!user.isFollowing} onChange={(on) => setUser({ ...user, isFollowing: on, followers: Math.max(0, user.followers + (on ? 1 : -1)) })} />}
            </div>
            {user.bio && <RichText text={user.bio} className="mt-3 text-[15px] leading-6 text-fg" />}
            {user.interests.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{user.interests.map((i) => <span key={i} className="rounded-full border border-border px-2.5 py-0.5 text-xs text-fg-soft">{i}</span>)}</div>}
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">{count(user.posts, "post", "posts")}{count(user.followers, "follower", "followers", "followers")}{count(user.following, "following", "following", "following")}
              <span className="text-muted" suppressHydrationWarning>Joined {new Date(user.createdAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</span></p>
          </div>
        </div>
      </header>
      <FeedList query={"u=" + user.username} initial={feed} empty={mine ? "You have not posted yet. Share an idea, or a report from the playground." : "No posts yet."} />
      {open && <People username={user.username} which={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
