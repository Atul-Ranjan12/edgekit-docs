import type { Turn } from "./types";

// Token saving on the wire. The lab keeps every tool result in full; these functions decide what the model is sent.
// Everything here is a pure function of the conversation so far, so the request for turn n+1 starts with exactly the
// bytes of the request for turn n: the provider's prompt cache keeps hitting, and Claude's earlier thinking, which is
// tied to everything sent before it, stays valid. The one place the past is rewritten is shortenFrom(), which moves
// rarely, in whole steps, and never under a thinking block.

/** How a conversation was started. Fixed for its whole life: changing the manual or the tools mid-way would cost the cache and the thinking. */
export type LeanPin = { v: 1; short: boolean };
export type Kind = "anthropic" | "openai" | "gemini";
type ToolTurn = Extract<Turn, { role: "tool" }>;

// Measured with scripts/token-bench.mjs: shortening pays in long conversations (about a fifth fewer tokens sent by 60
// batches) and costs a little in short ones where the provider caches the prefix, because each step re-sends what
// follows it at full price. So it starts late and moves in large steps.
export const KEEP = 10;     // batches of tool results always sent as they arrived
export const STEP = 10;     // older ones are shortened this many batches at a time, so the cached prefix changes rarely
export const MAX_ROWS = 60; // a longer table is cut to its head and tail
const HEAD = 40, TAIL = 10, SHORT_ENOUGH = 400;
const ONCE = new Set(["reading", "method", "drawn"]); // explanatory notes, sent in full the first time only

export const estTokens = (chars: number) => Math.ceil(chars / 4);
/** 4 significant figures. Whole numbers stay exact: counts, years and dollars are not measurements. */
export const sig4 = (x: number) => (Number.isInteger(x) || !Number.isFinite(x) ? x : Number(x.toPrecision(4)));

type Pack = { seen: Set<string>; id: number };
const isRow = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);

function pack(v: unknown, key: string, st: Pack): unknown {
  if (typeof v === "number") return sig4(v);
  if (typeof v === "string") {
    if (!ONCE.has(key) || v.length < 40) return v;
    if (st.seen.has(v)) return "(as before)";
    st.seen.add(v);
    return v;
  }
  if (Array.isArray(v)) {
    if (v.length >= 2 && v.every(isRow)) {
      const cols = [...new Set(v.flatMap((x) => Object.keys(x)))], cells = v.reduce((a, x) => a + Object.keys(x).length, 0);
      if (cols.length && cells >= 0.6 * cols.length * v.length) { // the rows share their keys: say the keys once
        const cut = v.length > MAX_ROWS, kept = cut ? [...v.slice(0, HEAD), ...v.slice(-TAIL)] : v;
        return {
          cols, rows: kept.map((x) => cols.map((c) => pack(x[c] ?? null, c, st))),
          ...(cut ? { rows_left_out: "Rows " + (HEAD + 1) + " to " + (v.length - TAIL) + " of " + v.length + " are not shown. read_result " + st.id + " returns them all." } : {}),
        };
      }
    }
    if (v.length > MAX_ROWS && v.every((x) => typeof x === "number")) {
      return { first: v.slice(0, HEAD).map((x) => sig4(x as number)), last: v.slice(-TAIL).map((x) => sig4(x as number)), values_left_out: "Values " + (HEAD + 1) + " to " + (v.length - TAIL) + " of " + v.length + " are not shown. read_result " + st.id + " returns them all." };
    }
    return v.map((x) => pack(x, key, st));
  }
  if (isRow(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, pack(x, k, st)]));
  return v;
}

