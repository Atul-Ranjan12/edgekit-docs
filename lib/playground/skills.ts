// The quant desk's playbooks and reference shelf. Only the one-line index of the built-in skills sits in the
// system prompt; a body is loaded by use_skill when the work calls for it. Everything here is a fixed string,
// so the prompt prefix stays byte-stable and cacheable. References are published work, checked against Crossref.
export type Skill = { id: string; title: string; when: string; body: string; at?: number; by?: "you" | "agent"; on?: boolean };

const S = (id: string, title: string, when: string, body: string): Skill => ({ id, title, when, body: body.trim() });

export const SKILLS: Skill[] = [
  S("preregister", "Form and pre-register a hypothesis", "before the first backtest of any idea", `
1. Name the source of the edge: a risk premium (trend, carry), a behaviour (chasing, anchoring, forced selling), a structural flow (rebalancing, funding, expiry) or information. No source, no test.
2. Say who is on the other side and why they keep paying. If the answer is "nobody", expect noise.
3. Fix the universe before looking: every comparable market and the longest history, not the one chart that inspired the idea.
4. Fix the parameters at round defaults taken from the mechanism (a month is about 20 daily bars; a quarter about 60), not from a sweep.
5. State the primary number (expectancy after costs, or Sharpe), the prediction (direction, rough trade count, which side should earn) and the kill criterion in numbers: "under 100 trades", "net expectancy at or below zero", "dies at 2x cost", "fails the random-entry control".
6. State how many variants you allow yourself. Each one raises the deflated Sharpe bar.
7. Call propose_hypothesis. A hypothesis registered after tests have run is a description of a result, and the lab marks it so.
Common false start: an idea written to fit a chart pattern already seen. Ask what would have to be true in markets never looked at.`),
  S("raise-sharpe", "Raise Sharpe honestly", "a strategy works but its Sharpe is modest, or the person asks for a higher Sharpe", `
Levers, in the order they usually pay. Take them in order and stop when one fails its check.
1. Breadth. Run the unchanged rule on every comparable market (book_report with markets), then optimise_book. N legs of Sharpe S and average correlation rho give about S*sqrt(N/(1+(N-1)*rho)). This is the only lever that raises Sharpe without a new idea. Check: the legs' average correlation is under about 0.5 and the book beats the average leg on the unseen half.
2. A parameter ensemble. Call parameter_ensemble on the sensible range. Trading all settings at equal risk removes the choice that overfits. Check: the ensemble's out-of-sample Sharpe is at least that of picking the best on the past. Never quote the best setting with hindsight.
3. Cut cost drag. breakeven_cost: if costs take more than about a quarter of gross profit, slow the rule down (longer lookback, higher timeframe, a holding band) before anything else.
4. Size by volatility. volatility_target on the book. Expect a smaller worst drop and a modest Sharpe change; on a single leg whose stop is already in ATR it usually does little.
5. A second sleeve that loses at different times. It must pass its own gauntlet first. portfolio_fit: correlation under about 0.3. Two trend rules are one bet; so are two dip-buying rules.
What does not raise Sharpe out of sample: the best parameter from a sweep, filters added after seeing the losing trades, tighter targets for a higher win rate, calendar windows found by search, leverage (it scales return and risk alike).
After each lever, rerun edge_confidence with the trial count. Report the haircut Sharpe, not the best one.`),
  S("build-book", "Go from one strategy to a book", "something survived the gauntlet and the person wants a portfolio", `
1. Start from legs that each survived or are at least unproven, never from killed ones. A book of dead strategies is a dead book with a smoother curve.
2. Same rule, more markets first: book_report with markets, at the same timeframe and dates.
3. optimise_book. Read: average correlation, what each leg adds, and the three weightings on the unseen half. Default to risk parity. Use optimised weights only if they win by a wide margin on the unseen half and the weights look sensible (no leg shorted, none above about 40%).
4. Drop a leg only when leaving it out raises the book's Sharpe and there is a reason it should not work on that market. Dropping the losers after the fact is selection: it counts as a configuration tried.
5. Add a different sleeve only when portfolio_fit shows correlation under about 0.3 and it does not lose on the same days.
6. volatility_target on the book's daily results, then simulate_account with the account's limits to choose the risk per trade.
7. Total risk: with k legs open at once the account risks k times the per-trade risk. State the busiest moment (book_report gives it).
Honest ceiling: with average correlation rho, the book's Sharpe cannot exceed S/sqrt(rho) however many legs are added. Past about 6 to 10 similar legs the gain is small.`),
  S("overfit-diagnosis", "Diagnose an overfit backtest", "a result looks too good, or followed many changes", `
Signs: Sharpe above about 3; one parameter value far above its neighbours; many rules for few trades; the best year carries the total; changes were chosen after reading the trades.
Procedure:
1. lab_notebook: how many configurations are counted on this market? edge_confidence shows the Sharpe that luck alone reaches after that many.
2. overfit_check on the swept range. Read two numbers together. PBO near or above 50% with the winner also losing out of sample in many splits: selection is noise, stop. PBO near 50% with almost no out-of-sample losses: a flat profitable plateau, where picking adds nothing; use the middle or an ensemble.
3. parameter_ensemble: if the ensemble is no worse than the picked best, trade the ensemble.
4. stress_test: entering one bar late should keep most of the expectancy for anything slower than intraday.
5. Remove rules one at a time (test_change with the rule off). A rule whose removal barely changes the result is fitted noise: delete it.
6. If it still stands, run_gauntlet. If it does not, say so and conclude. Do not rescue it with another parameter.
Rule of thumb from the minimum backtest length: with about five years of data, a few dozen independent configurations are enough for pure noise to show an annual Sharpe near 1.`),
  S("failed-gauntlet", "Read a failed gauntlet", "run_gauntlet killed the strategy or left warnings", `
Read the first failure; later gates assume the earlier ones.
- Causality: a bug or a peek. Fix the code; this is the only failure that is repaired and rerun.
- Sample size: no verdict possible. More markets or a longer history; never a looser rule.
- Cost stress: the gross edge is smaller than costs. Slower timeframe or longer holds, or it is dead. breakeven_cost says how far off.
- Walk-forward blocks: one episode carried it. regime_report shows which; an edge that needs that episode back is a forecast, not a rule.
- Alpha versus beta: it is the market with extra steps. Compare with holding; test the short side alone.
- Parameter plateau: a spike. overfit_check, then the middle of whatever plateau exists.
- Other coins: works on one market only. Either a real specific reason or luck; assume luck.
- Random-entry control: the exits and the drift earn it, not the entry. The entry rule is decoration.
- Permutation: the pattern does not depend on the order of the bars. Dead.
- Deflated Sharpe: too many tries for this much data. Only new data or a stronger effect helps.
A warning is "unproven", not "passed". Never tune until the gate passes: that turns the gate into a parameter. Decide whether the failure kills the mechanism, record it with conclude, and move on.`),
  S("cost-capacity", "Cost and capacity analysis", "before trusting any result under the 4h timeframe, or when turnover is high", `
1. breakeven_cost on the open run. Three numbers: the share of gross profit paid in costs, the cost multiple at which profit is zero, and the break-even round trip in basis points.
2. Marks: under 2x is fragile, 2x to 3x thin, above 3x comfortable. Fast rules need the widest margin because every assumption error is paid on every trade.
3. Cost in R = round-trip cost / stop distance. A tighter stop raises cost per unit of risk; on short timeframes it is often above 0.1R a trade.
4. Check the cost model matches the venue (set_costs): taker fee both sides, half the spread both sides, slippage on stop orders, and funding or swap for every day held.
5. To cut cost drag: lengthen the lookback, move up a timeframe, add a holding band so small signal changes do not trade, or trade only the stronger signals. Test each with test_change.
6. Capacity: impact grows about with the square root of order size over daily volume. For a retail account in a major market it is negligible; spread and slippage are not. Never use reported volume from unregulated venues as a liquidity measure.`),
  S("sizing-drawdown", "Position sizing and drawdown control", "choosing risk per trade, or the person asks how much to risk", `
1. Size comes after the edge is established, from a haircut edge, never from the backtest's best number.
2. Kelly: the growth-optimal fraction is edge/variance. Full Kelly has brutal drawdowns and is very sensitive to an overstated edge; half Kelly or less gives most of the growth at about half the swings. Treat half Kelly from the haircut edge as a ceiling, not a target.
3. simulate_account with the account's real limits. Take the largest risk per trade whose chance of breaching the limit is small, then go one step lower.
4. Plan for a drawdown two to three times the worst one in the backtest. A longer history mechanically shows a deeper one.
5. volatility_target: sizing down when the strategy's own results get wild. It is risk control. It reduces the worst days; it is not a source of return.
6. A stop is a bet that moves persist. Under a random walk a stop only lowers expected return; test stop against no stop with test_change.
7. With several legs, the account's risk is the sum of open risks: state the busiest moment.
Never tell the person what share of their own money to commit; give the table and the arithmetic.`),
  S("trend-design", "Design a trend-following rule", "building a trend, momentum or moving-average strategy", `
Prior: time-series momentum is the best documented effect across futures markets and appears in crypto. It pays through rare large winners, so expect a win rate near 3 to 4 in 10 and long flat stretches.
1. Signal: one of channel breakout, moving-average cross or sign of the past N-bar return. They are close to the same signal; do not combine them for diversification.
2. Lookback: slow enough that costs stay a small share (breakeven_cost). On 4h crypto, tens of bars to a few hundred.
3. Stop in ATR (2 to 3). Exit on the opposite, shorter signal. No profit target: the edge is the tail.
4. Trade both sides, then check each. If only longs earn, the alpha-versus-beta gate decides.
5. Do not add a trend filter to a trend rule, or a volatility gate, unless test_change says it beats trading less.
6. Robustness comes from breadth and an ensemble of lookbacks, not from the best lookback: parameter_ensemble, then book_report across markets.
7. Known weakness: sharp reversals after a fall. stress_test shows the rallies; size for them.`),
  S("meanrev-design", "Design a mean-reversion rule", "building a fade, oversold-bounce or pairs idea", `
Prior: short-term reversal is real but small, and is mostly payment for providing liquidity; spread and slippage usually take it. In crypto, large drops cluster, so buying them tends to fail.
1. study_signal first. If the top-minus-bottom gap at the holding horizon is not several times the round-trip cost, stop.
2. Enter on the next bar's open after a confirmed close; never at the close of the signal bar on a falling bar.
3. Exit on reversion to a mean (a short average) or a time limit. Use a wide stop or a time stop: a tight stop turns a reversion trade into a loss just before it works.
4. Expect a high win rate with losses several times the wins. Report the worst trade and the longest losing run, not the win rate alone.
5. Mandatory controls: breakeven_cost (needs more than 3x), the random-entry control, stress_test falls.
6. A trend filter ("only above the 200-bar average") makes it a bet on the uptrend: check the alpha-versus-beta gate and the short side.
7. Pairs: profits have declined over time in the published record; require the most recent third of the history to carry its share.`),
  S("breakout-design", "Design a breakout rule", "building a range, opening-range or volatility breakout", `
1. A breakout fills at the worst moment by construction. The level is a stop order: fill at max(level, open), and expect slippage on top.
2. Define the range from closed bars only (lag everything). A range that includes the current bar is a leak.
3. stress_test early: a breakout that loses most of its expectancy when entered one bar late was living in the fill.
4. Many trades ending on their entry bar means bar data cannot order the events: say so and check on a smaller timeframe.
5. Quiet ranges do not reliably predict expansion; test a compression filter with test_change before believing it.
6. Stop on the other side of the range or in ATR; exit by a trailing rule. A fixed small target converts it into a high win rate with no expectancy.
7. Intraday versions live or die on cost: breakeven_cost before any tuning, and session times in UTC checked against the data.`),
  S("parameter-stability", "Walk-forward and parameter-stability study", "choosing or defending a parameter value", `
1. sweep_parameter across a wide range with 5 to 8 values. Look for a flat stretch. A single tall value is noise.
2. overfit_check on the range (two parameters if both matter).
3. walk_forward: does retuning on the past beat leaving the default? Usually not; then the parameter does not need tuning.
4. parameter_ensemble: if trading all settings is as good out of sample as picking, use the ensemble or the middle of the plateau.
5. Never report the best setting's Sharpe. Report the median setting, the ensemble, and the spread.
6. Every value tried is counted. Decide the range before the sweep and do not extend it toward the better end.`),
  S("signal-first", "Study a signal before building on it", "the idea rests on an indicator or feature predicting returns", `
1. write_indicator for the feature, then study_signal.
2. Read, per horizon: the rank IC on non-overlapping samples, its t, the sign in each quarter of the history, the forward return by fifth, and the IC after volatility is removed.
3. Hurdle: |t| of 3 for anything found by trying several features or horizons, with the same sign in at least three quarters.
4. A single-market IC of a few hundredths is what real signals look like. An IC above about 0.1 on bars usually means a leak: check for repainting and for a forward-looking window.
5. If the IC disappears once volatility is removed, the feature is a volatility proxy. Compare with simply trading smaller when volatility is high.
6. Top-minus-bottom gap against cost decides the horizon worth trading.
7. Only then pre-register a rule. The study is in-sample and before costs: it is a reason to test, never a result.`),
  S("crypto-pitfalls", "Crypto-specific pitfalls", "testing anything on crypto markets", `
- The history is short and dominated by a few bull and bear cycles. Long-only rules look skilled in the up cycles: always read the alpha-versus-beta gate and the short side.
- Coins move together. Eight coins are far fewer than eight independent bets; optimise_book reports the average correlation.
- Funding on perpetuals is a cost or income line every 8 hours. It must be in the costs (preset perp). Harvesting it needs spot and perp on a venue offering both.
- Reported volume on unregulated venues is inflated by wash trading. Do not use it as a liquidity filter or a signal without a check.
- Survivorship: the coins that exist and are liquid today are the winners. A rule tested only on them flatters itself.
- Markets trade every day and hour: daily bars close at 00:00 UTC, there is no closing auction, and weekend liquidity is thinner.
- Small coins: momentum and size effects exist in the cross-section but are hard to trade. Stay with liquid majors unless the person insists.
- Buying sharp drops tends to fail because large drops cluster. Fading has a small gross effect that costs usually exceed.`),
  S("prop-challenge", "Prop-firm challenge maths", "the person trades, or wants, a funded or evaluation account", `
1. Ask for the rules: profit target, maximum drawdown (static or trailing, on balance or equity), daily loss limit, time limit, any consistency rule.
2. simulate_account with exactly those. The output that matters is the chance of breaching before reaching the target, by risk per trade.
3. A positive edge does not make a pass likely. With a target equal to the drawdown limit, the pass chance is near a coin toss for a small edge and rises only slowly with it. More risk per trade raises both the pass chance and the breach chance.
4. Trailing drawdown on equity is far harsher than static on balance: open losses count. Use the marked-to-market drawdown, never the exit-booked one.
5. The daily limit binds through correlated legs: the busiest moment of the book times the per-trade risk must sit well inside it.
6. Choose the risk per trade from the table, then one step lower. State the expected number of days to the target and the losing streak to expect.
7. Say plainly: challenge fees are a cost, most attempts fail, and passing once says little about the edge. Do not advise them to buy a challenge.`),
  S("machine-learning", "Try machine learning honestly", "the person asks for machine learning, AI or a model, or before ml_filter or ml_strategy", `
Three tools, all trained in the browser: ml_features (the audited feature table), ml_filter (a model skips the current strategy's weakest entries) and ml_strategy (a model trades alone). Each fit is opened as an ordinary strategy that retrains inside prepare(), so run_gauntlet, reports and the book work on it.
1. Decide whether it is worth a look, and say so before running it.
   - ml_filter is worth trying when the strategy already has an edge of its own (it passed, or nearly passed, the gauntlet), has a few hundred closed trades (about 300; under 100 there is nothing to learn from), is stable (you are not still changing its rules), and you can name a reason some entries should be worse than others (a regime, a cost state, a flow state) that one rule cannot express.
   - ml_strategy is worth trying when several weak signals each passed study_signal and you want them combined. A price forecast from bar features alone has been mined flat: expect "adds nothing".
   - Not worth it: a strategy with no edge (a filter cannot create one; it finds the lucky half of a coin), too few trades, or as a rescue after a failed gate.
2. Register the reason first (propose_hypothesis, then the reason argument). Start with logit. If a linear model finds nothing, a forest finding something is usually noise; do not shop through models.
3. Read the result in this order, and report in this order:
   - verdict: one of "adds nothing", "not proven", "not trustworthy", "beats the control". It is the model against its control, never against zero.
   - control: for ml_filter, the same number of entries removed at random; for ml_strategy, the model's own entries moved to other dates, and entering at every bar. Quote p_value_after_all_looks: every hyper-parameter setting the fit chose among is a look and is counted (seeds are a stability check, not looks). For ml_filter also quote the skip share asked for against the share realised.
   - canaries: outcomes moved one horizon later, and training on shuffled labels. Both must show no skill. An alarm means leakage or overlap: stop and say so; the fit is void.
   - seeds: a sign flip across seeds is not a result, and "consistently worse than chance" is a warning, never stability. by_year: skill in one year only is a regime, not a model.
   - warnings: repeat every one. "FEW ROWS PER FEATURE" means use fewer feature families or more history.
4. "Adds nothing" is the usual answer and an acceptable one. Say it plainly, record it with conclude or remember, and keep the strategy without the model. Do not fit a second model on the same entries without a new reason.
5. Never present a model as an improvement unless the control says so. A higher Sharpe or expectancy with the filter is what removing trades at random also produces about half the time; the unfiltered-against-filtered table is context, the control is the test. Do not use the backtest of the new strategy as evidence either: it covers a different stretch.
6. If it beats the control, it is a candidate, not a result: run_gauntlet on the new strategy (linear models retrain quickly on every shuffled market; tree models are slow), then edge_confidence. Tell the person the model must be retrained on the same schedule to be traded, and that a filter can only skip trades, so it lowers the trade count and the sample the next test has.
Limits to state when they matter: a filter reads every loaded bar; a model strategy reads the most recent 6,000 bars (3,000 for tree models). Tree models first download scikit-learn (about 19 MB). Nothing leaves the browser.`),
  S("mission-loop", "Run the research loop", "in a research mission, after each experiment, to decide what to try next and when to stop", `
After a result, classify it and take the matching step.
- Gross expectancy at or below zero: dead. Record the lesson. Next idea must use a different source of edge.
- Gross positive, net negative: cost problem. One attempt at a slower version (longer lookback or higher timeframe). If still negative, dead.
- Net positive, under 100 trades: do not tune. Add markets (book_report with markets) to get the sample.
- Net positive, enough trades: edge_confidence. If the 90% interval includes zero, it is not yet anything; add breadth before parameters.
- Interval above zero: stress_test and breakeven_cost, then run_gauntlet. No tuning between them.
- Survived or unproven: stop inventing. Switch to use_skill raise-sharpe and build-book: breadth, ensemble, weights, volatility target, in that order.
Stop the mission when one book survives, when the plan is spent, or when the Sharpe that luck alone reaches (edge_confidence) is above what your best candidate shows: from there only new data helps.
Variety rule: no two experiments from the same family (two trend rules, two dip-buys). Order the plan by prior strength: trend and carry first, reversal with costs in mind, calendar and pattern ideas last.
Each experiment ends with one sentence that would change what the next person tries.`),
];

