"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, useSession } from "@/lib/community/client";
import type { Post } from "@/lib/community/shared";
import { PostCard } from "./PostCard";
import { card } from "./bits";

export function PostView({ id, initial }: { id: string; initial: Post | null }) {
  const { me, loaded } = useSession(), who = me?.id ?? "";
  const [post, setPost] = useState<Post | null>(initial), [err, setErr] = useState(""), [gone, setGone] = useState(false);
  useEffect(() => { if (!loaded || (initial && !who)) return; api<{ post: Post }>("posts/" + id).then((r) => setPost(r.post)).catch((e) => { if (!initial) setErr(e.message); }); }, [id, loaded, who, initial]);
  if (gone) return <div className={card + " p-8 text-center text-sm"}>Deleted. <Link href="/community" className="text-accent hover:underline">Back to the feed</Link></div>;
  if (!post) return <div className={card + " p-8 text-center text-sm text-fg-soft"}>{err || "Loading…"}</div>;
  return <PostCard key={post.id + String(post.liked) + who} post={post} full onGone={() => setGone(true)} />;
}
