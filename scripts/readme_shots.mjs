// Takes the screenshots used in the READMEs of edgekit-docs and edgekit, in both themes, from a running dev server.
// The edgekit README uses copies of playground, demo, gauntlet, chart and report, kept in its docs/img folder.
//
//     npm run dev                                         # in another terminal
//     node scripts/test-import.mjs --write /tmp/fx        # sample files for the import dialog
//     node scripts/readme_shots.mjs --fixtures /tmp/fx    # writes .github/readme/<name>-<theme>.webp
//
// Needs Playwright (npm i --no-save playwright, or PLAYWRIGHT_PATH=/path/to/playwright/index.mjs) and, for
// WebP output, the cwebp command; without cwebp the pictures stay PNG. The run takes a few minutes because the
// gauntlet really runs. Only the built-in example strategy is used and no key is entered anywhere.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = arg("base", "http://localhost:3000"), OUT = resolve(arg("out", join(root, ".github", "readme"))), FX = arg("fixtures", "");
const only = arg("only", "").split(",").filter(Boolean), QUALITY = arg("quality", "80");
const { chromium } = await import(process.env.PLAYWRIGHT_PATH ?? "playwright");
const tmp = mkdtempSync(join(tmpdir(), "readme-shots-"));
mkdirSync(OUT, { recursive: true });
let webp = true; try { execFileSync("cwebp", ["-version"], { stdio: "ignore" }); } catch { webp = false; }
const W = 1280, H = 800, HIDE = "nextjs-portal{display:none!important}";

const br = await chromium.launch();
async function one(theme) {
  const c = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, colorScheme: theme });
  await c.addInitScript((t) => { try { localStorage.setItem("theme", t); } catch {} }, theme);
  const p = await c.newPage();
  const want = (n) => !only.length || only.includes(n);
  const save = async (page, n, clip) => {
    if (!want(n)) return;
    await page.waitForTimeout(900);
    const png = join(tmp, n + "-" + theme + ".png");
    await page.screenshot({ path: png, ...(clip ? { clip } : {}) });
    if (webp) execFileSync("cwebp", ["-quiet", "-q", QUALITY, "-m", "6", png, "-o", join(OUT, n + "-" + theme + ".webp")]);
    else renameSync(png, join(OUT, n + "-" + theme + ".png"));
    console.log(theme, n);
  };
  const box = async (loc, pad = 0) => { const b = await loc.boundingBox(); return { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: Math.min(W, b.width + 2 * pad), height: b.height + 2 * pad }; };
  const btn = (name) => p.getByRole("button", { name, exact: true }), tab = (name) => p.locator('[role="tab"]', { hasText: name }).first();
  const idle = () => p.waitForFunction(() => ![...document.querySelectorAll("button")].some((b) => b.textContent.trim() === "Stop"), null, { timeout: 540000 });

  // the playground: run the built-in example, then the gauntlet
  await p.goto(BASE + "/playground"); await p.addStyleTag({ content: HIDE });
  await p.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => b.textContent.trim() === "Run" && !b.disabled), null, { timeout: 240000 });
  await btn("Run").click(); await btn("Report").first().waitFor({ timeout: 180000 });
  await btn("Gauntlet").click(); await p.waitForTimeout(3000); await idle(); await p.waitForTimeout(1500);
  if (await btn("Done").count()) { await btn("Done").click(); await p.waitForTimeout(800); }
  await save(p, "playground");
  { const b = await box(p.locator("section").nth(2)); await save(p, "chat", { ...b, height: Math.min(b.height, 545) }); }

  const max = p.getByRole("button", { name: /Maximi[sz]e/ });
  await max.nth(1).click();
  await tab("Gauntlet").click(); await p.setViewportSize({ width: W, height: 1150 }); await save(p, "gauntlet"); await p.setViewportSize({ width: W, height: H });
  await tab("Results").click(); await save(p, "results");
  await tab("Trades").click(); await save(p, "trades");
  await tab("Account sim").click(); await save(p, "account");
  await tab("Monte Carlo").click(); await save(p, "montecarlo");
  await tab("Trade plan").click(); await save(p, "plan");
  if (want("orderflow")) { await tab("Order flow").click(); await p.waitForTimeout(75000); await save(p, "orderflow"); }   // live public feed
  await tab("Results").click(); await btn("Restore").click(); await p.waitForTimeout(500);
  await max.nth(0).click(); await p.waitForTimeout(600); if (await btn("Done").count()) await btn("Done").click(); await save(p, "chart"); await btn("Restore").click(); await p.waitForTimeout(500);

  await p.addStyleTag({ content: "dialog[open]{border-radius:0!important}" });   // square corners, so a picture cut to the dialog has clean edges
  await btn("Report").first().click(); await p.waitForTimeout(1500);
  await save(p, "report", await box(p.locator("dialog[open]"))); await p.keyboard.press("Escape"); await p.waitForTimeout(400);

  if (FX && want("import")) {
    await p.locator('input[aria-label="Market data file"]').setInputFiles(join(FX, "BTCUSDT-bookDepth-2024-01-01.csv")); await p.waitForTimeout(2500);
    await save(p, "import", await box(p.locator("dialog[open]"))); await p.keyboard.press("Escape");
  }

  // the site
  const s = await c.newPage();
  for (const [path, n, wait] of [["/", "home", 5000], ["/community", "community", 6000]]) {
    if (!want(n)) continue;
    await s.goto(BASE + path); await s.addStyleTag({ content: HIDE }); await s.waitForTimeout(wait); await save(s, n);
  }
  await c.close();
}

