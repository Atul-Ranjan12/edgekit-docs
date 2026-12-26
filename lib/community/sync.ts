"use client";
// A compact copy of the playground, kept with the account of someone who asked for it.
// It is made from the same export the "Export everything" button writes, which never holds API keys, then cut down.
import { useSyncExternalStore } from "react";
import { lab } from "@/lib/playground/lab";
import { ApiFail, api, currentMe } from "./client";
import { LIMITS } from "./shared";

type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- the export is plain JSON
const cut = (s: unknown, n: number) => (typeof s === "string" && s.length > n ? s.slice(0, n) + "\n… (shortened in the backup)" : s);
const trim = (x: unknown, n: number): unknown => (typeof x === "string" ? cut(x, n) : Array.isArray(x) ? x.slice(0, 200).map((y) => trim(y, n)) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, trim(v, n)])) : x);

/** The export, smaller: conversations as text, the newest versions of each strategy, the newest runs in full, the rest dropped. */
export function compact(text: string, keepRuns: number, keepChats: number): string {
  const j = JSON.parse(text) as Any;
  const chats = (j.chats ?? []).slice().sort((a: Any, b: Any) => b.at - a.at).slice(0, keepChats).map((c: Any) => ({ ...c, turns: (c.turns ?? []).slice(-120).map((t: Any) =>
    t.role === "user" ? { role: "user", text: cut(t.text, 6000), ...(t.auto ? { auto: true } : {}) }
    : t.role === "assistant" ? { role: "assistant", text: cut(t.text, 8000), calls: (t.calls ?? []).map((k: Any) => ({ id: k.id, name: k.name, input: trim(k.input, 1500) })) }
    : { role: "tool", results: (t.results ?? []).map((r: Any) => ({ id: r.id, name: r.name, content: cut(r.content, 400), ...(r.isError ? { isError: true } : {}), ...(r.runId ? { runId: r.runId } : {}) })) }) }));
  const seen = new Map<string, number>();
  const versions = (j.versions ?? []).slice().sort((a: Any, b: Any) => (b.at ?? b.n ?? 0) - (a.at ?? a.n ?? 0)).filter((v: Any) => { const n = (seen.get(v.strategyId) ?? 0) + 1; seen.set(v.strategyId, n); return n <= 3; });
  const runs = (j.runs ?? []).slice().sort((a: Any, b: Any) => b.at - a.at).slice(0, keepRuns).map((r: Any) => ({ ...r, chart: undefined, backtest: { ...r.backtest, overlays: undefined, stdout: cut(r.backtest?.stdout, 500) } }));
  return JSON.stringify({ format: "edgekit-playground", version: j.version, exportedAt: j.exportedAt, compact: true, settings: j.settings, strategies: j.strategies, versions, chats, runs,
    memory: j.memory, indicators: j.indicators, buried: (j.buried ?? []).slice(0, 500), sweeps: (j.sweeps ?? []).slice(0, 40), missions: (j.missions ?? []).slice(0, 10),
    research: (j.research ?? []).slice(0, 30).map((b: Any) => ({ ...b, summary: cut(b.summary, 6000) })), log: (j.log ?? []).slice(0, 150).map((l: Any) => ({ ...l, detail: cut(l.detail, 300) })),
    books: (j.books ?? []).slice(0, 12).map((b: Any) => ({ ...b, html: "<p style=\"font-family:sans-serif;padding:2rem\">The full report was not kept in the backup. Open the Book panel to rebuild it.</p>" })) });
}
const gzip = async (s: string) => new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
const gunzip = (b: ArrayBuffer) => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).text();

type Status = { state: "idle" | "saving" | "saved" | "error"; at: number; size: number; error: string; remote: { at: number; size: number } | null; offer: boolean };
let status: Status = { state: "idle", at: 0, size: 0, error: "", remote: null, offer: false };
const subs = new Set<() => void>();
const put = (s: Partial<Status>) => { status = { ...status, ...s }; subs.forEach((f) => f()); };
export const useSync = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => status, () => status);
export const dismissOffer = () => put({ offer: false });

const mark = () => { const s = lab.state; return [s.chats.length, s.chat.turns.length, s.chat.at, s.runs.length, s.runs[0]?.at ?? 0, s.versions.length, s.memory.length, s.research.length, s.books.length, s.strategies.length].join(":"); };
const empty = () => { const s = lab.state; return !s.runs.length && !s.chats.some((c) => c.turns.length) && !s.chat.turns.length; };
let saved = "", busy = false;

export async function backupNow(): Promise<void> {
  if (busy || !lab.state.ready) return;
  busy = true; put({ state: "saving", error: "" });
  try {
    const now = mark(), full = lab.exportAll();
    let body: Uint8Array | null = null;
    for (const [runs, chats] of [[40, 40], [20, 30], [10, 20], [5, 12], [2, 6], [0, 3]]) { const b = await gzip(compact(full, runs, chats)); if (b.length <= LIMITS.labBytes - 40_000) { body = b; break; } }
    if (!body) throw new Error("Your lab is too large to back up, even cut down.");
    const r = await api<{ at: number; size: number }>("lab", { method: "PUT", body: body as BodyInit, type: "application/gzip" });
    saved = now; put({ state: "saved", at: r.at, size: r.size, remote: r, offer: false });
  } catch (e) { put({ state: "error", error: (e as Error).message }); }
  busy = false;
}

/** Bring the stored copy into this browser. It adds what is missing and never replaces what is already here. */
export async function restoreNow(): Promise<void> {
  let r: Response;
  try { r = await fetch("/api/community/lab", { headers: { "x-ek": "1" }, credentials: "same-origin" }); } catch { throw new ApiFail(0, "No connection."); }
  if (!r.ok) throw new ApiFail(r.status, r.status === 404 ? "There is no backup stored yet." : "The backup could not be read.");
  await lab.importAll(await gunzip(await r.arrayBuffer()));
  saved = mark(); put({ offer: false });
}

let timer: ReturnType<typeof setInterval> | null = null;
/** Called while the playground is open. Does nothing unless the person is signed in and switched backup on. */
export function startSync() {
  if (timer) return;
  let checked = "";
  const tick = async () => {
    const me = currentMe();
    if (!me || me.sync !== "on" || !lab.state.ready) return;
    if (checked !== me.id) { // first look for this person: is there a stored copy, and is this browser empty?
      checked = me.id;
      const info = await api<{ lab: { at: number; size: number } | null }>("lab/info").then((x) => x.lab).catch(() => null);
      put({ remote: info, offer: !!info && empty() });
      if (!empty() && info) saved = ""; // something here may be newer than the copy
      return;
    }
    // an empty browser never overwrites a stored copy, and nothing is sent while the AI is mid-answer
    if (empty() || lab.state.agentBusy || status.offer || mark() === saved) return;
    await backupNow();
  };
  timer = setInterval(() => void tick(), 45_000);
  setTimeout(() => void tick(), 4_000);
  setTimeout(() => void tick(), 12_000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") void tick(); });
}
