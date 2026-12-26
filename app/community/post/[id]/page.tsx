import type { Metadata } from "next";
import Link from "next/link";
import { Comments } from "@/components/community/Comments";
import { PostView } from "@/components/community/PostView";
import { SITE, publicComments, publicPost } from "@/lib/community/server/read";

export const revalidate = 30;
type Props = { params: Promise<{ id: string }> };
const short = (s: string, n: number) => { const t = s.replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t; };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params, p = await publicPost(id);
  if (!p) return { title: "Post", robots: { index: false } };
  const what = p.text || (p.attachment ? p.attachment.title : "A post"), title = short(what, 70) + " · " + p.author.name, description = short(what, 180);
  return { title: { absolute: title + " · edgekit community" }, description, alternates: { canonical: "/community/post/" + p.id },
    openGraph: { type: "article", title, description, publishedTime: new Date(p.createdAt).toISOString(), authors: [p.author.name], images: p.images.length ? p.images : undefined },
    twitter: { card: p.images.length ? "summary_large_image" : "summary", title, description } };
}
export default async function Page({ params }: Props) {
  const { id } = await params, [post, comments] = await Promise.all([publicPost(id), publicComments(id)]);
  // what a search engine needs to show this as a discussion; the angle bracket is escaped so a post cannot close the script tag
  const ld = post && JSON.stringify({ "@context": "https://schema.org", "@type": "DiscussionForumPosting", url: SITE + "/community/post/" + post.id, headline: short(post.text || post.attachment?.title || "Post", 110), text: post.text,
    datePublished: new Date(post.createdAt).toISOString(), author: { "@type": "Person", name: post.author.name, url: SITE + "/community/u/" + post.author.username }, image: post.images.length ? post.images : undefined,
    interactionStatistic: [{ "@type": "InteractionCounter", interactionType: "https://schema.org/LikeAction", userInteractionCount: post.likes }, { "@type": "InteractionCounter", interactionType: "https://schema.org/CommentAction", userInteractionCount: post.comments }],
    comment: (comments ?? []).filter((c) => !c.deleted).slice(0, 30).map((c) => ({ "@type": "Comment", text: c.text, datePublished: new Date(c.createdAt).toISOString(), author: { "@type": "Person", name: c.author.name } })) }).replace(/</g, "\\u003c");
  return (
    <div className="space-y-3">
      <p className="px-1 text-sm"><Link href="/community" className="text-muted hover:text-fg">← Community</Link></p>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />}
      <PostView id={id} initial={post} />
      <Comments postId={id} initial={comments} />
    </div>
  );
}
