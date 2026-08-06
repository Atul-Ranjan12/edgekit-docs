import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table, Code } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Cross-sectional factor investing" };

export default function Page() {
  return (
    <>
      <H1>Cross-sectional factor investing</H1>
      <Lead>
        Everything so far predicted one series through time: will <em>this</em> asset go up <em>tomorrow</em>? This
        chapter rotates the problem ninety degrees. Cross-sectional investing asks a different question at each date:
        of these hundred assets, <em>which ones</em> will beat the others? The tools change with the question — portfolio
        sorts replace signal thresholds, and the Fama&ndash;MacBeth two-pass regression replaces the single time-series
        fit — but the statistical skepticism of the <A href="/tutorials/why-backtests-lie">gauntlet</A> transfers intact.
      </Lead>

      <Callout kind="tip" title="Intuition — the pivot from timing to ranking">
        <P>
          A time-series trader needs to know whether Bitcoin rises next week — a hard, low-signal call on one noisy
          series. A cross-sectional trader never makes that call. They rank 100 stocks by some characteristic — last
          year&rsquo;s return, cheapness, profitability — buy the top slice, short the bottom slice, and let the market
          leg cancel out. Whether the whole market rises or crashes is (to first order) irrelevant: the bet is purely
          that the <em>ranking</em> carries information about <em>relative</em> returns. That is a statistically easier
          game: instead of one observation per period you get a whole cross-section of them, and instead of predicting a
          level you only need to predict an ordering. The price of admission is a new inference machinery — because now
          the noise is correlated <em>across</em> assets within each period, and naive t-stats lie.
        </P>
      </Callout>

      <H2>Time-series vs cross-sectional prediction</H2>
      <P>
        Formally, a time-series signal is a map from an asset&rsquo;s own history to its expected return,{" "}
        <MathInline>{"\\mathbb{E}[r_{i,t+1} \\mid \\mathcal{F}_{i,t}]"}</MathInline>. A cross-sectional signal is a{" "}
        <Strong>characteristic</Strong> <MathInline>{"z_{i,t}"}</MathInline> — one number per asset per date — that
        predicts returns <em>relative to the cross-sectional average</em>:
      </P>
      <Math>{"\\mathbb{E}[\\,r_{i,t+1} - \\bar r_{t+1} \\mid z_{i,t}\\,] = \\lambda\\, z_{i,t}."}</Math>
      <P>
        The coefficient <MathInline>{"\\lambda"}</MathInline> is the <Strong>factor premium</Strong>: the extra return
        earned per unit of the characteristic. A long-short portfolio built from the ranking earns{" "}
        <MathInline>{"\\lambda"}</MathInline> times the spread in <MathInline>{"z"}</MathInline> it holds, with the
        market component differenced away. This is the same alpha-vs-beta split as{" "}
        <A href="/tutorials/regression-and-factor-models">regression &amp; factor models</A> — but run <em>across
        assets at a fixed date</em> rather than across dates for a fixed asset. The CAPM&rsquo;s security market line
        was already a cross-sectional prediction: expected return linear in beta, across assets.
      </P>
      <ChartFigure
        name="tut/capm_sml"
        alt="The security market line: expected excess return against beta across assets, the original cross-sectional prediction"
        caption="The security market line, revisited. CAPM's claim was always cross-sectional: at any date, expected excess returns across assets should line up against their betas. Factor investing generalises the x-axis — replace beta with momentum, value, quality — and tests whether the slope (the premium) is reliably nonzero."
      />

      <H2>Portfolio sorts: deciles and the long-short spread</H2>
      <P>
        The workhorse test is embarrassingly simple. At each rebalance date, rank all assets by the characteristic,
        split them into <Strong>deciles</Strong> (D1 = lowest, D10 = highest), and hold each decile as an equal-weight
        portfolio until the next rebalance. If the characteristic prices the cross-section, average returns should rise
        monotonically across deciles, and the <Strong>long-short spread</Strong>
      </P>
      <Math>{"r^{\\mathrm{LS}}_t = r^{D10}_t - r^{D1}_t"}</Math>
      <P>
        should have a positive mean. The spread portfolio is (roughly) market-neutral by construction — both legs hold
        the same market exposure with opposite signs — so its mean is a direct estimate of the premium, uncontaminated
        by whether the index happened to rally over the sample.
      </P>
      <ChartFigure
        name="tut/momentum_deciles"
        alt="Bar chart of average monthly return for ten momentum-sorted decile portfolios, rising from losers on the left to winners on the right, with the D10 minus D1 spread highlighted"
        caption="Momentum decile portfolios. Assets are ranked each month by their 12-1 past return and grouped into deciles; the bars are each decile's average forward return. A monotone staircase is the signature of a real cross-sectional signal — and the D10 − D1 spread on the right is the long-short premium a factor portfolio harvests."
      />
      <Callout kind="note" title="Why sorts before regressions">
        A sort makes no functional-form assumption: if the characteristic predicts returns in <em>any</em> monotone way,
        the decile staircase shows it. It is also the honest first look at implementability — a premium that lives
        entirely in D1 (shorting illiquid losers) is a very different trade from one spread evenly across the ranking.
        Regressions come second, to attach standard errors and control for other characteristics.
      </Callout>

      <H2>The factor zoo</H2>
      <P>
        Four families of characteristics have survived decades of out-of-sample scrutiny — and hundreds more have been
        published and quietly died. The survivors:
      </P>
      <Ul>
        <Li>
          <Strong>Momentum</Strong> — the return from twelve months ago to one month ago (the &ldquo;12-1&rdquo;
          convention skips the last month, which reverses). Winners keep winning for 3&ndash;12 months. The premium is
          strong but crashes violently when the market snaps back (momentum is short the rebound).
        </Li>
        <Li>
          <Strong>Value</Strong> — cheap on fundamentals (book-to-market, earnings yield) beats expensive. Slow-moving,
          decade-scale cycles; the natural diversifier to momentum (their correlation is negative).
        </Li>
        <Li>
          <Strong>Quality</Strong> — profitable, low-accrual, conservatively financed firms beat junk. The premium is
          modest but stable, and pays most in downturns.
        </Li>
        <Li>
          <Strong>Low volatility</Strong> — boring low-beta assets earn more <em>per unit of risk</em> than the SML says
          they should (the flat-SML anomaly), plausibly because leverage-constrained investors overpay for lottery-like
          high-beta names.
        </Li>
      </Ul>

      <H2>Fama&ndash;MacBeth: the two-pass regression</H2>
      <P>
        Sorts show a premium; <Strong>Fama&ndash;MacBeth</Strong> measures it with standard errors that respect the
        panel structure. The insight: run one cross-sectional regression <em>per period</em>, then treat the sequence of
        estimated slopes as a time series and test its mean.
      </P>
      <Callout kind="tip" title="Derivation — period-by-period OLS, then average the slopes">
        <P>
          <Strong>Pass 1 (each period).</Strong> At each date <MathInline>{"t"}</MathInline>, regress the{" "}
          <MathInline>{"N"}</MathInline> realised returns on the lagged characteristics across assets:
        </P>
        <Math>{"r_{i,t} = \\lambda_{0,t} + \\lambda_t\\, z_{i,t-1} + \\varepsilon_{i,t}, \\qquad i = 1, \\dots, N,"}</Math>
        <P>
          giving one slope estimate <MathInline>{"\\hat\\lambda_t"}</MathInline> per period — the realised reward, that
          period, for holding a unit of the characteristic. <Strong>Pass 2 (across periods).</Strong> The premium is the
          time-average of the slopes, and — the elegant part — its standard error comes from the <em>time-series
          dispersion of the estimates themselves</em>:
        </P>
        <Math>{"\\hat\\lambda = \\frac{1}{T}\\sum_{t=1}^{T} \\hat\\lambda_t, \\qquad \\mathrm{se}(\\hat\\lambda) = \\frac{s_{\\hat\\lambda_t}}{\\sqrt{T}}, \\qquad t_{\\mathrm{FM}} = \\frac{\\hat\\lambda}{\\mathrm{se}(\\hat\\lambda)}."}</Math>
        <P>
          <Strong>Why this fixes the panel problem.</Strong> A pooled regression on all{" "}
          <MathInline>{"N \\times T"}</MathInline> observations would count each period&rsquo;s{" "}
          <MathInline>{"N"}</MathInline> stocks as independent draws — but stocks move together within a period, so the
          effective sample size is closer to <MathInline>{"T"}</MathInline> than{" "}
          <MathInline>{"N \\times T"}</MathInline>. Fama&ndash;MacBeth builds this in automatically: whatever
          cross-sectional correlation exists inside a period is swallowed into that period&rsquo;s single{" "}
          <MathInline>{"\\hat\\lambda_t"}</MathInline>, and the inference runs on <MathInline>{"T"}</MathInline> honest
          observations. Each <MathInline>{"\\hat\\lambda_t"}</MathInline> is also exactly the return of a tradable
          zero-cost portfolio with unit exposure to <MathInline>{"z"}</MathInline> — the regression is a backtest in
          disguise.
        </P>
      </Callout>
      <ChartFigure
        name="tut/fama_macbeth_premia"
        alt="Time series of period-by-period Fama-MacBeth slope estimates oscillating around a positive mean, with the time-average premium and its confidence band marked"
        caption="The second pass, visualised. Each point is one period's cross-sectional slope — the realised premium that month. The premium estimate is the time-average of these noisy slopes; its standard error is their standard deviation over sqrt(T). The premium is 'real' when the band around the mean excludes zero."
      />

      <H2>Why Newey&ndash;West errors matter</H2>
      <P>
        The <MathInline>{"s_{\\hat\\lambda_t}/\\sqrt{T}"}</MathInline> formula assumes the period slopes are serially
        uncorrelated. They rarely are: premia trend and crash (momentum especially), characteristics overlap across
        formation windows, and volatility clusters. Positive autocorrelation makes the naive standard error <em>too
        small</em> — the same disease that afflicted plain OLS t-stats in{" "}
        <A href="/tutorials/regression-and-factor-models">regression &amp; factor models</A>. The repair is the{" "}
        <Strong>Newey&ndash;West (HAC)</Strong> estimator, which inflates the variance of the mean with a weighted sum
        of autocovariances:
      </P>
      <Math>{"\\widehat{\\operatorname{Var}}(\\hat\\lambda) = \\frac{1}{T}\\Big[\\hat\\gamma_0 + 2\\sum_{\\ell=1}^{L}\\Big(1 - \\tfrac{\\ell}{L+1}\\Big)\\hat\\gamma_\\ell\\Big],"}</Math>
      <P>
        where <MathInline>{"\\hat\\gamma_\\ell"}</MathInline> is the lag-<MathInline>{"\\ell"}</MathInline>{" "}
        autocovariance of the <MathInline>{"\\hat\\lambda_t"}</MathInline> series and the Bartlett weights keep the
        estimate positive. edgekit&rsquo;s <Code>ek.factors.fama_macbeth</Code> reports Newey&ndash;West t-stats by
        default; <Code>ek.factors.newey_west</Code> exposes the HAC standard error of any mean directly.
      </P>
      <CodeBlock
        filename="fama_macbeth.py"
        code={`import edgekit as ek

# returns: T×N DataFrame of asset returns
# mom:     T×N DataFrame of the 12-1 momentum characteristic,
#          ALREADY lagged — row t must be knowable before period t's return
fm = ek.factors.fama_macbeth(returns, {"momentum": mom})

fm["premia"]      # time-average slope per characteristic (the premium)
fm["t_nw"]        # Newey-West t-stat on each premium
fm["by_period"]   # the full T-length series of period slopes

# the HAC machinery on its own — se of the mean of any series:
se = ek.factors.newey_west(fm["by_period"]["momentum"], lags=6)`}
      />

      <Callout kind="tip" title="Scenario — 12-1 momentum on a 100-stock panel">
        <P>
          Take 100 stocks, 60 months. Each month, rank by the 12-1 return, form deciles, and record forward returns.
          Suppose the sort delivers D10 averaging <MathInline>{"1.6\\%"}</MathInline>/month and D1 averaging{" "}
          <MathInline>{"0.2\\%"}</MathInline>/month — a long-short spread of{" "}
          <MathInline>{"1.4\\%"}</MathInline>/month, roughly <MathInline>{"18\\%"}</MathInline>/year before costs. Now
          the inference. Fama&ndash;MacBeth on the standardised characteristic gives period slopes averaging{" "}
          <MathInline>{"\\hat\\lambda = 0.90\\%"}</MathInline> with a standard deviation of{" "}
          <MathInline>{"3.4\\%"}</MathInline> across the 60 months:
        </P>
        <Math>{"\\mathrm{se} = \\frac{3.4\\%}{\\sqrt{60}} = 0.44\\%, \\qquad t_{\\mathrm{FM}} = \\frac{0.90}{0.44} \\approx 2.05."}</Math>
        <P>
          Just significant. But the slope series has lag-1 autocorrelation of <MathInline>{"0.2"}</MathInline> —
          momentum premia trend — and Newey&ndash;West with 6 lags inflates the standard error to{" "}
          <MathInline>{"0.53\\%"}</MathInline>, dragging the t-stat to <MathInline>{"1.7"}</MathInline>. The premium is{" "}
          <em>plausible but unproven</em> on this sample: sixty months is simply not much evidence about a noisy,
          autocorrelated premium, no matter how wide the panel is. That is the recurring lesson of the two-pass logic —
          the cross-section buys you precision <em>within</em> a period, but the number of periods still governs what
          you can claim.
        </P>
      </Callout>
      <P>
        The tradable version is <Code>ek.strategy.CsMomentum</Code>: rank on the lagged 12-1 return, long the top
        fraction, short the bottom, rebalance monthly, with all weights shifted so no future information leaks in.
      </P>
      <CodeBlock
        filename="cs_momentum.py"
        code={`import edgekit as ek

strat = ek.strategy.CsMomentum(lookback=126, skip=21,
                               top_frac=0.2, rebalance="ME")
out = strat.backtest(prices)        # prices: T×N DataFrame

out["weights"]   # T×N weights, causal (shifted after formation)
out["returns"]   # long-short portfolio return series

# then treat it like any strategy: gauntlet first, sizing second
sr = ek.metrics.sharpe(out["returns"], periods_per_year=252)`}
      />

      <H2>Data-snooping in the factor zoo</H2>
      <P>
        Hundreds of published factors, thousands of unpublished ones — and every one of them was found by researchers
        running sorts and Fama&ndash;MacBeth regressions on largely the <em>same</em> historical panel. That is a
        textbook multiple-testing problem: test 300 candidate characteristics at the{" "}
        <MathInline>{"|t| > 2"}</MathInline> bar and you expect a dozen &ldquo;discoveries&rdquo; from pure noise.
      </P>
      <Table
        head={["Claim", "The snooping failure mode", "Defence"]}
        rows={[
          ["A new factor works", "300 candidates tested, winners published", "Raise the bar: |t| > 3, not 2 (see multiple testing)"],
          ["Premium is stable", "Formation window tuned in-sample", "Out-of-sample and post-publication data only"],
          ["Spread is tradable", "D1 leg lives in illiquid micro-caps", "Cost model + capacity check before believing it"],
          ["Factor is 'new'", "Correlated 0.9 with value or momentum", "Regress it on the survivors; test the residual"],
        ]}
      />
      <Callout kind="warn" title="The zoo is a graveyard with good marketing">
        Most published premia shrink by half or vanish outright after publication — part arbitrage, mostly snooping.
        Treat a factor exactly like a backtest: the historical t-stat is the <em>start</em> of the argument, not the
        end. Apply the deflated bars from <A href="/tutorials/multiple-testing">multiple testing</A> and the full
        skepticism of <A href="/tutorials/why-backtests-lie">why backtests lie</A> — a cross-section of 100 assets
        multiplies your data, but it multiplies your ways to fool yourself just as fast.
      </Callout>

      <P>
        <Strong>Next:</Strong> cross-sectional logic asks &ldquo;which asset&rdquo;; the event study asks &ldquo;what
        happens <em>after</em> a defined trigger&rdquo; — and how to test it without fooling yourself.{" "}
        <A href="/tutorials/event-studies">Event studies &amp; seasonality</A>.
      </P>
    </>
  );
}
