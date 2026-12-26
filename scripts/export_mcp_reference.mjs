// Export the read-only reference the hosted MCP endpoint (app/mcp/route.ts) serves: the harness guide, the skills
// and the catalogue of the local server's tools. Re-run after the library's guide, skills or tools change:
//
//     node scripts/export_mcp_reference.mjs [path/to/edgekit]      # default: ../edgekit
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const docs = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const lib = resolve(process.argv[2] ?? join(docs, "..", "edgekit"));
const bin = join(lib, ".venv", "bin", "edgekit-mcp");
const tmp = mkdtempSync(join(tmpdir(), "edgekit-ref-"));
const ws = join(tmp, ".edgekit");
const run = (...a) => execFileSync(bin, [...a, "--workspace", ws], { cwd: tmp, encoding: "utf8", maxBuffer: 64e6 });
const clean = (s) => s.split("/private" + ws).join("./.edgekit").split(ws).join("./.edgekit").split("/private" + tmp).join(".").split(tmp).join(".");
try {
  const topics = ["start", "loop", "rules", "calling", "stages", "skills", "interface", "reading", "craft", "tools", "tokens", "ml"];
  const guide = {};
  for (const t of topics) guide[t] = clean(run("call", "guide", JSON.stringify({ topic: t }))).trim();
  const tools = JSON.parse(execFileSync(bin, ["tools", "--json"], { cwd: tmp, encoding: "utf8", maxBuffer: 64e6 })).map((t) => ({ name: t.name, description: t.description, arguments: Object.entries(t.inputSchema?.properties ?? {}).filter(([k]) => !["detail", "fields"].includes(k)).map(([k, v]) => ({ name: k, type: v.type ?? "any", required: (t.inputSchema.required ?? []).includes(k), description: v.description ?? "" })) }));
  const sk = JSON.parse(readFileSync(join(lib, "src", "edgekit", "mcp", "skills.json"), "utf8"));
  const version = readFileSync(join(lib, "pyproject.toml"), "utf8").match(/^version = "([^"]+)"/m)[1];
  const body = { source: "Written by scripts/export_mcp_reference.mjs from the edgekit library. Do not edit by hand.", version, guide, skills: sk.skills, tools };
  const text = JSON.stringify(body);
  if (/\/Users\/|\/private\/|\/tmp\/|\/var\/folders/.test(text)) throw new Error("a local path leaked into the export");
  writeFileSync(join(docs, "lib", "mcp-reference.json"), text + "\n");
  console.log("guide topics", topics.length, "skills", sk.skills.length, "tools", tools.length, "bytes", text.length);
} finally { rmSync(tmp, { recursive: true, force: true }); }
