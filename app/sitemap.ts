import type { MetadataRoute } from "next";
import { firstFeed, SITE } from "@/lib/community/server/read";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixed = ["", "/playground", "/community", "/community/guidelines", "/community/terms", "/community/privacy", "/whitepaper", "/docs", "/docs/guides/claude-code", "/tutorials", "/probstats"].map((p) => ({ url: SITE + p, changeFrequency: p === "/community" ? ("hourly" as const) : ("weekly" as const) }));
  const [hot, latest] = await Promise.all([firstFeed({ tab: "trending" }), firstFeed({ tab: "latest" })]);
  const posts = new Map([...(hot?.posts ?? []), ...(latest?.posts ?? [])].map((p) => [p.id, p]));
  const people = new Set([...posts.values()].map((p) => p.author.username).filter((u) => u !== "deleted"));
  return [...fixed, ...[...posts.values()].map((p) => ({ url: SITE + "/community/post/" + p.id, lastModified: new Date(p.createdAt) })), ...[...people].map((u) => ({ url: SITE + "/community/u/" + u }))];
}
