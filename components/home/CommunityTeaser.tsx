"use client";
import Link from "next/link";
import { AttachmentCard } from "@/components/community/Cards";
import type { RunCard } from "@/lib/community/shared";

// An invented result, to show what a shared report looks like in the feed.
const curve = [0, 1, 3, 2, 4, 6, 5, 9, 14, 13, 17, 16, 21, 27, 26, 31, 30, 34, 33, 39, 44, 43, 47, 52, 50, 55, 61, 60, 64, 63, 68, 74];
const SAMPLE: RunCard = { kind: "run", title: "Breakout with a trend filter v4", market: "ETHUSDT", tf: "4h", from: 1546300800000, to: 1735603200000, costName: "Perp taker",
  stats: { n: 212, winRate: 0.38, evR: 0.35, totalR: 74.2, sharpe: 1.12, maxDdR: 11.4, pf: 1.58, perYear: 35 }, verdict: { label: "unproven", headline: "" },
  gates: [{ name: "No peeking", status: "pass" }, { name: "Higher fees", status: "pass" }, { name: "Other years", status: "pass" }, { name: "Other markets", status: "warn" }, { name: "Versions tried", status: "warn" }], equity: curve };

export function CommunityTeaser() {
  return (
    <section className="mx-auto grid w-full max-w-[84rem] items-center gap-x-16 gap-y-10 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <p className="eyebrow" data-reveal>(New · the community)</p>
        <h2 className="display mt-5 max-w-[13ch] text-[clamp(2rem,4.2vw,3.25rem)] font-semibold text-fg" data-reveal>Show your work.</h2>
        <p className="mt-6 max-w-[46ch] text-[15.5px] leading-6 text-fg-soft" data-reveal>A feed for people who test their ideas. Post market analysis and charts, or share a report from the playground in two clicks: the numbers, the checks it passed, and the ones it did not. Follow people, comment, tag them. Reading is open to everyone.</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3" data-reveal>
          <Link href="/community" className="group inline-flex items-center gap-3 rounded-full bg-fg py-2.5 pl-5 pr-4 text-[14px] font-medium text-bg"><span className="roll"><span>Open the community</span></span><span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1">→</span></Link>
          <Link href="/community/join" className="wipe pb-0.5 text-[15px] text-fg">Create an account</Link>
        </div>
      </div>
      <div data-reveal className="relative">
        <div className="rounded-2xl border border-border bg-bg p-4 shadow-[0_30px_80px_-40px_rgb(0_0_0/0.35)] sm:p-5">
          <div className="flex items-center gap-3">
            <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-[hsl(200_42%_42%)] text-[17px] font-semibold text-white">M</span>
            <div className="leading-tight"><p className="text-sm font-semibold">Maya</p><p className="text-xs text-muted">@maya_tests · example post</p></div>
          </div>
          <p className="mt-3 text-[15px] leading-6">Fourth version of the breakout idea. Fees no longer kill it, but it only half works on other coins, so I am not trading it yet. What would you check next? <span className="text-accent">#breakouts</span> <span className="font-mono text-[0.92em] text-accent">$ETH</span></p>
          <div className="mt-3"><AttachmentCard a={SAMPLE} /></div>
          <div className="mt-3 flex items-center gap-5 text-[13px] text-muted"><span>♡ 24</span><span>12 comments</span></div>
        </div>
      </div>
    </section>
  );
}
