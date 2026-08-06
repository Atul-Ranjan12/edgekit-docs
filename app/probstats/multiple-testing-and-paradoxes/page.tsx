import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Multiple testing & paradoxes" };

export default function Page() {
  return (
    <>
      <H1>Multiple testing &amp; paradoxes</H1>
      <Lead>
        A single hypothesis test controls its error rate. A <em>search</em> over many hypotheses does not — and
        almost everything a quant does is a search. This chapter builds the machinery for testing many things at
        once (FWER, Bonferroni, Holm, FDR, Benjamini&ndash;Hochberg), derives the{" "}
        <MathInline>{"\\sqrt{2\\ln N}"}</MathInline> law for the best of <MathInline>{"N"}</MathInline> random
        strategies, and then tours the paradoxes — Simpson&rsquo;s, Berkson&rsquo;s, regression to the mean — that
        make honest-looking data lie.
      </Lead>

      <Callout kind="tip" title="Intuition — the lottery you accidentally run">
        <P>
          One fair coin flipped 100 times almost never shows 60 heads. But hand a coin to a thousand people and{" "}
          <em>someone</em> will — with near certainty. Multiple testing is the discipline of remembering how many
          coins you handed out. Every parameter grid, every universe scan, every discarded variant of a backtest is
          another coin, and the best result you keep is the <em>maximum</em> of many draws, not a typical draw. The
          mathematics of maxima is brutal: the expected best of <MathInline>{"N"}</MathInline> pure-noise
          strategies grows like <MathInline>{"\\sqrt{2\\ln N}"}</MathInline> standard errors — slowly, but
          relentlessly. Everything in this chapter is a defence against being fooled by your own search.
        </P>
      </Callout>

      <H2>The multiplicity problem and FWER</H2>
      <P>
        Suppose you run <MathInline>{"m"}</MathInline> hypothesis tests, each at level{" "}
        <MathInline>{"\\alpha"}</MathInline>. Under the global null (all <MathInline>{"m"}</MathInline> nulls
        true), each test has probability <MathInline>{"\\alpha"}</MathInline> of a false rejection. The{" "}
        <Strong>family-wise error rate</Strong> is the probability of making <em>at least one</em> false
        rejection:
      </P>
      <Math>{"\\mathrm{FWER} = \\mathbb{P}\\big(V \\ge 1\\big), \\qquad V = \\#\\{\\text{false rejections}\\}."}</Math>
      <P>
        If the tests are independent, <MathInline>{"\\mathrm{FWER} = 1 - (1-\\alpha)^m"}</MathInline>. With{" "}
        <MathInline>{"m = 20"}</MathInline> and <MathInline>{"\\alpha = 0.05"}</MathInline>:
      </P>
      <Math>{"1 - 0.95^{20} = 1 - 0.358 = 0.642."}</Math>
      <P>
        A 64% chance of at least one &ldquo;significant&rdquo; discovery from pure noise — and the expected number
        of false positives is <MathInline>{"m\\alpha = 1"}</MathInline> exactly, by linearity of expectation over
        indicator variables (see <A href="/probstats/random-variables">Random variables &amp; moments</A>). One
        spurious winner per twenty tries is not bad luck; it is the arithmetic default.
      </P>
      <ChartFigure
        name="tut/multiple_testing"
        alt="Probability of at least one false positive rising quickly toward one as the number of independent tests grows"
        caption="FWER as a function of the number of tests at alpha = 0.05. By 14 tests you are more likely than not to have at least one false positive; by 60 it is near certainty. A parameter sweep is a family of tests whether you call it one or not."
      />

      <H2>Bonferroni and Holm</H2>
      <P>
        The oldest fix is <Strong>Bonferroni</Strong>: test each hypothesis at level{" "}
        <MathInline>{"\\alpha/m"}</MathInline>.
      </P>
      <Callout kind="tip" title="Proof — Bonferroni controls FWER, via the union bound">
        <P>
          Let <MathInline>{"A_i"}</MathInline> be the event that true null <MathInline>{"i"}</MathInline> is
          falsely rejected, so <MathInline>{"\\mathbb{P}(A_i) \\le \\alpha/m"}</MathInline>. The union bound
          (Boole&rsquo;s inequality, proved in{" "}
          <A href="/probstats/inequalities-and-bounds">Inequalities &amp; tail bounds</A>) gives
        </P>
        <Math>{"\\mathrm{FWER} = \\mathbb{P}\\Big(\\bigcup_{i \\in \\text{true nulls}} A_i\\Big) \\le \\sum_i \\mathbb{P}(A_i) \\le m_0 \\cdot \\frac{\\alpha}{m} \\le \\alpha,"}</Math>
        <P>
          where <MathInline>{"m_0 \\le m"}</MathInline> is the number of true nulls. No independence assumption is
          used anywhere — Bonferroni is valid under <em>arbitrary</em> dependence between the tests, which is why
          it survives in finance where every test shares the same underlying prices. The price of that robustness
          is conservatism: with correlated tests the effective number of independent looks is smaller than{" "}
          <MathInline>{"m"}</MathInline>, and Bonferroni over-corrects.
        </P>
      </Callout>
      <P>
        <Strong>Holm&rsquo;s step-down procedure</Strong> dominates Bonferroni at no cost. Sort the p-values{" "}
        <MathInline>{"p_{(1)} \\le \\cdots \\le p_{(m)}"}</MathInline> and compare{" "}
        <MathInline>{"p_{(k)}"}</MathInline> against <MathInline>{"\\alpha/(m-k+1)"}</MathInline>, rejecting
        sequentially until the first failure, then stopping. The smallest p-value still faces{" "}
        <MathInline>{"\\alpha/m"}</MathInline>, but each subsequent one faces a looser bar because a rejection
        removes one hypothesis from the family. Holm controls FWER under arbitrary dependence too (same union
        bound applied to the remaining nulls at each step) and never rejects fewer hypotheses than Bonferroni —
        there is no reason to ever prefer plain Bonferroni.
      </P>

      <H2>False discovery rate and Benjamini&ndash;Hochberg</H2>
      <P>
        FWER is the right target when a single false positive is catastrophic. But in a screen of 10,000 signals
        you do not need <em>zero</em> false discoveries — you need the <em>proportion</em> of your discoveries
        that are false to be small. That is the <Strong>false discovery rate</Strong>:
      </P>
      <Math>{"\\mathrm{FDR} = \\mathbb{E}\\!\\left[\\frac{V}{\\max(R,1)}\\right],"}</Math>
      <P>
        where <MathInline>{"R"}</MathInline> is the total number of rejections. The{" "}
        <Strong>Benjamini&ndash;Hochberg</Strong> procedure at level <MathInline>{"q"}</MathInline>: sort the
        p-values, find the <em>largest</em> <MathInline>{"k"}</MathInline> with
      </P>
      <Math>{"p_{(k)} \\le \\frac{k}{m}\\,q,"}</Math>
      <P>
        and reject hypotheses <MathInline>{"1,\\dots,k"}</MathInline>. Under independent (or positively
        dependent) p-values, BH guarantees <MathInline>{"\\mathrm{FDR} \\le \\frac{m_0}{m} q \\le q"}</MathInline>.
      </P>
      <Callout kind="tip" title="Proof sketch — why the BH line works">
        <P>
          The intuition: if you reject everything with <MathInline>{"p \\le t"}</MathInline>, the true nulls
          contribute about <MathInline>{"m_0 t"}</MathInline> false discoveries (null p-values are Uniform(0,1),
          by the probability integral transform proved in{" "}
          <A href="/probstats/order-statistics">Order statistics</A>), while the observed count of discoveries is{" "}
          <MathInline>{"R(t)"}</MathInline>. The estimated FDR at threshold <MathInline>{"t"}</MathInline> is
          therefore <MathInline>{"\\widehat{\\mathrm{FDR}}(t) \\approx m t / R(t)"}</MathInline>. Setting{" "}
          <MathInline>{"t = p_{(k)}"}</MathInline>, where <MathInline>{"R = k"}</MathInline>, the condition{" "}
          <MathInline>{"m\\,p_{(k)}/k \\le q"}</MathInline> is exactly the BH rule: choose the most generous
          threshold whose <em>estimated</em> false-discovery proportion is still below{" "}
          <MathInline>{"q"}</MathInline>. The formal proof (Benjamini &amp; Hochberg 1995) makes this exact with a
          clever martingale argument, showing the expectation is bounded by{" "}
          <MathInline>{"m_0 q / m"}</MathInline>.
        </P>
      </Callout>
      <P>
        <Strong>Worked example (by hand).</Strong> Five signals produce p-values{" "}
        <MathInline>{"0.005,\\ 0.011,\\ 0.020,\\ 0.040,\\ 0.130"}</MathInline>; take{" "}
        <MathInline>{"q = 0.05"}</MathInline>. The BH thresholds <MathInline>{"kq/m"}</MathInline> are{" "}
        <MathInline>{"0.01, 0.02, 0.03, 0.04, 0.05"}</MathInline>. Compare in order: 0.005 ≤ 0.01 ✓, 0.011 ≤ 0.02
        ✓, 0.020 ≤ 0.03 ✓, 0.040 ≤ 0.04 ✓, 0.130 ≤ 0.05 ✗. The largest passing index is{" "}
        <MathInline>{"k = 4"}</MathInline>, so BH rejects the first <em>four</em>. Bonferroni at the same level
        tests each against <MathInline>{"0.05/5 = 0.01"}</MathInline> and rejects only <em>one</em>. That is the
        trade: BH buys power by tolerating a controlled fraction of false discoveries instead of forbidding them.
      </P>
      <ChartFigure
        name="ps/fdr_bh"
        alt="Sorted p-values plotted against rank with the rising Benjamini-Hochberg line, rejections below the largest crossing highlighted"
        caption="Benjamini-Hochberg by picture: sorted p-values against the line kq/m. Everything up to the last point under the line is rejected — including points that individually sit above the line, which is what makes BH a step-up procedure rather than a per-test threshold."
      />

      <H2>Data snooping: the expected maximum Sharpe of N random strategies</H2>
      <P>
        Now the quant version, and the headline derivation of the chapter. You backtest{" "}
        <MathInline>{"N"}</MathInline> strategies that are all pure noise over <MathInline>{"T"}</MathInline>{" "}
        observations. Each estimated Sharpe ratio is approximately Gaussian around zero (CLT; see{" "}
        <A href="/probstats/lln-and-clt">LLN &amp; the CLT</A>) with standard error{" "}
        <MathInline>{"\\sigma_{SR} \\approx 1/\\sqrt{T}"}</MathInline> in per-period units. What does the{" "}
        <em>best</em> one look like?
      </P>
      <Callout kind="tip" title="Derivation — E[max] of N standard normals is about sqrt(2 ln N)">
        <P>
          Let <MathInline>{"Z_1,\\dots,Z_N"}</MathInline> be iid standard normal and{" "}
          <MathInline>{"M_N = \\max_i Z_i"}</MathInline>. <Strong>Upper bound.</Strong> The Gaussian tail obeys{" "}
          <MathInline>{"\\mathbb{P}(Z > x) \\le e^{-x^2/2}"}</MathInline> for <MathInline>{"x \\ge 0"}</MathInline>{" "}
          (Chernoff bound). By the union bound,
        </P>
        <Math>{"\\mathbb{P}(M_N > x) \\le N\\,\\mathbb{P}(Z > x) \\le N e^{-x^2/2},"}</Math>
        <P>
          which drops below any <MathInline>{"\\varepsilon"}</MathInline> once{" "}
          <MathInline>{"x^2/2 > \\ln(N/\\varepsilon)"}</MathInline>, i.e. just above{" "}
          <MathInline>{"\\sqrt{2\\ln N}"}</MathInline>. <Strong>Lower bound.</Strong> For{" "}
          <MathInline>{"x = (1-\\delta)\\sqrt{2\\ln N}"}</MathInline>, the tail satisfies{" "}
          <MathInline>{"\\mathbb{P}(Z > x) \\gtrsim e^{-x^2/2}/x = N^{-(1-\\delta)^2}/x"}</MathInline>, so the
          expected number of exceedances <MathInline>{"N\\,\\mathbb{P}(Z>x) \\to \\infty"}</MathInline>. By
          independence,
        </P>
        <Math>{"\\mathbb{P}(M_N \\le x) = \\big(1 - \\mathbb{P}(Z > x)\\big)^N \\le e^{-N\\mathbb{P}(Z>x)} \\to 0."}</Math>
        <P>
          Squeezed from both sides, <MathInline>{"M_N / \\sqrt{2\\ln N} \\to 1"}</MathInline> in probability, and
          indeed <MathInline>{"\\mathbb{E}[M_N] = \\sqrt{2\\ln N}\\,(1 + o(1))"}</MathInline>. Scaling by the
          Sharpe standard error, the expected best in-sample Sharpe of <MathInline>{"N"}</MathInline> noise
          strategies is
        </P>
        <Math>{"\\mathbb{E}\\big[\\max_i \\widehat{SR}_i\\big] \\approx \\sigma_{SR}\\,\\sqrt{2\\ln N}."}</Math>
        <P>
          The growth is only logarithmic — but <MathInline>{"\\sqrt{2\\ln 100} \\approx 3.0"}</MathInline> and{" "}
          <MathInline>{"\\sqrt{2\\ln 1000} \\approx 3.7"}</MathInline> standard errors. With one year of daily
          data the annualised Sharpe standard error is about 1, so the best of a thousand random strategies shows
          a Sharpe near <em>3.7</em>. This is the mathematical core of the deflated Sharpe ratio and of{" "}
          <A href="/tutorials/overfitting-detection">overfitting detection</A>: any reported Sharpe must be judged
          against the number of trials that produced it.
        </P>
      </Callout>
      <P>
        <Strong>Worked numbers.</Strong> One year of daily data, <MathInline>{"T = 252"}</MathInline>. The
        annualised Sharpe estimate under the null has standard error{" "}
        <MathInline>{"\\sqrt{252}/\\sqrt{252} = 1.0"}</MathInline>. Searching{" "}
        <MathInline>{"N = 50"}</MathInline> parameter combinations:{" "}
        <MathInline>{"\\sqrt{2\\ln 50} = \\sqrt{7.82} \\approx 2.80"}</MathInline>. Your grid search is{" "}
        <em>expected</em> to hand you a Sharpe-2.8 strategy from pure noise. A backtest that reports Sharpe 2.5
        after trying 50 variants has, on this evidence alone, found nothing.
      </P>
      <CodeBlock
        filename="max_sharpe_of_noise.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
N, T = 1000, 252                       # 1000 noise strategies, 1 year of daily returns
rets = rng.normal(0.0, 0.01, size=(N, T))   # zero-edge daily returns

sr = np.sqrt(252) * rets.mean(axis=1) / rets.std(axis=1, ddof=1)
print(f"best in-sample Sharpe : {sr.max():.2f}")
print(f"sqrt(2 ln N) theory   : {np.sqrt(2*np.log(N)):.2f}")
print(f"share with SR > 2     : {(sr > 2).mean():.3f}")
# best in-sample Sharpe : ~3.7   -- matches sqrt(2 ln 1000) = 3.72
# a full ~2% of pure-noise strategies clear the 'Sharpe 2' bar`}
      />
      <Callout kind="note" title="Quant lens — why out-of-sample decay is the norm, not bad luck">
        The selected maximum is biased upward by construction: conditional on being the best of{" "}
        <MathInline>{"N"}</MathInline>, a strategy&rsquo;s in-sample Sharpe equals its (possibly zero) true skill{" "}
        <em>plus</em> a maximum-of-noise term of order <MathInline>{"\\sqrt{2\\ln N}/\\sqrt{T}"}</MathInline>.
        Out of sample the noise term resets to mean zero, so performance drops by exactly the selection bonus on
        average — even if the strategy is genuinely good. This is regression to the mean wearing a trading
        costume, and it is why <A href="/tutorials/why-backtests-lie">Why backtests lie</A> treats the number of
        trials as a first-class input, and why the honest fixes are out-of-sample data the search never touched,
        Bonferroni/BH-style haircuts on t-statistics, or deflated Sharpe ratios.
      </Callout>

      <H2>The garden of forking paths</H2>
      <P>
        Explicit grids are the easy case — at least <MathInline>{"N"}</MathInline> is countable. The insidious
        version is the <Strong>garden of forking paths</Strong> (Gelman&rsquo;s phrase): choices made <em>after
        seeing the data</em> that would have been made differently had the data looked different. Each fork is a
        silent test. The taxonomy every quant should recognise in their own work:
      </P>
      <Ul>
        <Li>
          <Strong>Parameter snooping:</Strong> tuning lookbacks, thresholds, exits until the equity curve looks
          right — the explicit grid.
        </Li>
        <Li>
          <Strong>Universe selection:</Strong> the strategy &ldquo;works on tech stocks&rdquo; because 11 sectors
          were tried and one passed.
        </Li>
        <Li>
          <Strong>Period selection:</Strong> starting the backtest in 2009 (conveniently after the crash) or
          excluding &ldquo;unrepresentative&rdquo; regimes.
        </Li>
        <Li>
          <Strong>Metric shopping:</Strong> reporting Sharpe when Sortino is bad, hit rate when Sharpe is bad,
          CAGR when both are bad.
        </Li>
        <Li>
          <Strong>Outlier surgery:</Strong> removing the one trade that &ldquo;was a data error&rdquo; — after
          noticing it was the worst trade.
        </Li>
        <Li>
          <Strong>Stopping rules:</Strong> ending the research project the week the result is significant (the
          sequential-peeking problem from{" "}
          <A href="/probstats/hypothesis-testing">Hypothesis tests</A>).
        </Li>
      </Ul>
      <P>
        <Strong>Publication and survivorship bias</Strong> are the same phenomenon at the level of the ecosystem:
        journals publish the significant results, fund databases contain the funds that survived. A fund
        graveyard is a filter on the maximum — the industry-wide average track record you observe is
        conditioned on survival, which is conditioned on past returns. Roughly half of all funds in major
        databases at inception have disappeared within a decade; averaging the survivors overstates realised
        returns by percentage points per year. When you evaluate a universe of managers or published anomalies,
        you are always looking at order statistics, never at typical draws.
      </P>

      <H2>Simpson&rsquo;s paradox</H2>
      <P>
        Multiple testing corrupts inference by selection. The paradoxes corrupt it by <em>aggregation</em>.{" "}
        <Strong>Simpson&rsquo;s paradox:</Strong> a relationship that holds in every subgroup can reverse when
        the groups are pooled. A trading example with concrete numbers — two execution algos, split by market
        regime:
      </P>
      <Table
        head={["", "Calm days: fills ok / total", "Volatile days: fills ok / total", "Overall"]}
        rows={[
          ["Algo A", "81/87 (93%)", "192/263 (73%)", "273/350 (78%)"],
          ["Algo B", "234/270 (87%)", "55/80 (69%)", "289/350 (83%)"],
        ]}
      />
      <P>
        Algo A is better on calm days (93% vs 87%) <em>and</em> better on volatile days (73% vs 69%) — yet worse
        overall (78% vs 83%). No arithmetic error: A was routed mostly to volatile days (263 of 350), where{" "}
        <em>everyone</em> does badly, while B enjoyed mostly calm days. The pooled comparison is confounded by
        the regime mix. Formally, with regime <MathInline>{"R"}</MathInline> and algo{" "}
        <MathInline>{"T"}</MathInline>,
      </P>
      <Math>{"\\mathbb{P}(\\text{ok} \\mid T) = \\sum_r \\mathbb{P}(\\text{ok} \\mid T, R=r)\\,\\mathbb{P}(R=r \\mid T),"}</Math>
      <P>
        and the weights <MathInline>{"\\mathbb{P}(R = r \\mid T)"}</MathInline> differ across algos — the law of
        total probability with different mixing weights can reverse any inequality.
      </P>
      <ChartFigure
        name="ps/simpsons_paradox"
        alt="Two subgroup trends both sloping one way while the pooled trend slopes the opposite way"
        caption="Simpson's paradox: within each subgroup the relationship points one way; pooling flips it because the groups have different sizes and baselines. The pooled slope answers a different question than the subgroup slopes."
      />
      <Callout kind="warn" title="When to aggregate — the causal answer">
        There is no purely statistical rule; it depends on the causal structure. If the grouping variable (regime)
        is a <em>confounder</em> — it influences both which algo is used and the outcome — you must condition on
        it: the stratified comparison is the honest one, and here A really is the better algo. If instead the
        grouping variable is a <em>consequence</em> of the treatment (a mediator — e.g. the algo itself causes
        volatile-looking fills), conditioning on it throws away the effect you care about, and the pooled number
        is the honest one. Same table, opposite conclusions — the data alone cannot tell you which. Ask where the
        arrows point before choosing the slice.
      </Callout>

      <H2>Berkson, base rates, and regression to the mean</H2>
      <P>
        <Strong>Berkson&rsquo;s paradox</Strong> is conditioning-on-a-collider: selecting on a common effect of
        two independent causes makes them negatively correlated in the selected sample. Numeric example: suppose
        surviving your first year as a fund requires <em>either</em> genuine skill (probability 0.2, independent)
        <em> or</em> lucky timing (probability 0.3). Among all funds, skill and luck are independent. Among{" "}
        <em>survivors</em>, <MathInline>{"\\mathbb{P}(\\text{luck} \\mid \\text{skill}) = 0.3"}</MathInline> but{" "}
        <MathInline>{"\\mathbb{P}(\\text{luck} \\mid \\text{no skill, survived}) = 1"}</MathInline> — the unskilled
        survivors <em>must</em> have been lucky. Skill and luck are now negatively associated, which is why, in
        any filtered universe (listed funds, published papers, live strategies), good properties appear to
        trade off against each other even when they are independent in the population.
      </P>
      <P>
        <Strong>Base-rate neglect</Strong>, from <A href="/probstats/probability-axioms">Bayes&rsquo;
        theorem</A>, compounds all of this: a &ldquo;95%-significant&rdquo; signal is not 95% likely to be real.
        If only 1 in 100 candidate signals has a true edge, then among signals passing a 5% test with power 0.8,
        the posterior probability of a real edge is
      </P>
      <Math>{"\\mathbb{P}(\\text{edge} \\mid \\text{pass}) = \\frac{0.8 \\times 0.01}{0.8 \\times 0.01 + 0.05 \\times 0.99} = \\frac{0.008}{0.0575} \\approx 0.14."}</Math>
      <P>
        Six in seven &ldquo;discoveries&rdquo; are false at these base rates — the FDR made personal.{" "}
        <Strong>Regression to the mean</Strong> closes the loop: if performance = skill + noise, the top decile
        of this year&rsquo;s managers is selected partly on noise, so next year they fall back toward the mean by
        a factor of the correlation <MathInline>{"\\rho"}</MathInline> between periods (derived with the
        bivariate normal in <A href="/probstats/regression-inference">Regression &amp; Gauss&ndash;Markov</A>:{" "}
        <MathInline>{"\\mathbb{E}[Z_2 \\mid Z_1 = z] = \\rho z"}</MathInline>). &ldquo;Hot hands cool&rdquo; needs
        no story about complacency — it is what selection on a noisy signal does, mechanically.
      </P>

      <H2>Interview problems</H2>
      <Callout kind="note" title="Problem 1 — Twenty strategies, one hits p &lt; 0.05">
        <P>
          You test 20 independent strategies against a no-edge null; exactly one comes back with{" "}
          <MathInline>{"p = 0.04"}</MathInline>. Is it an edge?
        </P>
        <P>
          <Strong>Solution.</Strong> Under the global null the number of false positives is Binomial(20, 0.05):
          the expected count is <MathInline>{"20 \\times 0.05 = 1"}</MathInline>, and{" "}
          <MathInline>{"\\mathbb{P}(\\text{at least one}) = 1 - 0.95^{20} \\approx 0.64"}</MathInline>. Observing
          exactly one marginal p-value is therefore the <em>most typical possible outcome of pure noise</em> — it
          is evidence of nothing. The slick follow-up an interviewer wants: to claim significance you should
          Bonferroni-correct, requiring <MathInline>{"p < 0.05/20 = 0.0025"}</MathInline>; equivalently the
          adjusted p-value is <MathInline>{"\\min(20 \\times 0.04, 1) = 0.80"}</MathInline>. The finding is fully
          consistent with zero true edges.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — Benjamini–Hochberg by hand">
        <P>
          Apply BH at <MathInline>{"q = 0.10"}</MathInline> to p-values{" "}
          <MathInline>{"0.008,\\ 0.028,\\ 0.041,\\ 0.062,\\ 0.400"}</MathInline>. Which are rejected? How does
          Bonferroni at <MathInline>{"\\alpha = 0.10"}</MathInline> compare?
        </P>
        <P>
          <Strong>Solution.</Strong> Thresholds <MathInline>{"kq/m = k \\times 0.02"}</MathInline>:{" "}
          <MathInline>{"0.02, 0.04, 0.06, 0.08, 0.10"}</MathInline>. Checks: 0.008 ≤ 0.02 ✓, 0.028 ≤ 0.04 ✓,
          0.041 ≤ 0.06 ✓, 0.062 ≤ 0.08 ✓, 0.400 ≤ 0.10 ✗. Largest passing index is{" "}
          <MathInline>{"k = 4"}</MathInline>: reject the first four — note the step-up subtlety that 0.041 and
          0.062 are rejected even though each alone exceeds some smaller thresholds only matters via the{" "}
          <em>largest</em> k. Bonferroni tests against <MathInline>{"0.10/5 = 0.02"}</MathInline> and rejects only
          the first. BH discovers four signals while promising merely that on average ≤ 10% of discoveries are
          false; Bonferroni protects against <em>any</em> false discovery and pays for it in power.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — Simpson reversal, constructed live">
        <P>
          A firm&rsquo;s new model beats the old one in both large-cap and small-cap universes but loses overall.
          Construct numbers showing this, and say which comparison matters.
        </P>
        <P>
          <Strong>Solution.</Strong> The recipe: make the strata have very different base rates, then give each
          model a different mix. New model — large-cap 45/50 (90%), small-cap 45/150 (30%), overall 90/200 = 45%.
          Old model — large-cap 130/150 (87%), small-cap 14/50 (28%), overall 144/200 = 72%. The new model wins
          each stratum (90% &gt; 87%, 30% &gt; 28%) yet loses overall (45% &lt; 72%) purely because it was
          deployed mostly in the hard small-cap universe while the old one lived in easy large caps. The stratified comparison is the right one{" "}
          <em>if</em> universe assignment is a confounder (models were routed differently); the causal question —
          who chose where each model runs, and why — decides, not the arithmetic. Interviewers want the mixing
          identity: pooled rate = Σ (stratum rate × stratum weight), and different weights can reverse any
          within-stratum ordering.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — Expected best of N coin-flippers">
        <P>
          1,000 analysts each flip a fair coin 10 times; the firm promotes anyone with 10 heads. How many
          &ldquo;perfect forecasters&rdquo; do you expect, and what is the chance there is at least one?
        </P>
        <P>
          <Strong>Solution.</Strong> Per analyst, <MathInline>{"\\mathbb{P}(10\\text{ heads}) = 2^{-10} = 1/1024"}</MathInline>.
          By linearity, expected count <MathInline>{"= 1000/1024 \\approx 0.98"}</MathInline> — about one. By
          independence,{" "}
          <MathInline>{"\\mathbb{P}(\\ge 1) = 1 - (1 - 1/1024)^{1000} \\approx 1 - e^{-0.977} \\approx 0.62"}</MathInline>.
          So the firm will, more often than not, find someone with a flawless record containing zero information.
          The general lesson is the <MathInline>{"\\sqrt{2\\ln N}"}</MathInline> law in miniature: the best of a
          large field of noise looks extraordinary, and its expected future performance is exactly the base rate
          — 50/50 on the next flip.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — Quantify the selection bonus">
        <P>
          A researcher tried <MathInline>{"N = 200"}</MathInline> strategy variants on{" "}
          <MathInline>{"T = 504"}</MathInline> days (two years) and presents the best, with annualised Sharpe 2.1.
          Estimate the in-sample Sharpe you would expect from pure noise, and the haircut to apply.
        </P>
        <P>
          <Strong>Solution.</Strong> The annualised Sharpe standard error over two years is roughly{" "}
          <MathInline>{"1/\\sqrt{2} \\approx 0.71"}</MathInline> (per-year units:{" "}
          <MathInline>{"\\sigma_{SR} \\approx \\sqrt{252/T} = \\sqrt{0.5}"}</MathInline>). Expected max of 200
          noise draws: <MathInline>{"0.71 \\times \\sqrt{2\\ln 200} = 0.71 \\times 3.26 \\approx 2.3"}</MathInline>.
          The presented Sharpe of 2.1 is <em>below</em> the expected best of pure noise given the search size —
          the correct posterior is that there is no demonstrated edge at all. This is the deflated-Sharpe logic:
          benchmark the reported maximum against{" "}
          <MathInline>{"\\sigma_{SR}\\sqrt{2\\ln N}"}</MathInline>, not against zero. Expect out-of-sample decay
          of the full selection bonus even when some skill exists.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 6 — Why does the top fund underperform next year?">
        <P>
          Annual fund returns are <MathInline>{"R = S + \\varepsilon"}</MathInline> with persistent skill{" "}
          <MathInline>{"S \\sim \\mathcal{N}(0, 1)"}</MathInline> and fresh noise{" "}
          <MathInline>{"\\varepsilon \\sim \\mathcal{N}(0, 3)"}</MathInline> each year. A fund posts this
          year&rsquo;s <MathInline>{"R_1 = 4"}</MathInline> (in the same units). Predict next year.
        </P>
        <P>
          <Strong>Solution.</Strong> Year-over-year correlation:{" "}
          <MathInline>{"\\rho = \\operatorname{Cov}(R_1, R_2)/\\operatorname{Var}(R) = 1/(1+3) = 0.25"}</MathInline>{" "}
          (only skill persists). By the bivariate-normal conditional mean,{" "}
          <MathInline>{"\\mathbb{E}[R_2 \\mid R_1 = 4] = \\rho \\times 4 = 1"}</MathInline>. Equivalently via
          Bayes: the posterior mean of skill is{" "}
          <MathInline>{"\\frac{1}{1+3} \\times 4 = 1"}</MathInline> (precision weighting, as in{" "}
          <A href="/probstats/bayesian-inference">Bayesian inference</A>), and next year&rsquo;s expectation is
          that posterior skill. The fund is expected to give back three quarters of its outperformance — no
          story about mean-reverting markets required, just selection on a noisy signal. In a cross-section, the
          <em> best</em> fund of many is even more noise-loaded than a random 4-sigma fund, so its expected decay
          is larger still.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> the honest way to put error bars on anything — including the selection-biased
        statistics this chapter warned about — is to resample the data itself.{" "}
        <A href="/probstats/resampling-and-bootstrap">Bootstrap &amp; resampling</A>.
      </P>
    </>
  );
}
