import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Hypothesis tests & confidence intervals" };

export default function Page() {
  return (
    <>
      <H1>Hypothesis tests &amp; confidence intervals</H1>
      <Lead>
        Testing is the machinery for deciding whether an observed effect — a coin&rsquo;s excess heads, a
        strategy&rsquo;s positive mean return — is signal or noise. This chapter builds the Neyman&ndash;Pearson
        framework properly: what a p-value is (and the catalogue of things it is not), the z and t machinery, the
        chi-square and F families, the exact duality between confidence intervals and tests, power and sample-size
        arithmetic, and why peeking at your data inflates false positives. Every quant interview touches this
        material, and every backtest silently runs it.
      </Lead>

      <Callout kind="tip" title="Intuition — a test is an asymmetric bet against a null">
        <P>
          You never prove anything with data. You pick a boring default (the <em>null</em>: the coin is fair, the
          strategy has no edge), work out what data it would typically generate, and check whether what you saw is
          too extreme to sit comfortably in that picture. The asymmetry is deliberate: the null gets the benefit of
          the doubt, and you control precisely how often you falsely reject it (the level{" "}
          <MathInline>{"\\alpha"}</MathInline>). What you do <em>not</em> control by default is how often you miss a
          real effect — that is power, and it is where most backtests quietly fail.
        </P>
      </Callout>

      <H2>The Neyman&ndash;Pearson framework</H2>
      <P>
        A test has four ingredients: a <Strong>null hypothesis</Strong> <MathInline>{"H_0"}</MathInline>, an{" "}
        <Strong>alternative</Strong> <MathInline>{"H_1"}</MathInline>, a <Strong>test statistic</Strong>{" "}
        <MathInline>{"T(X)"}</MathInline> whose distribution under <MathInline>{"H_0"}</MathInline> you know, and a{" "}
        <Strong>rejection region</Strong> <MathInline>{"R"}</MathInline>. Two errors are possible, and they are not
        symmetric:
      </P>
      <Table
        head={["", "Reject H₀", "Fail to reject H₀"]}
        rows={[
          ["H₀ true", "Type I error (prob. α)", "Correct (prob. 1 − α)"],
          ["H₁ true", "Correct — power (1 − β)", "Type II error (prob. β)"],
        ]}
      />
      <P>
        The <Strong>size</Strong> (significance level) is{" "}
        <MathInline>{"\\alpha = \\mathbb{P}(T \\in R \\mid H_0)"}</MathInline>; the <Strong>power</Strong> against a
        specific alternative is <MathInline>{"1 - \\beta = \\mathbb{P}(T \\in R \\mid H_1)"}</MathInline>. Fixing{" "}
        <MathInline>{"\\alpha"}</MathInline> and maximising power is the Neyman&ndash;Pearson program, and for simple
        hypotheses there is a complete answer.
      </P>
      <ChartFigure
        name="tut/hypothesis_test"
        alt="Two overlapping sampling distributions under the null and alternative, with the rejection region shaded in the null's tail and the overlap showing type II error"
        caption="The geometry of a test: the null's sampling distribution with its alpha-tail shaded (type I error), overlapped by the alternative's distribution. The part of the alternative that falls outside the rejection region is beta — the missed detections. Moving the threshold trades one error for the other; only more data shrinks both."
      />
      <P>
        <Strong>Neyman&ndash;Pearson lemma.</Strong> For testing a simple null{" "}
        <MathInline>{"H_0: \\theta = \\theta_0"}</MathInline> against a simple alternative{" "}
        <MathInline>{"H_1: \\theta = \\theta_1"}</MathInline>, the most powerful level-
        <MathInline>{"\\alpha"}</MathInline> test rejects exactly when the <Strong>likelihood ratio</Strong> is large:
      </P>
      <Math>{"\\Lambda(x) = \\frac{L(\\theta_1; x)}{L(\\theta_0; x)} > k, \\qquad k \\text{ chosen so that } \\mathbb{P}_{\\theta_0}(\\Lambda(X) > k) = \\alpha."}</Math>
      <Callout kind="tip" title="Proof sketch — Neyman–Pearson lemma">
        <P>
          Let <MathInline>{"\\varphi(x) \\in \\{0,1\\}"}</MathInline> be the likelihood-ratio test and{" "}
          <MathInline>{"\\varphi'(x)"}</MathInline> any competitor with size at most <MathInline>{"\\alpha"}</MathInline>.
          Pointwise, <MathInline>{"\\big(\\varphi(x) - \\varphi'(x)\\big)\\big(L_1(x) - k L_0(x)\\big) \\ge 0"}</MathInline>:
          where <MathInline>{"L_1 > kL_0"}</MathInline> the LRT sets <MathInline>{"\\varphi = 1 \\ge \\varphi'"}</MathInline>,
          and where <MathInline>{"L_1 < kL_0"}</MathInline> it sets <MathInline>{"\\varphi = 0 \\le \\varphi'"}</MathInline> —
          both factors always share a sign. Integrating over <MathInline>{"x"}</MathInline>:
        </P>
        <Math>{"\\big(\\text{power}(\\varphi) - \\text{power}(\\varphi')\\big) \\;\\ge\\; k\\big(\\alpha_\\varphi - \\alpha_{\\varphi'}\\big) \\;\\ge\\; 0."}</Math>
        <P>
          So no test of the same size has more power. The economic intuition: you have an{" "}
          <MathInline>{"\\alpha"}</MathInline>-budget of null probability to spend on rejections; spend it where each
          unit of null probability buys the most alternative probability — highest likelihood ratio first, exactly a
          knapsack argument. This is why likelihood ratios keep reappearing (in the{" "}
          <A href="/probstats/maximum-likelihood">MLE chapter</A> and in Bayes factors{" "}
          <A href="/probstats/bayesian-inference">next chapter</A>).
        </P>
      </Callout>

      <H2>The p-value, precisely</H2>
      <P>
        The <Strong>p-value</Strong> is the probability, <em>computed assuming the null is true</em>, of obtaining a
        test statistic at least as extreme as the one observed:
      </P>
      <Math>{"p = \\mathbb{P}\\big(T \\ge t_{\\text{obs}} \\mid H_0\\big) \\quad (\\text{one-sided; two-sided doubles or uses } |T|)."}</Math>
      <P>
        It is a statement about the data given the hypothesis, never about the hypothesis given the data. A key
        structural fact: if <MathInline>{"T"}</MathInline> is continuous with null CDF{" "}
        <MathInline>{"F"}</MathInline>, then under <MathInline>{"H_0"}</MathInline> the p-value{" "}
        <MathInline>{"p = 1 - F(T)"}</MathInline> is <Strong>uniform on [0, 1]</Strong>. This follows from the
        probability integral transform proved in <A href="/probstats/order-statistics">order statistics</A>:{" "}
        <MathInline>{"F(T) \\sim \\mathrm{U}(0,1)"}</MathInline>, hence{" "}
        <MathInline>{"\\mathbb{P}(p \\le u) = \\mathbb{P}\\big(F(T) \\ge 1-u\\big) = u"}</MathInline>. Under the null,
        p-values carry <em>no</em> information — every value is equally likely, and rejecting when{" "}
        <MathInline>{"p \\le \\alpha"}</MathInline> gives type I error exactly <MathInline>{"\\alpha"}</MathInline>.
        Under an alternative the distribution piles up near zero — that pile-up <em>is</em> power.
      </P>
      <ChartFigure
        name="ps/pvalue_dist"
        alt="Histogram of p-values under the null showing a flat uniform distribution, next to a histogram under a true effect showing p-values piled up near zero"
        caption="P-values under the null are exactly Uniform(0,1) — the flat histogram. Under a true effect they concentrate near zero; the fraction below alpha is the test's power. A histogram of many p-values that is flat tells you your alternatives are (collectively) not there."
      />
      <P>
        Because the p-value is the most misused number in applied statistics, interviews probe the failure modes
        directly. The catalogue:
      </P>
      <Table
        head={["Claim about p = 0.03", "Verdict", "Why it fails"]}
        rows={[
          ["“There is a 3% chance the null is true”", "False", "p conditions on H₀ being true; P(H₀ | data) needs a prior — that is Bayes, next chapter."],
          ["“Only a 3% chance the result is due to chance”", "False", "Under H₀ the result is 100% due to chance; p measures how surprising the data would be, not chance's share of credit."],
          ["“A replication would succeed with 97% probability”", "False", "Replication probability depends on the true effect and the power; for marginal p it is often near 50%."],
          ["“p = 0.20, so the null is confirmed”", "False", "Failing to reject is not accepting — with low power, real effects routinely produce large p."],
          ["“Smaller p means a bigger effect”", "False", "p mixes effect size with sample size; with n huge, trivial effects get tiny p."],
          ["“p < 0.05, so the effect matters”", "False", "Statistical significance is not practical significance — see below."],
        ]}
      />
      <Callout kind="warn" title="A calibration for p = 0.04">
        A useful bound (Sellke&ndash;Bayarri&ndash;Berger): for <MathInline>{"p < 1/e"}</MathInline>, the Bayes factor
        against the null is at most <MathInline>{"1/(-e\\,p\\ln p)"}</MathInline>. At{" "}
        <MathInline>{"p = 0.04"}</MathInline> this is{" "}
        <MathInline>{"1/(e \\cdot 0.04 \\cdot 3.22) \\approx 2.9"}</MathInline> — the data multiply the odds against
        the null by <em>at most</em> about 3. If your prior odds on a real edge were 1:9, the posterior is still
        roughly 3:9 against. &ldquo;p = 0.04&rdquo; is weak evidence, not a 96% guarantee.
      </Callout>

      <H2>z and t tests</H2>
      <P>
        For a sample mean with <em>known</em> variance, the central limit theorem (
        <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>) gives the z-test; with <em>estimated</em> variance, the
        Student-t machinery from <A href="/probstats/estimators-and-sampling">estimators &amp; sampling</A> takes
        over — <MathInline>{"t = Z/\\sqrt{\\chi^2_\\nu/\\nu}"}</MathInline> with{" "}
        <MathInline>{"\\nu = n-1"}</MathInline>, converging to the normal as <MathInline>{"n"}</MathInline> grows.
      </P>
      <Table
        head={["Test", "Statistic", "Null distribution"]}
        rows={[
          ["One-sample z (σ known)", "(x̄ − μ₀) / (σ/√n)", "N(0, 1)"],
          ["One-sample t", "(x̄ − μ₀) / (s/√n)", "t(n − 1)"],
          ["Two-sample t (pooled, equal σ²)", "(x̄₁ − x̄₂) / (s_p √(1/n₁ + 1/n₂))", "t(n₁ + n₂ − 2)"],
          ["Welch two-sample (unequal σ²)", "(x̄₁ − x̄₂) / √(s₁²/n₁ + s₂²/n₂)", "t(ν̂), Welch–Satterthwaite df"],
          ["Paired t", "d̄ / (s_d/√n) on differences", "t(n − 1)"],
        ]}
      />
      <P>
        Pairing matters: differencing removes the common component of two correlated series, often collapsing the
        variance. Comparing a strategy&rsquo;s daily returns to a benchmark&rsquo;s should almost always be a paired
        (difference) test — the market factor cancels.
      </P>
      <Callout kind="tip" title="Worked example — is a 60/100 coin fair?">
        <P>
          A coin lands heads 60 times in 100 flips. Under <MathInline>{"H_0: p = 0.5"}</MathInline>, the count has
          mean 50 and standard deviation <MathInline>{"\\sqrt{100 \\cdot 0.5 \\cdot 0.5} = 5"}</MathInline>. The
          z-statistic is
        </P>
        <Math>{"z = \\frac{60 - 50}{5} = 2.0 \\;\\Rightarrow\\; p_{\\text{two-sided}} = 2\\,\\Phi(-2.0) \\approx 0.0455."}</Math>
        <P>
          With the continuity correction, <MathInline>{"z = (59.5 - 50)/5 = 1.9"}</MathInline>, giving{" "}
          <MathInline>{"p \\approx 0.057"}</MathInline>; the exact two-sided binomial p-value is{" "}
          <MathInline>{"2\\,\\mathbb{P}(X \\ge 60) \\approx 0.057"}</MathInline>. The verdict sits exactly on the
          conventional boundary — which is itself the lesson: 60/100 is <em>borderline</em> evidence, and anyone
          declaring the coin biased with confidence from this sample is overclaiming. (Interviewers love to follow
          with: &ldquo;how many flips to be sure?&rdquo; — that is the power section below.)
        </P>
      </Callout>

      <H2>Chi-square and F tests</H2>
      <P>
        For counts, the <Strong>chi-square goodness-of-fit</Strong> statistic compares observed counts{" "}
        <MathInline>{"O_i"}</MathInline> in <MathInline>{"k"}</MathInline> cells to expected counts{" "}
        <MathInline>{"E_i"}</MathInline> under the null:
      </P>
      <Math>{"X^2 = \\sum_{i=1}^{k} \\frac{(O_i - E_i)^2}{E_i} \\;\\overset{H_0}{\\approx}\\; \\chi^2_{k-1-m},"}</Math>
      <P>
        with <MathInline>{"m"}</MathInline> parameters estimated from the data. The heuristic derivation: each cell
        count is approximately Poisson with mean <MathInline>{"E_i"}</MathInline>, hence approximately normal with
        variance <MathInline>{"E_i"}</MathInline>, so <MathInline>{"(O_i - E_i)/\\sqrt{E_i}"}</MathInline> is roughly
        standard normal; the sum of <MathInline>{"k"}</MathInline> squared standard normals is{" "}
        <MathInline>{"\\chi^2_k"}</MathInline>, and each linear constraint (counts sum to{" "}
        <MathInline>{"n"}</MathInline>; each fitted parameter) removes one degree of freedom. For a contingency-table{" "}
        <Strong>independence test</Strong>, <MathInline>{"E_{ij} = (\\text{row}_i \\times \\text{col}_j)/n"}</MathInline>{" "}
        and the degrees of freedom are <MathInline>{"(r-1)(c-1)"}</MathInline>.
      </P>
      <P>
        Worked numeric: a die rolled 60 times gives counts <MathInline>{"(5, 8, 9, 8, 10, 20)"}</MathInline>, expected{" "}
        <MathInline>{"E_i = 10"}</MathInline> each. Then{" "}
        <MathInline>{"X^2 = (25 + 4 + 1 + 4 + 0 + 100)/10 = 13.4"}</MathInline> on 5 degrees of freedom; the 5%
        critical value is 11.07, so reject fairness (<MathInline>{"p \\approx 0.02"}</MathInline>) — driven almost
        entirely by the excess of sixes, which the cell contributions make visible.
      </P>
      <P>
        The <Strong>F test</Strong> compares two independent variance estimates:{" "}
        <MathInline>{"F = (\\chi^2_{d_1}/d_1)/(\\chi^2_{d_2}/d_2)"}</MathInline>. ANOVA is the special case testing
        equality of several group means by asking whether the between-group mean square exceeds the within-group mean
        square — under the null both estimate the same <MathInline>{"\\sigma^2"}</MathInline>, so{" "}
        <MathInline>{"F \\approx 1"}</MathInline>; real group differences inflate the numerator only. The same F
        machinery tests joint restrictions in <A href="/probstats/regression-inference">regression</A>.
      </P>

      <H2>The duality of confidence intervals and tests</H2>
      <P>
        A <MathInline>{"1-\\alpha"}</MathInline> <Strong>confidence set</Strong> is a data-dependent set{" "}
        <MathInline>{"C(X)"}</MathInline> with <MathInline>{"\\mathbb{P}_\\theta(\\theta \\in C(X)) \\ge 1 - \\alpha"}</MathInline>{" "}
        for every <MathInline>{"\\theta"}</MathInline>. Confidence intervals and hypothesis tests are the{" "}
        <em>same object</em> viewed from two sides:
      </P>
      <Callout kind="tip" title="Proof — the test/CI inversion (both directions)">
        <P>
          <Strong>Tests give CIs.</Strong> For each candidate value <MathInline>{"\\theta_0"}</MathInline>, let{" "}
          <MathInline>{"A(\\theta_0)"}</MathInline> be the acceptance region of a level-
          <MathInline>{"\\alpha"}</MathInline> test of <MathInline>{"H_0: \\theta = \\theta_0"}</MathInline>, so{" "}
          <MathInline>{"\\mathbb{P}_{\\theta_0}(X \\in A(\\theta_0)) \\ge 1-\\alpha"}</MathInline>. Define{" "}
          <MathInline>{"C(x) = \\{\\theta_0 : x \\in A(\\theta_0)\\}"}</MathInline> — the set of nulls the data do{" "}
          <em>not</em> reject. Then for every <MathInline>{"\\theta"}</MathInline>,
        </P>
        <Math>{"\\mathbb{P}_\\theta\\big(\\theta \\in C(X)\\big) = \\mathbb{P}_\\theta\\big(X \\in A(\\theta)\\big) \\ge 1 - \\alpha,"}</Math>
        <P>
          because <MathInline>{"\\theta \\in C(X)"}</MathInline> and{" "}
          <MathInline>{"X \\in A(\\theta)"}</MathInline> are literally the same event. So{" "}
          <MathInline>{"C"}</MathInline> is a <MathInline>{"1-\\alpha"}</MathInline> confidence set.{" "}
          <Strong>CIs give tests.</Strong> Conversely, given a <MathInline>{"1-\\alpha"}</MathInline> confidence set{" "}
          <MathInline>{"C"}</MathInline>, reject <MathInline>{"H_0: \\theta = \\theta_0"}</MathInline> iff{" "}
          <MathInline>{"\\theta_0 \\notin C(x)"}</MathInline>; its type I error is{" "}
          <MathInline>{"\\mathbb{P}_{\\theta_0}(\\theta_0 \\notin C(X)) \\le \\alpha"}</MathInline>. <em>QED.</em>{" "}
          Concretely, inverting the two-sided z-test&rsquo;s acceptance region{" "}
          <MathInline>{"|\\bar{x} - \\mu_0| \\le 1.96\\,\\sigma/\\sqrt{n}"}</MathInline> yields exactly the familiar
          interval <MathInline>{"\\bar{x} \\pm 1.96\\,\\sigma/\\sqrt{n}"}</MathInline>: a 95% CI is the set of all
          null values the data cannot reject at 5%.
        </P>
      </Callout>
      <ChartFigure
        name="tut/confidence_interval"
        alt="Many repeated-sample confidence intervals plotted vertically around the true parameter, most covering it and a few missing"
        caption="Coverage is a property of the procedure, not of any single interval: across repeated samples, about 95% of the intervals catch the fixed true value and 5% miss. Your one realised interval either contains it or it doesn't — there is no 95% probability left once the data are in."
      />
      <Callout kind="warn" title="CI interpretation traps">
        <P>
          &ldquo;There is a 95% probability that <MathInline>{"\\mu"}</MathInline> lies in{" "}
          <MathInline>{"[2.1, 4.3]"}</MathInline>&rdquo; is <em>wrong</em> in the frequentist framework:{" "}
          <MathInline>{"\\mu"}</MathInline> is a fixed number and the realised interval is fixed too — the coverage
          probability belongs to the <em>procedure</em> before the data arrive. The statement quants actually want
          (&ldquo;given my data, where is the parameter probably?&rdquo;) is a <em>credible interval</em>, which
          requires a prior — the central topic of <A href="/probstats/bayesian-inference">Bayesian inference</A>.
          Also: a CI is not a range of plausible <em>data</em>, not a prediction interval for the next observation,
          and 95% of sample points do not fall inside it.
        </P>
      </Callout>

      <H2>Power and sample size</H2>
      <P>
        Power is where testing meets budgeting: how much data buys a given probability of detecting a given effect?
        For the two-sided z-test the whole calculation is three lines.
      </P>
      <Callout kind="tip" title="Derivation — the sample-size formula">
        <P>
          Reject when <MathInline>{"|\\bar{X} - \\mu_0| > z_{\\alpha/2}\\,\\sigma/\\sqrt{n}"}</MathInline>. Suppose
          the truth is <MathInline>{"\\mu_0 + \\delta"}</MathInline> with <MathInline>{"\\delta > 0"}</MathInline>.
          Then <MathInline>{"Z = (\\bar{X} - \\mu_0 - \\delta)/(\\sigma/\\sqrt{n})"}</MathInline> is standard normal,
          and (neglecting the far tail) the power is
        </P>
        <Math>{"1 - \\beta \\;\\approx\\; \\mathbb{P}\\Big(Z > z_{\\alpha/2} - \\tfrac{\\delta\\sqrt{n}}{\\sigma}\\Big) = \\Phi\\Big(\\tfrac{\\delta\\sqrt{n}}{\\sigma} - z_{\\alpha/2}\\Big)."}</Math>
        <P>
          Setting this equal to <MathInline>{"1-\\beta"}</MathInline> gives{" "}
          <MathInline>{"\\delta\\sqrt{n}/\\sigma - z_{\\alpha/2} = z_{\\beta}"}</MathInline>, i.e.
        </P>
        <Math>{"n \\;=\\; \\Big(\\frac{(z_{\\alpha/2} + z_{\\beta})\\,\\sigma}{\\delta}\\Big)^{\\!2}."}</Math>
        <P>
          The two constants to memorise: <MathInline>{"z_{0.025} = 1.96"}</MathInline> and{" "}
          <MathInline>{"z_{0.20} = 0.84"}</MathInline>, so 80% power at 5% two-sided needs{" "}
          <MathInline>{"n = (2.80\\,\\sigma/\\delta)^2 \\approx 7.85\\,(\\sigma/\\delta)^2"}</MathInline>. Note the
          brutal scaling: halving the detectable effect <em>quadruples</em> the required sample.
        </P>
      </Callout>
      <P>
        Worked numeric: to detect a shift of <MathInline>{"\\delta = 0.5\\sigma"}</MathInline> with 80% power at 5%:
        {" "}<MathInline>{"n = (2.80/0.5)^2 \\approx 31.4 \\to 32"}</MathInline>. To detect{" "}
        <MathInline>{"\\delta = 0.1\\sigma"}</MathInline>: <MathInline>{"n = 784"}</MathInline>. And the coin from
        earlier: to detect <MathInline>{"p = 0.55"}</MathInline> vs 0.5 (a <MathInline>{"\\delta/\\sigma \\approx 0.1"}</MathInline>{" "}
        effect per flip), you need roughly 780 flips — 100 was never going to settle it.
      </P>
      <ChartFigure
        name="ps/power_curve"
        alt="Power curves as a function of true effect size for several sample sizes, all passing through alpha at zero effect and rising toward one"
        caption="Power curves: probability of rejecting as a function of the true effect, for several n. Every curve starts at alpha (the false-positive rate at zero effect) and rises; larger samples rise faster. The dashed 80% line marks the conventional design target — find where your curve crosses it."
      />
      <Callout kind="note" title="Quant lens — the t-stat of a strategy, and why a year proves nothing">
        <P>
          A backtest&rsquo;s headline test is a one-sample t on mean trade (or daily) return. With{" "}
          <MathInline>{"T"}</MathInline> daily observations, <MathInline>{"t = \\bar{r}/(s/\\sqrt{T}) = \\mathrm{SR}_{\\text{daily}}\\sqrt{T}"}</MathInline>,
          and since <MathInline>{"\\mathrm{SR}_{\\text{ann}} = \\mathrm{SR}_{\\text{daily}}\\sqrt{252}"}</MathInline>,
        </P>
        <Math>{"t \\;\\approx\\; \\mathrm{SR}_{\\text{ann}} \\times \\sqrt{\\text{years}}."}</Math>
        <P>
          A true Sharpe-1 strategy observed for one year has expected t-stat <em>1.0</em> — far below 1.96. Its power
          at the 5% level is <MathInline>{"\\Phi(1 - 1.96) \\approx 17\\%"}</MathInline>: five times out of six, a
          genuinely good strategy fails the significance test on a year of data. For 80% power you need{" "}
          <MathInline>{"\\sqrt{\\text{years}} \\ge 2.80"}</MathInline>, i.e. about <em>8 years</em>. Equivalently, 200
          trades averaging 0.08R with spread 1.1R give{" "}
          <MathInline>{"t = 0.08/(1.1/\\sqrt{200}) \\approx 1.03"}</MathInline> — you would need roughly 730 trades at
          that edge for significance. This arithmetic — not pessimism — is why{" "}
          <A href="/tutorials/the-gauntlet">the gauntlet</A> demands long samples and why small edges need{" "}
          <A href="/probstats/lln-and-clt">hundreds of independent bets</A> to be distinguishable from luck.
        </P>
      </Callout>

      <H2>The peeking problem</H2>
      <P>
        The level-<MathInline>{"\\alpha"}</MathInline> guarantee assumes the sample size was fixed <em>in advance</em>.
        If instead you test after every new observation and stop when <MathInline>{"p < 0.05"}</MathInline>, the true
        false-positive rate inflates far beyond 5% — by the law of the iterated logarithm, the running t-statistic
        crosses <em>any</em> fixed boundary eventually with probability 1 under the null. Peeking is optional stopping
        used against yourself (compare <A href="/probstats/martingales-and-stopping">optional stopping</A>: no
        stopping rule beats a fair game, but a stopping rule can absolutely beat a naive significance threshold).
      </P>
      <CodeBlock
        filename="peeking_inflates_alpha.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
n_paths, n_max = 2000, 500
ever, fixed_n = 0, 0
for _ in range(n_paths):
    x = rng.standard_normal(n_max)            # H0 true: mean is exactly 0
    n = np.arange(1, n_max + 1)
    mean = np.cumsum(x) / n
    var = (np.cumsum(x**2) - n * mean**2) / np.maximum(n - 1, 1)
    t = np.abs(mean / np.sqrt(var / n))
    ever += np.any(t[9:] > 1.96)              # peek at every n >= 10
    fixed_n += t[-1] > 1.96                   # single test at n = 500
print(f"reject once at n=500:   {fixed_n / n_paths:.3f}")   # ~0.05, as designed
print(f"reject if peeking:      {ever / n_paths:.3f}")      # ~0.28 -- 5x inflation`}
      />
      <P>
        The honest fixed-n test rejects about 5% of the time; the peeker rejects nearly 30% of the time <em>on pure
        noise</em>. The same mechanism operates when a researcher re-runs a backtest after each tweak and stops at the
        first significant variant — that is peeking across model space rather than time, and it is the subject of{" "}
        <A href="/probstats/multiple-testing-and-paradoxes">multiple testing &amp; paradoxes</A>. Sequential designs
        that permit peeking honestly (alpha-spending, always-valid inference) exist, but they pay with wider
        boundaries.
      </P>
      <P>
        Finally, keep <Strong>statistical</Strong> and <Strong>practical</Strong> significance separate. With enough
        data, a strategy earning 0.2 basis points per trade will be statistically significant — and still die to
        transaction costs. The test answers &ldquo;is the effect distinguishable from zero?&rdquo;, never &ldquo;is
        the effect big enough to matter?&rdquo;. Report effect sizes with intervals, not verdicts.
      </P>

      <H2>Interview problems</H2>
      <Callout kind="note" title="Problem 1 — interpret p = 0.04">
        <P>
          A backtest of a signal yields p = 0.04 against the no-edge null. Your PM asks: &ldquo;so there&rsquo;s a 96%
          chance this signal is real?&rdquo; Respond precisely.
        </P>
        <P>
          <Strong>Solution.</Strong> No. The correct statement: <em>if the signal had no edge, the probability of
          seeing a result at least this strong is 4%.</em> It is{" "}
          <MathInline>{"\\mathbb{P}(\\text{data} \\mid H_0)"}</MathInline>-flavoured, not{" "}
          <MathInline>{"\\mathbb{P}(H_0 \\mid \\text{data})"}</MathInline>. Converting to the PM&rsquo;s question
          needs a prior: by Bayes,{" "}
          <MathInline>{"\\text{posterior odds} = \\text{prior odds} \\times \\text{Bayes factor}"}</MathInline>, and
          the bound <MathInline>{"\\mathrm{BF} \\le 1/(-e\\,p\\ln p) \\approx 2.9"}</MathInline> at p = 0.04 means the
          evidence multiplies the odds by at most ~3. If only ~10% of tested signals are real (prior odds 1:9), the
          posterior probability of a real edge is at most about <MathInline>{"3/(3+9) = 25\\%"}</MathInline> — and if
          this was the best of many variants tried, the p-value itself is invalid before we even start (
          <A href="/probstats/multiple-testing-and-paradoxes">multiple testing</A>).
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — 60 heads in 100 flips">
        <P>Is the coin biased? Give the test, the number, and the decision — then say how many flips you would want.</P>
        <P>
          <Strong>Solution.</Strong> Two-sided binomial test. Normal approximation:{" "}
          <MathInline>{"z = (60-50)/\\sqrt{100 \\cdot 0.25} = 2.0"}</MathInline>, p ≈ 0.046; with continuity
          correction z = 1.9, p ≈ 0.057; exact p ≈ 0.057. Borderline — the honest answer is &ldquo;weak evidence of
          bias, not conclusive.&rdquo; Follow-up: to reliably detect a coin with p = 0.6 (80% power, 5% level),{" "}
          <MathInline>{"n = \\big((1.96 + 0.84)\\,\\sigma/\\delta\\big)^2"}</MathInline> with{" "}
          <MathInline>{"\\delta = 0.1"}</MathInline>, <MathInline>{"\\sigma \\approx 0.5"}</MathInline> per flip:{" "}
          <MathInline>{"n \\approx (2.80 \\times 5)^2 = 196"}</MathInline> flips. The slick check interviewers want:
          the observed 2-sigma result is exactly what a <em>fair</em> coin produces one time in twenty.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — power to detect Sharpe 1 in one year">
        <P>
          A strategy truly has annualised Sharpe 1. You observe one year of daily returns and run a 5% two-sided
          t-test of zero mean. What is the power? How long until 80%?
        </P>
        <P>
          <Strong>Solution.</Strong> The t-statistic&rsquo;s noncentrality is{" "}
          <MathInline>{"\\mathrm{SR}_{\\text{daily}}\\sqrt{252} = \\mathrm{SR}_{\\text{ann}}\\sqrt{\\text{years}} = 1"}</MathInline>.
          Power <MathInline>{"\\approx \\mathbb{P}(Z > 1.96 - 1) = \\Phi(-0.96) \\approx 17\\%"}</MathInline> (the
          other tail is negligible). For 80% power, need noncentrality{" "}
          <MathInline>{"1.96 + 0.84 = 2.80"}</MathInline>, so{" "}
          <MathInline>{"\\sqrt{\\text{years}} = 2.80 \\Rightarrow \\approx 7.8"}</MathInline> years. Moral: a year of
          live trading cannot statistically validate even a genuinely excellent strategy — which is why allocators
          look at process, capacity, and out-of-sample behaviour rather than one-year track records.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — a CI for the difference of two strategies">
        <P>
          Strategy A: mean daily return 0.08%, sd 1.2%, n = 252. Strategy B: mean 0.02%, sd 1.0%, n = 252
          (independent). Give a 95% CI for the difference in means and the test verdict.
        </P>
        <P>
          <Strong>Solution.</Strong> The difference is 0.06% with standard error
        </P>
        <Math>{"\\mathrm{se} = \\sqrt{\\tfrac{1.2^2}{252} + \\tfrac{1.0^2}{252}} = \\sqrt{\\tfrac{2.44}{252}} \\approx 0.098\\%."}</Math>
        <P>
          CI: <MathInline>{"0.06 \\pm 1.96 \\times 0.098 = [-0.13\\%,\\ +0.25\\%]"}</MathInline>. Zero is comfortably
          inside — by the duality above, the 5% test does not reject equal means (t ≈ 0.61). Two refinements earn
          bonus points: (i) if A and B trade the same market their returns are correlated, so the <em>paired</em>{" "}
          test on daily differences is correct and usually much sharper (the covariance term subtracts); (ii) daily
          autocorrelation shrinks the effective n, widening the honest interval (
          <A href="/probstats/time-series-statistics">time-series statistics</A>).
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — why 1.96?">
        <P>Where does 1.96 come from, and what are its 90% and 99% siblings?</P>
        <P>
          <Strong>Solution.</Strong> A two-sided 5% test splits <MathInline>{"\\alpha"}</MathInline> into 2.5% per
          tail, so the threshold is the 97.5th percentile of the standard normal:{" "}
          <MathInline>{"\\Phi(z) = 0.975 \\Rightarrow z = 1.96"}</MathInline>. It is a property of the Gaussian CDF,
          nothing deeper — and it is only correct insofar as the CLT normal approximation holds for your statistic.
          Siblings: <MathInline>{"z_{0.05} = 1.645"}</MathInline> (90% two-sided or 95% one-sided),{" "}
          <MathInline>{"z_{0.005} = 2.576"}</MathInline> (99%). Fat-tailed or autocorrelated returns break the 1.96
          calibration: the true 97.5th percentile of a t(4)-ish return distribution&rsquo;s mean at modest n is
          noticeably wider, which is one reason <A href="/probstats/resampling-and-bootstrap">bootstrap</A> intervals
          are preferred for Sharpe-type statistics.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> the p-value chapter&rsquo;s recurring complaint — &ldquo;what I actually want is the
        probability of the hypothesis given the data&rdquo; — has an answer, and it costs a prior.{" "}
        <A href="/probstats/bayesian-inference">Bayesian inference</A>.
      </P>
    </>
  );
}
