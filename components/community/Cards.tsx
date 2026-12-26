"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/community/client";
import type { Attachment, BookCard, Post, RunCard } from "@/lib/community/shared";
import { Dialog } from "@/components/playground/Dialog";
import { Spark, btn, eyebrow } from "./bits";

const day = (s: number) => (s ? new Date(s * (s < 1e11 ? 1000 : 1)).toLocaleDateString("en-GB", { month: "short", year: "numeric" }) : "");
const TONE = { killed: "border-danger/40 bg-danger/10 text-danger", unproven: "border-warn/40 bg-warn-soft text-warn", survived: "border-accent/40 bg-accent-soft text-accent" } as const;
const WORD = { killed: "Killed by the gauntlet", unproven: "Unproven", survived: "Survived the gauntlet" } as const;
const DOT: Record<string, string> = { pass: "bg-accent", warn: "bg-warn", fail: "bg-danger" };

function Stat({ label, value, tone }: { label: string; value: string; tone?: "up" | "down" }) {
  return <div className="min-w-0"><p className={eyebrow}>{label}</p><p className={"mt-0.5 truncate font-mono text-[15px] font-medium " + (tone === "up" ? "text-accent" : tone === "down" ? "text-danger" : "text-fg")}>{value}</p></div>;
}
const signed = (x: number, d = 2) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x).toFixed(d);

function RunBody({ a }: { a: RunCard }) {
  const s = a.stats;
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <p className="mr-auto min-w-0 truncate text-sm font-semibold">{a.title}</p>
        {a.verdict ? <span className={"rounded-full border px-2 py-0.5 text-[11px] font-semibold " + TONE[a.verdict.label]}>{WORD[a.verdict.label]}</span> : <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted">Backtest only, not validated</span>}
      </div>
      <p className="mt-0.5 font-mono text-[11px] text-muted">{[a.market, a.tf, day(a.from) && day(a.from) + " to " + day(a.to), a.costName].filter(Boolean).join(" · ")}</p>
      {a.equity && a.equity.length > 1 && <div className="mt-3"><Spark values={a.equity} /></div>}
      <div className="mt-3 grid grid-cols-3 gap-x-4 gap-y-3 @lg:grid-cols-6">
        <Stat label="Trades" value={String(Math.round(s.n))} />
        <Stat label="Wins" value={(s.winRate * 100).toFixed(0) + "%"} />
        <Stat label="Per trade" value={signed(s.evR) + "R"} tone={s.evR > 0 ? "up" : "down"} />
        <Stat label="Total" value={signed(s.totalR, 1) + "R"} tone={s.totalR > 0 ? "up" : "down"} />
        <Stat label="Sharpe" value={s.sharpe.toFixed(2)} />
        <Stat label="Worst drop" value={Math.abs(s.maxDdR).toFixed(1) + "R"} />
      </div>
      {a.gates && a.gates.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
          {a.gates.map((g, i) => <span key={i} className="flex items-center gap-1.5 text-[11px] text-fg-soft"><i className={"h-1.5 w-1.5 rounded-full " + (DOT[g.status] ?? "bg-border-strong")} />{g.name}</span>)}
        </div>
      )}
    </>
  );
}

