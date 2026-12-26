// Token bench for the playground's assistant. Plain node, no network: fetch is replaced, and every request the real
// request code would send is captured and measured.
//
//     node scripts/token-bench.mjs            # the table, and every regression check (exit 1 on a failure)
//     node scripts/token-bench.mjs --detail   # also each request of each session
//
// It replays three recorded sessions (scripts/fixtures/session-*.json: real tool results from the playground's
// built-in example strategy, recorded by scripts/token-fixtures.mjs) through lib/playground/llm.ts, once the way
// the page talks today with token saving Off and once with it On.
// Token figures are ESTIMATES: characters of the request body divided by 4. Cache figures are a SIMULATION of
// Claude's documented rules (a write costs 1.25x, a read 0.1x, 5-minute life assumed never to lapse); real cache
// hits can only be confirmed with a live key.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

registerHooks({ resolve(spec, ctx, next) { try { return next(spec, ctx); } catch (e) { if (spec.startsWith(".") && !/\.[a-z]+$/.test(spec)) return next(spec + ".ts", ctx); throw e; } } });
const root = resolve(dirname(fileURLToPath(import.meta.url)), ".."), FX = join(root, "scripts", "fixtures"), BASELINE = join(FX, "baseline-wire.json");
const flag = (k) => process.argv.includes("--" + k);
const sha = (s) => createHash("sha256").update(s).digest("hex").slice(0, 24);
const llm = await import("../lib/playground/llm.ts");
const prompt = await import("../lib/playground/prompt.ts");
const lean = existsSync(join(root, "lib", "playground", "lean.ts")) ? await import("../lib/playground/lean.ts") : null;

const sessions = readdirSync(FX).filter((f) => /^session-.*\.json$/.test(f)).sort().map((f) => JSON.parse(readFileSync(join(FX, f), "utf8")));
if (!sessions.length) { console.error("No fixtures. Run scripts/token-fixtures.mjs first."); process.exit(1); }

// ---- the same conversation as each provider would hold it ----
// The fixtures were recorded over the OpenAI-compatible wire. For Claude and Gemini the assistant turns get the native
// content those providers return, thinking blocks and thought signatures included, so their replay is exercised too.
const shape = {
  openai: (turns) => turns,
  anthropic: (turns) => turns.map((t, i) => (t.role !== "assistant" ? t : { ...t, raw: { provider: "anthropic", model: "claude-opus-5-6", content: [
    { type: "thinking", thinking: "Recorded thinking for turn " + i + ".", signature: "sig-" + i },
    ...(t.text ? [{ type: "text", text: t.text }] : []), ...t.calls.map((c) => ({ type: "tool_use", id: c.id, name: c.name, input: c.input }))] } })),
  gemini: (turns) => turns.map((t, i) => (t.role !== "assistant" ? t : { ...t, raw: { provider: "gemini", model: "gemini-bench", content: [
    ...(t.text ? [{ text: t.text }] : []), ...t.calls.map((c, k) => ({ functionCall: { name: c.name, args: c.input }, ...(k ? {} : { thoughtSignature: "gs-" + i }) }))] } })),
};
const WIRES = {
  claude: { kind: "anthropic", conn: { provider: "anthropic", key: "bench-no-key", model: "claude-opus-5-6" }, model: { id: "claude-opus-5-6", label: "bench", maxOutput: 128000, adaptive: true, effort: true } },
  "claude-plain": { kind: "anthropic", plain: true, conn: { provider: "anthropic", key: "bench-no-key", model: "claude-haiku-4-5" }, model: { id: "claude-haiku-4-5", label: "bench", maxOutput: 64000 } },
  openai: { kind: "openai", conn: { provider: "openai", key: "bench-no-key", model: "gpt-bench" } },
  custom: { kind: "openai", conn: { provider: "custom", key: "", base: "http://localhost:11434/v1", model: "mock-model" } },
  "openrouter-claude": { kind: "openai", conn: { provider: "openrouter", key: "bench-no-key", model: "anthropic/claude-opus-5-6" } },
  gemini: { kind: "gemini", conn: { provider: "gemini", key: "bench-no-key", model: "gemini-bench" } },
};
const shaped = (w, turns) => (w.plain ? turns : shape[w.kind](turns));
/** Every point at which the page would call the model: after each message from the person or the lab, and after each batch of tool results. */
const points = (turns) => turns.map((t, i) => (t.role === "assistant" ? -1 : i + 1)).filter((n) => n > 0);

