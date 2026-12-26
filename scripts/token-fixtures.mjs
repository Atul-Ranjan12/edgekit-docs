// Records real tool results for scripts/token-bench.mjs. A mocked OpenAI-compatible endpoint (no key, nothing leaves
// this machine except the playground's own market-data requests) answers with canned tool calls; the playground runs
// the real tools on its built-in example strategy; the conversation and every request body are saved as fixtures.
//
//     npm run dev                                   # in another terminal
//     node scripts/token-fixtures.mjs               # writes scripts/fixtures/session-*.json (several minutes)
//     node scripts/token-fixtures.mjs --out /tmp/x  # somewhere else, e.g. to exercise the loop after a change
//
// Needs Playwright (PLAYWRIGHT_PATH=/path/to/playwright/index.mjs, or npm i --no-save playwright).
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = arg("base", "http://localhost:3000"), OUT = resolve(arg("out", join(root, "scripts", "fixtures"))), ONLY = arg("only", "").split(",").filter(Boolean);
const { chromium } = await import(process.env.PLAYWRIGHT_PATH ?? "playwright");
mkdirSync(OUT, { recursive: true });

const IND = 'import numpy as np\nfrom edgekit.core import lag\nfrom edgekit.indicators import sma\n\ndef indicator(bars, fast=20, slow=100):\n    """Trend gap"""\n    c = bars["close"].to_numpy(float)\n    return (sma(c, fast) - sma(c, slow)) / c\n';
const GRID = "fast=10,20,30; slow=80,100,150";
// One entry is one model reply: a list of tool calls, or a string for a plain answer.
export const SESSIONS = {
  build: {
    say: "Explain the strategy in the editor in plain words, test it properly, and tell me if it is worth trading.",
    steps: [
      [["propose_hypothesis", { name: "Moving-average cross", idea: "Go long when the 20-bar average crosses above the 100-bar average and short on the opposite cross; exit on the opposite cross.", mechanism: "Trend followers are paid for carrying the risk of long flat periods; hedgers and late chasers are on the other side.", prediction: "A low win rate with large winners, roughly 100 to 300 trades, both sides contributing.", parameters: "fast 20, slow 100, ATR 20, stop 2.5 ATR", kill_criterion: "Net expectancy at or below zero, or fewer than 60 trades." }]],
      [["run_backtest", { note: "Baseline at the defaults." }]],
      [["inspect_trades", {}]],
      [["sweep_parameter", { name: "slow", values: "60,80,100,120,150" }]],
      [["edge_confidence", {}]],
      [["run_gauntlet", {}]],
      [["monte_carlo", {}]],
      [["write_plan", { entry: "Buy when the 20-bar average closes above the 100-bar average; sell short on the opposite cross.", stop: "2.5 ATR from the entry. It does not move.", exit: "Close when the averages cross back.", avoid: "Stand aside in flat, choppy markets; that is where it bleeds." }]],
      [["conclude", { verdict: "needs more data", lesson: "A plain average cross on one market is a weak form of trend following; judge it by the gauntlet, not the backtest." }]],
      "Recorded reply: the tests are done.",
    ],
  },
  diagnose: {
    say: "Find out where this strategy earns and loses, and whether any change is worth making.",
    steps: [
      [["lab_notebook", {}], ["market_anatomy", {}]],
      [["use_skill", { skill: "raise-sharpe" }]],
      [["regime_report", {}]],
      [["breakeven_cost", {}], ["stress_test", {}]],
      [["test_change", { change: "stop_mult=3", reason: "A wider stop should cut whipsaw exits." }]],
      [["walk_forward", { name: "fast", values: "10,20,30" }]],
      [["overfit_check", { grid: GRID }]],
      [["parameter_ensemble", { grid: GRID }]],
      [["write_indicator", { name: "Trend gap", code: IND, note: "Gap between the fast and slow averages as a share of price." }]],
      [["study_signal", { indicator: "Trend gap" }]],
      [["simulate_account", { balance: "100000", risk_pct: "1", max_drawdown_pct: "10", drawdown_kind: "static", daily_loss_pct: "5" }]],
      [["inspect_trades", { filter: "losses", sort: "worst", limit: "40" }]],
      [["sweep_parameter", { name: "no_such_parameter", values: "1,2,3" }], ["show_on_chart", { trade: "99999" }]],
      [["open_report", {}]],
      "Recorded reply: the diagnosis is done.",
    ],
  },
  book: {
    say: "Run a short research mission, and put this strategy on a book of two coins.",
    steps: [
      [["plan_experiments", { goal: "See whether breadth helps the average cross.", experiments: "Two-coin book | The same rule on BTC and ETH at equal risk | Breadth diversifies trend | The book Sharpe is no higher than BTC alone\nVolatility sizing | Size the book by its recent volatility | Volatility clusters | Worst drop is not smaller" }]],
      [["book_report", { markets: "BTCUSDT,ETHUSDT", balance: "100000", risk_pct: "0.5" }]],
      [["optimise_book", {}], ["volatility_target", { of: "book" }]],
      [["portfolio_fit", {}], ["order_flow", {}]],
      [["edge_confidence", { of: "book" }]],
      [["record_experiment", { experiment: "1", outcome: "dead", result: "Recorded for the bench.", lesson: "Breadth is the first lever." }]],
      [["record_experiment", { experiment: "2", outcome: "skipped", result: "Not run.", lesson: "None." }]],
      [["finish_mission", { outcome: "nothing survived", summary: "A two-coin book and volatility sizing were looked at for the bench. Nothing was promoted. Breadth is the first lever. Next would be more markets." }]],
      "Recorded reply: the mission is closed.",
    ],
  },
};

