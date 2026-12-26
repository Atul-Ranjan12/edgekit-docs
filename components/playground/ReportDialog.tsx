"use client";

import { useMemo } from "react";
import { lab, useLab } from "@/lib/playground/lab";
import { buildBookReport, buildReport } from "@/lib/playground/report";
import type { Run } from "@/lib/playground/types";
import { download } from "@/lib/playground/util";
import { Dialog } from "./Dialog";

const btn = "rounded-md border border-border px-2.5 py-1 text-xs text-fg-soft hover:border-border-strong!";
const slug = (s: string) => s.replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase() || "report";

export function ReportDialog({ run, onClose }: { run: Run; onClose: () => void }) {
  const { strategies, versions, settings } = useLab();
  const html = useMemo(() => buildReport(run, strategies.find((s) => s.id === run.strategyId), versions.find((v) => v.id === run.versionId), settings.sim), [run, strategies, versions, settings.sim]);
  const name = slug(`${run.strategyName}-v${run.versionN}-${run.market.symbol}-${run.market.tf}`);
  return (
    <Dialog wide title="Report" onClose={onClose} actions={
      <button onClick={() => download(`${name}.html`, html, "text/html")} className={btn}>Download HTML</button>}>
      <iframe title="Report" sandbox="" srcDoc={html} className="block h-[78dvh] w-full bg-white" />
    </Dialog>
  );
}

/** The whole book as a report: the one on screen now ("live"), or one that was saved earlier. */
export function BookReportDialog({ view, onClose }: { view: string; onClose: () => void }) {
  const { books, runs, settings } = useLab();
  const saved = books.find((b) => b.id === view);
  const live = useMemo(() => {
    if (view !== "live") return null;
    const { rules, report, words } = lab.bookFor();
    return report ? buildBookReport(report, rules, words, runs, "Book report") : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- bookFor reads the runs and the saved book rules
  }, [view, runs, settings.book]);
  const html = saved?.html ?? live;
  if (!html) return null;
  return (
    <Dialog wide title={saved ? saved.name : "Book report"} onClose={onClose} actions={<>
      {!saved && <button className={btn} title="Keep this book, with its report, in the Book panel" onClick={() => { const s = lab.saveBook(); if (s) lab.showBook(s.id); }}>Save this book</button>}
      <button onClick={() => download(`${slug(saved?.name ?? "book-report")}.html`, html, "text/html")} className={btn}>Download HTML</button></>}>
      <iframe title="Book report" sandbox="" srcDoc={html} className="block h-[78dvh] w-full bg-white" />
    </Dialog>
  );
}