const realFetch = globalThis.fetch;
/** The bytes the request code sends for this conversation. Nothing leaves the machine: fetch answers 400 at once. */
async function capture(w, system, tools, turns, opt) {
  let got = null;
  globalThis.fetch = async (url, init) => { got = { url: String(url?.url ?? url), body: typeof init?.body === "string" ? init.body : await new Response(init?.body).text() }; return new Response('{"error":{"message":"bench"}}', { status: 400, headers: { "content-type": "application/json" } }); };
  try { await llm.chat(w.conn, w.model, system, tools, turns, { onText() {}, onStatus() {}, onToolInput() {} }, new AbortController().signal, ...(opt ? [opt] : [])); } catch { /* the 400 */ } finally { globalThis.fetch = realFetch; }
  if (!got) throw new Error("the request code sent nothing");
  return got;
}

// ---- baseline: what today's code sends, recorded before token saving existed ----
if (flag("record-baseline")) {
  if (existsSync(BASELINE) && !flag("force")) { console.error("A baseline exists. It is the record of the behaviour before token saving; pass --force only to replace it on purpose."); process.exit(1); }
  const out = { recordedAt: new Date().toISOString(), note: "sha256 (first 24 hex) and length of every request body sent by lib/playground/llm.ts before token saving was added", requests: {} };
  for (const s of sessions) for (const [name, w] of Object.entries(WIRES)) {
    const turns = shaped(w, s.turns);
    for (const n of points(turns)) { const r = await capture(w, prompt.SYSTEM, prompt.TOOLS, turns.slice(0, n)); out.requests[s.name + "/" + name + "/" + n] = { len: r.body.length, sha: sha(r.body) }; }
    // the browser recording itself: what the page really sent to the mocked endpoint
    if (name === "custom" && s.requests) { const pts = points(turns); s.requests.forEach((b, i) => { const k = s.name + "/custom/" + pts[i]; const fp = typeof b === "string" ? { len: b.length, sha: sha(b) } : b; /* fixtures keep a fingerprint, older ones the body */ if (out.requests[k].sha !== fp.sha) throw new Error("node and the browser disagree on " + k + " (" + out.requests[k].len + " vs " + fp.len + ")"); }); }
  }
  writeFileSync(BASELINE, JSON.stringify(out, null, 1));
  console.log("baseline:", Object.keys(out.requests).length, "requests recorded; node output matches the browser recording byte for byte");
  process.exit(0);
}

// ---- measuring one request ----
function parts(kind, body) {
  const j = JSON.parse(body);
  let system = 0, results = 0;
  const tools = j.tools ? JSON.stringify(j.tools).length : 0;
  if (kind === "anthropic") {
    system = typeof j.system === "string" ? j.system.length : j.system.reduce((a, b) => a + b.text.length, 0);
    for (const m of j.messages) if (Array.isArray(m.content)) for (const b of m.content) if (b.type === "tool_result") results += String(b.content).length;
  } else if (kind === "gemini") {
    system = j.systemInstruction.parts[0].text.length;
    for (const m of j.contents) for (const p of m.parts) if (p.functionResponse) results += String(p.functionResponse.response.result ?? p.functionResponse.response.error).length;
  } else {
    const s = j.messages[0].content;
    system = typeof s === "string" ? s.length : s.reduce((a, b) => a + b.text.length, 0);
    for (const m of j.messages) if (m.role === "tool") results += m.content.length;
  }
  return { system, tools, results, history: body.length - system - tools - results, total: body.length };
}
const PARTS = ["system", "tools", "history", "results", "total"], LABEL = { system: "system prompt", tools: "tool definitions", history: "history (messages, calls, framing)", results: "tool results", total: "TOTAL" };
const zero = () => ({ system: 0, tools: 0, results: 0, history: 0, total: 0, requests: 0 });
const add = (a, b) => { for (const k of PARTS) a[k] += b[k]; a.requests++; return a; };

