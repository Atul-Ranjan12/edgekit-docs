"use client";
import Link from "next/link";
import { useState } from "react";
import { uploadDoc, useSession } from "@/lib/community/client";
import { LIMITS, type Attachment, type BookCard, type Post, type RunCard } from "@/lib/community/shared";
import type { Run } from "@/lib/playground/types";
import { Dialog } from "@/components/playground/Dialog";
import { AuthForm } from "./Auth";
import { Composer } from "./Composer";
import { Note } from "./bits";

const thin = (v: number[], n = 120) => (v.length <= n ? v : Array.from({ length: n }, (_, i) => v[Math.round(i * (v.length - 1) / (n - 1))]));
const bytes = (s: string) => new Blob([s]).size;
/** The report without its code. The code is the one part that lets someone else run the strategy. */
export const withoutCode = (html: string) => html.replace(/<h2>Code<\/h2><pre>[\s\S]*?<\/pre>/, "");
const withoutChart = (html: string) => html.replace(/<h2>Chart<\/h2><img[^>]*>/, "");

export function runCard(run: Run): RunCard {
  const s = run.backtest.stats;
  return { kind: "run", title: run.strategyName + " v" + run.versionN, market: run.market.symbol, tf: run.market.tf, from: run.market.from, to: run.market.to, costName: run.costName,
    stats: { n: s.n, winRate: s.win_rate, evR: s.ev_r, totalR: s.total_r, sharpe: s.sharpe, maxDdR: s.max_dd_r, pf: s.pf, perYear: s.per_year },
    ...(run.verdict ? { verdict: { label: run.verdict.verdict, headline: run.verdict.headline } } : {}),
    ...(run.gates ? { gates: run.gates.map((g) => ({ name: g.title, status: g.status })) } : {}), equity: thin(run.backtest.equity.r) };
}
export type BookShare = { title: string; card: Omit<BookCard, "kind" | "reportKey">; html: string };
export const bookEquity = (bal: number[]) => thin(bal);

export function ShareDialog({ run, runHtml, code, book, onClose }: { run?: Run; runHtml?: string; code?: string; book?: BookShare; onClose: () => void }) {
  const { me, loaded } = useSession();
  const [withReport, setWithReport] = useState(true), [withCode, setWithCode] = useState(false), [posted, setPosted] = useState<Post | null>(null);
  const base: Attachment | undefined = run ? runCard(run) : book ? { kind: "book", ...book.card } : undefined;
  const prepare = async (): Promise<Attachment | undefined> => {
    if (!base) return undefined;
    const card = { ...base } as RunCard | BookCard;
    if (withReport) {
      let html = run ? (withCode ? runHtml ?? "" : withoutCode(runHtml ?? "")) : book?.html ?? "";
      if (bytes(html) > LIMITS.blobBytes) html = withoutChart(html);
      if (html && bytes(html) <= LIMITS.blobBytes) card.reportKey = await uploadDoc(html);
    }
    if (run && withCode && code && card.kind === "run") card.codeKey = await uploadDoc(code);
    return card;
  };
  const tick = "flex cursor-pointer items-start gap-2.5 text-[13px] leading-5";
  return (
    <Dialog title="Share to the community" onClose={onClose}>
      <div className="space-y-4 p-5">
        {posted ? (
          <div className="space-y-3 py-4 text-center"><p className="text-sm font-semibold">Posted.</p>
            <Link href={"/community/post/" + posted.id} target="_blank" className="inline-block rounded-lg bg-accent px-4 py-2 text-[13px] font-semibold text-accent-fg">View your post ↗</Link></div>
        ) : !loaded ? <p className="text-sm text-muted">Loading…</p> : !me ? (
          <><p className="text-[13px] leading-5 text-fg-soft">Sign in or create an account to post this to the community feed. It takes a username and a password.</p><AuthForm mode="signin" embedded onDone={() => {}} /></>
        ) : (
          <>
            <Composer autoFocus attachment={base} prepare={prepare} onPosted={setPosted} />
            <div className="space-y-2.5 rounded-lg border border-border p-3.5">
              <label className={tick}><input type="checkbox" className="mt-0.5 accent-[var(--accent)]" checked={withReport} onChange={(e) => setWithReport(e.target.checked)} />
                <span><b className="font-medium">Attach the full report</b><span className="block text-muted">{run ? "Results, charts, parameters and the list of trades. Readers can open it from your post." : "The whole book report: balance, legs, years and months."}</span></span></label>
              {run && code && <label className={tick}><input type="checkbox" className="mt-0.5 accent-[var(--accent)]" checked={withCode} onChange={(e) => setWithCode(e.target.checked)} />
                <span><b className="font-medium">Include the strategy code</b><span className="block text-muted">Off by default. With it, anyone can copy and run your strategy.</span></span></label>}
            </div>
            <Note>This becomes public: anyone can read it, signed in or not. The post shows the summary card{withReport ? " and the report" : ""}{withCode ? ", with your code" : ", not your code"}. Your API keys and price data are never part of it. You can delete the post later.</Note>
          </>
        )}
      </div>
    </Dialog>
  );
}