function BookBody({ a }: { a: BookCard }) {
  const s = a.stats, top = Math.max(1, ...a.years.map((y) => Math.abs(y.retPct)));
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-auto min-w-0 truncate text-sm font-semibold">{a.title}</p>
        <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted">Book · {a.legs.length} {a.legs.length === 1 ? "leg" : "legs"}</span>
      </div>
      <p className="mt-0.5 font-mono text-[11px] text-muted">{day(a.from)} to {day(a.to)} · simulated account</p>
      {a.equity && a.equity.length > 1 && <div className="mt-3"><Spark values={a.equity} /></div>}
      <div className="mt-3 grid grid-cols-3 gap-x-4 gap-y-3 @lg:grid-cols-5">
        <Stat label="Per year" value={signed(s.cagrPct, 1) + "%"} tone={s.cagrPct > 0 ? "up" : "down"} />
        <Stat label="Worst drop" value={s.maxDdPct.toFixed(1) + "%"} />
        <Stat label="Sharpe" value={s.sharpe.toFixed(2)} />
        <Stat label="Trades" value={String(Math.round(s.n))} />
        {s.winRate > 0 && <Stat label="Wins" value={(s.winRate * 100).toFixed(0) + "%"} />}
      </div>
      {a.years.length > 1 && (
        <div className="mt-3 flex h-12 items-end gap-1" role="img" aria-label="Return by year">
          {a.years.map((y) => <div key={y.year} title={y.year + ": " + signed(y.retPct, 1) + "%"} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-0.5">
            <i className={"w-full rounded-sm " + (y.retPct >= 0 ? "bg-accent" : "bg-danger")} style={{ height: Math.max(2, Math.abs(y.retPct) / top * 32) }} /><span className="font-mono text-[9px] text-muted">{String(y.year).slice(2)}</span></div>)}
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {a.legs.slice(0, 10).map((l, i) => <span key={i} className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[10.5px] text-fg-soft">{l.symbol} {l.tf}{l.risk ? " · " + l.risk + "%" : ""}</span>)}
        {a.legs.length > 10 && <span className="px-1 py-0.5 text-[10.5px] text-muted">+{a.legs.length - 10} more</span>}
      </div>
    </>
  );
}

function Viewer({ postId, what, title, onClose }: { postId: string; what: "report-doc" | "code"; title: string; onClose: () => void }) {
  const [text, setText] = useState<string | null>(null), [err, setErr] = useState(""), [copied, setCopied] = useState(false);
  useEffect(() => { api<{ text: string }>("posts/" + postId + "/" + what).then((r) => setText(r.text)).catch((e) => setErr(e.message)); }, [postId, what]);
  return (
    <Dialog wide title={title} onClose={onClose} actions={what === "code" && text ? <button className={btn} onClick={() => { void navigator.clipboard.writeText(text); setCopied(true); }}>{copied ? "Copied" : "Copy code"}</button> : undefined}>
      {err ? <p className="p-6 text-sm text-danger">{err}</p> : text === null ? <p className="p-6 text-sm text-muted">Loading…</p>
        // a shared report is somebody else's page: it is shown in a frame that cannot run scripts, send forms or reach this site
        : what === "report-doc" ? <iframe title={title} sandbox="" srcDoc={text} className="block h-[78dvh] w-full bg-white" />
        : <pre className="overflow-x-auto bg-code-bg p-4 font-mono text-[12.5px] leading-5">{text}</pre>}
    </Dialog>
  );
}

export function AttachmentCard({ a, post }: { a: Attachment; post?: Pick<Post, "id"> }) {
  const [open, setOpen] = useState<null | "report-doc" | "code">(null);
  const hasReport = a.kind !== "code" && !!a.reportKey, hasCode = a.kind === "code" || (a.kind === "run" && !!a.codeKey);
  return (
    <div className="@container rounded-xl border border-border bg-surface p-4">
      {a.kind === "run" ? <RunBody a={a} /> : a.kind === "book" ? <BookBody a={a} /> : (
        <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg border border-border font-mono text-xs text-accent">{"{ }"}</span>
          <div className="min-w-0"><p className="truncate text-sm font-semibold">{a.title}</p><p className="font-mono text-[11px] text-muted">{a.what === "indicator" ? "Indicator" : "Strategy"} · {a.lines} lines of Python</p></div></div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
        {post && hasReport && <button className={btn} onClick={() => setOpen("report-doc")}>Open full report</button>}
        {post && hasCode && <button className={btn} onClick={() => setOpen("code")}>View code</button>}
        <span className="ml-auto text-[11px] text-muted">{a.kind === "code" ? "Shared from the playground" : "A test on past prices, shared by its author. Not advice."}</span>
      </div>
      {open && post && <Viewer postId={post.id} what={open} title={open === "code" ? a.title + " · code" : a.title} onClose={() => setOpen(null)} />}
    </div>
  );
}
