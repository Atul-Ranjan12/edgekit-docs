import type { Settings } from "./lab";
import type { Gate, Run, Verdict } from "./types";

// Everything a trader reads in money and plain words is derived here, from the same R numbers the tests use.

export const account = (s: Settings) => ({ size: s.account ?? 10_000, risk: s.riskPct ?? 1 });
export const usd = (x: number, sign = false) => `${x < 0 ? "−" : sign ? "+" : ""}$${Math.abs(x).toLocaleString("en-US", { maximumFractionDigits: Math.abs(x) < 100 ? 2 : 0 })}`;
const pc = (x: number, sign = false) => `${x < 0 ? "−" : sign ? "+" : ""}${Math.abs(x).toFixed(Math.abs(x) < 10 ? 1 : 0)}%`;

/** What the run means for an account that risks a fixed share of its starting balance on every trade. */
export function money(run: Run, s: Settings) {
  const { size, risk } = account(s), st = run.backtest.stats, one = (size * risk) / 100;
  let streak = 0, worst = 0;
  for (const t of run.backtest.trades) { streak = t.r > 0 ? 0 : streak + 1; worst = Math.max(worst, streak); }
  return {
    size, risk, one, total: st.total_r * one, totalPct: st.total_r * risk, year: st.ann_r * one, yearPct: st.ann_r * risk,
    drop: st.max_dd_r * one, dropPct: st.max_dd_r * risk, avgWin: st.avg_win * one, avgLoss: st.avg_loss * one, streak: worst,
    perMonth: st.per_year / 12, wins: st.win_rate, years: st.years,
  };
}
export const moneyLine = (run: Run, s: Settings) => {
  const m = money(run, s);
  return `Risking ${pc(m.risk)} of a ${usd(m.size)} account on each trade (${usd(m.one)}): ${usd(m.total, true)} (${pc(m.totalPct, true)}) over ${m.years.toFixed(1)} years, about ${usd(m.year, true)} a year. Worst drop on the way ${usd(-m.drop)} (${pc(-m.dropPct)}). Longest losing streak ${m.streak} trades. Not compounded.`;
};
export const fmtPc = pc;

/** Each test as the question a trader would ask. The technical name stays available beside it. */
export const GATE_PLAIN: Record<string, string> = {
  causality: "No peeking at the future", sample: "Enough trades to judge", costs: "Survives higher fees", consistency: "Works in different years",
  beta: "More than riding the market", plateau: "Does not depend on exact settings", transfer: "Works on other coins too",
  random: "Beats random entries", permutation: "Better than luck", deflated: "Still good after every version you tried",
};
export const gateName = (g: Pick<Gate, "id" | "title">) => GATE_PLAIN[g.id] ?? g.title;

export function verdictLine(v: Verdict, gates: Gate[] | null | undefined): { title: string; body: string } {
  const names = (titles: string[]) => titles.map((t) => { const g = gates?.find((x) => x.title === t); return g ? gateName(g).toLowerCase() : t; }).join(", ");
  if (v.verdict === "killed") return { title: "Do not trade this yet", body: `It failed a test: ${names(v.failed)}. Changing numbers until it passes would only fit the past. Change the idea, or move on.` };
  if (v.verdict === "unproven") return { title: "Promising, not proven", body: `Nothing broke it, but the evidence is thin on: ${names(v.warned)}. If you trade it, trade it small.` };
  const skipped = (gates ?? []).filter((x) => x.status === "skip").map((x) => gateName(x).toLowerCase());
  if (skipped.length) return { title: "It held up", body: `It passed every test that could be run. ${skipped.length === 1 ? "One was" : skipped.length + " were"} skipped: ${skipped.join(", ")}. The last check is the sealed year it has never seen. Even then, start small: a backtest is the best case.` };
  return { title: "It held up", body: "It passed all ten tests. The last check is the sealed year it has never seen. Even then, start small: a backtest is the best case." };
}
