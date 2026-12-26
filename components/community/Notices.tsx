"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, loadMe, useSession } from "@/lib/community/client";
import { ago, type Notice } from "@/lib/community/shared";
import { Avatar, card } from "./bits";

const SAID = { like: "liked your post", comment: "commented on your post", reply: "replied to you", mention: "mentioned you", follow: "started following you" } as const;
export function Notices() {
  const { me, loaded } = useSession();
  const [list, setList] = useState<Notice[] | null>(null), [err, setErr] = useState("");
  useEffect(() => { if (me) api<{ notices: Notice[] }>("notices").then((r) => { setList(r.notices); void loadMe(true); }).catch((e) => setErr(e.message)); }, [me?.id]); // eslint-disable-line react-hooks/exhaustive-deps -- once per person
  if (loaded && !me) return <div className={card + " p-8 text-center text-sm"}><Link href="/community/signin?next=/community/notifications" className="text-accent hover:underline">Sign in</Link> to see your notifications.</div>;
  return (
    <div className={card + " divide-y divide-border overflow-hidden"}>
      <h1 className="px-4 py-3 text-base font-semibold">Notifications</h1>
      {err && <p className="p-4 text-sm text-danger">{err}</p>}
      {!list && !err && <p className="p-4 text-sm text-muted">Loading…</p>}
      {list && !list.length && <p className="p-8 text-center text-sm text-fg-soft">Nothing yet. Likes, comments, mentions and new followers show up here.</p>}
      {list?.map((n) => (
        <Link key={n.id} href={n.postId ? "/community/post/" + n.postId : "/community/u/" + n.from.username} className={"flex gap-3 px-4 py-3 transition hover:bg-surface " + (n.read ? "" : "bg-accent-soft/50")}>
          <Avatar user={n.from} size={36} />
          <div className="min-w-0 flex-1"><p className="text-sm"><b className="font-semibold">{n.from.name}</b> {SAID[n.kind]} <span className="text-muted">· {ago(n.at)}</span></p>
            {n.snippet && <p className="mt-0.5 truncate text-[13px] text-muted">{n.snippet}</p>}</div>
          {!n.read && <i className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" />}
        </Link>
      ))}
    </div>
  );
}
