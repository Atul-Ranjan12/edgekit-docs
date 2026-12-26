import { equitySvg, barsSvg, gateSvg } from "./plots";
import { balanceSvg, cleanRules, scorecard, simMany, simulate, simWords, sizing, type SimRules } from "./sim";
import type { BookReport, BookRules } from "./book";
import type { Run, Strategy, Version } from "./types";
import { fmt } from "./util";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const STYLE = `:root{--bg:#fff;--surface:#f8fafb;--border:#e4e8ee;--border-strong:#d3d9e2;--fg:#0d1620;--fg-soft:#33404d;--muted:#5c6874;--accent:#0a7c3e;--warn:#9a6412;--danger:#c02b3a;--font-mono:ui-monospace,Menlo,monospace}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.6 system-ui,sans-serif}main{max-width:860px;margin:0 auto;padding:40px 24px 80px}
h1{font-size:28px;line-height:1.2;margin:0 0 6px;letter-spacing:-.02em}h2{font-size:17px;margin:40px 0 12px}p{margin:0 0 10px}.muted{color:var(--muted)}
.verdict{margin:22px 0;padding:14px 18px;border:1px solid var(--border-strong);border-radius:10px;font-weight:600}.pass{color:var(--accent)}.warn{color:var(--warn)}.fail{color:var(--danger)}.skip{color:var(--muted)}
.tiles{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid var(--border);border-radius:10px;overflow:hidden}.tiles div{padding:12px 14px;box-shadow:0 0 0 .5px var(--border)}.tiles b{display:block;font:600 18px var(--font-mono)}.tiles span{color:var(--muted);font-size:12px}
table{width:100%;border-collapse:collapse;font-size:13px}th,td{text-align:left;padding:7px 10px 7px 0;border-bottom:1px solid var(--border);vertical-align:top}th{font-weight:500;color:var(--muted);white-space:nowrap}td.n{font-family:var(--font-mono);text-align:right}
.gate{display:grid;grid-template-columns:20px 1fr 260px;gap:12px;padding:14px 0;border-bottom:1px solid var(--border)}.gate p{margin:2px 0 0;font-size:13px;color:var(--fg-soft)}
img{width:100%;border:1px solid var(--border);border-radius:10px}pre{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:16px;overflow:auto;font:12px/1.55 var(--font-mono)}
@media(max-width:640px){.tiles{grid-template-columns:repeat(2,1fr)}.gate{grid-template-columns:20px 1fr}.gate>div:last-child{grid-column:2}}@media print{main{padding:0}}
`;
const MARK = { pass: "✓", warn: "!", fail: "✕", skip: "–", queued: "–", running: "–" } as const;

