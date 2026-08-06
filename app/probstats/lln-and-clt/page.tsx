import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "LLN & the central limit theorem" };

export default function Page() {
  return (
    <>
      <H1>LLN &amp; the central limit theorem</H1>
      <Lead>
        Two theorems carry the entire statistical edifice of trading. The law of large numbers says averages settle
        down — a real edge <em>must</em> emerge from noise if you take enough trades. The central limit theorem says
        <em> how fast</em> and <em>in what shape</em>: errors shrink like{" "}
        <MathInline>{"1/\\sqrt{n}"}</MathInline> and are asymptotically Gaussian, which is why t-stats, confidence
        intervals, and Sharpe-ratio standard errors look the way they do. This chapter states both precisely, proves
        what can be proved at this level, and — just as important for interviews — maps out exactly when the CLT{" "}
        <em>fails</em>: fat tails, dependence, and non-identical terms.
      </Lead>

      <Callout kind="tip" title="Intuition — one flip tells you nothing; a million flips tell you everything">
        <P>
          Flip a coin with unknown bias once and you learn almost nothing. Flip it{" "}
          <MathInline>{"n"}</MathInline> times and the sample frequency pins the bias down to within about{" "}
          <MathInline>{"1/\\sqrt{n}"}</MathInline>. That square root is the single most consequential exponent in
          applied statistics: to <em>halve</em> your uncertainty you must <em>quadruple</em> your data. The LLN is the
          promise that the estimate converges at all; the CLT is the precise accounting of the residual error — its
          size <em>and</em> its bell shape. Every backtest t-stat in{" "}
          <A href="/tutorials/the-gauntlet">the gauntlet</A> is these two theorems wearing work clothes.
        </P>
      </Callout>

      <H2>Modes of convergence</H2>
      <P>
        &ldquo;<MathInline>{"X_n \\to X"}</MathInline>&rdquo; can mean three different things for random variables, and
        the two big theorems live at different rungs. Let <MathInline>{"X_1, X_2, \\ldots"}</MathInline> and{" "}
        <MathInline>{"X"}</MathInline> be random variables.
      </P>
      <Ul>
        <Li>
          <Strong>Almost surely (a.s.):</Strong>{" "}
          <MathInline>{"\\mathbb{P}(\\lim_{n\\to\\infty} X_n = X) = 1"}</MathInline> — the realised sequence of numbers
          converges, with probability one. This is the strong law&rsquo;s mode.
        </Li>
        <Li>
          <Strong>In probability:</Strong> for every <MathInline>{"\\varepsilon > 0"}</MathInline>,{" "}
          <MathInline>{"\\mathbb{P}(|X_n - X| > \\varepsilon) \\to 0"}</MathInline> — large deviations become rare, but
          any single path may misbehave infinitely often. The weak law&rsquo;s mode.
        </Li>
        <Li>
          <Strong>In distribution:</Strong>{" "}
          <MathInline>{"F_{X_n}(x) \\to F_X(x)"}</MathInline> at every continuity point of{" "}
          <MathInline>{"F_X"}</MathInline> — only the <em>shapes</em> converge. The CLT&rsquo;s mode.
        </Li>
      </Ul>
      <P>
        The hierarchy is strict: almost sure <MathInline>{"\\Rightarrow"}</MathInline> in probability{" "}
        <MathInline>{"\\Rightarrow"}</MathInline> in distribution, and neither arrow reverses (with one useful
        exception: convergence in distribution to a <em>constant</em> upgrades to convergence in probability).
      </P>
      <Callout kind="tip" title="Two counterexamples worth memorising">
        <P>
          <Strong>In probability but not a.s.:</Strong> let <MathInline>{"X_n \\sim \\text{Bernoulli}(1/n)"}</MathInline>,
          independent. Then <MathInline>{"\\mathbb{P}(|X_n| > \\varepsilon) = 1/n \\to 0"}</MathInline>, so{" "}
          <MathInline>{"X_n \\to 0"}</MathInline> in probability. But{" "}
          <MathInline>{"\\sum_n 1/n = \\infty"}</MathInline>, so by the second Borel&ndash;Cantelli lemma{" "}
          <MathInline>{"X_n = 1"}</MathInline> infinitely often with probability one — the path never settles.
        </P>
        <P>
          <Strong>In distribution but not in probability:</Strong> let{" "}
          <MathInline>{"X \\sim \\mathcal{N}(0,1)"}</MathInline> and <MathInline>{"X_n = -X"}</MathInline> for all{" "}
          <MathInline>{"n"}</MathInline>. Each <MathInline>{"X_n"}</MathInline> is exactly standard normal, so{" "}
          <MathInline>{"X_n \\to X"}</MathInline> in distribution trivially — yet{" "}
          <MathInline>{"|X_n - X| = 2|X|"}</MathInline> never shrinks. Distributional convergence says nothing about
          the variables being <em>close</em>.
        </P>
      </Callout>

      <H2>The law of large numbers</H2>
      <P>
        Let <MathInline>{"X_1, X_2, \\ldots"}</MathInline> be i.i.d. with mean{" "}
        <MathInline>{"\\mu"}</MathInline>, and write{" "}
        <MathInline>{"\\bar{X}_n = \\tfrac{1}{n}\\sum_{i=1}^n X_i"}</MathInline>.
      </P>
      <Math>{"\\textbf{WLLN: } \\bar{X}_n \\xrightarrow{\\;\\mathbb{P}\\;} \\mu, \\qquad\\qquad \\textbf{SLLN: } \\bar{X}_n \\xrightarrow{\\;\\text{a.s.}\\;} \\mu \\quad (\\text{needs only } \\mathbb{E}|X_1| < \\infty)."}</Math>
      <Callout kind="tip" title="Proof — WLLN via Chebyshev (assuming finite variance)">
        <P>
          Assume <MathInline>{"\\operatorname{Var}(X_1) = \\sigma^2 < \\infty"}</MathInline>. By linearity and
          independence,
        </P>
        <Math>{"\\mathbb{E}[\\bar{X}_n] = \\mu, \\qquad \\operatorname{Var}(\\bar{X}_n) = \\frac{1}{n^2}\\sum_{i=1}^n \\operatorname{Var}(X_i) = \\frac{\\sigma^2}{n}."}</Math>
        <P>
          Chebyshev&rsquo;s inequality (proved in{" "}
          <A href="/probstats/inequalities-and-bounds">Inequalities &amp; tail bounds</A>) then gives, for any{" "}
          <MathInline>{"\\varepsilon > 0"}</MathInline>,
        </P>
        <Math>{"\\mathbb{P}\\big(|\\bar{X}_n - \\mu| \\ge \\varepsilon\\big) \\;\\le\\; \\frac{\\operatorname{Var}(\\bar{X}_n)}{\\varepsilon^2} \\;=\\; \\frac{\\sigma^2}{n\\,\\varepsilon^2} \\;\\longrightarrow\\; 0. \\qquad \\blacksquare"}</Math>
        <P>
          The strong law is genuinely harder (Kolmogorov&rsquo;s proof uses maximal inequalities or backward
          martingales) and needs only a finite <em>first</em> moment — we state it and move on. The counterexample to
          keep in mind: the Cauchy distribution has no mean at all, and its sample average never converges — see below.
        </P>
      </Callout>
      <ChartFigure
        name="tut/lln_convergence"
        alt="Running sample means of many simulated sequences converging toward the true mean as n grows, with the band of paths narrowing like one over square root of n"
        caption="The LLN in action: running averages of i.i.d. draws. Early averages are all over the place; by large n every path has been squeezed toward the true mean, with the spread of paths shrinking like 1/sqrt(n) — the rate the CLT will make precise."
      />
      <P>
        <Strong>Worked example (by hand).</Strong> A strategy wins <MathInline>{"+1R"}</MathInline> with probability{" "}
        <MathInline>{"0.55"}</MathInline> and loses <MathInline>{"-1R"}</MathInline> with probability{" "}
        <MathInline>{"0.45"}</MathInline>. Per trade, <MathInline>{"\\mu = 0.10"}</MathInline> and{" "}
        <MathInline>{"\\sigma^2 = \\mathbb{E}[X^2] - \\mu^2 = 1 - 0.01 = 0.99"}</MathInline>. How many trades until
        Chebyshev guarantees{" "}
        <MathInline>{"\\mathbb{P}(|\\bar{X}_n - 0.10| \\ge 0.10) \\le 0.10"}</MathInline>? Solve{" "}
        <MathInline>{"0.99/(n \\cdot 0.01) \\le 0.10"}</MathInline>: <MathInline>{"n \\ge 990"}</MathInline>. Chebyshev
        is crude — the CLT will say roughly <MathInline>{"n \\approx 270"}</MathInline> suffices for the same
        confidence (solve <MathInline>{"1.645\\,\\sqrt{0.99/n} = 0.10"}</MathInline>) — but the qualitative message
        stands either way: <em>hundreds</em> of trades, not dozens, before an average is trustworthy.
      </P>
      <Callout kind="note" title="Quant lens — why an edge needs hundreds of trades">
        <P>
          A per-trade edge of <MathInline>{"0.10R"}</MathInline> against per-trade noise of{" "}
          <MathInline>{"\\approx 1R"}</MathInline> is a signal-to-noise ratio of 10:1 <em>against you</em> on every
          single trade. The LLN is the only thing on your side, and it works at rate{" "}
          <MathInline>{"\\sqrt{n}"}</MathInline>: the t-statistic of the observed mean is roughly{" "}
          <MathInline>{"0.10\\sqrt{n}"}</MathInline>, so you cross <MathInline>{"t = 2"}</MathInline> only near{" "}
          <MathInline>{"n = 400"}</MathInline>. A 30-trade backtest of this strategy is statistically <em>silent</em> —
          which is precisely why <A href="/tutorials/why-backtests-lie">backtests lie</A> and why{" "}
          <A href="/tutorials/the-gauntlet">the gauntlet</A> demands sample sizes first.
        </P>
      </Callout>

      <H2>The central limit theorem</H2>
      <P>
        The LLN says <MathInline>{"\\bar{X}_n - \\mu \\to 0"}</MathInline>. The CLT magnifies that vanishing error by{" "}
        <MathInline>{"\\sqrt{n}"}</MathInline> and finds a universal shape.
      </P>
      <Math>{"\\textbf{CLT: } \\text{if } X_i \\text{ i.i.d., } \\mathbb{E}[X_i] = \\mu,\\; \\operatorname{Var}(X_i) = \\sigma^2 \\in (0, \\infty), \\text{ then } \\sqrt{n}\\,\\frac{\\bar{X}_n - \\mu}{\\sigma} \\xrightarrow{\\;d\\;} \\mathcal{N}(0, 1)."}</Math>
      <P>
        Nothing about the shape of <MathInline>{"X_i"}</MathInline> survives except its first two moments — skewed,
        discrete, bimodal, it does not matter, provided the variance is finite. That universality is why the normal
        distribution is everywhere: it is the unique fixed point of averaging.
      </P>
      <Callout kind="tip" title="Proof sketch — CLT via the MGF">
        <P>
          Assume the MGF <MathInline>{"M(t) = \\mathbb{E}[e^{tX}]"}</MathInline> exists near 0 (the honest proof uses
          characteristic functions, which always exist; the algebra is identical). Center and scale: let{" "}
          <MathInline>{"Y_i = (X_i - \\mu)/\\sigma"}</MathInline>, so{" "}
          <MathInline>{"\\mathbb{E}[Y_i] = 0"}</MathInline>, <MathInline>{"\\mathbb{E}[Y_i^2] = 1"}</MathInline>, and{" "}
          <MathInline>{"Z_n = \\tfrac{1}{\\sqrt{n}}\\sum Y_i"}</MathInline>. By independence,
        </P>
        <Math>{"M_{Z_n}(t) = \\Big[\\,M_Y\\big(t/\\sqrt{n}\\big)\\Big]^n, \\qquad M_Y(s) = 1 + \\underbrace{s\\,\\mathbb{E}[Y]}_{=0} + \\tfrac{s^2}{2}\\,\\mathbb{E}[Y^2] + o(s^2) = 1 + \\tfrac{s^2}{2} + o(s^2)."}</Math>
        <Math>{"\\log M_{Z_n}(t) = n \\log\\!\\Big(1 + \\frac{t^2}{2n} + o\\big(\\tfrac{1}{n}\\big)\\Big) \\;\\longrightarrow\\; \\frac{t^2}{2},"}</Math>
        <P>
          which is the MGF of <MathInline>{"\\mathcal{N}(0,1)"}</MathInline>; MGF convergence implies convergence in
          distribution. The whole theorem is Taylor expansion plus{" "}
          <MathInline>{"(1 + x/n)^n \\to e^x"}</MathInline>: averaging kills every moment beyond the second at rate
          faster than <MathInline>{"1/n"}</MathInline>, and only the quadratic term survives.{" "}
          <MathInline>{"\\blacksquare"}</MathInline>
        </P>
      </Callout>
      <ChartFigure
        name="ps/clt_convergence"
        alt="Histograms of standardized sample means of a skewed distribution at increasing sample sizes, morphing from skewed to an almost perfect normal curve"
        caption="The CLT digesting a skewed distribution. Standardised means of exponential draws: at n = 2 the skew is glaring, at n = 10 it is fading, by n = 50 the histogram is visually indistinguishable from the standard normal overlay. Only mean and variance survive averaging."
      />
      <P>
        <Strong>How fast is &ldquo;asymptotic&rdquo;?</Strong> The <Strong>Berry&ndash;Esseen theorem</Strong> gives a
        uniform, non-asymptotic rate: if <MathInline>{"\\rho = \\mathbb{E}|X_1 - \\mu|^3 < \\infty"}</MathInline>, then
      </P>
      <Math>{"\\sup_x \\Big| \\mathbb{P}\\big(Z_n \\le x\\big) - \\Phi(x) \\Big| \\;\\le\\; \\frac{C\\,\\rho}{\\sigma^3 \\sqrt{n}}, \\qquad C \\approx 0.4748."}</Math>
      <P>
        The error decays like <MathInline>{"1/\\sqrt{n}"}</MathInline>, with the skewness-like ratio{" "}
        <MathInline>{"\\rho/\\sigma^3"}</MathInline> as the constant. Symmetric, thin-tailed summands converge fast
        (coin flips are excellent by <MathInline>{"n = 30"}</MathInline>); heavily skewed summands — option-selling
        P&amp;L, for instance — can need thousands of terms before the Gaussian approximation is honest in the tails.
      </P>
      <P>
        <Strong>Worked example (by hand).</Strong> Roll a fair die 100 times; what is{" "}
        <MathInline>{"\\mathbb{P}(S \\ge 380)"}</MathInline>? Per roll <MathInline>{"\\mu = 3.5"}</MathInline>,{" "}
        <MathInline>{"\\sigma^2 = \\tfrac{35}{12} \\approx 2.917"}</MathInline>, so{" "}
        <MathInline>{"S \\approx \\mathcal{N}(350,\\, 291.7)"}</MathInline> with{" "}
        <MathInline>{"\\operatorname{sd}(S) \\approx 17.08"}</MathInline>. Because <MathInline>{"S"}</MathInline> is
        integer-valued, apply the <Strong>continuity correction</Strong>: treat{" "}
        <MathInline>{"\\{S \\ge 380\\}"}</MathInline> as <MathInline>{"\\{S > 379.5\\}"}</MathInline>:
      </P>
      <Math>{"\\mathbb{P}(S \\ge 380) \\approx \\mathbb{P}\\Big(Z > \\tfrac{379.5 - 350}{17.08}\\Big) = \\mathbb{P}(Z > 1.727) \\approx 4.2\\%."}</Math>
      <P>
        Skipping the correction gives <MathInline>{"\\mathbb{P}(Z > 1.756) \\approx 4.0\\%"}</MathInline> — small here,
        but for coin-flip problems near the mean the half-unit shift is often the difference between a right and wrong
        interview answer.
      </P>
      <ChartFigure
        name="tut/clt_sampling"
        alt="Sampling distribution of the mean narrowing and becoming Gaussian as the sample size increases"
        caption="The sampling distribution of the mean: as n grows it both narrows (LLN, width ~ 1/sqrt(n)) and normalises (CLT). Estimation error is not vague — it has a size and a shape, and both are theorems."
      />

      <H2>The delta method — errors of functions of averages</H2>
      <P>
        Most quantities you report are not averages but <em>functions</em> of averages: a Sharpe ratio, a log growth
        rate, an implied probability. The <Strong>delta method</Strong> pushes the CLT through any smooth function.
      </P>
      <Callout kind="tip" title="Derivation — one Taylor step">
        <P>
          Suppose <MathInline>{"\\sqrt{n}(\\hat\\theta_n - \\theta) \\xrightarrow{d} \\mathcal{N}(0, \\sigma^2)"}</MathInline>{" "}
          and <MathInline>{"g"}</MathInline> is differentiable at <MathInline>{"\\theta"}</MathInline> with{" "}
          <MathInline>{"g'(\\theta) \\ne 0"}</MathInline>. Expand:{" "}
          <MathInline>{"g(\\hat\\theta_n) = g(\\theta) + g'(\\theta)(\\hat\\theta_n - \\theta) + o_p(|\\hat\\theta_n - \\theta|)"}</MathInline>.
          Multiply by <MathInline>{"\\sqrt{n}"}</MathInline>; the remainder vanishes in probability (Slutsky&rsquo;s
          theorem cleans up), leaving
        </P>
        <Math>{"\\sqrt{n}\\,\\big(g(\\hat\\theta_n) - g(\\theta)\\big) \\xrightarrow{\\;d\\;} \\mathcal{N}\\big(0,\\; [g'(\\theta)]^2\\,\\sigma^2\\big)."}</Math>
        <P>
          In words: to first order an estimator&rsquo;s error passes through <MathInline>{"g"}</MathInline> scaled by
          the local slope. Uncertainty is a vector; <MathInline>{"g"}</MathInline> stretches it by{" "}
          <MathInline>{"|g'|"}</MathInline>.
        </P>
      </Callout>
      <P>
        <Strong>Application — the standard error of a Sharpe ratio.</Strong> With i.i.d. normal-ish returns, the
        two-dimensional delta method applied to{" "}
        <MathInline>{"\\widehat{SR} = \\bar{X}/s"}</MathInline> gives the classic Lo (2002) result
      </P>
      <Math>{"\\operatorname{se}\\big(\\widehat{SR}\\big) \\;\\approx\\; \\sqrt{\\frac{1 + \\tfrac{1}{2} SR^2}{n}}."}</Math>
      <P>
        Plug in numbers: a strategy with true annual Sharpe 1.0 observed over one year of daily data (
        <MathInline>{"n = 252"}</MathInline>, daily <MathInline>{"SR = 1/\\sqrt{252} \\approx 0.063"}</MathInline>) has
        daily-scale se <MathInline>{"\\approx \\sqrt{(1 + 0.002)/252} \\approx 0.063"}</MathInline> — annualised,{" "}
        <MathInline>{"\\operatorname{se} \\approx 1.0"}</MathInline>. <em>One year of daily data measures a Sharpe of 1
        to within ±1.</em> The measurement is barely one standard error from zero. The same delta method gives the se
        of a compound growth rate via <MathInline>{"g = \\log"}</MathInline>: relative errors of the mean become
        absolute errors of the log, which is why log-return standard errors are the clean ones to quote.
      </P>

      <H2>When the CLT fails</H2>
      <P>
        Interviewers love this direction, and markets live in it. The CLT has three hypotheses — finite variance,
        independence, identical distribution — and each one fails in a characteristic, tradable way.
      </P>
      <P>
        <Strong>1. Infinite variance — fat tails.</Strong> If{" "}
        <MathInline>{"\\operatorname{Var}(X) = \\infty"}</MathInline> (tail index{" "}
        <MathInline>{"\\alpha \\le 2"}</MathInline>, e.g. a Cauchy, or a Student-t with 2 or fewer degrees of freedom),
        sums converge — after different scaling — to <Strong>stable laws</Strong>, not the normal. The extreme case is
        Cauchy: if <MathInline>{"X_i"}</MathInline> are standard Cauchy, the characteristic function{" "}
        <MathInline>{"\\varphi(t) = e^{-|t|}"}</MathInline> gives{" "}
        <MathInline>{"\\varphi_{\\bar{X}_n}(t) = \\big(e^{-|t|/n}\\big)^n = e^{-|t|}"}</MathInline> — the sample mean
        of a <em>million</em> Cauchy draws is exactly as spread out as a single draw. Averaging buys you nothing; the
        LLN itself fails because no mean exists. Real returns are not Cauchy, but their tails are heavy enough (
        <MathInline>{"\\alpha \\approx 3"}</MathInline>&ndash;<MathInline>{"4"}</MathInline>) that tail probabilities
        converge to their Gaussian limits punishingly slowly — see{" "}
        <A href="/probstats/common-distributions">the distribution zoo</A> and{" "}
        <A href="/tutorials/extreme-value-theory">extreme value theory</A>.
      </P>
      <ChartFigure
        name="ps/fat_tail_clt_fail"
        alt="Sample means of t-distributed data with two degrees of freedom failing to tighten into a normal, contrasted with well-behaved data at the same n"
        caption="CLT failure by fat tails: standardised means of t(2) draws (infinite variance is borderline: variance diverges) keep throwing extreme outliers at every n, while the same experiment on finite-variance data has long since gone Gaussian. When the variance is infinite the bell never forms."
      />
      <P>
        <Strong>2. Dependence — autocorrelation inflates the variance of the mean.</Strong> Drop independence but keep
        stationarity, with autocorrelations <MathInline>{"\\rho_k"}</MathInline>. Expanding the variance of the sum:
      </P>
      <Math>{"\\operatorname{Var}(\\bar{X}_n) = \\frac{1}{n^2}\\sum_{i,j} \\operatorname{Cov}(X_i, X_j) = \\frac{\\sigma^2}{n}\\Big(1 + 2\\sum_{k=1}^{n-1}\\big(1 - \\tfrac{k}{n}\\big)\\rho_k\\Big) \\;\\approx\\; \\frac{\\sigma^2}{n}\\Big(1 + 2\\sum_{k \\ge 1}\\rho_k\\Big)."}</Math>
      <P>
        A CLT still holds under mixing conditions, but with this <em>inflated</em> variance. Define the effective
        sample size <MathInline>{"n_{\\text{eff}} = n \\big/ \\big(1 + 2\\sum_k \\rho_k\\big)"}</MathInline>. For an
        AR(1) with <MathInline>{"\\rho_k = \\rho^k"}</MathInline> the factor is{" "}
        <MathInline>{"1 + 2\\rho/(1-\\rho)"}</MathInline>: at <MathInline>{"\\rho = 0.5"}</MathInline> that is 3 — your
        1000 correlated observations carry the information of 333 independent ones. Ignore this and every t-stat you
        compute is inflated by <MathInline>{"\\sqrt{3}"}</MathInline>. Full treatment in{" "}
        <A href="/probstats/time-series-statistics">time-series statistics</A>.
      </P>
      <P>
        <Strong>3. Non-identical terms.</Strong> Heterogeneous but independent summands still obey a CLT under the
        Lindeberg (or cruder Lyapunov) condition — no single term may dominate the total variance. The failure mode to
        remember: a portfolio of 100 tiny positions plus one whale is <em>not</em> Gaussian-ised by aggregation; its
        distribution is the whale&rsquo;s. Diversification only normalises when risk is genuinely spread.
      </P>
      <CodeBlock
        filename="clt_and_its_failures.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
reps = 20_000

# 1) CLT works: standardized means of skewed Exponential(1) draws (mu=1, sigma=1)
for n in (2, 10, 50):
    m = rng.exponential(1.0, size=(reps, n)).mean(axis=1)
    z = (m - 1.0) * np.sqrt(n)          # standardized: should be ~ N(0,1) for large n
    # P(Z > 1.645) should approach the Gaussian 5%
    print(f"exp  n={n:3d}  P(Z>1.645) = {(z > 1.645).mean():.4f}   (normal: 0.0500)")

# 2) CLT fails: Cauchy sample means never tighten (no mean, infinite variance)
for n in (10, 1000):
    m = rng.standard_cauchy(size=(reps, n)).mean(axis=1)
    print(f"cauchy n={n:5d}  IQR of sample mean = {np.subtract(*np.percentile(m, [75, 25])):.3f}")
    # IQR is ~2.0 regardless of n: mean of n Cauchys IS a Cauchy

# 3) Dependence: AR(1) with rho=0.5 -> Var(mean) inflated by 1 + 2*rho/(1-rho) = 3
n, rho = 1000, 0.5
eps = rng.normal(0, np.sqrt(1 - rho**2), size=(reps, n))
x = np.zeros((reps, n))
for t in range(1, n):
    x[:, t] = rho * x[:, t - 1] + eps[:, t]      # stationary AR(1), Var(x_t)=1
ratio = x.mean(axis=1).var() / (1.0 / n)          # observed Var(mean) vs iid sigma^2/n
print(f"AR(1) rho=0.5: variance inflation = {ratio:.2f}   (theory: 3.00)")`}
      />
      <Callout kind="note" title="Quant lens — the standard error of a backtest, in R and in trades">
        <P>
          Take a backtest with mean trade <MathInline>{"\\mu_R"}</MathInline> (in R multiples) and per-trade standard
          deviation <MathInline>{"\\sigma_R \\approx 1"}</MathInline>. The CLT says the observed average is{" "}
          <MathInline>{"\\mu_R \\pm \\sigma_R/\\sqrt{n}"}</MathInline>, so the t-stat is{" "}
          <MathInline>{"t \\approx \\mu_R \\sqrt{n}"}</MathInline>. The sample-size arithmetic every quant should do in
          their head: detecting an edge of <MathInline>{"\\mu_R"}</MathInline> at{" "}
          <MathInline>{"t = 2"}</MathInline> needs <MathInline>{"n \\approx 4/\\mu_R^2"}</MathInline> trades — 400
          trades for a <MathInline>{"0.1R"}</MathInline> edge, 10,000 for <MathInline>{"0.02R"}</MathInline>. Then
          apply the dependence haircut: overlapping positions or clustered signals divide{" "}
          <MathInline>{"n"}</MathInline> by the inflation factor above. Most &ldquo;profitable&rdquo; backtests die in
          this paragraph — the theme of <A href="/probstats/hypothesis-testing">hypothesis testing</A> and{" "}
          <A href="/tutorials/overfitting-detection">overfitting detection</A>.
        </P>
      </Callout>

      <H2>Interview problems</H2>
      <Callout kind="note" title="Problem 1 — 5,100 heads in 10,000 flips: fair coin?">
        <P>
          A coin lands heads 5,100 times in 10,000 flips. Roughly how likely is a deviation this large for a fair
          coin, and what do you conclude?
        </P>
        <P>
          <Strong>Solution.</Strong> Under fairness, <MathInline>{"X \\sim \\text{Bin}(10{,}000, 0.5)"}</MathInline>:
          mean 5,000, standard deviation{" "}
          <MathInline>{"\\sqrt{10{,}000 \\times 0.25} = 50"}</MathInline>. So 5,100 heads is exactly{" "}
          <MathInline>{"+2\\sigma"}</MathInline>. With continuity correction,{" "}
          <MathInline>{"\\mathbb{P}(X \\ge 5100) \\approx \\mathbb{P}(Z > \\tfrac{5099.5 - 5000}{50}) = \\mathbb{P}(Z > 1.99) \\approx 2.3\\%"}</MathInline>,
          or <MathInline>{"\\approx 4.6\\%"}</MathInline> two-sided. Borderline: a fair coin does this one time in
          twenty-odd, so it is weak evidence of bias, not proof — exactly the p-value conversation of{" "}
          <A href="/probstats/hypothesis-testing">hypothesis testing</A>. The interviewer&rsquo;s follow-up is usually
          &ldquo;and 51,000 in 100,000?&rdquo; — now the same 51% rate is{" "}
          <MathInline>{"+2000/\\sqrt{25{,}000} \\approx 6.3\\sigma"}</MathInline>: the <em>rate</em> deviation matters
          through <MathInline>{"\\sqrt{n}"}</MathInline>, and what was noise at ten thousand flips is near-certain bias
          at a hundred thousand.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — how does the casino always win?">
        <P>
          A roulette bet pays even money and wins with probability <MathInline>{"18/38"}</MathInline>. The casino takes
          one million independent $1 bets tonight. Estimate the probability the casino loses money.
        </P>
        <P>
          <Strong>Solution.</Strong> Per bet the casino&rsquo;s profit has mean{" "}
          <MathInline>{"\\mu = 2/38 \\approx 0.0526"}</MathInline> and variance{" "}
          <MathInline>{"1 - \\mu^2 \\approx 0.9972"}</MathInline>, so over{" "}
          <MathInline>{"n = 10^6"}</MathInline> bets total profit is approximately{" "}
          <MathInline>{"\\mathcal{N}(52{,}600,\\; 997{,}200)"}</MathInline> — standard deviation{" "}
          <MathInline>{"\\approx 999"}</MathInline>. Losing money means falling{" "}
          <MathInline>{"52.6"}</MathInline> standard deviations below the mean:{" "}
          <MathInline>{"\\mathbb{P}(Z < -52.6)"}</MathInline>, effectively zero (
          <MathInline>{"\\sim 10^{-600}"}</MathInline>). The lesson to state out loud: the house edge is microscopic
          per bet but the <em>aggregate</em> is deterministic, because signal grows like{" "}
          <MathInline>{"n"}</MathInline> while noise grows like <MathInline>{"\\sqrt{n}"}</MathInline>. A trading firm
          with a tiny per-trade edge and enough independent trades <em>is</em> this casino — the entire economics of
          high-frequency trading in one inequality.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — the Cauchy trap">
        <P>
          You average <MathInline>{"n"}</MathInline> i.i.d. standard Cauchy random variables. What is the distribution
          of the sample mean as <MathInline>{"n \\to \\infty"}</MathInline>?
        </P>
        <P>
          <Strong>Solution.</Strong> It is standard Cauchy for <em>every</em>{" "}
          <MathInline>{"n"}</MathInline> — it never converges. Slick proof via characteristic functions:{" "}
          <MathInline>{"\\varphi_X(t) = e^{-|t|}"}</MathInline>, so{" "}
          <MathInline>{"\\varphi_{\\bar{X}_n}(t) = \\big[\\varphi_X(t/n)\\big]^n = \\big(e^{-|t|/n}\\big)^n = e^{-|t|}"}</MathInline>.
          No contradiction with LLN or CLT: the Cauchy has no mean and infinite variance, so both hypotheses fail. The
          trap is answering &ldquo;normal, by the CLT&rdquo; on reflex. Follow-up worth volunteering: for tails just
          inside the boundary — t(2), some crypto returns — the CLT technically holds (t(3+)) or fails (t(2)&rsquo;s
          variance is infinite), and convergence near the boundary is so slow that pre-asymptotic behaviour, not the
          limit, is what your risk model actually samples.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — how many trades to detect a 0.05R edge?">
        <P>
          A strategy&rsquo;s trades have true mean <MathInline>{"0.05R"}</MathInline> and standard deviation{" "}
          <MathInline>{"1R"}</MathInline>. How many trades do you need before the backtest can distinguish it from
          zero-edge at the 5% level — and with 80% power?
        </P>
        <P>
          <Strong>Solution.</Strong> The t-stat is{" "}
          <MathInline>{"t = \\bar{X}\\sqrt{n}/\\sigma \\approx 0.05\\sqrt{n}"}</MathInline>. For bare significance set{" "}
          <MathInline>{"0.05\\sqrt{n} = 1.96"}</MathInline>:{" "}
          <MathInline>{"n \\approx (1.96/0.05)^2 \\approx 1{,}540"}</MathInline>. But significance <em>if the edge
          shows up exactly at its mean</em> is a coin flip; for 80% power you need the detection threshold{" "}
          <MathInline>{"z_{0.975} + z_{0.80} = 1.96 + 0.84 = 2.80"}</MathInline> standard errors of true edge:
        </P>
        <Math>{"n = \\Big(\\frac{2.80}{0.05}\\Big)^2 = 3{,}136 \\text{ trades.}"}</Math>
        <P>
          At 10 trades a week, that is six years of live data. Volunteer the two follow-ons: autocorrelated or
          overlapping trades shrink <MathInline>{"n_{\\text{eff}}"}</MathInline> and push the number higher still; and
          if this strategy was the best of <MathInline>{"N"}</MathInline> tried, the bar rises again (
          <A href="/probstats/multiple-testing-and-paradoxes">multiple testing</A>). This one computation is the
          statistical spine of <A href="/tutorials/walk-forward">walk-forward validation</A>.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> averages are tamed — now for the <em>extremes</em>. The distribution of the maximum, the
        k-th largest, records, and why the best-looking of anything is a biased estimate:{" "}
        <A href="/probstats/order-statistics">Order statistics &amp; extremes</A>.
      </P>
    </>
  );
}
