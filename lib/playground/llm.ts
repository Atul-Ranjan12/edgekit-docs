import Anthropic from "@anthropic-ai/sdk";
import type { ToolCall, Turn } from "./types";

// One interface over three wire formats. Requests go straight from this browser to the provider;
// there is no edgekit server in between.
export type ToolDef = { name: string; description: string; schema: { type: "object"; properties: Record<string, object>; required: string[] } };
export type Model = { id: string; label: string; maxOutput?: number; adaptive?: boolean; effort?: boolean };
export type ProviderId = "anthropic" | "openai" | "gemini" | "openrouter" | "xai" | "groq" | "deepseek" | "mistral" | "custom";
type Kind = "anthropic" | "openai" | "gemini";

export const PROVIDERS: Record<ProviderId, { label: string; kind: Kind; base: string; keyUrl?: string; hint: string }> = {
  anthropic: { label: "Claude", kind: "anthropic", base: "https://api.anthropic.com", keyUrl: "https://platform.claude.com/settings/keys", hint: "sk-ant-…" },
  openai: { label: "OpenAI", kind: "openai", base: "https://api.openai.com/v1", keyUrl: "https://platform.openai.com/api-keys", hint: "sk-…" },
  gemini: { label: "Gemini", kind: "gemini", base: "https://generativelanguage.googleapis.com/v1beta", keyUrl: "https://aistudio.google.com/apikey", hint: "AIza…" },
  openrouter: { label: "OpenRouter", kind: "openai", base: "https://openrouter.ai/api/v1", keyUrl: "https://openrouter.ai/keys", hint: "sk-or-…" },
  xai: { label: "xAI", kind: "openai", base: "https://api.x.ai/v1", keyUrl: "https://console.x.ai", hint: "xai-…" },
  groq: { label: "Groq", kind: "openai", base: "https://api.groq.com/openai/v1", keyUrl: "https://console.groq.com/keys", hint: "gsk_…" },
  deepseek: { label: "DeepSeek", kind: "openai", base: "https://api.deepseek.com/v1", keyUrl: "https://platform.deepseek.com/api_keys", hint: "sk-…" },
  mistral: { label: "Mistral", kind: "openai", base: "https://api.mistral.ai/v1", keyUrl: "https://console.mistral.ai/api-keys", hint: "key" },
  custom: { label: "Ollama or other", kind: "openai", base: "http://localhost:11434/v1", hint: "optional" },
};

export type Conn = { provider: ProviderId; key: string; base?: string; model: string };
export type StreamHooks = { onText: (t: string) => void; onStatus: (s: string) => void; onToolInput: (name: string, partialJson: string) => void };
/** Tokens as the provider counted them. input includes what was read from and written to its prompt cache. estimated: the provider sent no count, so this is characters divided by 4. */
export type Usage = { input: number; output: number; cacheRead?: number; cacheWrite?: number; estimated?: boolean };
export type Reply = { text: string; calls: ToolCall[]; raw: { provider: string; model: string; content: unknown }; usage: Usage; stop: "done" | "tools" | "length" | "refused" };
/** Token saving. cache: mark the fixed start of the request for the provider's prompt cache. marks: turns after which the conversation so far is worth caching too. Leaving it out sends the request exactly as before. */
export type WireOpt = { cache?: boolean; marks?: number[] };

const baseOf = (c: { provider: ProviderId; base?: string }) => (c.provider === "custom" && c.base ? c.base.replace(/\/+$/, "") : PROVIDERS[c.provider].base);
const claude = (key: string) => new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true }); // the user's own key, in the user's own browser

async function failure(r: Response, who: string): Promise<Error> {
  let detail = "";
  try {
    const j = await r.json();
    detail = (Array.isArray(j) ? j[0] : j)?.error?.message ?? j?.message ?? "";
  } catch { /* not JSON */ }
  if (r.status === 401 || r.status === 403) return new Error(`${who} rejected the API key. ${detail}`.trim());
  if (r.status === 429) return new Error(`${who} is rate limiting or out of credit. ${detail}`.trim());
  return new Error(`${who} returned ${r.status}. ${detail}`.trim());
}

function claudeError(e: unknown): unknown {
  if (e instanceof Anthropic.APIUserAbortError) return e;
  if (e instanceof Anthropic.AuthenticationError) return new Error("Claude rejected the API key.");
  if (e instanceof Anthropic.RateLimitError) return new Error("Claude is rate limiting this key. Wait a moment and try again.");
  if (e instanceof Anthropic.APIConnectionError) return new Error("Could not reach the Claude API. Check your connection.");
  if (e instanceof Anthropic.APIError) {
    const body = e.error as { error?: { message?: string } } | undefined;
    return new Error(`Claude returned ${e.status}. ${body?.error?.message ?? e.message}`);
  }
  return e;
}