/** One self-contained HTML file: everything needed to judge, or reproduce, a run. No scripts, no requests. */
export function buildReport(run: Run, s: Strategy | undefined, v: Version | undefined, simRules?: SimRules): string {
  const b = run.backtest, x = b.stats, m = run.market;
  const rules = cleanRules(simRules), rs = b.trades.map((t) => t.r), path = simulate(b.trades, rules), many = simMany(rs, rules), size = sizing(rs, rules);
  const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US"), pc = (n: number) => Math.round(n * 100) + "%";
  const card = scorecard(run), TONE = { good: "pass", ok: "warn", weak: "fail", none: "skip" } as const, WORD = { good: "Strong", ok: "Fair", weak: "Weak", none: "Not tested" } as const;
  const setup = usd(rules.balance) + " account, " + rules.riskPct + "% risked a trade (" + (rules.sizing === "compound" ? "of the current balance" : "of the starting balance") + ")"
    + (rules.maxDdPct ? ", stopped at a " + rules.maxDdPct + "% " + rules.ddKind + " drawdown" : "") + (rules.dailyPct ? ", or a " + rules.dailyPct + "% loss in a day" : "") + (rules.targetPct ? ", target +" + rules.targetPct + "%" : "") + ".";
  const sizeRows = size ? "<table><tr><th>Risk a trade</th><th style=\"text-align:right\">Chance of breaking the limit</th><th style=\"text-align:right\">Middle outcome</th><th style=\"text-align:right\">Bad-case drop</th></tr>"
    + size.rows.map((r) => "<tr><td>" + r.risk + "%" + (r.risk === size.safe ? " · largest that stays under 5%" : "") + "</td><td class=\"n\">" + (rules.maxDdPct ? pc(r.breach) : "–") + "</td><td class=\"n\">" + (r.median >= 0 ? "+" : "−") + Math.abs(r.median).toFixed(0) + "%</td><td class=\"n\">" + r.dd95.toFixed(0) + "%</td></tr>").join("") + "</table>" : "";
  const simHtml = b.trades.length < 10 ? "" : "<h2>Account simulation</h2><p class=\"muted\">" + esc(setup) + "</p>" + balanceSvg(path, rules.balance, 800, 220)
    + simWords(path, many, size, rules, (t) => fmt.day(t * 1000)).map((w) => "<p>" + esc(w) + "</p>").join("") + sizeRows
    + "<p class=\"muted\" style=\"font-size:13px;margin-top:10px\">Closed-trade balances: swings while a trade is open can be deeper. The other-orders figures reshuffle the same trades in blocks" + (rules.cautious ? " with half of the average edge removed" : ", edge as backtested") + ". A simulation describes the past under these rules; it does not promise the future.</p>";
  const cardHtml = "<h2>Scorecard</h2><table>" + card.map((c) => "<tr><th>" + esc(c.label) + "</th><td style=\"white-space:nowrap;font-family:var(--font-mono)\">" + esc(c.value) + "</td><td class=\"" + TONE[c.grade] + "\" style=\"white-space:nowrap;font-weight:600\">" + WORD[c.grade] + "</td><td>" + esc(c.say) + "</td></tr>").join("") + "</table>";
  const tiles: [string, string][] = [
    ["Expectancy", fmt.r(x.ev_r, 3)], ["Profit factor", fmt.n(x.pf)], ["Sharpe", fmt.n(x.sharpe)], ["Win rate", fmt.pct(x.win_rate)],
    ["Per year", fmt.r(x.ann_r)], ["Max drawdown", `${x.max_dd_r.toFixed(1)}R`], ["Return / drawdown", fmt.n(x.mar)], ["Trades", fmt.int(x.n)],
  ];
  const headline = run.holdout?.headline ?? run.verdict?.headline ?? "Development backtest, not yet validated";
  const tone = (run.holdout?.status ?? (run.verdict ? { killed: "fail", unproven: "warn", survived: "pass" }[run.verdict.verdict] : "skip"));
  const hyp = s?.hypothesis;
  const row = (k: string, val: string) => `<tr><th>${esc(k)}</th><td>${esc(val)}</td></tr>`;
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
<title>${esc(run.strategyName)} v${run.versionN} · ${esc(m.symbol)} ${esc(m.tf)}</title><style>
${STYLE}</style><main>
<h1>${esc(run.strategyName)}</h1><p class="muted">Version ${run.versionN} on ${esc(m.symbol)} ${esc(m.tf)} · ${fmt.day(m.from)} to ${fmt.day(m.to)} · run ${esc(fmt.time(run.at))}</p>
<div class="verdict ${tone}">${esc(headline)}</div>
<div class="tiles">${tiles.map(([k, val]) => `<div><b>${esc(val)}</b><span>${esc(k)}</span></div>`).join("")}</div>
<p class="muted" style="margin-top:10px;font-size:13px">In R, where 1R is the initial risk of a trade. After costs (${esc(run.costName)}: ${(run.cost.spread_rt * 1e4).toFixed(1)} bps round trip, ${(run.cost.swap_day * 1e4).toFixed(1)} bps a day). Drawdown is marked to market.</p>
${hyp ? `<h2>Hypothesis, registered before testing</h2><table>${row("Idea", hyp.idea)}${row("Mechanism", hyp.mechanism)}${row("Prediction", hyp.prediction)}${row("Would kill it", hyp.kill)}</table>` : ""}
${cardHtml}${simHtml}
<h2>Result over time</h2>${equitySvg([{ ...b.equity, color: "var(--accent)" }], 800, 220)}
${run.holdout ? `<h2>Sealed data</h2><p>${run.holdout.sealed.n} trades returned ${fmt.r(run.holdout.sealed.total)}${run.holdout.band ? `. Development data suggested between ${fmt.r(run.holdout.band[0])} and ${fmt.r(run.holdout.band[2])}` : ""}.</p>` : ""}
${run.gates ? `<h2>Validation</h2>${run.gates.map((g) => `<div class="gate"><b class="${g.status}">${MARK[g.status]}</b><div><b>${esc(g.title)}</b><p>${esc(g.summary)}</p></div><div>${gateSvg(g)}</div></div>`).join("")}`
    : `<h2>Causality</h2><p class="${run.audit?.status ?? "skip"}">${esc(run.audit?.summary ?? "Not checked")}</p>`}
<h2>Reading</h2><ul>${(b.notes.length ? b.notes : ["No warnings."]).map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
<h2>By year</h2>${barsSvg(b.years.map((y) => ({ label: String(y.year), v: y.total })), 800, 130)}
${run.chart?.startsWith("data:image/") ? `<h2>Chart</h2><img alt="Price chart with trades" src="${esc(run.chart)}">` : ""}
<h2>Reproduce</h2><table>${row("Configurations counted on this market", String(run.trials))}${row("Parameters", JSON.stringify(b.params))}${row("Data", `${m.source}, ${fmt.int(m.bars)} bars, fingerprint ${m.hash}`)}${row("Sealed from", fmt.day(m.sealedFrom))}${row("Written by", v?.author === "agent" ? "Agent" : "You")}</table>
${v ? `<h2>Code</h2><pre>${esc(v.code)}</pre>` : ""}
<h2>Trades</h2><table><tr><th>Entry (UTC)</th><th>Exit (UTC)</th><th>Side</th><th style="text-align:right">Entry</th><th style="text-align:right">Exit</th><th style="text-align:right">Result</th></tr>
${b.trades.slice(-300).map((t) => `<tr><td>${fmt.stamp(t.et)}</td><td>${fmt.stamp(t.xt)}</td><td>${t.dir > 0 ? "Long" : "Short"}</td><td class="n">${fmt.price(t.entry)}</td><td class="n">${fmt.price(t.exit)}</td><td class="n">${fmt.r(t.r, 2)}</td></tr>`).join("")}</table>
${b.trades.length > 300 ? `<p class="muted">Last 300 of ${b.trades.length} trades.</p>` : ""}
<p class="muted" style="margin-top:48px;font-size:12px">Made in the edgekit playground. Past results on historical data do not predict future returns. Not investment advice.</p>
</main></html>`;
}

/** The whole book as one self-contained HTML file: the account, every leg, year by year and month by month. */
export function buildBookReport(r: BookReport, rules: BookRules, words: string[], runs: Run[], name = "Book"): string {
  const usd = (v: number) => (v < 0 ? "−" : "") + "$" + Math.abs(Math.round(v)).toLocaleString("en-US");
  const pc = (v: number, d = 1) => (v < 0 ? "−" : "+") + Math.abs(v).toFixed(d) + "%";
  const day = (s: number) => fmt.day(s * 1000), tone = (v: number) => (v >= 0 ? "pass" : "fail");
  const tiles: [string, string][] = [
    ["Return a year", pc(r.cagrPct)], ["Final balance", usd(r.final)], ["Worst drop, open positions included", r.maxDdPct.toFixed(1) + "%"], ["Worst single day", "−" + r.worstDayPct.toFixed(1) + "%"],
    ["Sharpe", r.sharpe.toFixed(2)], ["Trades, wins", r.n + ", " + Math.round(r.winRate * 100) + "%"], ["Most positions open", String(r.maxOpen)], ["Most at risk at once", r.maxHeatPct.toFixed(1) + "%"],
  ];
  // The latest gauntlet of each leg, if it has been through one: a book of untested legs should say so.
  const tested = (runId: string) => {
    const leg = runs.find((x) => x.id === runId);
    const g = leg && runs.find((x) => x.kind !== "backtest" && x.verdict && x.strategyId === leg.strategyId && x.market.symbol === leg.market.symbol && x.market.tf === leg.market.tf);
    return g?.verdict ? { killed: "Failed the gauntlet", unproven: "Promising, not proven", survived: "Survived the gauntlet" }[g.verdict.verdict] : "Not stress-tested";
  };
  const legRows = r.legs.map((x) => "<tr><td><b>" + esc(x.name) + "</b>" + (x.lookahead ? " <span class=\"fail\">sees the future</span>" : "") + "</td><td>" + esc(x.symbol) + " " + esc(x.tf) + "</td><td class=\"n\">" + x.risk + "%</td><td class=\"n\">" + x.n + "</td><td class=\"n\">" + (x.n ? Math.round((x.wins / x.n) * 100) + "%" : "–")
    + "</td><td class=\"n\">" + fmt.r(x.totalR) + "</td><td class=\"n " + tone(x.pnl) + "\">" + usd(x.pnl) + "</td><td class=\"n\">" + Math.round(x.share * 100) + "%</td><td>" + esc(tested(x.runId)) + "</td></tr>").join("");
  // Month by month, from the daily balance.
  const months = new Map<number, (number | null)[]>();
  let prev = rules.balance, cur = -1, startBal = rules.balance;
  const close = (key: number, end: number) => { const y = Math.floor(key / 12), row = months.get(y) ?? new Array(12).fill(null); row[key % 12] = startBal > 0 ? (end / startBal - 1) * 100 : 0; months.set(y, row); };
  r.path.t.forEach((t, i) => {
    const d = new Date(t * 1000), key = d.getUTCFullYear() * 12 + d.getUTCMonth();
    if (key !== cur) { if (cur >= 0) close(cur, prev); cur = key; startBal = prev; }
    prev = r.path.bal[i];
  });
  if (cur >= 0) close(cur, prev);
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthHtml = "<table><tr><th>Year</th>" + MON.map((m) => "<th style=\"text-align:right\">" + m + "</th>").join("") + "<th style=\"text-align:right\">Year</th></tr>"
    + [...months.entries()].sort((a, b) => a[0] - b[0]).map(([y, row]) => "<tr><td>" + y + "</td>" + row.map((v) => "<td class=\"n " + (v == null ? "skip" : tone(v)) + "\">" + (v == null ? "" : (v < 0 ? "−" : "") + Math.abs(v).toFixed(1)) + "</td>").join("")
      + "<td class=\"n " + tone(r.byYear.find((b) => b.year === y)?.retPct ?? 0) + "\"><b>" + pc(r.byYear.find((b) => b.year === y)?.retPct ?? 0) + "</b></td></tr>").join("") + "</table>";
  const yearHtml = "<table><tr><th>Year</th><th style=\"text-align:right\">Return</th><th style=\"text-align:right\">Worst drop</th><th style=\"text-align:right\">Trades</th></tr>"
    + r.byYear.map((y) => "<tr><td>" + y.year + "</td><td class=\"n " + tone(y.retPct) + "\">" + pc(y.retPct) + "</td><td class=\"n\">" + y.ddPct.toFixed(1) + "%</td><td class=\"n\">" + y.trades + "</td></tr>").join("") + "</table>";
  const corrHtml = r.legs.length > 1 && r.legs.length <= 12 ? "<h2>How much the legs move together</h2><p class=\"muted\">Correlation of weekly results. Near 0: they win and lose at different times. Above 0.5: the same bet twice.</p><table>"
    + r.legs.map((a, i) => "<tr><th>" + esc(a.symbol.replace(/USDT$/, "")) + " · " + esc(a.name) + "</th>" + r.corr[i].map((c, j) => "<td class=\"n " + (i === j || c == null ? "skip" : c > 0.5 ? "fail" : c < 0.2 ? "pass" : "") + "\">" + (i === j ? "·" : c == null ? "–" : c.toFixed(2)) + "</td>").join("") + "</tr>").join("") + "</table>" : "";
  const legCurves = r.legs.length > 1 ? "<h2>Each leg on its own</h2>" + r.legs.map((x) => {
    const leg = runs.find((q) => q.id === x.runId);
    return leg ? "<p style=\"margin:14px 0 4px\"><b>" + esc(x.name) + "</b> <span class=\"muted\">" + esc(x.symbol) + " " + esc(x.tf) + " · " + fmt.r(x.totalR) + " in " + x.n + " trades</span></p>" + equitySvg([{ ...leg.backtest.equity, color: "var(--accent)" }], 800, 110) : "";
  }).join("") : "";
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
<title>${esc(name)} · book report</title><style>
${STYLE}</style><main>
<h1>${esc(name)}</h1><p class="muted">${r.legs.length} ${r.legs.length === 1 ? "leg" : "legs"} on one account · ${day(r.from)} to ${day(r.to)} · ${usd(rules.balance)} start, ${rules.sizing === "compound" ? "risk taken from the current balance" : "risk taken from the starting balance"}</p>
<div class="verdict ${tone(r.retPct)}">${pc(r.cagrPct)} a year, worst drop ${r.maxDdPct.toFixed(1)}%</div>
<div class="tiles">${tiles.map(([k, v]) => `<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join("")}</div>
${words.map((w) => "<p style=\"margin-top:12px\">" + esc(w) + "</p>").join("")}
<h2>Account balance</h2>${balanceSvg(r.path, rules.balance, 800, 240)}
<h2>The legs</h2><table><tr><th>Strategy</th><th>Market</th><th style="text-align:right">Risk</th><th style="text-align:right">Trades</th><th style="text-align:right">Wins</th><th style="text-align:right">Total</th><th style="text-align:right">Profit</th><th style="text-align:right">Share</th><th>Tested</th></tr>${legRows}</table>
<h2>Year by year</h2>${yearHtml}
<h2>Month by month, %</h2>${monthHtml}
${corrHtml}${legCurves}
<h2>Read this before you trust it</h2><ul>${r.notes.map((n) => "<li>" + esc(n) + "</li>").join("")}</ul>
<p class="muted" style="margin-top:48px;font-size:12px">Made in the edgekit playground. Past results on historical data do not predict future returns. Not investment advice.</p>
</main></html>`;
}
