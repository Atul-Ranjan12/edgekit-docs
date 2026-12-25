"use client";

import { useMemo } from "react";
import { useLab } from "@/lib/playground/lab";
import { buildReport } from "@/lib/playground/report";
import type { Run } from "@/lib/playground/types";
import { download } from "@/lib/playground/util";
import { Dialog } from "./Dialog";

export function ReportDialog({ run, onClose }: { run: Run; onClose: () => void }) {
  const { strategies, versions, settings } = useLab();
  const html = useMemo(() => buildReport(run, strategies.find((s) => s.id === run.strategyId), versions.find((v) => v.id === run.versionId), settings.sim), [run, strategies, versions, settings.sim]);
  const name = `${run.strategyName}-v${run.versionN}-${run.market.symbol}-${run.market.tf}`.replace(/[^\w-]+/g, "-").toLowerCase();
  return (
    <Dialog wide title="Report" onClose={onClose} actions={
      <button onClick={() => download(`${name}.html`, html, "text/html")} className="rounded-md border border-border px-2.5 py-1 text-xs text-fg-soft hover:border-border-strong!">Download HTML</button>}>
      <iframe title="Report" sandbox="" srcDoc={html} className="block h-[78dvh] w-full bg-white" />
    </Dialog>
  );
}