/** One tool result in compact form. Text that is not JSON (a skill, a confirmation, an error) is sent as it is. */
export function compact(content: string, st: Pack): string {
  if (!/^\s*[{[]/.test(content)) return content;
  let j: unknown;
  try { j = JSON.parse(content); } catch { return content; }
  return JSON.stringify(pack(j, "", st));
}

const text = (x: unknown): string => (typeof x === "string" ? x : isRow(x) ? [x.title, x.body].filter((y) => typeof y === "string").join(": ") : Array.isArray(x) && typeof x[0] === "string" ? x[0] : "");
/** The one line an old result is shortened to: its verdict, what did not pass, and its warnings. */
export function verdict(content: string): string {
  let j: unknown;
  try { j = JSON.parse(content); } catch { return content.split("\n")[0].slice(0, 200); } // a skill or a page: its title
  if (!isRow(j)) return content.slice(0, 200);
  const out: string[] = [];
  if (typeof j.headline === "string") out.push(j.headline); else if (typeof j.verdict === "string") out.push(j.verdict);
  if (typeof j.status === "string") out.push(j.status);
  if (typeof j.summary === "string") out.push(j.summary);
  if (!out.length && text(j.in_plain_words)) out.push(text(j.in_plain_words));
  if (!out.length) out.push(Object.entries(j).filter(([, x]) => typeof x === "number" || (typeof x === "string" && x.length < 60)).slice(0, 8).map(([k, x]) => k + " " + x).join(", "));
  const gates = isRow(j.gates) && Array.isArray(j.gates.cols) && Array.isArray(j.gates.rows) ? (j.gates.rows as unknown[][]).map((r) => Object.fromEntries((j.gates as { cols: string[] }).cols.map((c, i) => [c, r[i]]))) : Array.isArray(j.gates) ? j.gates.filter(isRow) : [];
  const bad = gates.filter((g) => g.status === "fail" || g.status === "warn").map((g) => g.gate + " " + g.status);
  if (bad.length) out.push("Not passed: " + bad.join(", "));
  for (const k of ["warnings", "caveats", "caveat"]) { const w = j[k]; const s = typeof w === "string" ? [w] : Array.isArray(w) ? w.filter((x) => typeof x === "string") : []; if (s.length) out.push(s.join(" ")); }
  return out.join(". ").replace(/\.\. /g, ". ");
}

const thinks = (t: Turn) => t.role === "assistant" && t.raw?.provider === "anthropic" && Array.isArray(t.raw.content)
  && (t.raw.content as { type?: string }[]).some((b) => b?.type === "thinking" || b?.type === "redacted_thinking");

/**
 * How many of the oldest batches of tool results are sent shortened. It moves in steps of STEP and always leaves the
 * last KEEP whole. For Claude a step is skipped, for good, if thinking was written after the results it would shorten
 * and before the step was due: changing what a thinking block followed makes the API reject it.
 */
export function shortenFrom(turns: Turn[], kind: Kind): number {
  const at = turns.flatMap((t, i) => (t.role === "tool" ? [i] : []));
  let cut = 0;
  for (let c = STEP; c + KEEP <= at.length; c += STEP) {
    if (kind === "anthropic" && turns.slice(at[c - STEP], at[c + KEEP - 1]).some(thinks)) break;
    cut = c;
  }
  return cut;
}

/** The conversation as the model is sent it, and the turns after which the cached prefix is worth marking (oldest first). */
export function leanTurns(turns: Turn[], kind: Kind, shorten = true): { turns: Turn[]; marks: number[] } {
  const cut = shorten ? shortenFrom(turns, kind) : 0, st: Pack = { seen: new Set(), id: 0 }, marks: number[] = [];
  let batch = 0;
  const out = turns.map((t, i): Turn => {
    if (t.role !== "tool") return t;
    const old = batch < cut;
    batch++;
    if (old && (batch === cut || batch === cut - STEP)) marks.push(i);
    return { role: "tool", results: t.results.map((r): ToolTurn["results"][number] => {
      st.id++;
      if (r.name === "read_result" || r.isError) return r; // asked for in full; an error is never shortened
      const c = compact(r.content, st);
      if (!old || c.length <= SHORT_ENOUGH) return c === r.content ? r : { ...r, content: c };
      return { ...r, content: "[result " + st.id + ", shortened] " + verdict(c) + " (read_result " + st.id + " returns it in full.)" };
    }) };
  });
  return { turns: out, marks };
}

/** The full text of result number id, counted the way leanTurns counts. */
export function resultById(turns: Turn[], id: number): { name: string; content: string } | null {
  let n = 0;
  for (const t of turns) if (t.role === "tool") for (const r of t.results) if (++n === id) return r;
  return null;
}
