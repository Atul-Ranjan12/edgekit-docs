import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Time-series statistics" };

export default function Page() {
  return (
    <>
      <H1>Time-series statistics</H1>
      <Lead>
        Everything in classical statistics quietly assumed independent observations. Financial data laugh at
        that: returns cluster, prices trend, volatility begets volatility. This chapter rebuilds the essentials
        for dependent data — stationarity, autocovariance, white noise versus iid — works the AR(1) model
        completely (mean, variance, ACF, the unit root at <MathInline>{"\\varphi = 1"}</MathInline>), derives how
        autocorrelation shrinks your effective sample size, and demonstrates the spurious-regression trap that
        has fooled a century of researchers.
      </Lead>

      <Callout kind="tip" title="Intuition — why dependence changes everything">
        <P>
          With iid data, 1,000 observations carry 1,000 observations&rsquo; worth of information. With positively
          autocorrelated data, consecutive points partly repeat each other — you may effectively have 300, and
          every standard error computed under the iid assumption is too small, every t-statistic too large,
          every backtest too confident. Worse, if the series is not even stationary — if its mean or variance
          drifts — then averaging over time estimates nothing at all: there is no fixed quantity to converge to.
          The two questions of this chapter, in order: <em>is there a stable distribution to learn about?</em>{" "}
          (stationarity), and <em>how fast do we learn it?</em> (autocorrelation and effective sample size).
        </P>
      </Callout>

      <H2>Stationarity: strict and weak</H2>
      <P>
        A process <MathInline>{"\\{X_t\\}"}</MathInline> is <Strong>strictly stationary</Strong> if every
        finite-dimensional distribution is shift-invariant:{" "}
        <MathInline>{"(X_{t_1}, \\dots, X_{t_k}) \\overset{d}{=} (X_{t_1+h}, \\dots, X_{t_k+h})"}</MathInline>{" "}
        for all <MathInline>{"k, h"}</MathInline> and time points. It is{" "}
        <Strong>weakly (covariance) stationary</Strong> if only the first two moments are shift-invariant:
      </P>
      <Math>{"\\mathbb{E}[X_t] = \\mu \\ \\ \\forall t, \\qquad \\operatorname{Cov}(X_t, X_{t+h}) = \\gamma(h) \\ \\text{ depends on } h \\text{ only (and } \\gamma(0) < \\infty)."}</Math>
      <P>
        Neither implies the other in general. Strict + finite second moments <MathInline>{"\\Rightarrow"}</MathInline>{" "}
        weak; but an iid sequence of Cauchy variables is strictly stationary and <em>not</em> weakly stationary
        (no variance exists — see <A href="/probstats/common-distributions">the distribution zoo</A>). Conversely
        a weakly stationary process can have wildly time-varying higher moments. Counterexamples to hold in
        mind:
      </P>
      <Ul>
        <Li>
          <Strong>White noise:</Strong> stationary (both senses if iid Gaussian). The boring baseline.
        </Li>
        <Li>
          <Strong>Random walk</Strong> <MathInline>{"P_t = P_{t-1} + \\varepsilon_t"}</MathInline>: not
          stationary in any sense — <MathInline>{"\\operatorname{Var}(P_t) = t\\sigma^2"}</MathInline> grows
          without bound. Its <em>increments</em> are stationary.
        </Li>
        <Li>
          <Strong>Deterministic seasonality</Strong> <MathInline>{"X_t = \\cos(2\\pi t/12) + \\varepsilon_t"}</MathInline>:
          the mean depends on <MathInline>{"t"}</MathInline> — not stationary, though it looks tame.
        </Li>
        <Li>
          <Strong>GARCH returns:</Strong> weakly stationary (constant unconditional moments) yet the{" "}
          <em>conditional</em> variance moves every day — stationarity is about unconditional distributions.
        </Li>
      </Ul>
      <ChartFigure
        name="tut/stationary_vs_randomwalk"
        alt="A mean-reverting stationary series oscillating in a band next to a random walk wandering away with growing spread"
        caption="A stationary AR(1) (left) is tethered: it forgets its past exponentially fast and its histogram is the same in any window. The random walk (right) never forgets anything - variance grows linearly in t, so time averages estimate nothing. Levels of prices are the right panel; returns are (approximately) the left."
      />
      <Callout kind="note" title="Quant lens — stationarity is why you work with returns, not prices">
        Prices are (near) random walks: nonstationary, so a sample mean of prices is meaningless and any moment
        you estimate from them is an artifact of the window. Returns — the differences of log prices — are
        approximately stationary, which is the entire reason the pipeline in{" "}
        <A href="/tutorials/time-series-analysis">time-series analysis</A> transforms to returns before doing
        statistics. The transformation is not cosmetic: it is the difference between estimating a parameter that
        exists and one that does not. Regimes complicate this — parameters drift slowly — which is why estimates
        get windowed and why <A href="/tutorials/regime-detection">regime detection</A> exists.
      </Callout>

      <H2>Autocovariance, autocorrelation, and white noise vs iid</H2>
      <P>
        For a weakly stationary process, define the autocovariance{" "}
        <MathInline>{"\\gamma(h) = \\operatorname{Cov}(X_t, X_{t+h})"}</MathInline> and autocorrelation{" "}
        <MathInline>{"\\rho(h) = \\gamma(h)/\\gamma(0)"}</MathInline>. Basic properties:{" "}
        <MathInline>{"\\gamma(h) = \\gamma(-h)"}</MathInline> (symmetry),{" "}
        <MathInline>{"|\\gamma(h)| \\le \\gamma(0)"}</MathInline> (Cauchy&ndash;Schwarz, proved in{" "}
        <A href="/probstats/inequalities-and-bounds">Inequalities &amp; tail bounds</A>), and the whole function
        must be positive semi-definite — because{" "}
        <MathInline>{"\\operatorname{Var}(\\sum a_i X_{t_i}) \\ge 0"}</MathInline> for any weights, exactly the
        argument that makes covariance matrices PSD in{" "}
        <A href="/probstats/joint-distributions">Joint distributions</A>. Not every damped sequence is a valid
        ACF.
      </P>
      <P>
        <Strong>White noise</Strong> <MathInline>{"\\{\\varepsilon_t\\} \\sim \\mathrm{WN}(0, \\sigma^2)"}</MathInline>{" "}
        means mean zero, constant variance, and <MathInline>{"\\gamma(h) = 0"}</MathInline> for{" "}
        <MathInline>{"h \\ne 0"}</MathInline> — <em>uncorrelated</em>, nothing more. IID is strictly stronger:
        independence kills all functional relationships, not just linear ones. The canonical finance example of
        the gap: GARCH returns are white noise (uncorrelated — no linear predictability, consistent with a
        martingale null) while their <em>squares</em> are strongly autocorrelated — volatility is predictable
        even when direction is not. This <Strong>ARCH effect</Strong> is the single most robust stylised fact of
        asset returns, and the reason <A href="/tutorials/arima-and-garch">ARIMA &amp; GARCH</A> is a chapter and
        not a footnote.
      </P>

      <H2>AR(1), worked completely</H2>
      <P>
        The workhorse model of mean reversion. With{" "}
        <MathInline>{"\\{\\varepsilon_t\\} \\sim \\mathrm{WN}(0,\\sigma^2)"}</MathInline>:
      </P>
      <Math>{"X_t = c + \\varphi\\,X_{t-1} + \\varepsilon_t."}</Math>
      <Callout kind="tip" title="Derivation — stationarity condition, mean, variance, ACF of AR(1)">
        <P>
          <Strong>Stationary solution.</Strong> Iterate the recursion backwards{" "}
          <MathInline>{"k"}</MathInline> times:
        </P>
        <Math>{"X_t = c\\sum_{j=0}^{k-1}\\varphi^j + \\varphi^k X_{t-k} + \\sum_{j=0}^{k-1} \\varphi^j\\,\\varepsilon_{t-j}."}</Math>
        <P>
          If <MathInline>{"|\\varphi| < 1"}</MathInline>, the term{" "}
          <MathInline>{"\\varphi^k X_{t-k} \\to 0"}</MathInline> (in mean square) and the sums converge,
          leaving the <Strong>MA(&infin;) representation</Strong>{" "}
          <MathInline>{"X_t = \\frac{c}{1-\\varphi} + \\sum_{j=0}^{\\infty} \\varphi^j \\varepsilon_{t-j}"}</MathInline>
          — a fixed, time-invariant filter of the noise, hence stationary. If{" "}
          <MathInline>{"|\\varphi| \\ge 1"}</MathInline> no stationary solution exists.
        </P>
        <P>
          <Strong>Mean.</Strong> Take expectations of the recursion under stationarity ({" "}
          <MathInline>{"\\mathbb{E}[X_t] = \\mathbb{E}[X_{t-1}] = \\mu"}</MathInline>):{" "}
          <MathInline>{"\\mu = c + \\varphi\\mu \\Rightarrow \\mu = c/(1-\\varphi)"}</MathInline>.
        </P>
        <P>
          <Strong>Variance.</Strong> Because <MathInline>{"\\varepsilon_t"}</MathInline> is uncorrelated with{" "}
          <MathInline>{"X_{t-1}"}</MathInline> (which depends only on older noise), variances add:
        </P>
        <Math>{"\\gamma(0) = \\varphi^2\\gamma(0) + \\sigma^2 \\;\\Rightarrow\\; \\gamma(0) = \\frac{\\sigma^2}{1-\\varphi^2}."}</Math>
        <P>
          <Strong>ACF.</Strong> Multiply the (centred) recursion by <MathInline>{"X_{t-h}"}</MathInline>,{" "}
          <MathInline>{"h \\ge 1"}</MathInline>, and take expectations; the noise term drops out:
        </P>
        <Math>{"\\gamma(h) = \\varphi\\,\\gamma(h-1) \\;\\Rightarrow\\; \\gamma(h) = \\varphi^h \\gamma(0) \\;\\Rightarrow\\; \\rho(h) = \\varphi^{|h|}."}</Math>
        <P>
          Geometric decay with rate <MathInline>{"\\varphi"}</MathInline> — the process forgets its past
          exponentially, with half-life <MathInline>{"\\ln 2 / \\ln(1/\\varphi)"}</MathInline>. These
          Yule&ndash;Walker steps are <em>the</em> derivation to be able to do on a whiteboard.
        </P>
      </Callout>
      <P>
        <Strong>Worked numbers.</Strong> Daily spread with{" "}
        <MathInline>{"c = 0.5, \\varphi = 0.9, \\sigma = 1"}</MathInline>. Long-run mean{" "}
        <MathInline>{"\\mu = 0.5/0.1 = 5"}</MathInline>; stationary variance{" "}
        <MathInline>{"1/(1-0.81) = 5.26"}</MathInline>, sd <MathInline>{"2.29"}</MathInline> — more than double
        the shock sd, because shocks accumulate before decaying. Autocorrelations:{" "}
        <MathInline>{"\\rho(1)=0.9, \\rho(5)=0.59, \\rho(20)=0.12"}</MathInline>; half-life{" "}
        <MathInline>{"\\ln 2/\\ln(1/0.9) \\approx 6.6"}</MathInline> days — the timescale a mean-reversion trade
        on this spread should hold for.
      </P>
      <P>
        <Strong>The unit root.</Strong> At <MathInline>{"\\varphi = 1"}</MathInline> (and{" "}
        <MathInline>{"c = 0"}</MathInline>) the recursion is the random walk:{" "}
        <MathInline>{"X_t = X_0 + \\sum_{s \\le t}\\varepsilon_s"}</MathInline>, with{" "}
        <MathInline>{"\\operatorname{Var}(X_t) = t\\sigma^2"}</MathInline> and{" "}
        <MathInline>{"\\operatorname{Corr}(X_t, X_{t+h}) = \\sqrt{t/(t+h)} \\to 1"}</MathInline>: shocks are{" "}
        <em>permanent</em>, nothing mean-reverts, and every formula above (mean{" "}
        <MathInline>{"c/(1-\\varphi)"}</MathInline>, variance <MathInline>{"\\sigma^2/(1-\\varphi^2)"}</MathInline>)
        divides by zero. The boundary between <MathInline>{"\\varphi = 0.99"}</MathInline> (stationary, slow) and{" "}
        <MathInline>{"\\varphi = 1"}</MathInline> (nonstationary) is statistically delicate but conceptually
        absolute — it is the difference between a spread you can trade back to fair value and one that has no
        fair value.
      </P>

      <H2>MA(1) and the AR/MA signatures</H2>
      <P>
        The moving-average counterpart: <MathInline>{"X_t = \\mu + \\varepsilon_t + \\theta\\varepsilon_{t-1}"}</MathInline>.
        Mean <MathInline>{"\\mu"}</MathInline>; variance{" "}
        <MathInline>{"\\gamma(0) = (1+\\theta^2)\\sigma^2"}</MathInline>; first autocovariance{" "}
        <MathInline>{"\\gamma(1) = \\theta\\sigma^2"}</MathInline> (only the shared shock{" "}
        <MathInline>{"\\varepsilon_{t-1}"}</MathInline> overlaps); and{" "}
        <MathInline>{"\\gamma(h) = 0"}</MathInline> for <MathInline>{"h \\ge 2"}</MathInline> — the ACF{" "}
        <Strong>cuts off dead</Strong> after lag 1:
      </P>
      <Math>{"\\rho(1) = \\frac{\\theta}{1+\\theta^2}, \\qquad \\rho(h) = 0 \\ (h \\ge 2), \\qquad |\\rho(1)| \\le \\tfrac{1}{2} \\text{ (max at } \\theta = \\pm 1)."}</Math>
      <P>
        That bound is an interview classic in itself: no MA(1) can have first-lag autocorrelation above one half
        (maximise <MathInline>{"\\theta/(1+\\theta^2)"}</MathInline> by calculus, or note{" "}
        <MathInline>{"(1-\\theta)^2 \\ge 0"}</MathInline>). The identification signatures, read off any pair of
        ACF/PACF plots:
      </P>
      <Table
        head={["Model", "ACF", "PACF (partial ACF)"]}
        rows={[
          ["AR(p)", "Geometric / oscillating decay", "Cuts off after lag p"],
          ["MA(q)", "Cuts off after lag q", "Geometric decay"],
          ["ARMA(p,q)", "Decay after lag q", "Decay after lag p"],
          ["White noise", "Zero at all lags (within ±1.96/√n bands)", "Zero at all lags"],
        ]}
      />
      <ChartFigure
        name="tut/acf_plot"
        alt="Autocorrelation function bars decaying geometrically with significance bands around zero"
        caption="A sample ACF with plus-minus 1.96/sqrt(n) significance bands. Geometric decay says AR; a hard cutoff says MA; bars inside the bands at every lag are consistent with white noise - which for a return series is exactly the no-edge null."
      />

      <H2>Autocorrelation and the sample mean: effective sample size</H2>
      <P>
        Now the practical payoff. For a stationary series, the variance of the sample mean is not{" "}
        <MathInline>{"\\gamma(0)/n"}</MathInline>:
      </P>
      <Callout kind="tip" title="Derivation — variance of the mean under autocorrelation">
        <P>
          Expand the variance of the sum and collect by lag ({"there are "}
          <MathInline>{"n-k"}</MathInline> pairs at lag <MathInline>{"k"}</MathInline>):
        </P>
        <Math>{"\\operatorname{Var}(\\bar{X}) = \\frac{1}{n^2}\\sum_{s,t}\\gamma(s-t) = \\frac{\\gamma(0)}{n}\\Big[1 + 2\\sum_{k=1}^{n-1}\\Big(1 - \\frac{k}{n}\\Big)\\rho(k)\\Big] \\;\\approx\\; \\frac{\\gamma(0)}{n}\\Big(1 + 2\\sum_{k=1}^{\\infty}\\rho(k)\\Big)."}</Math>
        <P>
          For AR(1), <MathInline>{"\\sum_{k\\ge1}\\varphi^k = \\varphi/(1-\\varphi)"}</MathInline>, so the
          inflation factor is
        </P>
        <Math>{"1 + \\frac{2\\varphi}{1-\\varphi} = \\frac{1+\\varphi}{1-\\varphi}, \\qquad n_{\\mathrm{eff}} = n\\,\\frac{1-\\varphi}{1+\\varphi}."}</Math>
        <P>
          At <MathInline>{"\\varphi = 0.5"}</MathInline> the factor is 3: a thousand autocorrelated observations
          estimate the mean as precisely as 333 independent ones, and iid-based standard errors are too small by{" "}
          <MathInline>{"\\sqrt{3} \\approx 1.73"}</MathInline> — enough to turn a t-statistic of 2.0 into an
          honest 1.15. This is the same correction the CLT chapter derived (<A href="/probstats/lln-and-clt">LLN
          &amp; the CLT</A>), the reason Newey&ndash;West/HAC standard errors exist in{" "}
          <A href="/probstats/regression-inference">regression</A>, and the reason the{" "}
          <A href="/probstats/resampling-and-bootstrap">block bootstrap</A> resamples blocks.
        </P>
      </Callout>

      <H2>Spurious regression</H2>
      <P>
        The most expensive mistake in applied time series: regress one trending series on another, unrelated one,
        and the regression <em>looks</em> superb. Granger and Newbold&rsquo;s classic setup: two{" "}
        <em>independent</em> random walks <MathInline>{"x_t, y_t"}</MathInline>, regression{" "}
        <MathInline>{"y_t = \\alpha + \\beta x_t + u_t"}</MathInline>. The truth is{" "}
        <MathInline>{"\\beta = 0"}</MathInline>, yet the t-test rejects wildly. Why: the OLS t-statistic assumes
        iid errors, but here the residual inherits the random walks&rsquo; nonstationarity —{" "}
        <MathInline>{"u_t"}</MathInline> is itself (near) a random walk, its autocorrelation approaches 1, the
        effective sample size approaches <em>a handful</em>, and both series wander persistently so any finite
        window shows some incidental co-drift that OLS eagerly fits. Asymptotically the t-statistic diverges
        like <MathInline>{"\\sqrt{n}"}</MathInline> and <MathInline>{"R^2"}</MathInline> converges not to zero
        but to a nondegenerate random variable — more data makes the illusion <em>stronger</em>.
      </P>
      <ChartFigure
        name="ps/spurious_regression"
        alt="Two independent random walks that appear to track each other, with a scatter plot and fitted line showing a high R-squared"
        caption="Two independent random walks (left) look co-moving over any finite window; regressing one on the other (right) delivers a confident slope and a fat R-squared. Nothing is related - the residual is nonstationary, so every OLS standard error is fiction. First-difference (or cointegration-test) before you regress levels."
      />
      <CodeBlock
        filename="spurious_regression.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
n, trials = 250, 2000                    # one 'year' of daily levels, many experiments
rej, r2s = 0, []

for _ in range(trials):
    x = np.cumsum(rng.normal(size=n))    # independent random walks
    y = np.cumsum(rng.normal(size=n))
    X = np.column_stack([np.ones(n), x])
    b = np.linalg.lstsq(X, y, rcond=None)[0]
    u = y - X @ b
    s2 = u @ u / (n - 2)
    se_b = np.sqrt(s2 * np.linalg.inv(X.T @ X)[1, 1])
    t = b[1] / se_b
    rej += abs(t) > 1.96
    r2s.append(1 - (u @ u) / ((y - y.mean()) @ (y - y.mean())))

print(f"share with |t| > 1.96 : {rej/trials:.2f}   (should be 0.05; is ~0.8)")
print(f"median R^2            : {np.median(r2s):.2f}   (truth: zero relationship)")
# repeat with returns np.diff(...) instead of levels: rejection drops to ~5%.`}
      />
      <P>
        The repair kit: <Strong>difference</Strong> to returns before regressing (unit root removed, classical
        inference restored), or — when a genuine long-run level relationship is the hypothesis — test for{" "}
        <Strong>cointegration</Strong> (the residual of the levels regression must itself be stationary), which
        is the statistical foundation of pairs trading. The <Strong>Dickey&ndash;Fuller</Strong> idea supplies
        the test: fit <MathInline>{"\\Delta X_t = \\alpha + \\beta X_{t-1} + \\varepsilon_t"}</MathInline> and
        test <MathInline>{"\\beta = 0"}</MathInline> (unit root) against{" "}
        <MathInline>{"\\beta < 0"}</MathInline> (mean reversion — a negative pull toward the mean whenever the
        level is high). The subtlety earning its own tables: under the unit-root null the t-statistic does{" "}
        <em>not</em> follow a t distribution (the regressor is nonstationary, so CLT machinery fails); its
        Dickey&ndash;Fuller distribution has a 5% critical value near <MathInline>{"-2.86"}</MathInline>, well
        beyond the usual <MathInline>{"-1.65"}</MathInline>. Ignoring this rejects stationarity far too often —
        the same trap in reverse.
      </P>
      <P>
        Finally, the diagnostic that wraps up the chapter&rsquo;s toolkit: the <Strong>Ljung&ndash;Box</Strong>{" "}
        test aggregates the first <MathInline>{"h"}</MathInline> sample autocorrelations into
      </P>
      <Math>{"Q = n(n+2)\\sum_{k=1}^{h}\\frac{\\hat\\rho_k^2}{n-k} \\;\\sim\\; \\chi^2_h \\ \\text{under white noise},"}</Math>
      <P>
        (each <MathInline>{"\\hat\\rho_k \\approx \\mathcal{N}(0, 1/n)"}</MathInline> under the null, so the sum
        of squares is approximately chi-square — the small-sample factors sharpen the approximation). Run it on
        returns to test for linear predictability, and on <em>squared</em> returns to test for ARCH effects; a
        strategy&rsquo;s residual P&amp;L failing Ljung&ndash;Box is either exploitable structure you missed or
        dependence your standard errors ignored.
      </P>

      <H2>Interview problems</H2>
      <Callout kind="note" title="Problem 1 — Derive the ACF of AR(1)">
        <P>
          For stationary <MathInline>{"X_t = \\varphi X_{t-1} + \\varepsilon_t"}</MathInline>,{" "}
          <MathInline>{"|\\varphi|<1"}</MathInline>, derive <MathInline>{"\\rho(h)"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Multiply both sides by <MathInline>{"X_{t-h}"}</MathInline> (
          <MathInline>{"h \\ge 1"}</MathInline>) and take expectations. Since{" "}
          <MathInline>{"\\varepsilon_t"}</MathInline> is uncorrelated with anything before time{" "}
          <MathInline>{"t"}</MathInline>, <MathInline>{"\\mathbb{E}[\\varepsilon_t X_{t-h}] = 0"}</MathInline>,
          leaving the Yule&ndash;Walker recursion{" "}
          <MathInline>{"\\gamma(h) = \\varphi\\gamma(h-1)"}</MathInline>. Iterating from{" "}
          <MathInline>{"\\gamma(0)"}</MathInline>: <MathInline>{"\\gamma(h) = \\varphi^h\\gamma(0)"}</MathInline>,
          so <MathInline>{"\\rho(h) = \\varphi^{|h|}"}</MathInline> (symmetry gives negative lags). The slick
          alternative: from the MA(&infin;) form{" "}
          <MathInline>{"X_t = \\sum_j \\varphi^j \\varepsilon_{t-j}"}</MathInline>, compute{" "}
          <MathInline>{"\\gamma(h) = \\sigma^2\\sum_j \\varphi^j\\varphi^{j+h} = \\sigma^2\\varphi^h/(1-\\varphi^2)"}</MathInline>{" "}
          directly. Both take thirty seconds once practised; interviewers often follow up with &ldquo;and the
          PACF?&rdquo; — it is <MathInline>{"\\varphi"}</MathInline> at lag 1 and exactly zero beyond, the AR(1)
          signature.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — Effective sample size at rho = 0.5">
        <P>
          A daily signal has AR(1) autocorrelation <MathInline>{"\\rho(1) = 0.5"}</MathInline>. You have 3 years
          (756 days). How many <em>independent</em> observations do you effectively have, and what happens to a
          naive t-statistic of 2.4?
        </P>
        <P>
          <Strong>Solution.</Strong> Variance inflation factor{" "}
          <MathInline>{"(1+\\varphi)/(1-\\varphi) = 1.5/0.5 = 3"}</MathInline>, so{" "}
          <MathInline>{"n_{\\mathrm{eff}} = 756/3 = 252"}</MathInline> — three years of correlated days carry one
          year of information. The naive standard error is too small by{" "}
          <MathInline>{"\\sqrt{3}"}</MathInline>, so the honest t-statistic is{" "}
          <MathInline>{"2.4/\\sqrt{3} \\approx 1.39"}</MathInline> — not significant. The follow-up trap: this
          factor applies to inference about the <em>mean</em>; other statistics (variance, tail quantiles) have
          their own corrections, which is why block-resampling the whole statistic is often safer than plugging
          in one formula.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — Is a random walk stationary?">
        <P>
          Interviewer: &ldquo;Is <MathInline>{"P_t = P_{t-1} + \\varepsilon_t"}</MathInline> stationary? What
          about its increments? What does that mean for how you analyse prices?&rdquo;
        </P>
        <P>
          <Strong>Solution.</Strong> Not stationary:{" "}
          <MathInline>{"\\operatorname{Var}(P_t) = t\\sigma^2"}</MathInline> depends on{" "}
          <MathInline>{"t"}</MathInline> (and{" "}
          <MathInline>{"\\operatorname{Cov}(P_s, P_t) = \\min(s,t)\\,\\sigma^2"}</MathInline> depends on both
          times, not the gap). The increments <MathInline>{"\\Delta P_t = \\varepsilon_t"}</MathInline> are white
          noise — stationary. So the random walk is <em>difference-stationary</em> (integrated of order one,
          I(1)): analyse returns, not levels. The precise-answer bonus: even the <em>differences</em> of a
          trend-stationary series (stationary around a deterministic trend) behave differently — differencing an
          I(1) series is right, differencing a trend-stationary series over-differences and induces a spurious
          MA(1) with <MathInline>{"\\theta = -1"}</MathInline>. Knowing <em>which</em> kind of nonstationarity
          you face is what unit-root tests are for.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — Variance of cumulative returns under AR(1)">
        <P>
          Daily returns follow a stationary AR(1) with parameter <MathInline>{"\\varphi"}</MathInline> and
          shock variance <MathInline>{"\\sigma^2"}</MathInline>. What is the variance of the{" "}
          <MathInline>{"n"}</MathInline>-day cumulative return, for large <MathInline>{"n"}</MathInline>? Compare
          momentum (<MathInline>{"\\varphi > 0"}</MathInline>) and mean reversion (
          <MathInline>{"\\varphi < 0"}</MathInline>).
        </P>
        <P>
          <Strong>Solution.</Strong> Cumulative return{" "}
          <MathInline>{"S_n = \\sum_{t=1}^n r_t"}</MathInline>, and from the sample-mean derivation{" "}
          <MathInline>{"\\operatorname{Var}(S_n) = n^2\\operatorname{Var}(\\bar r) \\approx n\\,\\gamma(0)\\,\\frac{1+\\varphi}{1-\\varphi}"}</MathInline>{" "}
          with <MathInline>{"\\gamma(0) = \\sigma^2/(1-\\varphi^2)"}</MathInline>, i.e. long-run variance{" "}
          <MathInline>{"n\\sigma^2/(1-\\varphi)^2"}</MathInline>. For{" "}
          <MathInline>{"\\varphi = 0.2"}</MathInline>: multi-day volatility is{" "}
          <MathInline>{"1/0.8 = 1.25\\times"}</MathInline> (in variance, <MathInline>{"1.56\\times"}</MathInline>)
          what square-root-of-time scaling of daily vol predicts; for{" "}
          <MathInline>{"\\varphi = -0.2"}</MathInline> it is <MathInline>{"0.69\\times"}</MathInline> in variance.
          Momentum makes horizon risk grow <em>faster</em> than <MathInline>{"\\sqrt{t}"}</MathInline>, mean
          reversion slower — which is why naive square-root-of-time VaR scaling misprices multi-day risk in both
          directions, and why variance-ratio statistics (this ratio, estimated) test the random-walk hypothesis.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — Why difference at all?">
        <P>
          &ldquo;Your junior regressed the S&amp;P level on cumulative rainfall in Iowa and got{" "}
          <MathInline>{"R^2 = 0.7"}</MathInline>, t = 12. Diagnose, explain the mechanism, prescribe.&rdquo;
        </P>
        <P>
          <Strong>Solution.</Strong> Diagnosis: spurious regression — both series are integrated (near random
          walks), so the regression residual is nonstationary and every classical standard error is invalid;
          Granger&ndash;Newbold showed |t| &gt; 1.96 occurs in roughly three quarters of such regressions and
          the t-statistic <em>diverges</em> with sample size, while <MathInline>{"R^2"}</MathInline> stays
          large. Mechanism: OLS inference needs the error&rsquo;s effective sample size to grow; a random-walk
          error has autocorrelation → 1, so information accumulates like <MathInline>{"O(1)"}</MathInline>, not{" "}
          <MathInline>{"O(n)"}</MathInline> — the t-statistic is comparing a wandering fit to standard errors
          that assume it cannot wander. Prescription: regress <em>returns on returns</em> (differencing restores
          stationarity and rejection rates fall to 5%), or if a levels relationship is genuinely hypothesised,
          run a cointegration test — Dickey&ndash;Fuller on the levels residual against its nonstandard critical
          values. If the residual is stationary, the pair is cointegrated and the levels regression is
          meaningful; that test is precisely the entry ticket to pairs trading.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> with dependence understood, the last tool is brute force done right — generating
        random draws, variance reduction, and the <MathInline>{"1/\\sqrt{n}"}</MathInline> law of simulation.{" "}
        <A href="/probstats/monte-carlo-methods">Simulation &amp; Monte Carlo</A>.
      </P>
    </>
  );
}