/** The provider's live model list, so nothing here goes stale. Also the cheapest way to check a key. */
export async function listModels(c: Omit<Conn, "model">): Promise<Model[]> {
  const p = PROVIDERS[c.provider];
  if (p.kind === "anthropic") {
    try {
      const out: Model[] = [];
      for await (const m of claude(c.key).models.list()) {
        out.push({
          id: m.id, label: m.display_name, maxOutput: m.max_tokens ?? undefined,
          adaptive: m.capabilities?.thinking?.types?.adaptive?.supported, effort: m.capabilities?.effort?.supported,
        });
      }
      return out;
    } catch (e) { throw claudeError(e); }
  }
  if (p.kind === "gemini") {
    const r = await fetch(`${p.base}/models?pageSize=200`, { headers: { "x-goog-api-key": c.key } });
    if (!r.ok) throw await failure(r, p.label);
    const j: { models?: { name: string; displayName?: string; supportedGenerationMethods?: string[]; outputTokenLimit?: number }[] } = await r.json();
    return (j.models ?? []).filter((m) => m.supportedGenerationMethods?.includes("generateContent") && !/embed|image|tts|aqa|audio|robotics/i.test(m.name))
      .map((m) => ({ id: m.name.replace("models/", ""), label: m.displayName ?? m.name, maxOutput: m.outputTokenLimit })).reverse();
  }
  const r = await fetch(`${baseOf(c)}/models`, { headers: c.key ? { authorization: `Bearer ${c.key}` } : {} });
  if (!r.ok) throw await failure(r, p.label);
  const j: { data?: { id: string; name?: string; created?: number }[] } = await r.json();
  return (j.data ?? []).filter((m) => !/embed|whisper|tts|dall-e|moderation|image|audio|realtime|transcribe|sora|babbage|davinci|guard/i.test(m.id))
    .sort((a, b) => (b.created ?? 0) - (a.created ?? 0)).map((m) => ({ id: m.id, label: m.name ?? m.id }));
}

export function defaultModel(p: ProviderId, models: Model[]): string {
  const want: Partial<Record<ProviderId, RegExp[]>> = {
    anthropic: [/^claude-opus-5-6$/, /^claude-opus/, /^claude-sonnet/],
    openai: [/^gpt-[\d.]+$/, /^gpt-/],
    gemini: [/^gemini-[\d.]+-pro/, /pro/],
    openrouter: [/^anthropic\/claude-opus/, /^openai\/gpt/],
  };
  for (const re of want[p] ?? []) {
    const m = models.find((x) => re.test(x.id));
    if (m) return m.id;
  }
  return models[0]?.id ?? "";
}

async function* sse(r: Response): AsyncGenerator<string> {
  const rd = r.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  for (;;) {
    const { done, value } = await rd.read();
    buf += value ?? "";
    const lines = buf.split(/\r?\n/);
    buf = done ? "" : lines.pop()!;
    for (const x of lines) if (x.startsWith("data:")) yield x.slice(5).trim();
    if (done) return;
  }
}

const userText = (t: Extract<Turn, { role: "user" }>) => (t.context ? `${t.context}\n\n${t.text}` : t.text);
/** A turn's native content can only be replayed to the provider that wrote it. */
const native = <T>(t: Turn, provider: string) => (t.role === "assistant" && t.raw?.provider === provider ? (t.raw.content as T) : null);