// A short clip of the built-in example being run and tested, at the speed it happened. A ring marks each click.
async function demo(theme) {
  const dir = join(tmp, "demo-" + theme); mkdirSync(dir);
  const c = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, colorScheme: theme });
  await c.addInitScript((t) => { try { localStorage.setItem("theme", t); } catch {} }, theme);
  const p = await c.newPage(), at = [], cuts = [];
  const frame = async () => { at.push(Date.now()); await p.screenshot({ path: join(dir, String(at.length - 1).padStart(5, "0") + ".png") }); };
  const hold = async (ms) => { for (const end = Date.now() + ms; Date.now() < end;) await frame(); };
  const until = async (job, most) => { let on = true; const j = job.then(() => { on = false; }), from = at.length; while (on) await frame(); await j; if (most) cuts.push([from, at.length, most]); };   // most: play this stretch in at most so many ms
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const click = async (loc) => {
    const b = await loc.boundingBox();
    await p.evaluate(([x, y]) => { const d = document.createElement("div"); d.id = "readme-ring"; d.style.cssText = "position:fixed;z-index:99999;pointer-events:none;width:30px;height:30px;border-radius:50%;border:2px solid #2ec26a;background:rgba(46,194,106,.22);left:" + (x - 15) + "px;top:" + (y - 15) + "px"; document.body.append(d); }, [b.x + b.width / 2, b.y + b.height / 2]);
    await hold(700); await p.evaluate(() => document.getElementById("readme-ring")?.remove()); await loc.click();
  };
  const idle = () => p.waitForFunction(() => ![...document.querySelectorAll("button")].some((b) => b.textContent.trim() === "Stop"), null, { timeout: 540000 });
  await p.goto(BASE + "/playground"); await p.addStyleTag({ content: HIDE });
  await p.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => b.textContent.trim() === "Run" && !b.disabled), null, { timeout: 240000 });
  await p.waitForTimeout(1500); await hold(900);
  await click(btn("Run")); await until(btn("Report").first().waitFor({ timeout: 180000 }));
  await until(p.waitForFunction(() => ![...document.querySelectorAll("button")].some((b) => b.textContent.trim() === "Pause"), null, { timeout: 60000 }).catch(() => {}), 5000);
  await hold(2200);
  await click(btn("Gauntlet")); await until(p.waitForTimeout(1200).then(idle), 5000); await hold(1800);
  await click(p.getByRole("button", { name: /Maximi[sz]e/ }).nth(1)); await hold(3500);
  at.push(Date.now()); await c.close();
  const small = join(tmp, "small-" + theme); mkdirSync(small);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(dir, "%05d.png"), "-vf", "scale=" + arg("width", "1000") + ":-2:flags=lanczos", join(small, "%05d.png")]);
  const args = ["-loop", "0", "-lossy", "-q", arg("demo-quality", "62"), "-m", "6"];
  const ms = at.slice(1).map((t, i) => t - at[i]);
  for (const [a, b, most] of cuts) { const sum = ms.slice(a, b).reduce((x, y) => x + y, 0); if (sum > most) for (let i = a; i < b; i++) ms[i] *= most / sum; }
  const files = readdirSync(small).sort();
  args.push("-d", "1500", join(small, files.at(-1)));   // open on the finished result, so a still of the clip is not an empty screen
  files.forEach((f, i) => args.push("-d", String(Math.max(10, Math.round(ms[i]))), join(small, f)));
  execFileSync("img2webp", [...args, "-o", join(OUT, "demo-" + theme + ".webp")], { stdio: "ignore" });
  console.log(theme, "demo", ms.length, "frames,", (ms.reduce((x, y) => x + y, 0) / 1000).toFixed(1), "s");
}
const jobs = [];
if (!only.length || only.some((n) => n !== "demo")) jobs.push(one("light"), one("dark"));
// the clip needs ffmpeg and img2webp, and is made only when asked for: --only demo
try { await Promise.all(jobs); if (only.includes("demo")) { await demo("light"); await demo("dark"); } } finally { await br.close(); rmSync(tmp, { recursive: true, force: true }); }
console.log("done ->", OUT);
