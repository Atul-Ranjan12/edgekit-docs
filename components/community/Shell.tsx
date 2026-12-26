"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api, useSession } from "@/lib/community/client";
import { tagLabel, tagPath, type PublicUser } from "@/lib/community/shared";
import { Avatar, FollowButton, PersonRow, card, eyebrow, primary } from "./bits";

function Icon({ d }: { d: string }) { return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>; }
const I = {
  home: "M3.5 10.5 12 4l8.5 6.5V20h-6v-5.5h-5V20h-6z", bell: "M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15zM10 20.5h4", user: "M12 12.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1.2-1.6-3-2.3.6-1.5-1L15.2 5h-3.4l-.4 2.4-1.5 1-2.3-.6-1.6 3L5 12l-2 1.2 1.6 3 2.3-.6 1.5 1 .4 2.4h3.4l.4-2.4 1.5-1 2.3.6 1.6-3z", book: "M5 4.5h11.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11.5", lab: "M9.5 3.5h5M10.5 3.5v6L5 19a1.2 1.2 0 0 0 1 1.8h12a1.2 1.2 0 0 0 1-1.8l-5.500-9.500v-6",
};

function Rail() {
  const [d, setD] = useState<{ people: PublicUser[]; tags: { tag: string; n: number }[] } | null>(null);
  const { me, loaded } = useSession(), who = me?.id ?? "";
  useEffect(() => { if (loaded) api<{ people: PublicUser[]; tags: { tag: string; n: number }[] }>("suggest").then(setD).catch(() => {}); }, [loaded, who]);
  return (
    <aside className="sticky top-20 hidden w-72 shrink-0 space-y-4 self-start xl:block">
      {loaded && !me && (
        <div className={card + " p-4"}>
          <p className="text-sm font-semibold">A social feed for people who test their ideas</p>
          <p className="mt-1.5 text-[13px] leading-5 text-fg-soft">Post market analysis, charts and reports straight from the playground. Reading is open to everyone.</p>
          <Link href="/community/join" className={primary + " mt-3 inline-block"}>Create an account</Link>
        </div>
      )}
      {d && d.tags.length > 0 && (
        <div className={card + " p-4"}>
          <p className={eyebrow}>(Trending this week)</p>
          <ul className="mt-2 space-y-0.5">{d.tags.map((t) => <li key={t.tag}><Link href={tagPath(t.tag)} className="-mx-2 flex items-baseline justify-between rounded-md px-2 py-1.5 text-sm hover:bg-surface"><span className={t.tag.startsWith("$") ? "font-mono font-medium" : "font-medium"}>{tagLabel(t.tag)}</span></Link></li>)}</ul>
        </div>
      )}
      {d && d.people.length > 0 && (
        <div className={card + " p-4"}>
          <p className={eyebrow}>(People to follow)</p>
          <div className="mt-3 space-y-3">{d.people.map((u) => <PersonRow key={u.id} user={u} right={<FollowButton small username={u.username} following={false} />} />)}</div>
        </div>
      )}
      <p className="px-1 text-[11px] leading-4 text-muted">Posts are opinions and tests on past prices, not investment advice. <Link href="/community/guidelines" className="underline">Guidelines</Link> · <Link href="/community/terms" className="underline">Terms</Link> · <Link href="/community/privacy" className="underline">Privacy</Link></p>
    </aside>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(), { me, loaded } = useSession();
  const links = [
    { href: "/community", label: "Home", icon: I.home, on: path === "/community" || path.startsWith("/community/tag") || path.startsWith("/community/post") },
    ...(me ? [
      { href: "/community/notifications", label: "Notifications", icon: I.bell, on: path.startsWith("/community/notifications"), badge: me.unread },
      { href: "/community/u/" + me.username, label: "Profile", icon: I.user, on: path === "/community/u/" + me.username },
      { href: "/community/settings", label: "Settings", icon: I.gear, on: path.startsWith("/community/settings") },
    ] : []),
    { href: "/playground", label: "Playground", icon: I.lab, on: false },
    { href: "/community/guidelines", label: "Guidelines", icon: I.book, on: path.startsWith("/community/guidelines") },
  ];
  const bare = path === "/community/join" || path === "/community/signin";
  if (bare) return <main className="mx-auto max-w-md px-4 py-10 sm:py-16">{children}</main>;
  return (
    <div className="mx-auto flex max-w-[76rem] gap-6 px-3 pb-24 pt-4 sm:px-6 lg:pt-6">
      <nav aria-label="Community" className="sticky top-20 hidden w-52 shrink-0 self-start lg:block">
        <ul className="space-y-0.5">
          {links.map((l) => <li key={l.href}><Link href={l.href} aria-current={l.on ? "page" : undefined} className={"flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] transition hover:bg-surface " + (l.on ? "font-semibold text-fg" : "text-fg-soft")}>
            <Icon d={l.icon} />{l.label}{"badge" in l && !!l.badge && <span className="ml-auto rounded-full bg-accent px-1.5 text-[11px] font-semibold text-accent-fg">{l.badge > 99 ? "99+" : l.badge}</span>}</Link></li>)}
        </ul>
        {me ? <Link href={"/community/u/" + me.username} className="mt-5 flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-surface"><Avatar user={me} size={32} /><span className="min-w-0 leading-tight"><span className="block truncate text-[13px] font-semibold">{me.name}</span><span className="block truncate text-xs text-muted">@{me.username}</span></span></Link>
          : loaded && <div className="mt-5 space-y-2 px-3"><Link href="/community/join" className={primary + " block text-center"}>Join</Link><Link href="/community/signin" className="block text-center text-[13px] text-fg-soft hover:text-fg">Sign in</Link></div>}
      </nav>
      <main className="min-w-0 flex-1 lg:max-w-[40rem]">{children}</main>
      <Rail />
      {/* phones: the same places, along the bottom */}
      <nav aria-label="Community" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-bg/95 backdrop-blur-md lg:hidden">
        {(me ? links.slice(0, 4) : [links[0], { href: "/community/signin", label: "Sign in", icon: I.user, on: false }]).map((l) => <Link key={l.href} href={l.href} aria-label={l.label} className={"relative grid flex-1 place-items-center py-3 " + (l.on ? "text-fg" : "text-muted")}><Icon d={l.icon} />
          {"badge" in l && !!l.badge && <i className="absolute right-[calc(50%-16px)] top-2 h-2 w-2 rounded-full bg-accent" />}</Link>)}
      </nav>
    </div>
  );
}
