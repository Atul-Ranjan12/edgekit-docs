"use client";

import { Fragment, useState } from "react";

const TOKEN = /(#.*$)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(def|class|return|if|elif|else|for|while|in|not|and|or|import|from|as|is|lambda|with|try|except|pass|break|continue|raise|yield)\b|\b(None|True|False|self|\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b|((?<=\b(?:def|class)\s+)\w+)/gm;
const TONE = ["", "text-muted italic", "text-[var(--syn-str)]", "text-[var(--syn-key)]", "text-[var(--syn-num)]", "text-[var(--syn-fn)]"];

/** Python, coloured with the editor's palette. Built from text nodes, so model output is never parsed as HTML. */
export function py(code: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let at = 0, k = 0;
  for (const m of code.matchAll(TOKEN)) {
    if (m.index > at) out.push(code.slice(at, m.index));
    const kind = [1, 2, 3, 4, 5].find((i) => m[i] !== undefined) ?? 0;
    out.push(<span key={k++} className={TONE[kind]}>{m[0]}</span>);
    at = m.index + m[0].length;
  }
  if (at < code.length) out.push(code.slice(at));
  return out;
}

/** A file being written or already written: numbered lines, folded when long. */
export function CodeBlock({ code, live = false, fold = 16 }: { code: string; live?: boolean; fold?: number }) {
  const [open, setOpen] = useState(false);
  const lines = code.replace(/\n$/, "").split("\n");
  const cut = !live && !open && lines.length > fold + 4;
  const shown = live ? lines.slice(-fold) : cut ? lines.slice(0, fold) : lines;
  const from = live ? Math.max(0, lines.length - fold) : 0;
  return (
    <div className="overflow-hidden bg-code-bg">
      <pre className="overflow-x-auto py-2 font-mono text-[11.5px] leading-[1.65]">
        {shown.map((l, i) => (
          <div key={from + i} className="flex">
            <span className="w-9 shrink-0 select-none pr-3 text-right text-muted/60">{from + i + 1}</span>
            <code className="whitespace-pre pr-4 text-fg">{py(l)}{live && i === shown.length - 1 && <span className="ml-px inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-accent motion-reduce:animate-none" />}</code>
          </div>
        ))}
      </pre>
      {(cut || (open && lines.length > fold + 4)) && (
        <button onClick={() => setOpen(!open)} className="w-full border-t border-border px-3 py-1.5 text-left font-mono text-[11px] text-muted hover:text-fg">
          {open ? "Fold" : `Show all ${lines.length} lines`}
        </button>
      )}
    </div>
  );
}

/** A replacement shown the way a terminal diff reads: what went, then what came. */
export function Diff({ old, next }: { old: string; next: string }) {
  const row = (l: string, i: number, sign: "-" | "+") => (
    <div key={sign + i} className={`flex ${sign === "-" ? "bg-danger/10" : "bg-accent/10"}`}>
      <span className={`w-7 shrink-0 select-none text-center ${sign === "-" ? "text-danger" : "text-accent"}`}>{sign === "-" ? "−" : "+"}</span>
      <code className="whitespace-pre pr-4 text-fg">{py(l)}</code>
    </div>
  );
  return (
    <pre className="overflow-x-auto bg-code-bg py-2 font-mono text-[11.5px] leading-[1.65]">
      {old.split("\n").map((l, i) => row(l, i, "-"))}
      {next.split("\n").map((l, i) => row(l, i, "+"))}
    </pre>
  );
}

/** A small Markdown subset rendered to elements. Model output never reaches innerHTML. */
function inline(s: string) {
  return s.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((x, i) =>
    x.startsWith("`") && x.length > 2 ? <code key={i} className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[0.9em]">{x.slice(1, -1)}</code>
      : x.startsWith("**") && x.length > 4 ? <strong key={i} className="font-semibold text-fg">{x.slice(2, -2)}</strong> : <Fragment key={i}>{x}</Fragment>);
}
const cells = (l: string) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const isRule = (l: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
/** A Markdown table. Numbers sit to the right so columns can be compared down the page. */
function Table({ rows }: { rows: string[] }) {
  const head = cells(rows[0]), body = rows.slice(2).map(cells), num = (c: string) => /^[+−-]?[$]?[\d.,]+\s?(%|R|k|m)?$/.test(c.replace(/\*\*/g, ""));
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full text-xs tabular-nums">
        <thead><tr className="border-b border-border bg-surface text-left text-muted">{head.map((c, i) => <th key={i} className={`px-2.5 py-1.5 font-medium ${i && body.every((r) => !r[i] || num(r[i])) ? "text-right" : ""}`}>{inline(c)}</th>)}</tr></thead>
        <tbody>{body.map((r, n) => <tr key={n} className="border-b border-border last:border-0">{head.map((_, i) => <td key={i} className={`px-2.5 py-1.5 ${i === 0 ? "font-medium text-fg" : num(r[i] ?? "") ? "text-right font-mono" : ""}`}>{inline(r[i] ?? "")}</td>)}</tr>)}</tbody>
      </table>
    </div>);
}
export function Prose({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  text.split(/(```[\s\S]*?(?:```|$))/g).forEach((part, i) => {
    if (part.startsWith("```")) {
      out.push(<div key={i} className="overflow-hidden rounded-md border border-border"><CodeBlock code={part.replace(/^```\w*\n?/, "").replace(/```$/, "")} fold={40} /></div>);
      return;
    }
    part.split(/\n{2,}/).forEach((block, k) => {
      const lines = block.split("\n").filter((x) => x.trim());
      if (!lines.length) return;
      const id = `${i}-${k}`;
      // A table can sit straight under a line of text, so the block is cut where the table starts and ends.
      const t0 = lines.findIndex((x, n) => x.trim().startsWith("|") && n + 1 < lines.length && isRule(lines[n + 1]));
      if (t0 >= 0) {
        let t1 = t0 + 2;
        while (t1 < lines.length && lines[t1].trim().startsWith("|")) t1++;
        if (t0 > 0) out.push(<Prose key={id + "a"} text={lines.slice(0, t0).join("\n")} />);
        out.push(<Table key={id + "t"} rows={lines.slice(t0, t1)} />);
        if (t1 < lines.length) out.push(<Prose key={id + "b"} text={lines.slice(t1).join("\n")} />);
        return;
      }
      if (lines.every((x) => /^\s*([-*]|\d+\.)\s/.test(x))) out.push(<ul key={id} className="list-disc space-y-1 pl-4">{lines.map((x, n) => <li key={n}>{inline(x.replace(/^\s*([-*]|\d+\.)\s+/, ""))}</li>)}</ul>);
      else out.push(<p key={id} className="whitespace-pre-wrap">{lines.map((x, n) => <Fragment key={n}>{n > 0 && "\n"}{/^#+\s/.test(x) ? <strong className="font-semibold text-fg">{x.replace(/^#+\s/, "")}</strong> : inline(x)}</Fragment>)}</p>);
    });
  });
  return <div className="max-w-[68ch] space-y-2.5 text-[13px] leading-6 text-fg-soft">{out}</div>;
}
