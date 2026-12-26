"use client";

import { useMemo, useState } from "react";
import { lab, useLab } from "@/lib/playground/lab";
import { buildBookReport, buildReport } from "@/lib/playground/report";
import type { Run } from "@/lib/playground/types";
import { download } from "@/lib/playground/util";
import { Dialog } from "./Dialog";
import { ShareDialog, bookEquity, type BookShare } from "@/components/community/Share";

const btn = "rounded-md border border-border px-2.5 py-1 text-xs text-fg-soft hover:border-border-strong!";
const slug = (s: string) => s.replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase() || "report";

export function ReportDialog({ run, onClose }: { run: Run; onClose: () => void }) {
  const { strategies, versions, settings } = useLab();
  const html = useMemo(() => buildReport(run, strategies.find((s) => s.id === run.strategyId), versions.find((v) => v.id === run.versionId), settings.sim), [run, strategies, versions, settings.sim]);
  const name = slug(`${run.strategyName}-v${run.versionN}-${run.market.symbol}-${run.market.tf}`);
  const [share, setShare] = useState(false);
  if (share) return <ShareDialog run={run} runHtml={html} code={versions.find((v) => v.id === run.versionId)?.code} onClose={() => setShare(false)} />;
  return (
    <Dialog wide title="Report" onClose={onClose} actions={<>
      <button onClick={() => setShare(true)} className={btn} title="Post this result to the community feed">Share to community</button>
      <button onClick={() => download(`${name}.html`, html, "text/html")} className={btn}>Download HTML</button></>}>
      <iframe title="Report" sandbox="" srcDoc={html} className="block h-[78dvh] w-full bg-white" />
    </Dialog>
  );
}

/** The whole book as a report: the one on screen now ("live"), or one that was saved earlier. */
export function BookReportDialog({ view, onClose }: { view: string; onClose: () => void }) {
  const { books, runs, settings } = useLab();
  const saved = books.find((b) => b.id === view);
  const [share, setShare] = useState(false);
  const liveBook = useMemo(() => (view === "live" ? lab.bookFor() : null), [view, runs, settings.book]); // eslint-disable-line react-hooks/exhaustive-deps -- bookFor reads the runs and the saved book rules
  const live = useMemo(() => {
    if (view !== "live") return null;
    const { rules, report, words } = lab.bookFor();
    return report ? buildBookReport(report, rules, words, runs, "Book report") : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- bookFor reads the runs and the saved book rules
  }, [view, runs, settings.book]);
  const html = saved?.html ?? live;
  if (!html) return null;
  const r = liveBook?.report;
  // what the community card shows: the headline numbers and the markets, not the rules or the code
  const card: BookShare = saved
    ? { title: saved.name, html, card: { title: saved.name, from: saved.from, to: saved.to, legs: saved.legs.map((l) => ({ name: l.name, symbol: l.symbol, tf: l.tf, risk: l.risk })), stats: { cagrPct: saved.cagrPct, maxDdPct: saved.maxDdPct, sharpe: saved.sharpe, n: saved.n, winRate: 0 }, years: [] } }
    : { title: "Book", html, card: { title: "My book", from: r?.from ?? 0, to: r?.to ?? 0, legs: (r?.legs ?? []).map((l) => ({ name: l.name, symbol: l.symbol, tf: l.tf, risk: l.risk })), stats: { cagrPct: r?.cagrPct ?? 0, maxDdPct: r?.maxDdPct ?? 0, sharpe: r?.sharpe ?? 0, n: r?.n ?? 0, winRate: r?.winRate ?? 0 },
        years: (r?.byYear ?? []).map((y) => ({ year: y.year, retPct: y.retPct })), equity: r ? bookEquity(r.path.bal) : undefined } };
  if (share) return <ShareDialog book={card} onClose={() => setShare(false)} />;
  return (
    <Dialog wide title={saved ? saved.name : "Book report"} onClose={onClose} actions={<>
      <button onClick={() => setShare(true)} className={btn} title="Post this book's results to the community feed">Share to community</button>
      {!saved && <button className={btn} title="Keep this book, with its report, in the Book panel" onClick={() => { const s = lab.saveBook(); if (s) lab.showBook(s.id); }}>Save this book</button>}
      <button onClick={() => download(`${slug(saved?.name ?? "book-report")}.html`, html, "text/html")} className={btn}>Download HTML</button></>}>
      <iframe title="Book report" sandbox="" srcDoc={html} className="block h-[78dvh] w-full bg-white" />
    </Dialog>
  );
}
