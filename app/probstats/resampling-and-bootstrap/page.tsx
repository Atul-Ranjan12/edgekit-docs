import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Bootstrap & resampling" };

export default function Page() {
  return (
    <>
      <H1>Bootstrap &amp; resampling</H1>
      <Lead>
        Most statistics you care about — the median, a Sharpe ratio, a maximum drawdown — have no clean formula
        for their sampling distribution. The bootstrap&rsquo;s answer is radical: treat the sample as if it were
        the population and <em>simulate</em> the sampling distribution by resampling. This chapter builds the
        plug-in principle, the nonparametric and parametric bootstrap, the jackknife, and permutation tests —
        proves the pieces that can be proved — and then shows, honestly, the famous cases where the bootstrap
        fails: the maximum, heavy tails, and dependent data.
      </Lead>

      <Callout kind="tip" title="Intuition — the world in a grain of sand">
        <P>
          You want to know how much your statistic would wobble if you could rerun history. You cannot rerun
          history — but your sample of <MathInline>{"n"}</MathInline> observations is itself an estimate of the
          distribution history draws from. So rerun <em>that</em>: draw <MathInline>{"n"}</MathInline> points
          from your own data with replacement, recompute the statistic, repeat thousands of times. The spread of
          those recomputed values estimates the spread you actually care about. Two approximations are being
          made — the empirical distribution stands in for the true one, and Monte Carlo stands in for exhaustive
          enumeration — and the whole theory of the bootstrap is about when the first approximation is good
          enough.
        </P>
      </Callout>

      <H2>The plug-in principle and the empirical CDF</H2>
      <P>
        Write the parameter of interest as a functional of the distribution:{" "}
        <MathInline>{"\\theta = T(F)"}</MathInline> — the mean is{" "}
        <MathInline>{"T(F) = \\int x\\,dF(x)"}</MathInline>, the median is{" "}
        <MathInline>{"F^{-1}(1/2)"}</MathInline>, a Sharpe ratio is a ratio of two such functionals. The{" "}
        <Strong>empirical CDF</Strong> of a sample <MathInline>{"X_1,\\dots,X_n"}</MathInline> is
      </P>
      <Math>{"\\widehat{F}_n(x) = \\frac{1}{n}\\sum_{i=1}^n \\mathbf{1}\\{X_i \\le x\\},"}</Math>
      <P>
        the distribution putting mass <MathInline>{"1/n"}</MathInline> on each observed point. The{" "}
        <Strong>plug-in principle</Strong> estimates <MathInline>{"\\theta"}</MathInline> by{" "}
        <MathInline>{"\\widehat{\\theta} = T(\\widehat{F}_n)"}</MathInline>. Why should this work? Because the
        empirical CDF converges to the truth, <em>uniformly</em>:
      </P>
      <Callout kind="tip" title="Theorem (Glivenko–Cantelli) — statement">
        <P>
          For iid <MathInline>{"X_1, X_2, \\dots \\sim F"}</MathInline>,
        </P>
        <Math>{"\\sup_{x \\in \\mathbb{R}} \\big|\\widehat{F}_n(x) - F(x)\\big| \\xrightarrow{\\text{a.s.}} 0."}</Math>
        <P>
          Pointwise convergence at each <MathInline>{"x"}</MathInline> is just the strong law of large numbers
          applied to the indicators <MathInline>{"\\mathbf{1}\\{X_i \\le x\\}"}</MathInline> (see{" "}
          <A href="/probstats/lln-and-clt">LLN &amp; the CLT</A>); the content of Glivenko&ndash;Cantelli is that
          the convergence is uniform over all <MathInline>{"x"}</MathInline> simultaneously — proved by
          controlling the CDF on a finite grid of quantiles and using monotonicity to squeeze everything in
          between. Uniform closeness of <MathInline>{"\\widehat{F}_n"}</MathInline> to{" "}
          <MathInline>{"F"}</MathInline> is what licenses substituting one for the other inside any reasonably
          smooth functional <MathInline>{"T"}</MathInline>.
        </P>
      </Callout>

      <H2>The nonparametric bootstrap</H2>
      <P>
        The sampling distribution of <MathInline>{"\\widehat{\\theta}"}</MathInline> is determined by{" "}
        <MathInline>{"F"}</MathInline> (unknown) and <MathInline>{"n"}</MathInline>. The bootstrap replaces{" "}
        <MathInline>{"F"}</MathInline> by <MathInline>{"\\widehat{F}_n"}</MathInline>, under which sampling{" "}
        <MathInline>{"n"}</MathInline> iid points means drawing <MathInline>{"n"}</MathInline> times{" "}
        <em>with replacement</em> from the observed data. The algorithm:
      </P>
      <Ul>
        <Li>
          For <MathInline>{"b = 1, \\dots, B"}</MathInline>: draw a resample{" "}
          <MathInline>{"X_1^*, \\dots, X_n^*"}</MathInline> with replacement from the data; compute{" "}
          <MathInline>{"\\widehat{\\theta}^*_b = T(\\text{resample})"}</MathInline>.
        </Li>
        <Li>
          Use the empirical distribution of <MathInline>{"\\{\\widehat{\\theta}^*_b\\}"}</MathInline> as the
          estimated sampling distribution: its standard deviation is the bootstrap standard error, its quantiles
          feed confidence intervals.
        </Li>
      </Ul>
      <Callout kind="tip" title="Proof sketch — why the bootstrap works (and what it needs)">
        <P>
          The object of interest is the law of the (centred, scaled) statistic,{" "}
          <MathInline>{"G_n(F) = \\mathcal{L}\\big(\\sqrt{n}(\\widehat{\\theta} - \\theta(F))\\big)"}</MathInline>.
          The bootstrap estimates it by <MathInline>{"G_n(\\widehat{F}_n)"}</MathInline> — same map, plugged-in
          argument. Consistency needs three ingredients: (1){" "}
          <MathInline>{"\\widehat{F}_n \\to F"}</MathInline> (Glivenko&ndash;Cantelli); (2) the map{" "}
          <MathInline>{"F \\mapsto G_n(F)"}</MathInline> is continuous in the right topology — the statistic
          depends smoothly on the distribution (Hadamard differentiability of{" "}
          <MathInline>{"T"}</MathInline>); (3) the limit law is continuous in <MathInline>{"F"}</MathInline>. For
          the mean, everything is explicit: conditional on the data, the resample mean has expectation{" "}
          <MathInline>{"\\bar{X}"}</MathInline> and variance <MathInline>{"\\widehat{\\sigma}^2/n"}</MathInline>{" "}
          (plug-in variance), and the CLT applies to the resampling too — so the bootstrap distribution converges
          to the same normal limit as the true sampling distribution. Every classical bootstrap failure below is
          a failure of ingredient (2): the statistic is <em>not</em> a smooth functional of{" "}
          <MathInline>{"F"}</MathInline> at the point that matters.
        </P>
      </Callout>
      <P>
        <Strong>Worked example (fully by hand).</Strong> Data: <MathInline>{"\\{1, 3, 5\\}"}</MathInline>,
        statistic = mean, so <MathInline>{"\\widehat{\\theta} = 3"}</MathInline>. With{" "}
        <MathInline>{"n = 3"}</MathInline> there are only <MathInline>{"3^3 = 27"}</MathInline> equally likely
        resamples, so we can compute the <em>exact</em> bootstrap distribution, no Monte Carlo needed. Conditional
        on the data, each draw <MathInline>{"X^*"}</MathInline> has mean 3 and variance
      </P>
      <Math>{"\\operatorname{Var}(X^*) = \\tfrac{1}{3}\\big[(1-3)^2 + (3-3)^2 + (5-3)^2\\big] = \\tfrac{8}{3},"}</Math>
      <P>
        the <em>plug-in</em> variance (divide by <MathInline>{"n"}</MathInline>, not{" "}
        <MathInline>{"n-1"}</MathInline> — the bootstrap world&rsquo;s population is the sample). The bootstrap
        variance of the resample mean is therefore{" "}
        <MathInline>{"\\operatorname{Var}(\\bar{X}^*) = \\frac{8/3}{3} = \\frac{8}{9}"}</MathInline>, giving
        bootstrap standard error <MathInline>{"\\sqrt{8}/3 \\approx 0.943"}</MathInline>. Compare the textbook{" "}
        <MathInline>{"s/\\sqrt{n} = 2/\\sqrt{3} \\approx 1.155"}</MathInline>: the bootstrap se is smaller by the
        factor <MathInline>{"\\sqrt{(n-1)/n}"}</MathInline> — a known small-sample bias of the plug-in variance
        that vanishes as <MathInline>{"n"}</MathInline> grows.
      </P>
      <ChartFigure
        name="ps/bootstrap_dist"
        alt="Histogram of bootstrap replicates of a statistic with the observed value and percentile interval marked"
        caption="A bootstrap distribution: thousands of recomputed statistics, one per resample. Its standard deviation estimates the standard error; its quantiles give the percentile interval. The shape — skew, lumpiness — is information a formula-based se throws away."
      />

      <H2>Confidence intervals: percentile, basic, bootstrap-t</H2>
      <P>
        Let <MathInline>{"q^*_{\\alpha}"}</MathInline> denote the <MathInline>{"\\alpha"}</MathInline>-quantile of
        the bootstrap replicates. Three standard 90% intervals:
      </P>
      <Table
        head={["Interval", "Formula", "Logic"]}
        rows={[
          ["Percentile", "[q*₀.₀₅, q*₀.₉₅]", "Read the bootstrap distribution directly"],
          ["Basic (pivotal)", "[2θ̂ − q*₀.₉₅, 2θ̂ − q*₀.₀₅]", "Bootstrap the error θ̂* − θ̂, flip it around θ̂"],
          ["Bootstrap-t", "[θ̂ − t*₀.₉₅·se, θ̂ − t*₀.₀₅·se]", "Bootstrap the studentised statistic (θ̂* − θ̂)/se*"],
        ]}
      />
      <P>
        The percentile interval assumes the bootstrap distribution sits around{" "}
        <MathInline>{"\\theta"}</MathInline> the way the sampling distribution sits around{" "}
        <MathInline>{"\\widehat{\\theta}"}</MathInline> — true only if the distribution of{" "}
        <MathInline>{"\\widehat{\\theta} - \\theta"}</MathInline> is symmetric and unbiased. The basic interval
        fixes the direction of the flip (if <MathInline>{"\\widehat{\\theta}"}</MathInline> tends to overshoot,
        the interval should extend further <em>below</em>). The bootstrap-t studentises first, which typically
        gives the most accurate coverage (second-order accurate,{" "}
        <MathInline>{"O(1/n)"}</MathInline> coverage error versus{" "}
        <MathInline>{"O(1/\\sqrt{n})"}</MathInline> for percentile) at the cost of needing a standard-error
        estimate inside every resample. The <Strong>parametric bootstrap</Strong> is the same machinery with a
        fitted model in place of <MathInline>{"\\widehat{F}_n"}</MathInline>: fit{" "}
        <MathInline>{"F_{\\widehat{\\psi}}"}</MathInline> (say a normal or a{" "}
        <A href="/probstats/maximum-likelihood">fitted MLE model</A>), simulate samples of size{" "}
        <MathInline>{"n"}</MathInline> from it, recompute. It is more efficient when the model is right and
        biased when it is wrong — the usual trade.
      </P>

      <H2>The jackknife</H2>
      <P>
        The bootstrap&rsquo;s deterministic grandparent: recompute the statistic <MathInline>{"n"}</MathInline>{" "}
        times, leaving out one observation each time. Write{" "}
        <MathInline>{"\\widehat{\\theta}_{(i)}"}</MathInline> for the leave-one-out estimate and{" "}
        <MathInline>{"\\bar{\\theta}_{(\\cdot)}"}</MathInline> for their average. The jackknife estimates
      </P>
      <Math>{"\\widehat{\\text{bias}}_{\\text{jack}} = (n-1)\\big(\\bar{\\theta}_{(\\cdot)} - \\widehat{\\theta}\\big), \\qquad \\widehat{\\operatorname{se}}^2_{\\text{jack}} = \\frac{n-1}{n} \\sum_{i=1}^n \\big(\\widehat{\\theta}_{(i)} - \\bar{\\theta}_{(\\cdot)}\\big)^2."}</Math>
      <Callout kind="tip" title="Derivation — the jackknife bias estimate, and the sanity check on the mean">
        <P>
          Suppose the estimator&rsquo;s bias expands as{" "}
          <MathInline>{"\\mathbb{E}[\\widehat{\\theta}_n] = \\theta + a/n + O(1/n^2)"}</MathInline>. The
          leave-one-out estimates use <MathInline>{"n-1"}</MathInline> points, so{" "}
          <MathInline>{"\\mathbb{E}[\\bar{\\theta}_{(\\cdot)}] = \\theta + a/(n-1) + O(1/n^2)"}</MathInline>.
          Then
        </P>
        <Math>{"(n-1)\\big(\\mathbb{E}[\\bar{\\theta}_{(\\cdot)}] - \\mathbb{E}[\\widehat{\\theta}_n]\\big) = (n-1)\\,a\\Big(\\tfrac{1}{n-1} - \\tfrac{1}{n}\\Big) + O(1/n) = \\frac{a}{n} + O(1/n),"}</Math>
        <P>
          which matches the leading bias term — so subtracting it kills the{" "}
          <MathInline>{"O(1/n)"}</MathInline> bias. <Strong>Sanity check on the mean:</Strong> for{" "}
          <MathInline>{"\\widehat{\\theta} = \\bar{X}"}</MathInline>, each{" "}
          <MathInline>{"\\widehat{\\theta}_{(i)} = \\frac{n\\bar{X} - X_i}{n-1}"}</MathInline>, whose average over{" "}
          <MathInline>{"i"}</MathInline> is <MathInline>{"\\frac{n\\bar{X} - \\bar{X}}{n-1} = \\bar{X}"}</MathInline>.
          So <MathInline>{"\\bar{\\theta}_{(\\cdot)} = \\widehat{\\theta}"}</MathInline> and the estimated bias is
          exactly zero — as it must be, since the sample mean is unbiased. Meanwhile the jackknife variance
          formula reproduces <MathInline>{"s^2/n"}</MathInline> exactly for the mean (a two-line algebra check),
          which is why the odd-looking factor <MathInline>{"(n-1)/n"}</MathInline> is there. The jackknife
          fails for non-smooth statistics like the median — its leave-one-out perturbations are too small to
          explore the distribution — which is precisely where the bootstrap takes over.
        </P>
      </Callout>

      <H2>Permutation tests</H2>
      <P>
        Resampling also yields <em>exact</em> hypothesis tests. Two samples,{" "}
        <MathInline>{"X_1,\\dots,X_m"}</MathInline> and <MathInline>{"Y_1,\\dots,Y_k"}</MathInline>; null
        hypothesis: the two groups have the <em>same distribution</em>. Under that null the group labels are
        arbitrary — the combined data are <Strong>exchangeable</Strong> — so every one of the{" "}
        <MathInline>{"\\binom{m+k}{m}"}</MathInline> relabellings was equally likely to have produced the observed
        split.
      </P>
      <Callout kind="tip" title="Proof — exactness of the permutation test">
        <P>
          Let <MathInline>{"S"}</MathInline> be any test statistic (say the difference in group means) and let{" "}
          <MathInline>{"S_{(1)}, \\dots, S_{(K)}"}</MathInline> be its values over all{" "}
          <MathInline>{"K = \\binom{m+k}{m}"}</MathInline> label assignments. Under{" "}
          <MathInline>{"H_0"}</MathInline>, conditional on the pooled data, the observed assignment is uniform
          over the <MathInline>{"K"}</MathInline> possibilities — that <em>is</em> exchangeability. Hence the
          permutation p-value{" "}
          <MathInline>{"p = \\frac{1}{K} \\#\\{j : S_{(j)} \\ge S_{\\text{obs}}\\}"}</MathInline> satisfies{" "}
          <MathInline>{"\\mathbb{P}(p \\le \\alpha \\mid H_0) \\le \\alpha"}</MathInline> for every{" "}
          <MathInline>{"n"}</MathInline> — no asymptotics, no normality, no variance formula. The test is exact
          for any statistic you like; the choice of statistic affects only <em>power</em>. In practice you sample
          a few thousand random permutations instead of enumerating all <MathInline>{"K"}</MathInline>, adding
          only Monte-Carlo error you control.
        </P>
      </Callout>
      <P>
        <Strong>Worked example.</Strong> Strategy returns on 4 days <MathInline>{"\\{2, 3, 1, 4\\}"}</MathInline>{" "}
        (mean 2.5), benchmark on 3 days <MathInline>{"\\{-1, 0, 1\\}"}</MathInline> (mean 0). Observed difference
        2.5. There are <MathInline>{"\\binom{7}{4} = 35"}</MathInline> relabellings. Writing{" "}
        <MathInline>{"S_4"}</MathInline> for the sum of the 4-group, the difference is{" "}
        <MathInline>{"(7S_4 - 40)/12 \\ge 2.5 \\iff S_4 \\ge 10"}</MathInline> — achieved only by taking the four
        largest values <MathInline>{"\\{4,3,2,1\\}"}</MathInline>, and since the pool contains two tied 1s there
        are exactly two such splits, so <MathInline>{"p = 2/35 \\approx 0.057"}</MathInline>. With seven data points
        the test has done everything the data permit — and the granularity (smallest possible p-value{" "}
        <MathInline>{"1/35"}</MathInline>) is itself a lesson about tiny samples.
      </P>

      <H2>When the bootstrap fails</H2>
      <P>
        The bootstrap is not magic; it inherits the smoothness assumptions in the proof sketch above. Three
        canonical failures, in increasing order of practical importance for quants:
      </P>
      <P>
        <Strong>1. Extremes — the maximum.</Strong> Take{" "}
        <MathInline>{"X_i \\sim \\text{Uniform}(0, \\theta)"}</MathInline> and{" "}
        <MathInline>{"\\widehat{\\theta} = X_{(n)} = \\max_i X_i"}</MathInline>. The true sampling theory (from{" "}
        <A href="/probstats/order-statistics">Order statistics</A>) says{" "}
        <MathInline>{"n(\\theta - X_{(n)})/\\theta"}</MathInline> converges to an Exponential(1) — a smooth,
        atomless limit. The bootstrap version cannot reproduce it:
      </P>
      <Math>{"\\mathbb{P}\\big(X^*_{(n)} = X_{(n)}\\big) = 1 - \\Big(1 - \\tfrac{1}{n}\\Big)^{n} \\longrightarrow 1 - e^{-1} \\approx 0.632,"}</Math>
      <P>
        because the resample max equals the sample max whenever at least one draw hits the largest observation.
        So the bootstrap distribution of <MathInline>{"n(\\widehat{\\theta} - \\widehat{\\theta}^*)"}</MathInline>{" "}
        has a permanent atom of mass 0.632 at zero — it converges to the <em>wrong</em> limit, no matter how
        large <MathInline>{"n"}</MathInline> or <MathInline>{"B"}</MathInline>. The failure is ingredient (2): the
        max is not a smooth functional of <MathInline>{"F"}</MathInline>. (Remedies exist — the{" "}
        <MathInline>{"m"}</MathInline>-out-of-<MathInline>{"n"}</MathInline> bootstrap with{" "}
        <MathInline>{"m/n \\to 0"}</MathInline>, or parametric extreme-value theory.)
      </P>
      <CodeBlock
        filename="bootstrap_max_fails.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
n, B, theta = 100, 4000, 1.0

x = rng.uniform(0, theta, n)
mx = x.max()

# bootstrap the maximum
boot_max = np.array([rng.choice(x, n, replace=True).max() for _ in range(B)])
atom = (boot_max == mx).mean()
print(f"P*(max* == max)      : {atom:.3f}   (theory: 1 - (1-1/n)^n -> 0.632)")

# compare: true sampling dist of n*(theta - max)/theta is ~ Exp(1), atomless.
# the bootstrap analogue n*(max - max*)/max has a big atom at exactly 0:
print(f"bootstrap mass at 0  : {(mx - boot_max == 0).mean():.3f}")
# ~0.63 of all bootstrap replicates sit on a single point -- the bootstrap
# 'distribution' of the max is degenerate and its CIs are garbage.`}
      />
      <P>
        <Strong>2. Heavy tails.</Strong> If <MathInline>{"\\operatorname{Var}(X) = \\infty"}</MathInline> (a
        Pareto with tail index below 2, a t(2) — see{" "}
        <A href="/probstats/common-distributions">the distribution zoo</A>), the sample mean has a non-normal
        stable limit, and the bootstrap distribution of the mean fails to converge to it: each resample is
        dominated by whether the few enormous observations were drawn 0, 1, or 3 times, so the bootstrap
        distribution stays random even as <MathInline>{"n \\to \\infty"}</MathInline>. For drawdown and
        tail-risk work on fat-tailed returns, bootstrap results deserve wide error bars of their own.
      </P>
      <P>
        <Strong>3. Dependence — and the block bootstrap.</Strong> The iid bootstrap destroys time structure:
        resampling daily returns one at a time scrambles autocorrelation and volatility clustering, so it
        understates the variance of anything that accumulates. From{" "}
        <A href="/probstats/time-series-statistics">time-series statistics</A>, positive autocorrelation inflates
        the variance of the sample mean by the factor{" "}
        <MathInline>{"1 + 2\\sum_k \\rho_k"}</MathInline> — the iid bootstrap silently sets that factor to 1. The{" "}
        <Strong>block bootstrap</Strong> fixes it by resampling contiguous <em>blocks</em> (length{" "}
        <MathInline>{"\\ell"}</MathInline>) instead of single points, preserving dependence within blocks and
        sacrificing only the joints between them.
      </P>
      <ChartFigure
        name="ps/block_bootstrap"
        alt="Comparison of iid resampling versus block resampling of an autocorrelated series, with the block version preserving runs"
        caption="IID resampling (top) shreds an autocorrelated series into white noise; block resampling (bottom) keeps runs of consecutive days intact, so clustering and momentum survive into the resamples. Block length trades bias (too short: dependence broken) against variance (too long: too few distinct blocks)."
      />
      <CodeBlock
        filename="iid_vs_block.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
n, phi = 2000, 0.5                       # AR(1) daily returns, rho_1 = 0.5
eps = rng.normal(0, 0.01, n)
r = np.empty(n); r[0] = eps[0]
for t in range(1, n):
    r[t] = phi * r[t-1] + eps[t]

true_factor = (1 + phi) / (1 - phi)      # variance inflation for the mean = 3.0
se_true = r.std(ddof=1)/np.sqrt(n) * np.sqrt(true_factor)

B, ell = 2000, 25
iid  = np.array([rng.choice(r, n, replace=True).mean() for _ in range(B)])
nblk = n // ell
starts = rng.integers(0, n - ell + 1, size=(B, nblk))
blocks = r[starts[:, :, None] + np.arange(ell)]      # (B, nblk, ell)
blk  = blocks.reshape(B, -1).mean(axis=1)

print(f"true se of mean : {se_true:.5f}")
print(f"iid bootstrap   : {iid.std():.5f}   (too small by ~sqrt(3))")
print(f"block bootstrap : {blk.std():.5f}   (close to the truth)")`}
      />
      <Callout kind="note" title="Quant lens — honest drawdown distributions via block bootstrap">
        This is exactly why edgekit&rsquo;s forward-risk engine resamples <em>blocks</em> of daily returns:{" "}
        <Strong>ek.validation.block_bootstrap_mc(returns, block=5, horizon=252)</Strong> stitches 5-day blocks
        into thousands of synthetic years and returns the terminal-wealth and max-drawdown distributions, and{" "}
        <Strong>ek.validation.dd95</Strong> reads off the 95th-percentile drawdown to size against. Single-day
        resampling would break the volatility clustering that makes real drawdowns deep — losses beget losses —
        and would report a reassuringly, wrongly thin drawdown tail. The single realised historical drawdown is
        one draw from this distribution; sizing to it is survivorship bias applied to your own history. See{" "}
        <A href="/tutorials/monte-carlo">Monte Carlo &amp; risk</A> for the applied treatment.
      </Callout>

      <H2>Interview problems</H2>
      <Callout kind="note" title="Problem 1 — Bootstrap standard error of the median">
        <P>
          You have 101 daily P&amp;L observations and want a standard error for the <em>median</em>. Explain why
          the textbook route is awkward, give the bootstrap recipe, and state one caveat.
        </P>
        <P>
          <Strong>Solution.</Strong> The asymptotic variance of the sample median is{" "}
          <MathInline>{"1/\\big(4 n f(m)^2\\big)"}</MathInline> where <MathInline>{"f(m)"}</MathInline> is the
          density at the true median — it requires <em>density estimation</em>, which is noisy and
          bandwidth-dependent; and the jackknife is inconsistent for the median (non-smooth statistic). The
          bootstrap: resample the 101 points with replacement <MathInline>{"B \\approx 2000"}</MathInline> times,
          take the median of each resample, report the standard deviation of the{" "}
          <MathInline>{"B"}</MathInline> medians. It is consistent because the median is Hadamard-differentiable
          wherever <MathInline>{"f(m) > 0"}</MathInline>. Caveat: the bootstrap distribution of a median is
          discrete (it can only take observed values), so for small <MathInline>{"n"}</MathInline> it is lumpy —
          quantile-based intervals can behave better than the raw se, and smoothing the bootstrap slightly
          improves accuracy.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — Why can the percentile interval undercover?">
        <P>
          A colleague reports a 90% percentile-bootstrap CI for a strategy&rsquo;s Sharpe ratio from two years of
          data. Give two distinct reasons the true coverage may be below 90%.
        </P>
        <P>
          <Strong>Solution.</Strong> (1) <em>Bias and skew.</em> The percentile interval implicitly assumes{" "}
          <MathInline>{"\\widehat{\\theta}^* - \\widehat{\\theta}"}</MathInline> has the same distribution as{" "}
          <MathInline>{"\\widehat{\\theta} - \\theta"}</MathInline> <em>and</em> that this distribution is
          symmetric. A Sharpe estimator on two years is skewed (its denominator is random) and biased; the
          percentile interval reads the skew in the wrong direction — the basic interval flips it, and
          bootstrap-t or BCa corrects it properly. Coverage error is{" "}
          <MathInline>{"O(1/\\sqrt{n})"}</MathInline> for percentile vs <MathInline>{"O(1/n)"}</MathInline> for
          studentised methods. (2) <em>Dependence.</em> Daily returns are autocorrelated and
          volatility-clustered; the iid bootstrap under-disperses the resampled Sharpes (variance-inflation
          factor silently set to 1), shrinking the interval. The fix is the block bootstrap — and even then,
          two years is little data for a ratio statistic. The interviewer wants both failure modes named:
          interval <em>construction</em> error and resampling-<em>scheme</em> error.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — Design a permutation test: strategy vs benchmark">
        <P>
          Given 252 paired daily returns (strategy, benchmark), design an exact test of &ldquo;no
          outperformance&rdquo; without distributional assumptions.
        </P>
        <P>
          <Strong>Solution.</Strong> Work with paired differences{" "}
          <MathInline>{"d_t = r^{\\text{strat}}_t - r^{\\text{bench}}_t"}</MathInline>. The sharp null is that
          the strategy and benchmark are exchangeable <em>within each day</em>, i.e. each{" "}
          <MathInline>{"d_t"}</MathInline> is symmetric about 0 — under it, flipping the sign of any{" "}
          <MathInline>{"d_t"}</MathInline> leaves the joint distribution unchanged. So: compute{" "}
          <MathInline>{"S_{\\text{obs}} = \\bar{d}"}</MathInline>; for each of{" "}
          <MathInline>{"B = 10{,}000"}</MathInline> iterations draw random signs{" "}
          <MathInline>{"\\varepsilon_t \\in \\{\\pm 1\\}"}</MathInline> and recompute{" "}
          <MathInline>{"\\bar{d}^{(b)} = \\frac{1}{252}\\sum \\varepsilon_t d_t"}</MathInline>; p-value = fraction
          of <MathInline>{"\\bar{d}^{(b)} \\ge S_{\\text{obs}}"}</MathInline>. Pairing by day kills the shared
          market factor (the dominant variance), a two-sample label shuffle would not — that is the design point
          being tested. Caveats to volunteer: sign-flipping assumes symmetry of{" "}
          <MathInline>{"d_t"}</MathInline> under the null and independence across days; with autocorrelation,
          flip signs of <em>blocks</em> of days instead, trading a little exactness for honesty.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — Show that the bootstrap fails for the maximum">
        <P>
          Let <MathInline>{"X_1,\\dots,X_n"}</MathInline> be iid Uniform(0, θ). Show the nonparametric bootstrap
          is inconsistent for the distribution of the maximum.
        </P>
        <P>
          <Strong>Solution.</Strong> Truth first:{" "}
          <MathInline>{"\\mathbb{P}\\big(n(\\theta - X_{(n)})/\\theta > t\\big) = \\mathbb{P}\\big(X_{(n)} < \\theta(1 - t/n)\\big) = (1 - t/n)^n \\to e^{-t}"}</MathInline>
          — an Exponential(1) limit, continuous with no mass at 0. Bootstrap: conditional on the data, each
          resample draw misses the sample maximum with probability <MathInline>{"1 - 1/n"}</MathInline>, so
        </P>
        <Math>{"\\mathbb{P}^*\\big(X^*_{(n)} = X_{(n)}\\big) = 1 - (1 - 1/n)^n \\to 1 - e^{-1} \\approx 0.632."}</Math>
        <P>
          Hence the bootstrap law of <MathInline>{"n(X_{(n)} - X^*_{(n)})"}</MathInline> places asymptotic mass
          0.632 at exactly 0, while the true limit places mass 0 there — the bootstrap distribution does not
          converge to the truth, for any sample size. One line of intuition to close: the max depends on a{" "}
          <em>single</em> order statistic, and resampling from <MathInline>{"n"}</MathInline> atoms cannot
          generate new candidate maxima above it. Fixes: <MathInline>{"m"}</MathInline>-out-of-
          <MathInline>{"n"}</MathInline> bootstrap (<MathInline>{"m \\to \\infty, m/n \\to 0"}</MathInline>),
          or a parametric/EVT model for the tail.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — Exact bootstrap, no computer">
        <P>
          For data <MathInline>{"\\{0, 6\\}"}</MathInline> (n = 2) and the statistic{" "}
          <MathInline>{"\\bar{X}"}</MathInline>, write down the exact bootstrap distribution of{" "}
          <MathInline>{"\\bar{X}^*"}</MathInline> and its standard error.
        </P>
        <P>
          <Strong>Solution.</Strong> Four equally likely resamples:{" "}
          <MathInline>{"(0,0), (0,6), (6,0), (6,6)"}</MathInline>, giving{" "}
          <MathInline>{"\\bar{X}^* \\in \\{0, 3, 3, 6\\}"}</MathInline> — the distribution puts mass{" "}
          <MathInline>{"1/4, 1/2, 1/4"}</MathInline> on <MathInline>{"0, 3, 6"}</MathInline>. Mean 3 (=
          <MathInline>{"\\bar{X}"}</MathInline>, as always); variance{" "}
          <MathInline>{"\\tfrac14(9) + \\tfrac12(0) + \\tfrac14(9) = 4.5"}</MathInline>, so bootstrap se{" "}
          <MathInline>{"\\approx 2.12"}</MathInline>. Check against theory: plug-in variance{" "}
          <MathInline>{"\\widehat{\\sigma}^2 = \\tfrac12(9+9) = 9"}</MathInline>, and{" "}
          <MathInline>{"\\widehat{\\sigma}^2/n = 4.5"}</MathInline> ✓. This tiny example is worth carrying into
          interviews: it shows the bootstrap is a deterministic object (Monte Carlo only approximates it) and
          that its centre is <MathInline>{"\\widehat{\\theta}"}</MathInline>, not{" "}
          <MathInline>{"\\theta"}</MathInline> — the whole reason basic/t intervals recentre.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> the block bootstrap existed because financial data are dependent in time — now
        meet that dependence head-on: stationarity, autocorrelation, AR(1), and why regressions on trending
        series lie. <A href="/probstats/time-series-statistics">Time-series statistics</A>.
      </P>
    </>
  );
}