// ---- a token-saving conversation calls its rare tools through more_tools, after asking once what each takes ----
function throughMoreTools(turns) {
  const out = [], asked = new Set();
  for (let i = 0; i < turns.length; i++) {
    const t = turns[i];
    if (t.role !== "assistant") { out.push(t); continue; }
    for (const c of t.calls) if (c.name === "write_indicator" && !asked.has(c.name)) { // the short manual says to ask for the indicator rules first
      asked.add(c.name);
      const id = "ask_" + c.id;
      out.push({ role: "assistant", text: "", calls: [{ id, name: "more_tools", input: { tool: c.name } }] }, { role: "tool", results: [{ id, name: "more_tools", content: prompt.describeRare(c.name) }] });
    }
    out.push({ ...t, raw: undefined, calls: t.calls.map((c) => (c.name in prompt.RARE ? { id: c.id, name: "more_tools", input: { tool: c.name, args: JSON.stringify(c.input) } } : c)) });
  }
  return out;
}

// ---- Claude's prompt cache, simulated from its documented rules ----
// A write happens only at a mark; a read looks back at most 20 blocks from a mark for a prefix an earlier request wrote.
function blocks(body) {
  const j = JSON.parse(body), out = [], marks = [];
  const h = createHash("sha256");
  const push = (x, mark) => { const s = JSON.stringify(x, (k, v) => (k === "cache_control" ? undefined : v)); h.update(s); out.push({ chars: s.length, key: h.copy().digest("hex") }); if (mark) marks.push(out.length - 1); };
  for (const t of j.tools ?? []) push(t, false);
  if (typeof j.system === "string") push(j.system, false); else for (const b of j.system) push(b, !!b.cache_control);
  for (const m of j.messages) { if (typeof m.content === "string") push(m, false); else m.content.forEach((b, i) => push([m.role, i, b], !!b.cache_control)); }
  if (j.cache_control && marks[marks.length - 1] !== out.length - 1) marks.push(out.length - 1); // the automatic mark sits on the last block
  return { out, marks };
}
function cacheSim() {
  const store = new Set(), sum = { read: 0, write: 0, plain: 0 };
  return { sum, request(body) {
    const { out, marks } = blocks(body);
    let hit = -1;
    for (const m of marks) for (let p = m; p > m - 20 && p >= 0; p--) if (store.has(out[p].key)) { hit = Math.max(hit, p); break; }
    const last = marks.length ? marks[marks.length - 1] : -1, upto = (n) => out.slice(0, n + 1).reduce((a, b) => a + b.chars, 0);
    const read = hit >= 0 ? upto(hit) : 0, write = last > hit ? upto(last) - read : 0, total = upto(out.length - 1);
    sum.read += read; sum.write += write; sum.plain += total - read - write;
    for (const m of marks) store.add(out[m].key);
  } };
}
const billed = (s) => s.read * 0.1 + s.write * 1.25 + s.plain;

// ---- checks ----
const base = JSON.parse(readFileSync(BASELINE, "utf8")).requests;
let bad = 0, checked = 0;
const ok = (cond, msg) => { checked++; if (!cond) { bad++; if (bad <= 30) console.log("  FAIL " + msg); } };
const PIN = { v: 1, short: true };
const numbers = (v, out = []) => { if (typeof v === "number") out.push(v); else if (Array.isArray(v)) v.forEach((x) => numbers(x, out)); else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => { if (k !== "cols") numbers(x, out); }); return out; };
const strings = (v, key = "", out = []) => { if (typeof v === "string") out.push([key, v]); else if (Array.isArray(v)) v.forEach((x) => strings(x, key, out)); else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => strings(x, k, out)); return out; };
/** Rows of a compact table as objects again, so a compact result can be compared with the full one. */
const untable = (v) => (Array.isArray(v) ? v.map(untable) : v && typeof v === "object" ? (Array.isArray(v.cols) && Array.isArray(v.rows) && Object.keys(v).every((k) => k === "cols" || k === "rows" || k === "rows_left_out")
  ? v.rows.map((r) => Object.fromEntries(v.cols.map((c, i) => [c, untable(r[i])]).filter(([, x]) => x !== null))) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, untable(x)]))) : v);