export const SKILL_INDEX = SKILLS.map((s) => "- " + s.id + ": " + s.title + ". Use " + s.when + ".").join("\n");

// The reference shelf: what the published record says, with what it means for a test. Sources are listed once at the end.
export const KNOWLEDGE = `# What the published record says
A compact shelf of findings, each with what it means for testing a strategy. Cite as (Author Year). These are priors for choosing what to test and how hard to doubt it; none of them replaces a test, and published effects are the survivors.

Where returns have come from
- Time-series momentum: past returns over roughly 1 to 12 months predict the next month across dozens of futures markets, and a diversified version was profitable in every decade for over a century (Moskowitz, Ooi & Pedersen 2012; Hurst, Ooi & Pedersen 2017). The return comes from breadth, with long flat periods. A trend rule on one market is a weak version of it.
- Momentum crashes in rebounds after market falls; scaling exposure by recent volatility reduced them (Daniel & Moskowitz 2016; Barroso & Santa-Clara 2015). Report the worst month and test the rebounds.
- Value and momentum appear across asset classes and are negatively correlated (Asness, Moskowitz & Pedersen 2013). Combine sleeves that lose at different times; a "new" signal is often one of these in costume.
- Carry predicts returns across asset classes and suffers in liquidity crises (Koijen et al. 2018). Funding, swap and roll are part of the result.
- Short-term reversal is largely payment for liquidity and is usually consumed by costs (Jegadeesh 1990; Lehmann 1990).
- Intraday momentum is small per trade and tied to specific half-hour windows (Gao et al. 2018); some effects live entirely in the overnight gap and cannot be captured with intraday fills (Lou, Polk & Skouras 2019).
- Calendar effects: the turn of the month carried the US equity premium in one long sample, yet across the full universe of calendar rules the best one is not significant (Lakonishok & Smidt 1988; Sullivan, Timmermann & White 2001). Demand a mechanism and a correction for every variant tried.
- Pairs trading profits declined steadily after publication (Gatev, Goetzmann & Rouwenhorst 2006; Do & Faff 2010). Require the recent part of the sample to carry its share.
- Crypto: returns show time-series momentum and little exposure to traditional factors (Liu & Tsyvinski 2021); market, size and momentum explain the cross-section of coins (Liu, Tsyvinski & Wu 2022); wash trading inflates reported volume on unregulated venues (Cong et al. 2023).

Why backtests lie
- Technical rules that were significant in sample showed no out-of-sample superiority once the whole universe of rules searched was accounted for (Brock, Lakonishok & LeBaron 1992; Sullivan, Timmermann & White 1999; White 2000; Hansen 2005). Most positive studies suffer from data snooping (Park & Irwin 2007). A positive backtest is the base rate.
- Predictors earn markedly less out of sample and less again after publication (McLean & Pontiff 2016). Haircut any published edge.
- With many things tried, a t-statistic of about 3, not 2, is the hurdle (Harvey, Liu & Zhu 2016); most published anomalies fail replication under stricter tests (Hou, Xue & Zhang 2020). The right haircut is nonlinear: marginal Sharpes are cut to nothing, very high ones barely (Harvey & Liu 2015).
- A Sharpe ratio is an estimate with a wide error, wider with negative skew and fat tails (Bailey & Lopez de Prado 2012), and inflated by serial correlation when annualised (Lo 2002). The best of N tries must be deflated by N (Bailey & Lopez de Prado 2014). With a few years of data, a few dozen configurations are enough for noise to look like a Sharpe of 1 (Bailey et al. 2014). The probability of backtest overfitting measures whether picking the in-sample best has any out-of-sample value (Bailey et al. 2017).
- Serial dependence must survive resampling: use the stationary bootstrap with a data-chosen block length (Politis & Romano 1994; Politis & White 2004).

Size, risk and combination
- Volatility-managed portfolios raised Sharpe in sample (Moreira & Muir 2017), but real-time versions do not systematically beat unmanaged ones (Cederburg et al. 2020). Volatility targeting reliably cuts tail risk; it raises Sharpe mainly for equity-like assets (Harvey et al. 2018). Treat it as risk control and estimate it causally.
- Full Kelly sizing is very sensitive to an overstated edge; fractional Kelly gives up little growth for much smaller swings (Kelly 1956; MacLean, Thorp & Ziemba 2010).
- Expected maximum drawdown grows with the length of the record (Magdon-Ismail et al. 2004). A longer backtest shows a deeper drawdown by arithmetic alone.
- A stop-loss adds value only when returns have momentum (Kaminski & Lo 2014).
- N strategies of equal Sharpe S and average correlation rho combine to S*sqrt(N/(1+(N-1)*rho)) (Markowitz 1952). Equal weights are hard to beat out of sample because optimised weights need far more data than exists (DeMiguel, Garlappi & Uppal 2009).
- Regime models fit well in sample but identify regimes late; out of sample their value is mostly volatility timing (Hamilton 1989; Ang & Bekaert 2002; Ang & Timmermann 2012).

Costs and who loses
- After realistic costs, low-turnover anomalies mostly survive and high-turnover ones rarely do (Novy-Marx & Velikov 2016). Price impact grows with the square root of size (Toth et al. 2011).
- Order-flow imbalance explains price changes at the same moment, not later ones (Cont, Kukanov & Stoikov 2014); a toxicity measure's predictive content came from volume and volatility (Easley, Lopez de Prado & O'Hara 2012; Andersen & Bondarenko 2014). Test any flow feature against plain volume and volatility.
- Individual traders lose in aggregate; very few day traders are reliably profitable after fees, and among people who day-traded an index future for more than 300 days, 97% lost money (Barber et al. 2009; Barber et al. 2014; Chague, De-Losso & Giovannetti, SSRN 3423101). The prior for an intraday discretionary-style idea is low. Say so.

What a small benchmark on public data showed (illustrative: eight major crypto markets on 4h bars, 12 bps round trip plus funding, the last year sealed and read once)
- One breakout setting on one market: Sharpe about 0.7 in development on average, 0.3 on the later 40% of development, 0.5 in the sealed year. The same rule on all eight at equal risk: 0.7 on the later development data and 0.7 sealed. Breadth was the largest honest gain.
- The best of 18 settings with hindsight showed about 1.0 in development; picking the best on the past and trading it forward delivered about 0.4, the same as the ensemble of all settings and the typical single setting. The hindsight number was never available.
- Volatility targeting on the book raised Sharpe by about 0.2 in development and in the sealed year and did little on single markets.
- A dip-buying sleeve failed in development and in the sealed year; a momentum sleeve was 0.6 correlated with the breakout and added nothing. The best weekday per market looked fine on a split of the development data and lost money in the sealed year. A trend filter did not help.
These are one sample from one asset class, not laws. The order of levers they suggest matches the published record: breadth, then ensembles, then cost, then volatility sizing; search over filters and calendars last, if at all.

Sources
Andersen & Bondarenko 2014 J Financial Markets 17. Ang & Bekaert 2002 RFS 15(4). Ang & Timmermann 2012 Annu Rev Financial Econ 4. Asness, Moskowitz & Pedersen 2013 J Finance 68(3). Bailey & Lopez de Prado 2012 J Risk 15(2); 2014 JPM 40(5). Bailey, Borwein, Lopez de Prado & Zhu 2014 Notices AMS 61(5); 2017 J Computational Finance 20(4). Barber, Lee, Liu & Odean 2009 RFS 22(2); 2014 J Financial Markets 18. Barroso & Santa-Clara 2015 JFE 116(1). Brock, Lakonishok & LeBaron 1992 J Finance 47(5). Cederburg, O'Doherty, Wang & Yan 2020 JFE 138(1). Chague, De-Losso & Giovannetti, Day Trading for a Living?, SSRN 3423101. Cong, Li, Tang & Yang 2023 Management Science 69(11). Cont, Kukanov & Stoikov 2014 J Financial Econometrics 12(1). Daniel & Moskowitz 2016 JFE 122(2). DeMiguel, Garlappi & Uppal 2009 RFS 22(5). Do & Faff 2010 FAJ 66(4). Easley, Lopez de Prado & O'Hara 2012 RFS 25(5). Gao, Han, Li & Zhou 2018 JFE 129(2). Gatev, Goetzmann & Rouwenhorst 2006 RFS 19(3). Hamilton 1989 Econometrica 57(2). Hansen 2005 JBES 23(4). Harvey & Liu 2015 JPM 42(1). Harvey, Liu & Zhu 2016 RFS 29(1). Harvey et al. 2018 JPM 45(1). Hou, Xue & Zhang 2020 RFS 33(5). Hurst, Ooi & Pedersen 2017 JPM 44(1). Jegadeesh 1990 J Finance 45(3). Kaminski & Lo 2014 J Financial Markets 18. Kelly 1956 Bell System Tech J 35(4). Koijen, Moskowitz, Pedersen & Vrugt 2018 JFE 127(2). Lakonishok & Smidt 1988 RFS 1(4). Lehmann 1990 QJE 105(1). Liu & Tsyvinski 2021 RFS 34(6). Liu, Tsyvinski & Wu 2022 J Finance 77(2). Lo 2002 FAJ 58(4). Lou, Polk & Skouras 2019 JFE 134(1). MacLean, Thorp & Ziemba 2010 Quantitative Finance 10(7). Magdon-Ismail, Atiya, Pratap & Abu-Mostafa 2004 J Applied Probability 41(1). Markowitz 1952 J Finance 7(1). McLean & Pontiff 2016 J Finance 71(1). Moreira & Muir 2017 J Finance 72(4). Moskowitz, Ooi & Pedersen 2012 JFE 104(2). Novy-Marx & Velikov 2016 RFS 29(1). Park & Irwin 2007 J Economic Surveys 21(4). Politis & Romano 1994 JASA 89(428). Politis & White 2004 Econometric Reviews 23(1). Sullivan, Timmermann & White 1999 J Finance 54(5); 2001 J Econometrics 105(1). Toth et al. 2011 Physical Review X 1. White 2000 Econometrica 68(5).`;