function parseInput(s: string): Record<string, unknown> {
  try {
    const v = JSON.parse(s || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : { INVALID_JSON: s };
  } catch { return { INVALID_JSON: s }; }
}

// Conversations whose saved thinking no longer matches what comes before it. Claude ties each thinking block to the
// system prompt, tools and messages that preceded it, so a conversation saved before this page was updated (new tools,
// new instructions) is rejected with a 400 when it is continued. For those the API is asked to drop the old thinking.
const dropThinking = new Set<string>();
const convKey = (turns: Turn[]) => { const t = turns.find((x) => x.role === "user"); return t && t.role === "user" ? t.text.slice(0, 200) : ""; };
const boundElsewhere = (e: unknown) => e instanceof Anthropic.APIError && e.status === 400 && /bound to a different conversation/i.test(JSON.stringify(e.error ?? "") + e.message);

async function viaClaude(c: Conn, m: Model | undefined, system: string, tools: ToolDef[], turns: Turn[], h: StreamHooks, signal: AbortSignal, o?: WireOpt): Promise<Reply> {
  const key = convKey(turns);
  try { return await askClaude(c, m, system, tools, turns, h, signal, dropThinking.has(key), o); }
  catch (e) {
    if (!boundElsewhere(e) || dropThinking.has(key)) throw claudeError(e);
    dropThinking.add(key);
    try { return await askClaude(c, m, system, tools, turns, h, signal, true, o); } catch (e2) { throw claudeError(e2); }
  }
}

const EPHEMERAL = { type: "ephemeral" as const };

async function askClaude(c: Conn, m: Model | undefined, system: string, tools: ToolDef[], turns: Turn[], h: StreamHooks, signal: AbortSignal, drop: boolean, o?: WireOpt): Promise<Reply> {
  const messages: Anthropic.MessageParam[] = turns.map((t): Anthropic.MessageParam => {
    if (t.role === "user") return { role: "user", content: userText(t) };
    if (t.role === "tool") {
      return { role: "user", content: t.results.map((r) => ({ type: "tool_result" as const, tool_use_id: safeId(r.id), content: r.content, is_error: r.isError })) };
    }
    return {
      role: "assistant",
      content: native<Anthropic.ContentBlockParam[]>(t, "anthropic") ?? [
        ...(t.text ? [{ type: "text" as const, text: t.text }] : []),
        ...t.calls.map((x) => ({ type: "tool_use" as const, id: safeId(x.id), name: x.name, input: x.input })),
      ],
    };
  });
  // Token saving: two more cache marks beside the automatic one that follows the end of the conversation. One closes the
  // tools and the manual, so a new conversation starts from the cache; the others close the turns whose results were
  // shortened, so the request after a shortening still reads everything before it from the cache. Four marks is the limit.
  if (o?.cache) for (const i of (o.marks ?? []).slice(-2)) {
    const last = messages[i]?.content;
    if (Array.isArray(last) && last.length) (last[last.length - 1] as { cache_control?: typeof EPHEMERAL }).cache_control = EPHEMERAL;
  }
  {
    const body = {
      model: c.model, max_tokens: Math.min(64_000, m?.maxOutput ?? 64_000), system: o?.cache ? [{ type: "text" as const, text: system, cache_control: EPHEMERAL }] : system, messages,
      cache_control: { type: "ephemeral" as const },
      ...(tools.length ? { tools: tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.schema, eager_input_streaming: true })) } : {}),
      ...(m?.adaptive ? { thinking: { type: "adaptive" as const, display: "summarized" as const } } : {}),
      ...(m?.effort ? { output_config: { effort: "high" as const } } : {}),
    };
    const plain = () => claude(c.key).messages.stream(body, { signal });
    // The beta endpoint returns the same events and blocks for what this page uses, so it is read as the ordinary stream.
    const stream = drop
      ? claude(c.key).beta.messages.stream({ ...body, betas: ["thinking-binding-controls-2026-08-01"], thinking: { type: "adaptive", display: "summarized", block_binding: { prefix_mismatch_behavior: "drop_block" } } } as never, { signal }) as unknown as ReturnType<typeof plain>
      : plain();
    let tool = "", json = "";
    for await (const e of stream) {
      if (e.type === "content_block_start") {
        tool = e.content_block.type === "tool_use" ? e.content_block.name : "";
        json = "";
        h.onStatus(e.content_block.type === "thinking" ? "Thinking" : tool ? "Writing" : "");
      } else if (e.type === "content_block_delta") {
        if (e.delta.type === "text_delta") h.onText(e.delta.text);
        if (e.delta.type === "input_json_delta") h.onToolInput(tool, (json += e.delta.partial_json));
      }
    }
    const msg = await stream.finalMessage();
    const calls = msg.content.flatMap((b) => (b.type === "tool_use" ? [{ id: b.id, name: b.name, input: (b.input ?? {}) as Record<string, unknown> }] : []));
    return {
      text: msg.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n\n"), calls,
      raw: { provider: "anthropic", model: c.model, content: msg.content },
      usage: { input: msg.usage.input_tokens + (msg.usage.cache_read_input_tokens ?? 0) + (msg.usage.cache_creation_input_tokens ?? 0), output: msg.usage.output_tokens,
        cacheRead: msg.usage.cache_read_input_tokens ?? 0, cacheWrite: msg.usage.cache_creation_input_tokens ?? 0 },
      stop: msg.stop_reason === "tool_use" ? "tools" : msg.stop_reason === "max_tokens" ? "length" : msg.stop_reason === "refusal" ? "refused" : "done",
    };
  }
}

