"use client";

import { useEffect, useMemo, useState } from "react";
import { STOCK_IDEAS } from "@/lib/playground/data";
import { forgetKeys, lab, readKeys, useLab, writeKeys, type LogItem, type Memo } from "@/lib/playground/lab";
import { defaultModel, listModels, PROVIDERS, type Model, type ProviderId } from "@/lib/playground/llm";
import type { Brief, Source } from "@/lib/playground/research";
import { useCalc } from "@/lib/playground/calc";
import { balanceSvg, cleanRules, scorecard, simWords, type Grade, type SimRules } from "@/lib/playground/sim";
import type { Run } from "@/lib/playground/types";
import { download, errText, fmt } from "@/lib/playground/util";
import { Dialog } from "./Dialog";

const eyebrow = "font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted";
const field = "w-full rounded-md border border-border bg-bg px-2.5 py-2 text-xs text-fg outline-none focus:border-accent!";
const btn = "rounded-md border border-border px-2.5 py-1.5 text-xs text-fg-soft transition hover:border-border-strong! hover:text-fg disabled:opacity-40";
const primary = "rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg transition hover:opacity-90 disabled:opacity-40";
const usd = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;

function Blank({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="mx-auto max-w-md px-4 py-10 text-center"><p className="text-sm font-medium text-fg">{title}</p><p className="mt-1.5 text-xs leading-5 text-muted">{children}</p></div>;
}

// ---- Research ----------------------------------------------------------------
/** Brief text with [n] turned into links to the numbered sources. */
function Cited({ text, sources }: { text: string; sources: Source[] }) {
  const cited = sources.filter((s) => s.finding);
  return (
    <>
      {text.split(/\n{2,}|\n(?=[-*] )/).filter((p) => p.trim()).map((p, i) => {
        const bullet = /^[-*] /.test(p.trim()), body = p.trim().replace(/^[-*] /, "").replace(/^#+\s*/, "");
        const parts = body.split(/(\[\d+\]|\*\*[^*]+\*\*)/g).map((x, k) => {
          const n = /^\[(\d+)\]$/.exec(x), s = n ? cited[Number(n[1]) - 1] : null;
          if (s) return <a key={k} href={s.url} target="_blank" rel="noreferrer noopener" title={s.title} className="font-mono text-[11px] text-accent hover:underline">{x}</a>;
          if (/^\*\*.*\*\*$/.test(x)) return <strong key={k} className="font-medium text-fg">{x.slice(2, -2)}</strong>;
          return x;
        });
        return <p key={i} className={`text-[13px] leading-6 text-fg-soft ${bullet ? "pl-4 -indent-3" : ""} ${i ? "mt-2" : ""}`}>{bullet ? "· " : ""}{parts}</p>;
      })}
    </>
  );
}

function briefMd(b: Brief) {
  const cited = b.sources.filter((s) => s.finding);
  return [`# ${b.question}`, `_${fmt.time(b.at)} · ${b.sources.length} sources${b.models ? ` · ${b.models}` : ""}_`, "", b.summary, "",
    ...(b.ideas.length ? ["## Ideas to test", ...b.ideas.map((x) => `- **${x.rule}** ${x.evidence} _Caveat: ${x.caveat}_`), ""] : []),
    "## Sources", ...b.sources.map((s, i) => `${s.finding ? `[${cited.indexOf(s) + 1}]` : `${i + 1}.`} ${s.title}${s.authors ? `, ${s.authors}` : ""}${s.year ? ` (${s.year})` : ""}. ${s.url}${s.finding ? `\n   ${s.finding}` : ""}`)].join("\n");
}

function BriefCard({ b, open, onToggle }: { b: Brief; open: boolean; onToggle: () => void }) {
  const { conn, agentBusy, strategies } = useLab();
  const cited = b.sources.filter((s) => s.finding), rest = b.sources.filter((s) => !s.finding);
  const [all, setAll] = useState(cited.length === 0);
  const strat = strategies.find((s) => s.id === b.strategyId)?.name;
  return (
    <article className="border-b border-border">
      <button onClick={onToggle} aria-expanded={open} className="flex w-full items-baseline gap-3 px-4 py-3 text-left">
        <span className="min-w-0 flex-1 text-[13px] font-medium leading-5 text-fg">{b.question}</span>
        <span className="shrink-0 font-mono text-[10.5px] text-muted">{b.sources.length} sources · {fmt.time(b.at)}</span>
        <span className="w-3 shrink-0 text-muted">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="px-4 pb-5">
          <p className={eyebrow}>{b.by === "agent" ? "Asked by the AI" : "Asked by you"}{strat ? ` · while working on ${strat}` : ""}{b.models ? ` · ${b.models}` : ""}</p>
          {b.summary ? <div className="mt-2 max-w-prose"><Cited text={b.summary} sources={b.sources} /></div>
            : <p className="mt-2 max-w-prose text-xs leading-5 text-muted">{b.depth === "sources" ? "No AI was connected, so this is a ranked list of sources without a written summary. Connect an AI and ask again to get the brief." : "The sources below were found, but none could be summarised."}</p>}
          {b.ideas.length > 0 && (
            <div className="mt-4">
              <p className={eyebrow}>(Ideas you can test)</p>
              <ul className="mt-1.5 border-t border-border">
                {b.ideas.map((x, i) => (
                  <li key={i} className="flex flex-wrap items-start gap-x-3 gap-y-1.5 border-b border-border py-2.5">
                    <div className="min-w-0 flex-1 basis-64">
                      <p className="text-[13px] leading-5 text-fg">{x.rule}</p>
                      <p className="mt-0.5 text-xs leading-5 text-muted"><Cite text={x.evidence} sources={b.sources} /> {x.caveat && <span className="text-warn">Watch out: {x.caveat}</span>}</p>
                    </div>
                    <button className={primary} disabled={!conn || agentBusy} title={conn ? "Send this idea to the chat to be written, backtested and stress-tested" : "Connect an AI first"}
                      onClick={() => { lab.reveal("chat"); void lab.send(`Test this idea from my research: ${x.rule}\n\nWhat the research said: ${x.evidence} The caveat: ${x.caveat}`); }}>Test this →</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-4">
            <p className={eyebrow}>(Sources)</p>
            <ol className="mt-1.5 border-t border-border">
              {[...cited, ...(all ? rest : [])].map((s) => <SourceRow key={s.id} s={s} n={s.finding ? cited.indexOf(s) + 1 : null} />)}
            </ol>
            {rest.length > 0 && <button onClick={() => setAll(!all)} className="mt-2 text-xs text-muted hover:text-fg">{all ? "Hide" : `Show ${rest.length} more that were found${cited.length ? " but not cited" : ""}`}</button>}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={btn} onClick={() => void navigator.clipboard.writeText(briefMd(b))}>Copy</button>
            <button className={btn} onClick={() => download(`research-${b.question.slice(0, 40).replace(/[^\w]+/g, "-").toLowerCase()}.md`, briefMd(b), "text/markdown")}>Download</button>
            <button className={`${btn} hover:text-danger`} onClick={() => lab.removeBrief(b.id)}>Delete</button>
          </div>
        </div>
      )}
    </article>
  );
}
function Cite({ text, sources }: { text: string; sources: Source[] }) {
  const cited = sources.filter((s) => s.finding);
  return <>{text.split(/(\[\d+\])/g).map((x, k) => { const n = /^\[(\d+)\]$/.exec(x), s = n ? cited[Number(n[1]) - 1] : null; return s ? <a key={k} href={s.url} target="_blank" rel="noreferrer noopener" title={s.title} className="font-mono text-[11px] text-accent hover:underline">{x}</a> : x; })}</>;
}
function SourceRow({ s, n }: { s: Source; n: number | null }) {
  return (
    <li className="flex gap-3 border-b border-border py-2.5">
      <span className="w-6 shrink-0 pt-0.5 font-mono text-[11px] text-muted">{n ? `[${n}]` : "·"}</span>
      <div className="min-w-0 flex-1">
        <a href={s.url} target="_blank" rel="noreferrer noopener" className="text-[13px] leading-5 text-fg underline-offset-2 hover:text-accent hover:underline">{s.title} <span aria-hidden className="text-muted">↗</span></a>
        <p className="mt-0.5 font-mono text-[10.5px] leading-4 text-muted">{[s.authors, s.year, s.venue, s.kind === "paper" && s.cited !== undefined ? `cited ${s.cited.toLocaleString("en-US")} times` : null, s.read ? "page read" : null, s.via].filter(Boolean).join(" · ")}</p>
        {s.finding && <p className="mt-1 text-xs leading-5 text-fg-soft">{s.finding}</p>}
      </div>
    </li>
  );
}

const ASKS = ["Does buying pullbacks in an uptrend work?", "Does trend following work on crypto after costs?", "Do RSI oversold bounces have an edge in stocks?", "What is known about opening range breakouts?"];
export function ResearchView() {
  const { research, researching, researchError, conn, fast, dataKeys } = useLab();
  const [q, setQ] = useState(""), [depth, setDepth] = useState<"quick" | "deep">("quick"), [open, setOpen] = useState<string | null>(null);
  const go = (text: string) => { if (text.trim() && !researching) { setQ(""); void lab.doResearch(text, depth, "you").then((b) => b && setOpen(b.id)); } };
  const shown = open ?? research[0]?.id;
  return (
    <div className="flex h-full min-h-0 flex-col">
      <form className="shrink-0 border-b border-border p-3" onSubmit={(e) => { e.preventDefault(); go(q); }}>
        <div className="flex gap-2">
          <input aria-label="Research question" className={field} value={q} onChange={(e) => setQ(e.target.value)} placeholder="What do you want to know? e.g. does buying breakouts work on stocks" />
          <select aria-label="Depth" className={`${field} w-24!`} value={depth} onChange={(e) => setDepth(e.target.value as "quick" | "deep")}><option value="quick">Quick</option><option value="deep">Deep</option></select>
          {researching ? <button type="button" className={btn} onClick={() => lab.stopResearch()}>Stop</button> : <button className={primary} disabled={!q.trim()}>Research</button>}
        </div>
        <p className="mt-1.5 text-[11px] leading-4 text-muted">
          Searches published papers (Crossref, OpenAlex), Wikipedia{dataKeys.jina ? " and the open web" : ""}, reads the sources and writes a cited brief.
          {" "}{conn ? (fast && fast.model !== conn.model ? `${fast.model} reads, ${conn.model} writes.` : "") : "No AI connected: you will get a ranked list of sources without a summary."}
          {" "}<button type="button" className="underline decoration-dotted underline-offset-2 hover:text-fg" onClick={() => lab.set({ hub: "privacy" })}>What is sent where</button>
        </p>
      </form>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {researching && (
          <div role="status" className="border-b border-border px-4 py-3">
            <p className="text-[13px] text-fg">{researching.question}</p>
            <p className="mt-1 flex items-center gap-2 font-mono text-[11px] text-accent"><span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />{researching.step}{researching.found ? ` · ${researching.found} sources` : ""}</p>
          </div>
        )}
        {researchError && <p role="alert" className="m-3 rounded-md border border-danger/40! px-3 py-2 text-xs leading-5 text-danger">{researchError}</p>}
        {!research.length && !researching && (
          <div className="mx-auto max-w-xl px-4 py-6">
            <p className={eyebrow}>(Research)</p>
            <h3 className="mt-2 text-lg font-semibold leading-tight tracking-tight text-fg">Find out what is already known.<br /><span className="text-muted">Before you test an idea, see who has tested it before you.</span></h3>
            <ul className="mt-5 border-t border-border">
              {ASKS.map((a, i) => (
                <li key={a} className="border-b border-border"><button onClick={() => go(a)} className="group flex w-full items-baseline gap-3 py-2.5 text-left">
                  <span className="w-6 shrink-0 font-mono text-[11px] text-muted">0{i + 1}</span><span className="min-w-0 flex-1 text-[13px] text-fg-soft group-hover:text-fg">{a}</span><span className="text-muted group-hover:text-accent">→</span>
                </button></li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-5 text-muted">Everything collected stays here, with its links, so you can come back to it. Published results are the ones that worked: treat a brief as a list of things worth testing, and then test them.</p>
          </div>
        )}
        {research.map((b) => <BriefCard key={b.id} b={b} open={shown === b.id} onToggle={() => setOpen(shown === b.id ? "" : b.id)} />)}
      </div>
    </div>
  );
}

// ---- Memory ------------------------------------------------------------------
const KINDS: Memo["kind"][] = ["preference", "lesson", "dead end", "fact"];
export function MemoryView() {
  const { memory, settings } = useLab();
  const [text, setText] = useState(""), [kind, setKind] = useState<Memo["kind"]>("preference"), [editing, setEditing] = useState<string | null>(null);
  const on = settings.memoryOn !== false;
  return (
    <div className="p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className={eyebrow}>(Memory)</p>
          <p className="mt-1.5 max-w-prose text-xs leading-5 text-muted">Short notes the AI reads at the start of every conversation: how you trade, what earlier tests taught, ideas that are already dead. You can add, edit, switch off or delete any of them. They are stored in this browser and sent to your AI provider with your messages, nowhere else.</p>
        </div>
        <label className="flex shrink-0 items-center gap-1.5 text-xs text-fg-soft"><input type="checkbox" className="accent-[var(--accent)]" checked={on} onChange={(e) => lab.saveSettings({ memoryOn: e.target.checked })} />Use memory</label>
      </div>
      <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { lab.remember(text, kind, "you"); setText(""); } }}>
        <select aria-label="Kind of note" className={`${field} w-28!`} value={kind} onChange={(e) => setKind(e.target.value as Memo["kind"])}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
        <input aria-label="New memory note" className={`${field} min-w-40 flex-1`} value={text} maxLength={400} onChange={(e) => setText(e.target.value)} placeholder="e.g. I trade the 4h chart, long only, and never risk more than 1% a trade" />
        <button className={primary} disabled={!text.trim()}>Remember</button>
      </form>
      {!memory.length ? <Blank title="Nothing remembered yet">Tell the AI how you trade and it will keep the parts worth keeping. Every verdict it reaches is added here too, so the next idea starts from what the last one taught.</Blank> : (
        <ul className={`mt-4 border-t border-border ${on ? "" : "opacity-50"}`}>
          {memory.map((m) => (
            <li key={m.id} className="flex items-start gap-3 border-b border-border py-2.5">
              <input type="checkbox" aria-label="Use this note" title="Include this note in conversations" className="mt-1 accent-[var(--accent)]" checked={m.on} onChange={(e) => lab.editMemo(m.id, { on: e.target.checked })} />
              <div className="min-w-0 flex-1">
                {editing === m.id
                  ? <input autoFocus aria-label="Edit note" defaultValue={m.text} maxLength={400} className={field} onBlur={(e) => { if (e.target.value.trim()) lab.editMemo(m.id, { text: e.target.value.trim() }); setEditing(null); }} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") setEditing(null); }} />
                  : <p className={`text-[13px] leading-5 ${m.on ? "text-fg" : "text-muted line-through"}`}>{m.text}</p>}
                <p className="mt-0.5 font-mono text-[10.5px] text-muted">{m.kind} · {m.by === "agent" ? "noted by the AI" : "written by you"} · {fmt.time(m.at)}</p>
              </div>
              <button className="text-xs text-muted hover:text-fg" onClick={() => setEditing(m.id)}>Edit</button>
              <button className="text-xs text-muted hover:text-danger" onClick={() => lab.forget(m.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---- Activity log ------------------------------------------------------------
const LOGK: [LogItem["kind"] | "all", string][] = [["all", "Everything"], ["test", "Tests"], ["agent", "AI actions"], ["research", "Research"], ["data", "Data"], ["memory", "Memory"]];
export function LogView() {
  const { log, usage } = useLab();
  const [kind, setKind] = useState<LogItem["kind"] | "all">("all");
  const rows = log.filter((l) => kind === "all" || l.kind === kind), used = Object.entries(usage);
  const md = () => rows.map((l) => `- ${new Date(l.at).toISOString().slice(0, 16).replace("T", " ")} [${l.kind}] ${l.ok ? "" : "FAILED "}${l.title}${l.detail ? `: ${l.detail}` : ""} (${l.by === "agent" ? "AI" : "you"}${l.ms ? `, ${(l.ms / 1000).toFixed(1)}s` : ""})`).join("\n");
  return (
    <div className="p-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {LOGK.map(([k, label]) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className={`rounded-md border px-2 py-1 text-[11px] transition ${kind === k ? "border-accent! bg-accent-soft font-medium text-accent" : "border-border text-fg-soft hover:border-border-strong!"}`}>{label}{k !== "all" ? ` ${log.filter((l) => l.kind === k).length}` : ""}</button>)}
        <span className="ml-auto flex gap-2">
          <button className={btn} disabled={!rows.length} onClick={() => download("edgekit-activity-log.md", `# Activity log\n\n${md()}\n`, "text/markdown")}>Download</button>
          <button className={`${btn} hover:text-danger`} disabled={!log.length} onClick={() => lab.clearLog()}>Clear</button>
        </span>
      </div>
      {used.length > 0 && (
        <p className="mt-2 font-mono text-[10.5px] leading-5 text-muted">This session: {used.map(([m, u]) => `${m} · ${u.calls} calls · ${fmt.int(u.input)} in, ${fmt.int(u.output)} out`).join("  |  ")}</p>
      )}
      {!rows.length ? <Blank title="Nothing logged yet">Every backtest, stress test, data load, research run, memory change and AI action is written here with its time and outcome, whoever started it. It is the audit trail for how a result was reached.</Blank> : (
        <ol className="mt-3 border-t border-border">
          {rows.slice(0, 300).map((l) => (
            <li key={l.id} className="flex items-baseline gap-3 border-b border-border py-2">
              <span className="w-24 shrink-0 font-mono text-[10.5px] text-muted">{fmt.time(l.at)}</span>
              <span className={`w-3 shrink-0 font-mono text-[11px] ${l.ok ? "text-accent" : "text-danger"}`}>{l.ok ? "✓" : "✕"}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] leading-5 text-fg">{l.runId ? <button className="text-left underline-offset-2 hover:text-accent hover:underline" onClick={() => { lab.showRun(l.runId!); lab.reveal("results"); }}>{l.title}</button> : l.title}</p>
                {l.detail && <p className="break-words text-xs leading-5 text-muted">{l.detail}</p>}
              </div>
              <span className="shrink-0 font-mono text-[10.5px] text-muted">{l.by === "agent" ? "AI" : "you"}{l.ms && l.ms > 400 ? ` · ${(l.ms / 1000).toFixed(1)}s` : ""}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

// ---- Scorecard and account simulator ------------------------------------------
const DOT: Record<Grade, string> = { good: "bg-accent", ok: "bg-warn", weak: "bg-danger", none: "bg-border-strong" };
const WORD: Record<Grade, string> = { good: "Strong", ok: "Fair", weak: "Weak", none: "Not tested" };
export function Scorecard({ run }: { run: Run }) {
  const card = useMemo(() => scorecard(run), [run]);
  const strong = card.filter((c) => c.grade === "good").length, weak = card.filter((c) => c.grade === "weak").length;
  return (
    <section className="mt-4">
      <div className="flex items-baseline gap-2"><p className={eyebrow}>(What makes it good, or not)</p><p className="ml-auto font-mono text-[10.5px] text-muted">{strong} strong · {weak} weak · of {card.length}</p></div>
      <ul className="mt-1.5 border-t border-border">
        {card.map((c) => (
          <li key={c.id} className="grid grid-cols-[auto_1fr] gap-x-2.5 border-b border-border py-2 sm:grid-cols-[auto_9.5rem_8.5rem_1fr]">
            <span title={WORD[c.grade]} className={`mt-1.5 h-2 w-2 rounded-full ${DOT[c.grade]}`}><span className="sr-only">{WORD[c.grade]}</span></span>
            <span className="text-[12.5px] font-medium text-fg">{c.label}</span>
            <span className="col-start-2 font-mono text-[12px] text-fg-soft sm:col-start-auto">{c.value}</span>
            <span className="col-start-2 text-xs leading-5 text-muted sm:col-start-auto">{c.say}</span>
          </li>
        ))}
      </ul>
      <button className="mt-2 text-xs text-accent hover:underline" onClick={() => lab.reveal("simulate")}>Position size: test it on an account with your rules →</button>
    </section>
  );
}

function Num({ label, value, onChange, step = 1, suffix, hint }: { label: string; value: number; onChange: (v: number) => void; step?: number; suffix?: string; hint?: string }) {
  return (
    <label className="block text-[11px] text-muted" title={hint}>{label}
      <span className="mt-1 flex items-center rounded-md border border-border bg-bg focus-within:border-accent!">
        <input key={value} type="number" min={0} step={step} defaultValue={value} className="w-full min-w-0 bg-transparent px-2 py-1.5 font-mono text-xs text-fg outline-none"
          onBlur={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && v !== value) onChange(v); }} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
        {suffix && <span className="pr-2 font-mono text-[11px] text-muted">{suffix}</span>}
      </span>
    </label>
  );
}

const PRESETS: [string, Partial<SimRules>][] = [
  ["Personal $10k", { balance: 10_000, riskPct: 1, maxDdPct: 20, ddKind: "trailing", dailyPct: 0, targetPct: 0, sizing: "compound" }],
  ["$100k account", { balance: 100_000, riskPct: 1, maxDdPct: 10, ddKind: "static", dailyPct: 0, targetPct: 0, sizing: "compound" }],
  ["Funded-style test", { balance: 100_000, riskPct: 0.5, maxDdPct: 10, ddKind: "static", dailyPct: 5, targetPct: 10, sizing: "fixed" }],
];
export function SimulatorView() {
  const { run, settings } = useLab();
  const rules = useMemo(() => cleanRules(settings.sim), [settings.sim]);
  const input = useMemo(() => (run && run.backtest.trades.length >= 10 ? { trades: run.backtest.trades.map((t) => ({ xt: t.xt, r: t.r })), rules } : null), [run, rules]);
  const { value: got, busy: working } = useCalc("sim", input);
  const sim = useMemo(() => (got ? { ...got, words: simWords(got.path, got.many, got.size, rules, (s) => fmt.day(s * 1000)) } : null), [got, rules]);
  const set = (p: Partial<SimRules>) => lab.saveSettings({ sim: cleanRules({ ...rules, ...p }) });
  if (!run) return <Blank title="No backtest to simulate">Run a strategy first. Then this panel puts its trades through an account with your balance, your risk per trade and your limits.</Blank>;
  const p = sim?.path, m = sim?.many, z = sim?.size, bad = p?.ended?.why === "drawdown" || p?.ended?.why === "daily";
  const tile = (k: string, v: string, tone = "") => <div className="px-3 py-2.5 shadow-[0_0_0_0.5px_var(--border)]"><p className={`font-mono text-[15px] font-semibold ${tone || "text-fg"}`}>{v}</p><p className="mt-0.5 text-[11px] text-muted">{k}</p></div>;
  return (
    <div className="p-4">
      <p className={eyebrow}>(Account simulator) · {run.strategyName} v{run.versionN} · {run.market.symbol} {run.market.tf}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">{PRESETS.map(([name, r]) => <button key={name} className={btn} onClick={() => set(r)}>{name}</button>)}</div>
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Num label="Starting balance" value={rules.balance} step={1000} suffix="$" onChange={(v) => set({ balance: v })} />
        <Num label="Risk on each trade" value={rules.riskPct} step={0.25} suffix="%" onChange={(v) => set({ riskPct: v })} hint="The share of the account lost when a trade hits its stop" />
        <label className="block text-[11px] text-muted">Position size from<select className={`mt-1 ${field} py-1.5!`} value={rules.sizing} onChange={(e) => set({ sizing: e.target.value as SimRules["sizing"] })}><option value="compound">Current balance (compounds)</option><option value="fixed">Starting balance (fixed)</option></select></label>
        <Num label="Profit target (0 = none)" value={rules.targetPct} suffix="%" onChange={(v) => set({ targetPct: v })} hint="Stop when the account is up this much" />
        <Num label="Max drawdown (0 = none)" value={rules.maxDdPct} suffix="%" onChange={(v) => set({ maxDdPct: v })} hint="The account stops trading when it is this far down" />
        <label className="block text-[11px] text-muted">Drawdown measured from<select className={`mt-1 ${field} py-1.5!`} value={rules.ddKind} onChange={(e) => set({ ddKind: e.target.value as SimRules["ddKind"] })}><option value="static">Starting balance</option><option value="trailing">Highest balance reached</option></select></label>
        <Num label="Daily loss limit (0 = none)" value={rules.dailyPct} suffix="%" onChange={(v) => set({ dailyPct: v })} hint="Stop when one day loses this much" />
        <label className="flex items-end gap-2 pb-1.5 text-[11px] leading-4 text-muted" title="Live trading is usually worse than a backtest. With this on, the reshuffled futures keep only half of the average edge."><input type="checkbox" className="mb-0.5 accent-[var(--accent)]" checked={rules.cautious} onChange={(e) => set({ cautious: e.target.checked })} /><span>Assume live is half as good</span></label>
      </div>
      {!sim || !p ? (working ? <p className="mt-6 font-mono text-[11px] text-muted" aria-live="polite">Simulating the account…</p> : <Blank title="Too few trades">The simulator needs at least 10 trades to say anything.</Blank>) : (
        <>
          <div className={`mt-4 rounded-lg border px-3.5 py-3 ${bad ? "border-danger/40!" : "border-border"}`}>
            <p className={`text-sm font-semibold ${bad ? "text-danger" : p.ended?.why === "target" ? "text-accent" : "text-fg"}`}>
              {p.ended?.why === "drawdown" ? "The account broke its drawdown limit" : p.ended?.why === "daily" ? "The account broke its daily loss limit" : p.ended?.why === "target" ? "The account reached its target" : p.retPct >= 0 ? "The account survived and grew" : "The account survived, and lost money"}
            </p>
            {sim.words.map((w, i) => <p key={i} className="mt-1.5 max-w-prose text-[13px] leading-6 text-fg-soft">{w}</p>)}
          </div>
          <div className="mt-3" dangerouslySetInnerHTML={{ __html: balanceSvg(p, rules.balance) }} />
          <div className="mt-3 grid grid-cols-2 overflow-hidden rounded-lg border border-border sm:grid-cols-3">
            {tile("Final balance", usd(p.final), p.final >= rules.balance ? "text-accent" : "text-danger")}
            {tile("Return", `${p.retPct >= 0 ? "+" : "−"}${Math.abs(p.retPct).toFixed(1)}%`)}
            {tile("Worst drop from a peak", `${p.maxDdPct.toFixed(1)}%`)}
            {tile("Worst single day", `−${p.worstDayPct.toFixed(1)}%`)}
            {tile(rules.maxDdPct ? "Chance of breaking the limit" : "Bad-case drop (1 in 20)", m ? (rules.maxDdPct ? `${Math.round(m.breach * 100)}%` : `${m.dd.p95.toFixed(0)}%`) : "–", m && rules.maxDdPct && m.breach > 0.2 ? "text-danger" : "")}
            {tile(rules.targetPct ? "Chance of reaching the target" : "Middle outcome, reshuffled", m ? (rules.targetPct ? `${Math.round(m.target * 100)}%` : usd(m.final.p50)) : "–")}
          </div>
          {z && (
            <section className="mt-5">
              <p className={eyebrow}>(Position size) · how much to risk on each trade</p>
              <table className="mt-1.5 w-full border-t border-border text-xs">
                <thead><tr className="text-left text-muted"><th className="py-1.5 font-normal">Risk a trade</th><th className="py-1.5 font-normal">{rules.maxDdPct ? "Chance of breaking the limit" : "Bad-case drop"}</th><th className="py-1.5 text-right font-normal">Middle outcome</th><th /></tr></thead>
                <tbody>
                  {z.rows.map((r) => {
                    const v = rules.maxDdPct ? r.breach : r.dd95 / 100, safe = r.risk === z.safe;
                    return (
                      <tr key={r.risk} className={`border-t border-border ${r.risk === rules.riskPct ? "bg-surface-2" : ""}`}>
                        <td className="py-1.5 font-mono text-fg">{r.risk}%{safe && <span className="ml-2 font-sans text-[11px] text-accent">largest that stays safe</span>}</td>
                        <td className="py-1.5"><span className="flex items-center gap-2"><span className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-2"><span className={`block h-full ${v > 0.2 ? "bg-danger" : v > 0.05 ? "bg-warn" : "bg-accent"}`} style={{ width: `${Math.min(100, v * 100)}%` }} /></span><span className="font-mono text-fg-soft">{rules.maxDdPct ? `${Math.round(r.breach * 100)}%` : `${r.dd95.toFixed(0)}%`}</span></span></td>
                        <td className="py-1.5 text-right font-mono text-fg-soft">{r.median >= 0 ? "+" : "−"}{Math.abs(r.median).toFixed(0)}%</td>
                        <td className="py-1.5 pl-2 text-right">{r.risk !== rules.riskPct && <button className="text-[11px] text-muted hover:text-accent" onClick={() => set({ riskPct: r.risk })}>Use</button>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>
          )}
          <p className="mt-3 max-w-prose text-[11px] leading-4 text-muted">Balances are taken when trades close, so swings while a trade is open can be deeper than shown. The reshuffled figures replay the same trades in other orders{rules.cautious ? ", with half of the average edge removed because live results are usually worse than a backtest" : ", with the edge exactly as backtested, which is optimistic"}. This describes the past under your rules. It is not a forecast and not advice.</p>
          <div className="mt-3 flex gap-2"><button className={btn} onClick={() => lab.report(run.id)}>Open the report</button><button className={btn} onClick={() => lab.reveal("plan")}>Trade plan</button></div>
        </>
      )}
    </div>
  );
}

// ---- AI, keys and privacy -----------------------------------------------------
const quick = (p: ProviderId, models: Model[]) => models.find((m) => /haiku|flash|mini|nano|small|instant|lite|fast/i.test(m.id) && !/embed|image|audio|tts/i.test(m.id))?.id ?? defaultModel(p, models);
const mask = (k: string) => (k.length > 8 ? `${k.slice(0, 4)}…${k.slice(-3)}` : "saved");

function AiTab() {
  const { conn, fast, agentBusy, settings } = useLab();
  const saving = settings.lean !== false, short = settings.short !== false;
  const [tick, setTick] = useState(0);
  const saved = useMemo(() => readKeys(), [tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const [lists, setLists] = useState<Partial<Record<ProviderId, Model[]>>>({});
  const [adding, setAdding] = useState<ProviderId | null>(saved.conn ? null : "anthropic");
  const [key, setKey] = useState(""), [base, setBase] = useState(saved.bases.custom ?? PROVIDERS.custom.base);
  const [state, setState] = useState({ busy: false, error: "" });
  const have = (Object.keys(PROVIDERS) as ProviderId[]).filter((p) => saved.keys[p] !== undefined);
  const load = async (p: ProviderId, k = saved.keys[p] ?? "", b = saved.bases.custom) => {
    if (lists[p]) return lists[p]!;
    const m = await listModels({ provider: p, key: k, base: b });
    setLists((l) => ({ ...l, [p]: m }));
    return m;
  };
  useEffect(() => { // model lists for the providers already in use
    for (const p of new Set([conn?.provider, fast?.provider])) if (p) load(p).catch(() => {});
  }, [conn?.provider, fast?.provider]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = () => { lab.syncKeys(); setTick((t) => t + 1); };
  const guard = async (f: () => Promise<void>) => { setState({ busy: true, error: "" }); try { await f(); setState({ busy: false, error: "" }); } catch (e) { setState({ busy: false, error: errText(e) === "Failed to fetch" ? "Could not reach that provider." : errText(e) }); } };
  const add = () => guard(async () => {
    const p = adding!, k = key.trim(), m = await listModels({ provider: p, key: k, base });
    if (!m.length) throw new Error("Connected, but no usable models were listed.");
    setLists((l) => ({ ...l, [p]: m }));
    const cur = readKeys();
    writeKeys({ keys: { ...cur.keys, [p]: k }, bases: p === "custom" ? { ...cur.bases, custom: base } : cur.bases, ...(cur.conn ? {} : { conn: { provider: p, key: k, base: p === "custom" ? base : undefined, model: defaultModel(p, m) } }) });
    if (!cur.conn) lab.set({ models: m });
    setKey(""); setAdding(null); done();
  });
  const remove = (p: ProviderId) => {
    const cur = readKeys(), keys = { ...cur.keys };
    delete keys[p];
    writeKeys({ keys, ...(cur.conn?.provider === p ? { conn: null } : {}), ...(cur.fast?.provider === p ? { fast: null } : {}) });
    done();
  };
  const setMain = (p: ProviderId, model?: string) => guard(async () => {
    const m = await load(p), cur = readKeys();
    const next = { provider: p, key: cur.keys[p] ?? "", base: p === "custom" ? cur.bases.custom : undefined, model: model ?? defaultModel(p, m) };
    writeKeys({ conn: next });
    lab.connect(next, m);
    done();
  });
  const setFast = (p: ProviderId | "", model?: string) => guard(async () => {
    if (!p) { writeKeys({ fast: null }); done(); return; }
    const m = await load(p);
    writeKeys({ fast: { provider: p, model: model ?? quick(p, m) } });
    done();
    lab.set({ fastModels: m });
  });
  const role = (title: string, what: string, cur: { provider: ProviderId; model: string } | null, pick: (p: ProviderId | "", model?: string) => void, allowSame: boolean) => (
    <div className="rounded-lg border border-border p-3">
      <p className="text-[13px] font-medium text-fg">{title}</p>
      <p className="mt-0.5 text-xs leading-5 text-muted">{what}</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <select aria-label={`${title} provider`} className={field} disabled={agentBusy || state.busy || !have.length} value={cur?.provider ?? ""} onChange={(e) => pick(e.target.value as ProviderId | "")}>
          {allowSame ? <option value="">Same as the main AI</option> : !cur && <option value="">Add a key below first</option>}
          {have.map((p) => <option key={p} value={p}>{PROVIDERS[p].label}</option>)}
        </select>
        <select aria-label={`${title} model`} className={field} disabled={agentBusy || state.busy || !cur} value={cur?.model ?? ""} onChange={(e) => pick(cur!.provider, e.target.value)}>
          {cur && !(lists[cur.provider] ?? []).some((m) => m.id === cur.model) && <option value={cur.model}>{cur.model}</option>}
          {(cur ? lists[cur.provider] ?? [] : []).map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>
      </div>
    </div>
  );
  return (
    <div className="space-y-4 p-4 text-xs leading-5 text-fg-soft">
      <div className="grid gap-3 sm:grid-cols-2">
        {role("Main AI", "Does the thinking: turns your words into rules, writes the code, judges the results. Use the most capable model you have.", conn, (p, m) => p && setMain(p, m), false)}
        {role("Fast AI", "Does the reading: skims research sources and answers quick questions (the Fast button in the chat). A small, cheap model here saves time and money.", fast, setFast, true)}
      </div>
      <div className="rounded-lg border border-border p-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <p className="text-[13px] font-medium text-fg">Token saving</p>
          <div role="radiogroup" aria-label="Token saving" className="ml-auto flex gap-1.5">
            {[true, false].map((on) => (
              <button type="button" role="radio" aria-checked={saving === on} key={String(on)} onClick={() => lab.saveSettings({ lean: on })}
                className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs transition ${saving === on ? "border-accent! bg-accent-soft font-medium text-accent" : "border-border text-fg-soft hover:border-border-strong!"}`}>{on ? "On (default)" : "Off"}</button>
            ))}
          </div>
        </div>
        <p className="mt-1 text-xs leading-5 text-muted">Sends the AI a shorter manual and compact test results, and asks the provider to reuse what it has already read, so each step uses fewer tokens. The lab keeps every result in full. It applies to new conversations.</p>
        <label className={`mt-2 flex items-start gap-2 text-xs leading-5 ${saving ? "cursor-pointer text-fg-soft" : "text-muted"}`}>
          <input type="checkbox" className="mt-1 cursor-pointer accent-[var(--accent)] disabled:cursor-default" checked={saving && short} disabled={!saving} onChange={(e) => lab.saveSettings({ short: e.target.checked })} />
          <span>Short answers: the verdict, the numbers that decide it, and what was not checked. Warnings and failed tests are always kept.</span>
        </label>
        <p className="mt-1.5 text-[11px] leading-4 text-muted">The chat shows a running count of tokens sent and received.</p>
      </div>
      {state.error && <p role="alert" className="text-danger">{state.error}</p>}
      <div>
        <p className={eyebrow}>(Your keys) · one per provider, as many providers as you like</p>
        <ul className="mt-1.5 border-t border-border">
          {(Object.keys(PROVIDERS) as ProviderId[]).map((p) => {
            const k = saved.keys[p], uses = [conn?.provider === p && "main", fast?.provider === p && "fast"].filter(Boolean).join(" + ");
            return (
              <li key={p} className="border-b border-border py-2">
                <div className="flex items-center gap-3">
                  <span className="w-28 shrink-0 text-[13px] text-fg">{PROVIDERS[p].label}</span>
                  <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted">{k !== undefined ? `${k ? mask(k) : "no key needed"}${uses ? ` · ${uses}` : ""}` : "not added"}</span>
                  {PROVIDERS[p].keyUrl && k === undefined && <a className="text-accent hover:underline" href={PROVIDERS[p].keyUrl} target="_blank" rel="noreferrer">Get a key ↗</a>}
                  <button className="text-muted hover:text-fg" onClick={() => { setAdding(adding === p ? null : p); setKey(""); setState({ busy: false, error: "" }); }}>{k !== undefined ? "Replace" : "Add"}</button>
                  {k !== undefined && <button className="text-muted hover:text-danger" disabled={agentBusy} onClick={() => remove(p)}>Remove</button>}
                </div>
                {adding === p && (
                  <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); void add(); }}>
                    {p === "custom" && <input aria-label="Address" className={`${field} basis-full`} value={base} onChange={(e) => setBase(e.target.value)} spellCheck={false} />}
                    <input aria-label={`${PROVIDERS[p].label} API key`} autoFocus type="password" autoComplete="off" className={`${field} min-w-40 flex-1 font-mono`} value={key} placeholder={PROVIDERS[p].hint} onChange={(e) => setKey(e.target.value)} />
                    <button className={primary} disabled={state.busy || (p !== "custom" && !key.trim())}>{state.busy ? "Checking…" : "Check and save"}</button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <p className="text-[11px] leading-4 text-muted">Each key goes from this browser straight to its own provider and nowhere else. A ChatGPT, Claude or Gemini chat subscription does not include an API key: it comes from the same company&apos;s developer site. Google&apos;s has a free tier.</p>
    </div>
  );
}

function DataTab() {
  const { dataKeys, busy, agentBusy } = useLab();
  const [vals, setVals] = useState({ twelvedata: dataKeys.twelvedata ?? "", jina: dataKeys.jina ?? "", openalex: dataKeys.openalex ?? "" });
  const [savedAt, setSavedAt] = useState(0);
  const save = () => { writeKeys({ data: Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v)) }); lab.syncKeys(); setSavedAt(Date.now()); };
  const row = (id: keyof typeof vals, title: string, what: string, url: string, hint: string) => (
    <label className="block">
      <span className="flex items-baseline gap-2"><span className="text-[13px] font-medium text-fg">{title}</span><a className="ml-auto text-accent hover:underline" href={url} target="_blank" rel="noreferrer">Get a free key ↗</a></span>
      <span className="block text-muted">{what}</span>
      <input type="password" autoComplete="off" aria-label={`${title} key`} className={`mt-1 font-mono ${field}`} value={vals[id]} placeholder={hint} onChange={(e) => setVals({ ...vals, [id]: e.target.value })} />
    </label>
  );
  return (
    <form className="space-y-4 p-4 text-xs leading-5 text-fg-soft" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <p className="max-w-prose text-muted">Crypto prices and research on published papers need no key at all. These optional keys unlock more. Like the AI keys, they stay in this browser and go only to the service they belong to.</p>
      {row("twelvedata", "Stocks, ETFs, forex and metals", "Twelve Data. The free plan covers US stocks and ETFs, major forex pairs and gold, daily and intraday, at 8 requests a minute.", "https://twelvedata.com/apikey", "Twelve Data API key")}
      {row("jina", "Open-web search", "Jina. Lets research search blogs, forums and broker pages as well as papers. Reading a page you link works without it.", "https://jina.ai/reader", "jina_…")}
      {row("openalex", "More paper searches", "OpenAlex. Without a key, searches share a small daily allowance with everyone on your network.", "https://openalex.org/settings/api", "OpenAlex API key")}
      <div className="flex flex-wrap items-center gap-2">
        <button className={primary}>Save keys</button>
        {savedAt > 0 && <span className="text-accent">Saved.</span>}
        {dataKeys.twelvedata && <span className="ml-auto flex flex-wrap items-center gap-1.5 text-muted">Load:{STOCK_IDEAS.slice(0, 6).map((s) => <button type="button" key={s} disabled={!!busy || agentBusy} className={btn} onClick={() => { void lab.setMarket({ source: "twelvedata", symbol: s, tf: "1d" }); lab.set({ hub: null }); }}>{s}</button>)}</span>}
      </div>
    </form>
  );
}

function PrivacyTab() {
  const { settings, dataKeys, conn, fast } = useLab();
  const sv = lab.services, [remember, setRemember] = useState(() => readKeys().remembered), [sure, setSure] = useState(false);
  const toggle = (k: keyof typeof sv) => lab.saveSettings({ services: { ...sv, [k]: !sv[k] } });
  const ai = [...new Set([conn, fast].filter(Boolean).map((c) => PROVIDERS[c!.provider].label))].join(" and ") || "Your AI provider";
  const rows: [string, string, React.ReactNode][] = [
    [ai, "Your messages, the strategy code, test results, memory notes and research text. Only when you chat or research.", "your key"],
    ["Binance", "The symbol, timeframe and dates of the prices you load. Public data, no account.", "always"],
    ["Twelve Data", "The symbol and dates of stock or forex prices, with your data key.", dataKeys.twelvedata ? "your key" : "off"],
    ["Crossref", "Research search queries.", <Switch key="c" on={sv.crossref} onClick={() => toggle("crossref")} label="Crossref" />],
    ["OpenAlex", "Research search queries.", <Switch key="o" on={sv.openalex} onClick={() => toggle("openalex")} label="OpenAlex" />],
    ["Wikipedia", "Research search queries.", <Switch key="w" on={sv.wiki} onClick={() => toggle("wiki")} label="Wikipedia" />],
    ["Jina Reader", "The address of each page that is read for research" + (dataKeys.jina ? ", and web search queries." : "."), <Switch key="j" on={sv.reader} onClick={() => toggle("reader")} label="Jina Reader" />],
    ["jsDelivr", "Nothing of yours. It serves the Python runtime that runs strategies inside this page.", "always"],
    ["edgekit.pro", "Nothing you type. It serves this page; there is no account and no server-side storage.", "always"],
  ];
  return (
    <div className="space-y-5 p-4 text-xs leading-5 text-fg-soft">
      <div>
        <p className={eyebrow}>(What leaves this browser)</p>
        <p className="mt-1 max-w-prose text-muted">Strategies, tests, chats, memory, research and prices are stored in this browser only. There is no edgekit account and no edgekit server that sees them. These are the only outside services the page talks to:</p>
        <table className="mt-2 w-full border-t border-border">
          <tbody>{rows.map(([who, what, ctl]) => <tr key={who} className="border-b border-border align-top"><th className="w-28 py-2 pr-3 text-left text-[12.5px] font-medium text-fg">{who}</th><td className="py-2 pr-3 text-muted">{what}</td><td className="w-16 py-2 text-right font-mono text-[10.5px] text-muted">{ctl}</td></tr>)}</tbody>
        </table>
        <p className="mt-2 max-w-prose text-[11px] leading-4 text-muted">Research questions are rewritten into generic search terms before they are sent, and the AI can only open links that you gave it or that a search returned. Strategy code runs in a sandbox that cannot reach the network or read your keys. An edgekit account is optional: if you sign in, a report goes to edgekit only when you press Share, and a backup of your lab (never your keys) is kept only if you switch it on.</p>
      </div>
      <div className="space-y-2">
        <p className={eyebrow}>(Keys and memory)</p>
        <label className="flex items-start gap-2"><input type="checkbox" className="mt-1 accent-[var(--accent)]" checked={remember} onChange={(e) => { setRemember(e.target.checked); writeKeys({}, e.target.checked); }} /><span>Remember my keys on this device. Otherwise they are forgotten when this tab closes. Do not tick this on a shared computer.</span></label>
        <label className="flex items-start gap-2"><input type="checkbox" className="mt-1 accent-[var(--accent)]" checked={settings.memoryOn !== false} onChange={(e) => lab.saveSettings({ memoryOn: e.target.checked })} /><span>Let the AI keep and use memory notes across conversations.</span></label>
      </div>
      <div>
        <p className={eyebrow}>(Your data)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button className={btn} onClick={() => download(`edgekit-playground-${new Date().toISOString().slice(0, 10)}.json`, lab.exportAll(), "application/json")}>Export everything</button>
          <button className={btn} onClick={() => { forgetKeys(); lab.syncKeys(); setRemember(false); }}>Forget all keys</button>
          {sure ? <button className="rounded-md bg-danger px-2.5 py-1.5 text-xs font-semibold text-white" onClick={() => void lab.wipeAll()}>Yes, delete everything now</button> : <button className={`${btn} hover:text-danger`} onClick={() => setSure(true)}>Delete everything…</button>}
        </div>
        <p className="mt-1.5 text-[11px] leading-4 text-muted">The export holds strategies, runs, chats, memory, research and the log. It never contains keys. Deleting removes all of it, the keys and the downloaded prices from this browser, and cannot be undone.</p>
      </div>
    </div>
  );
}
function Switch({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return <button role="switch" aria-checked={on} aria-label={label} onClick={onClick} className={`relative inline-block h-4 w-7 rounded-full transition ${on ? "bg-accent" : "bg-border-strong"}`}><span className={`absolute top-0.5 h-3 w-3 rounded-full bg-bg transition-all ${on ? "left-3.5" : "left-0.5"}`} /></button>;
}

export function HubDialog() {
  const { hub } = useLab();
  if (!hub) return null;
  const tabs: [NonNullable<typeof hub>, string][] = [["ai", "AI models"], ["data", "Data keys"], ["privacy", "Privacy"]];
  return (
    <Dialog title="AI, keys and privacy" onClose={() => lab.set({ hub: null })} wide>
      <div role="tablist" className="flex border-b border-border px-2">
        {tabs.map(([id, label]) => <button key={id} role="tab" aria-selected={hub === id} onClick={() => lab.set({ hub: id })} className={`border-b-2 px-3 py-2.5 text-xs ${hub === id ? "border-accent! font-medium text-fg" : "border-transparent! text-muted hover:text-fg"}`}>{label}</button>)}
      </div>
      <div className="mx-auto max-w-3xl">{hub === "ai" ? <AiTab /> : hub === "data" ? <DataTab /> : <PrivacyTab />}</div>
    </Dialog>
  );
}
