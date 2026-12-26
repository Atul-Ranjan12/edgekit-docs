// Export the playground's skills, knowledge shelf, method text and tool list to the edgekit MCP server.
//
// lib/playground/skills.ts and prompt.ts are the one source of truth for what the browser assistant is told.
// The MCP server (edgekit/src/edgekit/mcp) serves the same text to Claude Code and other MCP clients, so it
// reads this export and never keeps a second copy. Re-run after editing skills.ts or prompt.ts:
//
//     node scripts/export_skills.mjs [path/to/edgekit]      # default: ../edgekit
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const docs = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const lib = join(docs, "lib", "playground");
const out = join(resolve(process.argv[2] ?? join(docs, "..", "edgekit")), "src", "edgekit", "mcp", "skills.json");

const tmp = mkdtempSync(join(tmpdir(), "edgekit-skills-"));
const js = (file) => ts.transpileModule(readFileSync(join(lib, file), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, verbatimModuleSyntax: false },
}).outputText;
try {
  writeFileSync(join(tmp, "skills.mjs"), js("skills.ts"));
  writeFileSync(join(tmp, "prompt.mjs"), js("prompt.ts").replace(/from "\.\/skills"/, 'from "./skills.mjs"'));
  const { SKILLS, KNOWLEDGE } = await import(pathToFileURL(join(tmp, "skills.mjs")).href);
  const { SYSTEM, TOOLS } = await import(pathToFileURL(join(tmp, "prompt.mjs")).href);

  // The prompt is cut at its level-one headings, so the server can serve the parts that do not depend on a browser.
  const sections = {};
  for (const part of ("\n" + SYSTEM).split(/\n(?=# )/)) {
    const m = part.match(/^# (.+)\n([\s\S]*)$/);
    if (m) sections[m[1].trim()] = m[2].trim();
  }
  const need = ["The strategy interface", "Reading results", "What hard experience says", "The craft: how a strategy developer thinks", "From a decent strategy to a better book"];
  for (const k of need) if (!sections[k]) throw new Error("prompt.ts no longer has the section: " + k);
  const body = {
    source: "edgekit-docs/lib/playground/skills.ts and prompt.ts, written by scripts/export_skills.mjs. Do not edit by hand.",
    skills: SKILLS.map(({ id, title, when, body }) => ({ id, title, when, body })),
    knowledge: KNOWLEDGE,
    sections: Object.fromEntries(need.map((k) => [k, sections[k]])),
    playground_tools: TOOLS.map((t) => ({ name: t.name, description: t.description })),
  };
  writeFileSync(out, JSON.stringify(body, null, 1) + "\n");
  console.log(`${body.skills.length} skills, ${body.playground_tools.length} playground tools, ${Object.keys(body.sections).length} sections -> ${out}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