const safeId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, "_");

async function viaOpenAI(c: Conn, system: string, tools: ToolDef[], turns: Turn[], h: StreamHooks, signal: AbortSignal, o?: WireOpt): Promise<Reply> {
  // OpenAI, xAI, DeepSeek and Gemini cache a repeated start of a request on their own. Claude behind OpenRouter has to be asked.
  const mark = !!o?.cache && c.provider === "openrouter" && /^~?anthropic\//.test(c.model);
  const messages: object[] = [{ role: "system", content: mark ? [{ type: "text", text: system, cache_control: EPHEMERAL }] : system }];
  for (const t of turns) {
    if (t.role === "user") messages.push({ role: "user", content: userText(t) });
    else if (t.role === "tool") t.results.forEach((r) => messages.push({ role: "tool", tool_call_id: r.id, content: r.content }));
    else messages.push({
      role: "assistant", content: t.text || null,
      ...(t.calls.length ? { tool_calls: t.calls.map((x) => ({ id: x.id, type: "function", function: { name: x.name, arguments: JSON.stringify(x.input) } })) } : {}),
    });
  }
  const who = PROVIDERS[c.provider].label;
  const r = await fetch(`${baseOf(c)}/chat/completions`, {
    method: "POST", signal,
    headers: { "content-type": "application/json", ...(c.key ? { authorization: `Bearer ${c.key}` } : {}) },
    body: JSON.stringify({
      model: c.model, messages, stream: true, stream_options: { include_usage: true },
      ...(mark ? { cache_control: EPHEMERAL } : {}),
      ...(tools.length ? { tools: tools.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.schema } })) } : {}),
    }),
  });
  if (!r.ok) throw await failure(r, who);
  let text = "", stop = "";
  const usage: Usage = { input: 0, output: 0 };
  const calls: { id: string; name: string; args: string }[] = [];
  for await (const d of sse(r)) {
    if (d === "[DONE]") break;
    const j = JSON.parse(d);
    if (j.error) throw new Error(`${who}: ${j.error.message ?? "the stream failed"}`);
    if (j.usage) {
      usage.input = j.usage.prompt_tokens ?? 0; usage.output = j.usage.completion_tokens ?? 0;
      const d = j.usage.prompt_tokens_details, read = d?.cached_tokens ?? j.usage.prompt_cache_hit_tokens, wrote = d?.cache_write_tokens;
      if (typeof read === "number") usage.cacheRead = read;
      if (typeof wrote === "number") usage.cacheWrite = wrote;
    }
    const ch = j.choices?.[0];
    if (!ch) continue;
    if (ch.finish_reason) stop = ch.finish_reason;
    if (ch.delta?.content) { text += ch.delta.content; h.onText(ch.delta.content); }
    else if (ch.delta?.reasoning_content || ch.delta?.reasoning) h.onStatus("Thinking");
    for (const x of ch.delta?.tool_calls ?? []) {
      const k = x.index ?? calls.length;
      const t = (calls[k] ??= { id: "", name: "", args: "" });
      if (x.id) t.id = x.id;
      if (x.function?.name) t.name += x.function.name;
      if (x.function?.arguments) t.args += x.function.arguments;
      h.onStatus("Writing");
      h.onToolInput(t.name, t.args);
    }
  }
  const done = calls.filter(Boolean).map((x, i) => ({ id: x.id || `call_${Date.now()}_${i}`, name: x.name, input: parseInput(x.args) }));
  return {
    text, calls: done, usage, raw: { provider: c.provider, model: c.model, content: null },
    stop: stop === "length" ? "length" : stop === "content_filter" ? "refused" : done.length ? "tools" : "done",
  };
}

type GPart = { text?: string; thought?: boolean; thoughtSignature?: string; functionCall?: { id?: string; name: string; args?: Record<string, unknown> } };

