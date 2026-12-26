import type { Metadata } from "next";
import { Profile } from "@/components/community/Profile";
import { firstFeed, publicProfile } from "@/lib/community/server/read";

export const revalidate = 60;
type Props = { params: Promise<{ username: string }> };
const read = async (p: Props["params"]) => decodeURIComponent((await p).username).toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20);
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const username = await read(params), u = await publicProfile(username);
  if (!u) return { title: "@" + username, robots: { index: false } };
  const description = u.bio || u.name + " is on the edgekit community, a social feed for traders and quants who test their ideas.";
  return { title: u.name + " (@" + u.username + ")", description, alternates: { canonical: "/community/u/" + u.username }, robots: u.posts ? undefined : { index: false },
    openGraph: { type: "profile", title: u.name + " (@" + u.username + ")", description, images: u.avatar ? [u.avatar] : undefined } };
}
export default async function Page({ params }: Props) {
  const username = await read(params), [user, feed] = await Promise.all([publicProfile(username), firstFeed({ username })]);
  return <Profile username={username} initial={user} feed={user ? feed : null} />;
}
