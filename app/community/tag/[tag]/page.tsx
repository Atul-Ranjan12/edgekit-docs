import type { Metadata } from "next";
import Link from "next/link";
import { FeedList } from "@/components/community/Feed";
import { firstFeed } from "@/lib/community/server/read";
import { tagLabel } from "@/lib/community/shared";

export const revalidate = 120;
type Props = { params: Promise<{ tag: string }> };
const read = async (p: Props["params"]) => decodeURIComponent((await p).tag).toLowerCase().replace(/[^a-z0-9_$./]/g, "").slice(0, 32);
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tag = await read(params), label = tagLabel(tag);
  return { title: label + " posts", description: "What traders and quants in the edgekit community are saying about " + label + ": analysis, charts and tested strategies.", alternates: { canonical: "/community/tag/" + encodeURIComponent(tag) } };
}
export default async function Page({ params }: Props) {
  const tag = await read(params);
  return (
    <div className="space-y-3">
      <header className="rounded-xl border border-border p-5"><p className="text-xs text-muted"><Link href="/community" className="hover:underline">Community</Link> / {tag.startsWith("$") ? "Ticker" : "Topic"}</p>
        <h1 className={"mt-1 text-2xl font-semibold tracking-tight " + (tag.startsWith("$") ? "font-mono" : "")}>{tagLabel(tag)}</h1></header>
      <FeedList query={"tag=" + encodeURIComponent(tag)} initial={await firstFeed({ tag })} empty={"Nobody has posted about " + tagLabel(tag) + " yet."} />
    </div>
  );
}