async function viaGemini(c: Conn, system: string, tools: ToolDef[], turns: Turn[], h: StreamHooks, signal: AbortSignal): Promise<Reply> {
  const contents = turns.map((t) => {
    if (t.role === "user") return { role: "user", parts: [{ text: userText(t) }] };
    if (t.role === "tool") {
      return { role: "user", parts: t.results.map((r) => ({
        functionResponse: { name: r.name, ...(r.id.startsWith("local_") ? {} : { id: r.id }), response: r.isError ? { error: r.content } : { result: r.content } } })) };
    }
    return { role: "model", parts: native<GPart[]>(t, "gemini") ?? [
      ...(t.text ? [{ text: t.text }] : []), ...t.calls.map((x) => ({ functionCall: { name: x.name, args: x.input } }))] };
  });
  const r = await fetch(`${PROVIDERS.gemini.base}/models/${encodeURIComponent(c.model)}:streamGenerateContent?alt=sse`, {
    method: "POST", signal, headers: { "content-type": "application/json", "x-goog-api-key": c.key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] }, contents,
      ...(tools.length ? { tools: [{ functionDeclarations: tools.map((t) => ({
        name: t.name, description: t.description, ...(Object.keys(t.schema.properties).length ? { parameters: t.schema } : {}) })) }] } : {}),
    }),
  });
  if (!r.ok) throw await failure(r, "Gemini");
  const parts: GPart[] = [];
  let stop = "";
  const usage: Usage = { input: 0, output: 0 };
  for await (const d of sse(r)) {
    const j = JSON.parse(d);
    if (j.usageMetadata) {
      usage.input = j.usageMetadata.promptTokenCount ?? 0; usage.output = (j.usageMetadata.candidatesTokenCount ?? 0) + (j.usageMetadata.thoughtsTokenCount ?? 0);
      if (typeof j.usageMetadata.cachedContentTokenCount === "number") usage.cacheRead = j.usageMetadata.cachedContentTokenCount;
    }
    if (j.promptFeedback?.blockReason) stop = "SAFETY";
    const cand = j.candidates?.[0];
    if (cand?.finishReason) stop = cand.finishReason;
    for (const p of (cand?.content?.parts ?? []) as GPart[]) {
      const last = parts[parts.length - 1];
      if (p.thought) h.onStatus("Thinking");
      else if (p.text) h.onText(p.text);
      if (p.functionCall) h.onToolInput(p.functionCall.name, JSON.stringify(p.functionCall.args ?? {}));
      if (last?.text !== undefined && p.text !== undefined && !last.thoughtSignature && !p.thoughtSignature && !!last.thought === !!p.thought) last.text += p.text;
      else parts.push({ ...p });
    }
  }
  const calls = parts.flatMap((p, i) => (p.functionCall ? [{ id: p.functionCall.id ?? `local_${Date.now()}_${i}`, name: p.functionCall.name, input: p.functionCall.args ?? {} }] : []));
  return {
    text: parts.filter((p) => p.text && !p.thought).map((p) => p.text).join(""), calls, usage,
    raw: { provider: "gemini", model: c.model, content: parts },
    stop: stop === "MAX_TOKENS" ? "length" : /SAFETY|PROHIBITED|BLOCK/.test(stop) ? "refused" : calls.length ? "tools" : "done",
  };
}

/** Characters divided by 4: what a request and its reply weigh when the provider does not say. */
function estimate(system: string, tools: ToolDef[], turns: Turn[], reply: Reply): Usage {
  let chars = system.length + (tools.length ? JSON.stringify(tools).length : 0);
  for (const t of turns) chars += t.role === "user" ? userText(t).length : t.role === "tool" ? t.results.reduce((a, r) => a + r.content.length, 0) : t.text.length + JSON.stringify(t.calls).length;
  return { input: Math.ceil(chars / 4), output: Math.ceil((reply.text.length + (reply.calls.length ? JSON.stringify(reply.calls).length : 0)) / 4), estimated: true };
}

export async function chat(c: Conn, m: Model | undefined, system: string, tools: ToolDef[], turns: Turn[], h: StreamHooks, signal: AbortSignal, o?: WireOpt): Promise<Reply> {
  const kind = PROVIDERS[c.provider].kind;
  const reply = await (kind === "anthropic" ? viaClaude(c, m, system, tools, turns, h, signal, o) : kind === "gemini" ? viaGemini(c, system, tools, turns, h, signal) : viaOpenAI(c, system, tools, turns, h, signal, o));
  return reply.usage.input || reply.usage.output ? reply : { ...reply, usage: estimate(system, tools, turns, reply) };
}
export const kindOf = (p: ProviderId) => PROVIDERS[p].kind;

/** Pull the code out of a tool call that is still streaming, so the editor can show it being written. */
export function partialString(json: string, field: string): string | null {
  const m = new RegExp(`"${field}"\\s*:\\s*"`).exec(json);
  if (!m) return null;
  let s = json.slice(m.index + m[0].length);
  const end = /(?<!\\)(?:\\\\)*"/.exec(s);
  if (end) s = s.slice(0, end.index + end[0].length - 1);
  for (let cut = 0; cut < 7; cut++) {
    try { return JSON.parse(`"${s.slice(0, s.length - cut)}"`); } catch { /* cut inside an escape */ }
  }
  return null;
}
