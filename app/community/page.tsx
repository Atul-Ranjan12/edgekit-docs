import type { Metadata } from "next";
import { HomeFeed } from "@/components/community/Feed";
import { firstFeed } from "@/lib/community/server/read";

export const revalidate = 60;
export const metadata: Metadata = { title: { absolute: "edgekit community: trading ideas, charts and tested strategies" }, alternates: { canonical: "/community" } };
export default async function Page() { return <HomeFeed initial={await firstFeed({ tab: "trending" })} />; }