const round = (v) => (typeof v === "number" ? to4(v) : Array.isArray(v) ? v.map(round) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== null).map(([k, x]) => [k, round(x)])) : v);
/** 4 significant figures, worked out a second way, so the check does not lean on the code it checks. */
const to4 = (x) => (Number.isInteger(x) ? x : Number(x.toExponential(3)));
const WARNISH = /warn|caveat|error|fail|leak|repaint|not_found|left_out|did_not_load|notes?$/i;

const shared = { off: cacheSim(), on: cacheSim() }; // the three sessions one after the other, as three new conversations inside the cache's life
const all = [...sessions, { name: "all three in one conversation", turns: sessions.flatMap((s) => s.turns) }];
const table = {};
for (const s of all) {
  // (1) token saving off: byte-identical to the recording of the code before this feature
  if (s.requests) for (const [name, w] of Object.entries(WIRES)) {
    const turns = shaped(w, s.turns);
    for (const n of points(turns)) {
      const r = await capture(w, prompt.SYSTEM, prompt.TOOLS, turns.slice(0, n)), want = base[s.name + "/" + name + "/" + n];
      ok(want && want.sha === sha(r.body) && want.len === r.body.length, "off is not byte-identical: " + s.name + "/" + name + "/" + n + " (" + r.body.length + " chars, was " + want?.len + ")");
    }
  }
  if (!lean) continue;
  // (2) every compact result against the full one
  const st = { seen: new Set(), id: 0 }, earlier = new Set();
  for (const t of s.turns) if (t.role === "tool") for (const r of t.results) {
    st.id++;
    const c = lean.compact(r.content, st);
    let full; try { full = JSON.parse(r.content); } catch { ok(c === r.content, "text that is not JSON was changed: " + r.name); continue; }
    if (typeof full !== "object" || full === null) continue;
    const got = JSON.parse(c), where = s.name + " result " + st.id + " " + r.name;
    ok(!c.includes("_left_out\":\"Rows") && !c.includes("values_left_out"), where + ": a fixture table was cut; extend the checks to cover it");
    const a = numbers(full).map(to4).sort((x, y) => x - y), b = numbers(got).sort((x, y) => x - y);
    ok(a.length === b.length && a.every((x, i) => x === b[i]), where + ": the numbers differ from the full values at 4 significant figures (" + a.length + " full, " + b.length + " compact)");
    const have = new Set(strings(got).map(([, v]) => v)), cols = new Set(JSON.stringify(got).match(/"cols":\[[^\]]*\]/g)?.flatMap((x) => JSON.parse("{" + x + "}").cols) ?? []);
    for (const [k, v] of strings(full)) ok(have.has(v) || (["reading", "method", "drawn"].includes(k) && earlier.has(v) && have.has("(as before)")), where + ": text was dropped under " + k + ": " + v.slice(0, 80));
    for (const k of Object.keys(full)) ok(k in got || cols.has(k), where + ": key dropped: " + k);
    // warnings, caveats, errors and anything that did not pass: equal as data, not only as text
    const A = round(full), B = untable(got), failing = (v, out = []) => { if (Array.isArray(v)) v.forEach((x) => failing(x, out)); else if (v && typeof v === "object") { if (v.status === "fail" || v.status === "warn" || "error" in v) out.push(JSON.stringify(v)); Object.entries(v).forEach(([k, x]) => { if (WARNISH.test(k)) out.push(k + "=" + JSON.stringify(x)); failing(x, out); }); } return out; };
    const fa = failing(A).sort(), fb = failing(B).map((x) => x.replace(/"\(as before\)"/g, "")).sort();
    ok(fa.length === fb.length && fa.every((x, i) => x === fb[i] || fb[i] === x.replace(/"reading":"[^"]*"/, '"reading":')), where + ": a warning, caveat, error or failed check differs (" + fa.length + " full, " + fb.length + " compact)");
    for (const [, v] of strings(full)) earlier.add(v);
  }
  // (3) the conversation as sent with token saving on, for every wire
  for (const [name, w] of Object.entries(WIRES)) {
    const off = zero(), on = zero(), simOff = cacheSim(), simOn = cacheSim();
    const turns = shaped(w, s.turns), viaMore = shaped(w, throughMoreTools(s.turns));
    for (const n of points(turns)) { const r = await capture(w, prompt.SYSTEM, prompt.TOOLS, turns.slice(0, n)); add(off, parts(w.kind, r.body)); if (w.kind === "anthropic") simOff.request(r.body); if (name === "claude" && s.requests) shared.off.request(r.body); }
    let prev = null, rewrites = 0;
    for (const n of points(viaMore)) {
      const sent = lean.leanTurns(viaMore.slice(0, n), w.kind), r = await capture(w, prompt.leanSystem(PIN.short), prompt.LEAN_TOOLS, sent.turns, { cache: true, marks: sent.marks });
      add(on, parts(w.kind, r.body));
      const j = JSON.parse(r.body), msgs = (j.messages ?? j.contents).map((m) => JSON.stringify(m, (k, v) => (k === "cache_control" ? undefined : v))), fixed = JSON.stringify([j.system ?? j.systemInstruction ?? j.messages[0], j.tools]);
      if (name === "claude" && s.requests) shared.on.request(r.body);
      if (w.kind === "anthropic") { simOn.request(r.body); ok((JSON.stringify(j).match(/"cache_control"/g) ?? []).length <= 4, s.name + "/" + name + ": more than 4 cache marks"); }
      if (prev) {
        ok(prev.fixed === fixed, s.name + "/" + name + "/" + n + ": the manual or the tools changed inside a conversation");
        const first = prev.msgs.findIndex((m, i) => m !== msgs[i]);
        if (first >= 0) {
          rewrites++;
          // nothing Claude thought may sit after a message that was rewritten
          ok(!msgs.slice(first).some((m) => /"type":"(redacted_)?thinking"/.test(m)), s.name + "/" + name + "/" + n + ": an earlier message changed under a thinking block");
        }
        if (w.kind === "anthropic" && !w.plain) ok(first < 0, s.name + "/" + name + "/" + n + ": a conversation with thinking must be append-only");
      }
      // every shortened result names its number, and that number gives the full result back
      for (const t of sent.turns) if (t.role === "tool") for (const x of t.results) { const m = /^\[result (\d+), shortened\]/.exec(x.content); if (m) { const full = lean.resultById(viaMore.slice(0, n), Number(m[1])); ok(full && full.name === x.name && full.content.length > x.content.length, s.name + ": shortened result " + m[1] + " cannot be read back"); } }
      prev = { msgs, fixed };
    }
    table[s.name + "|" + name] = { off, on, rewrites, ...(w.kind === "anthropic" ? { simOff: simOff.sum, simOn: simOn.sum } : {}) };
  }
  // (4) what a shortened result keeps: the verdict, every check that did not pass, every warning
  const sent = lean.leanTurns([...s.turns, ...Array.from({ length: lean.KEEP + lean.STEP }, (_, i) => ({ role: "tool", results: [{ id: "pad" + i, name: "replay", content: "ok" }] }))], "openai").turns;
  let id = 0; const st2 = { seen: new Set(), id: 0 };
  s.turns.forEach((t, i) => { if (t.role === "tool") t.results.forEach((r, k) => {
    id++; st2.id = id; const c = r.name === "read_result" || r.isError ? r.content : lean.compact(r.content, st2), x = sent[i].results[k].content;
    if (!x.startsWith("[result ")) { ok(x === c, s.name + " result " + id + ": an unshortened result changed"); return; }
    let j = null; try { j = untable(JSON.parse(c)); } catch { /* text */ }
    for (const g of (Array.isArray(j?.gates) ? j.gates : [])) if (g.status !== "pass" && g.status !== "skip") ok(x.includes(g.gate + " " + g.status), s.name + " result " + id + ": the shortened gauntlet lost " + g.gate);
    for (const key of ["warnings", "caveats", "caveat"]) for (const wtxt of [j?.[key]].flat().filter((y) => typeof y === "string")) ok(x.includes(wtxt), s.name + " result " + id + ": the shortened result lost a " + key);
    for (const key of ["headline", "status", "summary"]) if (typeof j?.[key] === "string") ok(x.includes(j[key]), s.name + " result " + id + ": the shortened result lost its " + key);
    const known = c + " " + id; for (const num of x.match(/-?\d+(\.\d+)?/g) ?? []) ok(known.includes(num), s.name + " result " + id + ": the shortened result shows " + num + ", which is not in the result");
  }); });
}
if (lean) {
  // a table longer than the limit: what is shown is still exact, and it says how to get the rest
  const rows = Array.from({ length: 150 }, (_, i) => ({ trade: i + 1, r: Math.sin(i) * 3.14159265, note: i === 77 ? "warning: gap" : "ok" })), stT = { seen: new Set(), id: 7 };
  const c = JSON.parse(lean.compact(JSON.stringify({ rows, bars: rows.map((x) => x.r) }), stT));
  ok(c.rows.rows.length === 50 && /read_result 7/.test(c.rows.rows_left_out) && c.rows.rows.every((r) => r[1] === to4(rows[r[0] - 1].r)), "a long table is not cut correctly");
  ok(c.bars.first.length === 40 && c.bars.last.length === 10 && /read_result 7/.test(c.bars.values_left_out), "a long list of numbers is not cut correctly");
  ok(lean.sig4(0.9798098235310444) === 0.9798 && lean.sig4(265079) === 265079 && lean.sig4(-0.000123456) === -0.0001235 && lean.sig4(104686.12) === 104700, "sig4");
  // Claude: a step that would rewrite results under thinking is skipped; without thinking it is taken
  const long = all[all.length - 1].turns;
  ok(lean.shortenFrom(shape.anthropic(long), "anthropic") === 0 && lean.shortenFrom(long, "anthropic") > 0 && lean.shortenFrom(long, "openai") > 0, "shortenFrom and thinking");
  // the short manual: same text as the full one, minus the lifted pages, plus the notes
  const S = prompt.SYSTEM, Ls = prompt.leanSystem(false);
  for (const p of prompt.PAGES) ok(S.includes(p.body) && !Ls.includes(p.body.slice(0, 200)), "page " + p.id + " is not lifted verbatim");
  ok(prompt.PAGES.length === 3 && prompt.leanSystem(true).startsWith(Ls) && Ls.length < S.length, "lean manual");
  ok(prompt.LEAN_TOOLS.every((t) => { const f = prompt.TOOLS.find((x) => x.name === t.name); return !f || (JSON.stringify(Object.keys(f.schema.properties)) === JSON.stringify(Object.keys(t.schema.properties)) && JSON.stringify(f.schema.required) === JSON.stringify(t.schema.required) && Object.entries(f.schema.properties).every(([k, v]) => JSON.stringify(v.enum) === JSON.stringify(t.schema.properties[k].enum))); }), "a tightened tool changed its arguments");
  ok(prompt.TOOLS.every((t) => (t.name in prompt.RARE) !== prompt.LEAN_TOOLS.some((x) => x.name === t.name)) && Object.keys(prompt.RARE).every((n) => prompt.describeRare(n)), "every tool is either sent or behind more_tools");
}

// ---- the table ----
const pct = (a, b) => (a ? ((b - a) / a * 100).toFixed(1) + "%" : "–"), n = (x) => Math.round(x).toLocaleString("en-US"), tok = (c) => n(c / 4);
const pad = (s, w) => String(s).padStart(w), row = (c) => c.map((x, i) => (i ? pad(x, 14) : String(x).padEnd(38))).join("");
if (lean) {
  console.log("\nTOKENS SENT, CUMULATIVE OVER EACH SESSION. Estimates: characters of the request body / 4.");
  console.log("Wire: OpenAI-compatible (the one recorded in the browser). Off = before, On = token saving with short answers.\n");
  const grand = { off: zero(), on: zero() };
  for (const s of all) {
    const t = table[s.name + "|custom"];
    console.log(s.name + ": " + t.off.requests + " requests off, " + t.on.requests + " on" + (t.on.requests > t.off.requests ? " (the extra ones ask more_tools what a rare tool takes)" : "") + (t.rewrites ? "; " + t.rewrites + " request(s) rewrote older results" : ""));
    console.log(row(["  part", "chars off", "chars on", "tokens off", "tokens on", "change"]));
    for (const k of PARTS) console.log(row(["  " + LABEL[k], n(t.off[k]), n(t.on[k]), tok(t.off[k]), tok(t.on[k]), pct(t.off[k], t.on[k])]));
    if (s.requests) for (const k of PARTS) { grand.off[k] += t.off[k]; grand.on[k] += t.on[k]; }
    if (flag("detail")) console.log("  per request, first and last: system " + n(prompt.SYSTEM.length) + " -> " + n(prompt.leanSystem(true).length) + " chars; tools " + n(t.off.tools / t.off.requests) + " -> " + n(t.on.tools / t.on.requests) + " chars");
    console.log("");
  }
  console.log("the three sessions together");
  console.log(row(["  part", "chars off", "chars on", "tokens off", "tokens on", "change"]));
  for (const k of PARTS) console.log(row(["  " + LABEL[k], n(grand.off[k]), n(grand.on[k]), tok(grand.off[k]), tok(grand.on[k]), pct(grand.off[k], grand.on[k])]));
  console.log("\nPER REQUEST, fixed part: system prompt " + tok(prompt.SYSTEM.length) + " -> " + tok(prompt.leanSystem(true).length) + " tokens (" + pct(prompt.SYSTEM.length, prompt.leanSystem(true).length) + "), without short answers " + tok(prompt.leanSystem(false).length)
    + "; tool definitions " + tok(table[all[0].name + "|custom"].off.tools / table[all[0].name + "|custom"].off.requests) + " -> " + tok(table[all[0].name + "|custom"].on.tools / table[all[0].name + "|custom"].on.requests) + " tokens (" + pct(table[all[0].name + "|custom"].off.tools / table[all[0].name + "|custom"].off.requests, table[all[0].name + "|custom"].on.tools / table[all[0].name + "|custom"].on.requests) + ")");
  console.log("\nOTHER WIRES, total tokens sent over the three sessions (estimate)");
  for (const name of Object.keys(WIRES)) { const a = sessions.reduce((x, s) => x + table[s.name + "|" + name].off.total, 0), b = sessions.reduce((x, s) => x + table[s.name + "|" + name].on.total, 0); console.log(row(["  " + name, tok(a), tok(b), pct(a, b)])); }
  console.log("\nCLAUDE PROMPT CACHE, SIMULATED (not measured: needs a live key). Each session on its own, cache never expiring inside it.");
  console.log("Billed input in full-price token equivalents: read x0.1, write x1.25, the rest x1. Off already uses Claude's automatic cache.");
  console.log(row(["  session / wire", "sent off", "billed off", "sent on", "billed on", "change"]));
  for (const s of all) for (const name of ["claude", "claude-plain"]) { const t = table[s.name + "|" + name]; console.log(row(["  " + s.name.slice(0, 22) + " / " + name, tok(t.off.total), tok(billed(t.simOff)), tok(t.on.total), tok(billed(t.simOn)), pct(billed(t.simOff), billed(t.simOn))])); }
  console.log(row(["  three new conversations in a row / claude", "", tok(billed(shared.off.sum)), "", tok(billed(shared.on.sum)), pct(billed(shared.off.sum), billed(shared.on.sum))]));
  console.log("  (in the last row the manual and tools are read from the cache by the second and third conversation only when token saving marks them)");
}
console.log("\n" + (bad ? bad + " of " + checked + " checks FAILED" : checked + " checks passed") + (lean ? "" : " (lib/playground/lean.ts is missing: only the off snapshot was checked)"));
process.exit(bad ? 1 : 0);
