import ref from "@/lib/mcp-reference.json";

// The hosted edgekit MCP endpoint (Streamable HTTP, stateless, no sign-in). It is the read-only reference half of the
// harness: the research guide, the skills and the catalogue of the local server's tools. Backtests need the person's
// own data and a workspace on disk, so those run in the local server (edgekit-mcp) or in the browser playground;
// the install tool says how. Nothing a caller sends is stored.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };
const R = ref as { version: string; guide: Record<string, string>; skills: { id: string; title: string; when: string; body: string }[]; tools: { name: string; description: string; arguments: { name: string; type: string; required: boolean; description: string }[] }[] };

const VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type, accept, authorization, mcp-session-id, mcp-protocol-version", "access-control-max-age": "86400" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...CORS } });

const INSTALL = `# Run the full edgekit harness on your own machine
The hosted endpoint you are talking to is the reference: guide, skills and the tool catalogue. Backtests, the gauntlet,
books and machine learning run locally, on your data, in a workspace on your disk.

pip install "edgekit[mcp] @ git+https://github.com/Atul-Ranjan12/edgekit"
claude mcp add edgekit -- edgekit-mcp serve --workspace ./.edgekit

Any MCP client works: the command is  edgekit-mcp serve  (stdio). The Claude Code plugin in the repository's
claude-plugin folder adds /edgekit:mission. No code needed: the same harness runs in the browser at
https://www.edgekit.pro/playground . Guide: https://www.edgekit.pro/docs/guides/claude-code
Library version ${R.version}, ${R.tools.length} local tools.`;

const TOOLS = [
  { name: "guide", title: "Research guide", description: "How to develop and validate a trading strategy with the edgekit harness: the mission loop, the rules that are never bent, the strategy file contract, how to read results, and the craft. Start with topic start.", inputSchema: { type: "object", properties: { topic: { type: "string", enum: Object.keys(R.guide), description: "Which part. Default start." } }, additionalProperties: false } },
  { name: "list_skills", title: "List skills", description: "The index of skills: short expert procedures for kinds of quant work (pre-registering a hypothesis, diagnosing an overfit backtest, reading a failed gauntlet, sizing, building a book), each with when to use it.", inputSchema: { type: "object", properties: {}, additionalProperties: false } },
  { name: "use_skill", title: "Load a skill", description: "Load one skill by id from list_skills: the numbered procedure for that kind of quant work.", inputSchema: { type: "object", properties: { id: { type: "string", description: "A skill id from list_skills." } }, required: ["id"], additionalProperties: false } },
  { name: "list_local_tools", title: "List the local server's tools", description: "The catalogue of tools the local edgekit-mcp server provides (backtest, gauntlet, sweeps, books, account rules, machine learning, sealed data), one line each. Optional query filters by words.", inputSchema: { type: "object", properties: { query: { type: "string", description: "Words to look for in tool names and descriptions." } }, additionalProperties: false } },
  { name: "describe_local_tool", title: "Describe a local tool", description: "One local tool's description and arguments, by name from list_local_tools.", inputSchema: { type: "object", properties: { name: { type: "string" } }, required: ["name"], additionalProperties: false } },
  { name: "install", title: "Install the full harness", description: "How to install and connect the full edgekit harness locally, where backtests and tests actually run.", inputSchema: { type: "object", properties: {}, additionalProperties: false } },
].map((t) => ({ ...t, annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } }));

const text = (s: string, isError = false) => ({ content: [{ type: "text", text: s }], isError });
const str = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 200) : "");

function call(name: string, a: Record<string, unknown>) {
  if (name === "guide") {
    const t = str(a.topic) || "start";
    return R.guide[t] ? text(R.guide[t]) : text("No such topic. Topics: " + Object.keys(R.guide).join(", ") + ".", true);
  }
  if (name === "list_skills") return text(R.skills.map((s) => s.id + ": " + s.title + " (use when: " + s.when + ")").join("\n"));
  if (name === "use_skill") {
    const s = R.skills.find((x) => x.id === str(a.id));
    return s ? text("# " + s.title + "\nUse when: " + s.when + "\n\n" + s.body) : text("No such skill. Ids: " + R.skills.map((x) => x.id).join(", ") + ".", true);
  }
  if (name === "list_local_tools") {
    const words = str(a.query).toLowerCase().split(/\s+/).filter(Boolean);
    const hit = R.tools.filter((t) => words.every((w) => (t.name + " " + t.description).toLowerCase().includes(w)));
    return text((hit.length ? hit.map((t) => t.name + ": " + t.description).join("\n") : "Nothing matches.") + "\n\nThese run in the local server. Call install for how to set it up.");
  }
  if (name === "describe_local_tool") {
    const t = R.tools.find((x) => x.name === str(a.name));
    if (!t) return text("No such tool. Call list_local_tools.", true);
    return text(t.name + "\n" + t.description + "\n\nArguments:\n" + (t.arguments.length ? t.arguments.map((x) => "- " + x.name + " (" + x.type + (x.required ? ", required" : "") + "): " + x.description).join("\n") : "none") + "\n\nThis tool runs in the local server. Call install for how to set it up.");
  }
  if (name === "install") return text(INSTALL);
  return null;
}

function handle(m: Rpc) {
  const id = m.id ?? null;
  const ok = (result: unknown) => ({ jsonrpc: "2.0", id, result });
  const err = (code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });
  if (m.jsonrpc !== "2.0" || typeof m.method !== "string") return err(-32600, "Invalid request");
  if (m.id === undefined) return null;
  const p = m.params ?? {};
  switch (m.method) {
    case "initialize": {
      const want = str(p.protocolVersion);
      return ok({ protocolVersion: VERSIONS.includes(want) ? want : VERSIONS[0], capabilities: { tools: { listChanged: false } }, serverInfo: { name: "edgekit", title: "edgekit", version: R.version, websiteUrl: "https://www.edgekit.pro" },
        instructions: "edgekit is an open-source harness for building, testing and validating trading strategies honestly. This hosted endpoint is its reference: call guide first, then list_skills and use_skill for procedures. Backtests and tests run in the local server or the browser playground; call install for how. It tests trading rules and gives no investment advice." });
    }
    case "ping": return ok({});
    case "tools/list": return ok({ tools: TOOLS });
    case "tools/call": {
      const r = call(str(p.name), (p.arguments && typeof p.arguments === "object" ? p.arguments : {}) as Record<string, unknown>);
      return r ? ok(r) : err(-32602, "Unknown tool: " + str(p.name));
    }
    case "resources/list": return ok({ resources: [] });
    case "prompts/list": return ok({ prompts: [] });
    default: return err(-32601, "Method not found: " + m.method.slice(0, 80));
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 100_000) return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Request too large" } }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
  }
  if (Array.isArray(body)) {
    if (!body.length || body.length > 50) return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid batch" } }, 400);
    const out = body.map((m) => handle((m ?? {}) as Rpc)).filter(Boolean);
    return out.length ? json(out) : new Response(null, { status: 202, headers: CORS });
  }
  const out = handle((body ?? {}) as Rpc);
  return out ? json(out) : new Response(null, { status: 202, headers: CORS });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

// No server-initiated stream: the endpoint is request and response only.
export function GET() {
  return new Response("edgekit MCP endpoint. POST JSON-RPC here (Streamable HTTP). Guide: https://www.edgekit.pro/docs/guides/claude-code\n", { status: 405, headers: { allow: "POST, OPTIONS", "content-type": "text/plain; charset=utf-8", ...CORS } });
}