const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const sse = (chunks) => chunks.map((c) => "data: " + (typeof c === "string" ? c : JSON.stringify(c)) + "\n\n").join("");
let callN = 0;
function reply(step, body) {
  const usage = { prompt_tokens: Math.round(body.length / 4), completion_tokens: 40, prompt_tokens_details: { cached_tokens: 0 } };
  if (typeof step === "string") return sse([{ choices: [{ delta: { content: step } }] }, { choices: [{ delta: {}, finish_reason: "stop" }] }, { choices: [], usage }, "[DONE]"]);
  return sse([
    ...step.map(([name, input], index) => ({ choices: [{ delta: { tool_calls: [{ index, id: "call_" + String(++callN).padStart(3, "0"), type: "function", function: { name, arguments: JSON.stringify(input) } }] } }] })),
    { choices: [{ delta: {}, finish_reason: "tool_calls" }] }, { choices: [], usage }, "[DONE]"]);
}

const br = await chromium.launch();
const ctx = await br.newContext({ viewport: { width: 1400, height: 900 } });
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e)));
let queue = [], seen = [];
await ctx.route("http://localhost:11434/**", async (route) => {
  const rq = route.request();
  if (rq.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
  if (rq.url().endsWith("/models")) return route.fulfill({ status: 200, headers: CORS, contentType: "application/json", body: JSON.stringify({ data: [{ id: "mock-model" }] }) });
  const body = rq.postData() ?? "";
  seen.push(body);
  return route.fulfill({ status: 200, headers: { ...CORS, "content-type": "text/event-stream" }, body: reply(queue.length ? queue.shift() : "Recorded reply: nothing more to do.", body) });
});
const btn = (name) => p.getByRole("button", { name, exact: true });
await p.goto(BASE + "/playground");
await p.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => b.textContent.trim() === "Run" && !b.disabled), null, { timeout: 240000 });
await p.getByRole("radio", { name: "Ollama or other" }).click();
await btn("Connect").click();
await btn("Start").click();
const box = p.getByLabel("Message the agent");
await box.waitFor({ timeout: 30000 });
// Record with token saving off: the fixtures are the full results, and the request fingerprints are the plain wire.
await btn("AI & keys").first().click();
await p.getByRole("radiogroup", { name: "Token saving" }).getByRole("radio", { name: "Off" }).click();
await p.keyboard.press("Escape");
await p.waitForTimeout(300);
const chats = () => p.evaluate(() => new Promise((res, rej) => { const q = indexedDB.open("edgekit-playground"); q.onerror = () => rej(q.error); q.onsuccess = () => { const g = q.result.transaction("chats").objectStore("chats").getAll(); g.onsuccess = () => res(g.result); g.onerror = () => rej(g.error); }; }));

for (const [name, s] of Object.entries(SESSIONS)) {
  if (ONLY.length && !ONLY.includes(name)) continue;
  await p.keyboard.press("Escape"); // a report left open by the session before
  await p.waitForTimeout(300);
  if (await btn("New").isEnabled()) await btn("New").click();
  queue = [...s.steps]; seen = [];
  const t0 = Date.now();
  await box.fill(s.say);
  await box.press("Enter");
  await btn("Stop").waitFor({ timeout: 30000 });
  await p.waitForFunction(() => ![...document.querySelectorAll("button")].some((b) => b.textContent.trim() === "Stop"), null, { timeout: 900000 });
  await p.waitForTimeout(2500);
  const all = await chats(), chat = all.sort((a, b) => b.at - a.at)[0];
  const failed = chat.turns.flatMap((t) => (t.role === "tool" ? t.results.filter((r) => r.isError).map((r) => r.name + ": " + r.content.slice(0, 120)) : []));
  writeFileSync(join(OUT, "session-" + name + ".json"), JSON.stringify({ name, say: s.say, recordedAt: new Date().toISOString(), wire: "openai-compatible", lean: chat.lean ?? null, tokens: chat.tokens, turns: chat.turns,
    requests: seen.map((b) => ({ len: b.length, sha: createHash("sha256").update(b).digest("hex").slice(0, 24) })) }, null, 1)); // what the page really sent, as a fingerprint
  console.log(name, "turns", chat.turns.length, "requests", seen.length, "unused steps", queue.length, Math.round((Date.now() - t0) / 1000) + "s", failed.length ? "\n  tool errors:\n  " + failed.join("\n  ") : "");
}
console.log("page errors:", errors.length, errors.slice(0, 5).join(" | "));
await br.close();
