import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Estimators & sampling theory" };

export default function Page() {
  return (
    <>
      <H1>Estimators &amp; sampling theory</H1>
      <Lead>
        Every number you compute from data — a mean return, a volatility, a Sharpe ratio — is an <em>estimator</em>: a
        random variable whose value would have been different on a different sample. Statistical inference begins by
        taking that randomness seriously: what distribution does the estimator itself follow, is it aimed at the right
        target (bias), how much does it scatter (variance), and is there a floor on how precise any estimator can be
        (Cramér&ndash;Rao)? This chapter builds the machinery: MSE decomposition, the story behind{" "}
        <MathInline>{"n-1"}</MathInline>, the genesis of the <MathInline>{"t"}</MathInline> distribution, Fisher
        information, and sufficiency.
      </Lead>

      <Callout kind="tip" title="Intuition — the estimator is a random variable">
        <P>
          Fix a model: data <MathInline>{"X_1, \\dots, X_n"}</MathInline> drawn iid from a distribution with unknown
          parameter <MathInline>{"\\theta"}</MathInline>. A <Strong>statistic</Strong> is any function of the data{" "}
          <MathInline>{"T(X_1, \\dots, X_n)"}</MathInline>; an <Strong>estimator</Strong> is a statistic used to guess{" "}
          <MathInline>{"\\theta"}</MathInline>. Because the data are random, <MathInline>{"T"}</MathInline> has its own
          distribution — the <Strong>sampling distribution</Strong> — and every question about estimation quality is a
          question about that distribution: where is it centred, how wide is it, what shape does it take as{" "}
          <MathInline>{"n"}</MathInline> grows. The single most common interview failure is treating an estimate as a
          number rather than a draw.
        </P>
      </Callout>

      <H2>Bias, variance, and mean squared error</H2>
      <P>
        For an estimator <MathInline>{"\\hat\\theta"}</MathInline> of <MathInline>{"\\theta"}</MathInline>, define the{" "}
        <Strong>bias</Strong> <MathInline>{"b(\\hat\\theta) = \\mathbb{E}[\\hat\\theta] - \\theta"}</MathInline> and
        the <Strong>mean squared error</Strong>{" "}
        <MathInline>{"\\operatorname{MSE}(\\hat\\theta) = \\mathbb{E}[(\\hat\\theta - \\theta)^2]"}</MathInline>. These
        connect through the fundamental decomposition:
      </P>
      <Math>{"\\operatorname{MSE}(\\hat\\theta) \\;=\\; \\operatorname{Var}(\\hat\\theta) \\;+\\; b(\\hat\\theta)^2."}</Math>
      <Callout kind="tip" title="Proof — bias–variance decomposition">
        <P>
          Add and subtract <MathInline>{"\\mu_T := \\mathbb{E}[\\hat\\theta]"}</MathInline> inside the square:
        </P>
        <Math>{"\\mathbb{E}\\big[(\\hat\\theta - \\theta)^2\\big] = \\mathbb{E}\\big[(\\hat\\theta - \\mu_T)^2\\big] + 2\\,\\mathbb{E}[\\hat\\theta - \\mu_T](\\mu_T - \\theta) + (\\mu_T - \\theta)^2."}</Math>
        <P>
          The cross term vanishes because <MathInline>{"\\mathbb{E}[\\hat\\theta - \\mu_T] = 0"}</MathInline> and{" "}
          <MathInline>{"\\mu_T - \\theta"}</MathInline> is a constant. What remains is variance plus squared bias.{" "}
          <Strong>Moral:</Strong> unbiasedness is not sacred — a small bias is a good trade if it buys a large variance
          reduction. Shrinkage estimators live on exactly this trade.
        </P>
      </Callout>
      <ChartFigure
        name="ps/bias_variance"
        alt="Sampling distributions of a biased low-variance estimator and an unbiased high-variance estimator around the true parameter, showing the biased one can have lower MSE"
        caption="Two sampling distributions for the same target. The unbiased estimator is centred on the truth but wide; the biased one is slightly off-centre but tight. MSE = variance + bias^2 scores the whole picture — and the biased estimator can win."
      />
      <P>
        Two more properties complete the vocabulary. <MathInline>{"\\hat\\theta_n"}</MathInline> is{" "}
        <Strong>consistent</Strong> if <MathInline>{"\\hat\\theta_n \\to \\theta"}</MathInline> in probability as{" "}
        <MathInline>{"n \\to \\infty"}</MathInline> — by Chebyshev (see{" "}
        <A href="/probstats/inequalities-and-bounds">inequalities &amp; bounds</A>), it suffices that bias and variance
        both vanish. <MathInline>{"\\hat\\theta"}</MathInline> is <Strong>efficient</Strong> if its variance attains
        the Cramér&ndash;Rao lower bound below. Consistency is a minimal sanity requirement (more data should get you
        there); efficiency is the gold standard at finite <MathInline>{"n"}</MathInline>.
      </P>
      <P>
        <Strong>Worked example.</Strong> Estimate <MathInline>{"\\sigma^2"}</MathInline> of a normal from{" "}
        <MathInline>{"n = 10"}</MathInline> observations with true <MathInline>{"\\sigma^2 = 4"}</MathInline>, using{" "}
        <MathInline>{"S_c = c\\sum_i (X_i - \\bar X)^2"}</MathInline>. Since{" "}
        <MathInline>{"\\sum (X_i - \\bar X)^2 \\sim \\sigma^2 \\chi^2_{9}"}</MathInline> (mean 9, variance 18), the
        divisor <MathInline>{"n-1 = 9"}</MathInline> gives bias 0 and MSE{" "}
        <MathInline>{"2\\sigma^4/9 \\approx 3.56"}</MathInline>; the divisor <MathInline>{"n = 10"}</MathInline> gives
        bias <MathInline>{"-0.4"}</MathInline> and MSE <MathInline>{"3.04"}</MathInline>; the divisor{" "}
        <MathInline>{"n+1 = 11"}</MathInline> gives bias <MathInline>{"-0.73"}</MathInline> and MSE{" "}
        <MathInline>{"2\\sigma^4/11 \\approx 2.91"}</MathInline> — the <em>most</em> biased of the three has the{" "}
        <em>lowest</em> MSE. Problem 1 below proves <MathInline>{"1/(n+1)"}</MathInline> is optimal in this class.
      </P>

      <H2>Why s² divides by n − 1</H2>
      <P>
        The sample variance is{" "}
        <MathInline>{"s^2 = \\tfrac{1}{n-1}\\sum_{i=1}^n (X_i - \\bar X)^2"}</MathInline>. The{" "}
        <MathInline>{"n-1"}</MathInline> exists because the deviations are measured from <MathInline>{"\\bar X"}</MathInline>,
        which was itself fit to the data — the sample mean chases the sample, making raw squared deviations
        systematically too small.
      </P>
      <Callout kind="tip" title="Proof — E[s²] = σ²">
        <P>
          Decompose deviations about <MathInline>{"\\mu"}</MathInline> into deviations about{" "}
          <MathInline>{"\\bar X"}</MathInline> plus the mean&rsquo;s own error (the cross term telescopes to zero):
        </P>
        <Math>{"\\sum_i (X_i - \\mu)^2 = \\sum_i (X_i - \\bar X)^2 + n(\\bar X - \\mu)^2."}</Math>
        <P>
          Take expectations: the left side is <MathInline>{"n\\sigma^2"}</MathInline>, and{" "}
          <MathInline>{"\\mathbb{E}[n(\\bar X - \\mu)^2] = n \\cdot \\sigma^2/n = \\sigma^2"}</MathInline>. Hence
        </P>
        <Math>{"\\mathbb{E}\\Big[\\sum_i (X_i - \\bar X)^2\\Big] = n\\sigma^2 - \\sigma^2 = (n-1)\\,\\sigma^2,"}</Math>
        <P>
          so dividing by <MathInline>{"n-1"}</MathInline> is exactly what restores unbiasedness. One degree of freedom
          was spent estimating <MathInline>{"\\mu"}</MathInline>; the correction refunds it.
        </P>
      </Callout>
      <P>
        Hand computation: data <MathInline>{"\\{1, 3, 5\\}"}</MathInline> gives <MathInline>{"\\bar X = 3"}</MathInline>{" "}
        and <MathInline>{"\\sum (X_i - \\bar X)^2 = 4 + 0 + 4 = 8"}</MathInline>, so{" "}
        <MathInline>{"s^2 = 8/2 = 4"}</MathInline>, while the <MathInline>{"1/n"}</MathInline> version gives{" "}
        <MathInline>{"8/3 \\approx 2.67"}</MathInline> — smaller, as the bias predicts.
      </P>
      <Callout kind="warn" title="s is still biased for σ">
        <P>
          Unbiasedness does not survive nonlinear transformations. Since{" "}
          <MathInline>{"\\operatorname{Var}(s) = \\mathbb{E}[s^2] - (\\mathbb{E}[s])^2 > 0"}</MathInline> whenever{" "}
          <MathInline>{"s"}</MathInline> is non-degenerate,{" "}
          <MathInline>{"(\\mathbb{E}[s])^2 < \\sigma^2"}</MathInline>, i.e.{" "}
          <MathInline>{"\\mathbb{E}[s] < \\sigma"}</MathInline>: the sample standard deviation systematically{" "}
          <em>understates</em> volatility. This is Jensen&rsquo;s inequality for the strictly concave square root (see{" "}
          <A href="/probstats/inequalities-and-bounds">Jensen</A>). Under normality the exact correction is known
          (about <MathInline>{"1 + 1/(4n)"}</MathInline>), but the interview point is the direction and the reason.
        </P>
      </Callout>

      <H2>Sampling distributions under normality</H2>
      <P>
        Let <MathInline>{"X_1, \\dots, X_n \\sim \\mathcal{N}(\\mu, \\sigma^2)"}</MathInline> iid. Three exact facts
        organise all of classical inference:
      </P>
      <Ul>
        <Li>
          <MathInline>{"\\bar X \\sim \\mathcal{N}(\\mu, \\sigma^2/n)"}</MathInline> — exactly, not just
          asymptotically (linear combinations of normals are normal:{" "}
          <A href="/probstats/joint-distributions">joint distributions</A>).
        </Li>
        <Li>
          <MathInline>{"(n-1)s^2/\\sigma^2 \\sim \\chi^2_{n-1}"}</MathInline> — a sum of squares of{" "}
          <MathInline>{"n-1"}</MathInline> effective standard normals, one degree lost to <MathInline>{"\\bar X"}</MathInline>.
        </Li>
        <Li>
          <MathInline>{"\\bar X"}</MathInline> and <MathInline>{"s^2"}</MathInline> are <Strong>independent</Strong> —
          a property that characterises the normal distribution.
        </Li>
      </Ul>
      <Callout kind="tip" title="Proof sketch — independence and the genesis of t">
        <P>
          Sketch of independence: the vector of deviations{" "}
          <MathInline>{"(X_1 - \\bar X, \\dots, X_n - \\bar X)"}</MathInline> and <MathInline>{"\\bar X"}</MathInline>{" "}
          are jointly normal, and{" "}
          <MathInline>{"\\operatorname{Cov}(X_i - \\bar X, \\bar X) = \\sigma^2/n - \\sigma^2/n = 0"}</MathInline>;
          for jointly Gaussian vectors zero covariance implies independence, and <MathInline>{"s^2"}</MathInline> is a
          function of the deviations alone. Now define a <MathInline>{"t"}</MathInline> variable with{" "}
          <MathInline>{"k"}</MathInline> degrees of freedom as{" "}
          <MathInline>{"T = Z/\\sqrt{V/k}"}</MathInline> with <MathInline>{"Z \\sim \\mathcal{N}(0,1)"}</MathInline>{" "}
          independent of <MathInline>{"V \\sim \\chi^2_k"}</MathInline>. Then
        </P>
        <Math>{"\\frac{\\bar X - \\mu}{s/\\sqrt{n}} \\;=\\; \\frac{(\\bar X - \\mu)\\big/(\\sigma/\\sqrt{n})}{\\sqrt{\\big[(n-1)s^2/\\sigma^2\\big]\\big/(n-1)}} \\;\\sim\\; t_{n-1},"}</Math>
        <P>
          because the numerator is standard normal, the bracket is <MathInline>{"\\chi^2_{n-1}"}</MathInline>, and the
          two are independent. Every unknown-<MathInline>{"\\sigma"}</MathInline> test and confidence interval in{" "}
          <A href="/probstats/hypothesis-testing">hypothesis testing</A> is this one algebraic identity. The extra
          randomness in <MathInline>{"s"}</MathInline> is why <MathInline>{"t"}</MathInline> has fatter tails than the
          normal, melting back to <MathInline>{"z"}</MathInline> as <MathInline>{"n"}</MathInline> grows (see the{" "}
          <A href="/probstats/common-distributions">distribution zoo</A>).
        </P>
      </Callout>
      <P>
        <Strong>Worked example.</Strong> A strategy&rsquo;s 9 monthly returns average{" "}
        <MathInline>{"\\bar X = 0.5\\%"}</MathInline> with <MathInline>{"s = 2\\%"}</MathInline>. Then{" "}
        <MathInline>{"t = 0.5/(2/\\sqrt{9}) = 0.75"}</MathInline> on 8 degrees of freedom — nowhere near the{" "}
        <MathInline>{"\\approx 2.3"}</MathInline> needed for a two-sided 5% test. Nine months of data cannot
        distinguish this edge from zero; the sample-size arithmetic is in{" "}
        <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>.
      </P>

      <H2>Fisher information and the Cramér–Rao bound</H2>
      <P>
        How precise can <em>any</em> estimator be? For a density <MathInline>{"f(x;\\theta)"}</MathInline> smooth in{" "}
        <MathInline>{"\\theta"}</MathInline>, define the <Strong>score</Strong>{" "}
        <MathInline>{"U = \\partial_\\theta \\ln f(X;\\theta)"}</MathInline> and the{" "}
        <Strong>Fisher information</Strong>
      </P>
      <Math>{"I(\\theta) = \\mathbb{E}\\big[U^2\\big] = -\\,\\mathbb{E}\\Big[\\partial^2_\\theta \\ln f(X;\\theta)\\Big],"}</Math>
      <P>
        the second equality holding under regularity (differentiation under the integral). Information adds across iid
        observations: a sample carries <MathInline>{"nI(\\theta)"}</MathInline>.
      </P>
      <Callout kind="tip" title="Theorem (Cramér–Rao) with proof sketch">
        <P>
          <Strong>Theorem.</Strong> For any unbiased estimator <MathInline>{"\\hat\\theta"}</MathInline> of{" "}
          <MathInline>{"\\theta"}</MathInline> from an iid sample of size <MathInline>{"n"}</MathInline> (regular
          model),{" "}
          <MathInline>{"\\operatorname{Var}(\\hat\\theta) \\ge 1/\\big(nI(\\theta)\\big)"}</MathInline>.
        </P>
        <P>
          <Strong>Sketch.</Strong> The total score <MathInline>{"U_n = \\sum_i \\partial_\\theta \\ln f(X_i;\\theta)"}</MathInline>{" "}
          has mean zero (differentiate <MathInline>{"\\int f = 1"}</MathInline>) and variance{" "}
          <MathInline>{"nI(\\theta)"}</MathInline>. Differentiating the unbiasedness identity{" "}
          <MathInline>{"\\int \\hat\\theta \\, f_n \\, dx = \\theta"}</MathInline> in <MathInline>{"\\theta"}</MathInline>{" "}
          gives <MathInline>{"\\operatorname{Cov}(\\hat\\theta, U_n) = 1"}</MathInline>. Cauchy&ndash;Schwarz (proved
          in <A href="/probstats/inequalities-and-bounds">inequalities &amp; bounds</A>) then forces
        </P>
        <Math>{"1 = \\operatorname{Cov}(\\hat\\theta, U_n)^2 \\le \\operatorname{Var}(\\hat\\theta)\\,\\operatorname{Var}(U_n) = \\operatorname{Var}(\\hat\\theta)\\; nI(\\theta)."}</Math>
        <P>
          Equality holds iff <MathInline>{"\\hat\\theta"}</MathInline> is a linear function of the score — the
          exponential-family case where efficient estimators exist.
        </P>
      </Callout>
      <P>
        <Strong>Worked example (Bernoulli).</Strong> For <MathInline>{"f(x;p) = p^x(1-p)^{1-x}"}</MathInline>,{" "}
        <MathInline>{"\\ln f = x\\ln p + (1-x)\\ln(1-p)"}</MathInline>, so{" "}
        <MathInline>{"U = x/p - (1-x)/(1-p)"}</MathInline> and{" "}
        <MathInline>{"I(p) = \\mathbb{E}[U^2] = \\tfrac{1}{p(1-p)}"}</MathInline>. The bound is{" "}
        <MathInline>{"p(1-p)/n"}</MathInline> — exactly the variance of <MathInline>{"\\hat p = \\bar X"}</MathInline>,
        which is therefore efficient. For the normal mean,{" "}
        <MathInline>{"I(\\mu) = 1/\\sigma^2"}</MathInline> and <MathInline>{"\\bar X"}</MathInline> attains{" "}
        <MathInline>{"\\sigma^2/n"}</MathInline>: efficient again. With{" "}
        <MathInline>{"n = 100, p = 0.5"}</MathInline> the floor is a standard error of{" "}
        <MathInline>{"\\sqrt{0.25/100} = 0.05"}</MathInline> — no cleverness beats it.
      </P>
      <ChartFigure
        name="ps/cramer_rao"
        alt="Variance of estimators of a Bernoulli p versus sample size, with the Cramer-Rao lower bound curve p(1-p)/n and the sample proportion sitting on it"
        caption="The Cramér–Rao bound is a floor under all unbiased estimators. The sample proportion sits exactly on the p(1-p)/n curve — it is efficient; anything above the curve wastes data, anything below is impossible (or biased)."
      />

      <H2>Sufficiency — compressing without losing</H2>
      <P>
        A statistic <MathInline>{"T"}</MathInline> is <Strong>sufficient</Strong> for{" "}
        <MathInline>{"\\theta"}</MathInline> if the conditional distribution of the data given{" "}
        <MathInline>{"T"}</MathInline> does not depend on <MathInline>{"\\theta"}</MathInline> — everything the sample
        says about <MathInline>{"\\theta"}</MathInline> is already in <MathInline>{"T"}</MathInline>. The workable
        criterion is the <Strong>factorisation theorem</Strong> (Fisher&ndash;Neyman):{" "}
        <MathInline>{"T"}</MathInline> is sufficient iff the likelihood splits as
      </P>
      <Math>{"f(x_1, \\dots, x_n; \\theta) = g\\big(T(x);\\theta\\big)\\, h(x)."}</Math>
      <Ul>
        <Li>
          <Strong>Bernoulli / Poisson:</Strong> <MathInline>{"T = \\sum X_i"}</MathInline> — the likelihood depends on
          the data only through the count. The order of heads and tails carries no information about{" "}
          <MathInline>{"p"}</MathInline>.
        </Li>
        <Li>
          <Strong>Normal:</Strong> <MathInline>{"(\\bar X, s^2)"}</MathInline> is jointly sufficient for{" "}
          <MathInline>{"(\\mu, \\sigma^2)"}</MathInline>: two numbers summarise any sample size.
        </Li>
        <Li>
          <Strong>Uniform<MathInline>{"[0,\\theta]"}</MathInline>:</Strong>{" "}
          <MathInline>{"T = \\max_i X_i"}</MathInline>, since{" "}
          <MathInline>{"f = \\theta^{-n}\\mathbf{1}\\{\\max x_i \\le \\theta\\}"}</MathInline> — the maximum is the
          whole story (see <A href="/probstats/order-statistics">order statistics</A>).
        </Li>
      </Ul>
      <P>
        <Strong>Rao&ndash;Blackwell</Strong> makes sufficiency operational: replacing any unbiased estimator{" "}
        <MathInline>{"\\hat\\theta"}</MathInline> by{" "}
        <MathInline>{"\\mathbb{E}[\\hat\\theta \\mid T]"}</MathInline> preserves unbiasedness (tower property) and
        never increases variance (law of total variance, both proved in{" "}
        <A href="/probstats/joint-distributions">joint distributions</A>) — so optimal estimators are always functions
        of sufficient statistics. And a teaser for what lies beyond: for three or more normal means, the{" "}
        <Strong>James&ndash;Stein</Strong> estimator shrinks every coordinate toward a common point and beats the
        sample means in total MSE <em>everywhere</em> — unbiasedness is not just non-sacred, it is dominated. The
        Bayesian view that makes shrinkage natural is in{" "}
        <A href="/probstats/bayesian-inference">Bayesian inference</A>.
      </P>

      <Callout kind="note" title="Quant lens — every performance number is an estimator">
        <P>
          A backtest Sharpe is <MathInline>{"\\widehat{SR} = \\bar r / s"}</MathInline> — a ratio of two noisy
          estimators. Propagating their sampling error (delta method,{" "}
          <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>) gives{" "}
          <MathInline>{"\\operatorname{se}(\\widehat{SR}) \\approx \\sqrt{(1 + SR^2/2)/T}"}</MathInline>: a
          strategy with a true annual Sharpe of 1 measured over one year has a standard error near 1 — the estimate is
          mostly noise. This is why desks (a) demand long samples before believing a Sharpe, (b) shrink estimated
          alphas and betas toward priors exactly as Rao&ndash;Blackwell and James&ndash;Stein suggest, and (c) treat a
          single backtest statistic the way this chapter treats any estimator: as one draw from a wide sampling
          distribution. The testing machinery built on this view is{" "}
          <A href="/tutorials/the-gauntlet">the gauntlet</A>.
        </P>
      </Callout>

      <H2>Simulation — checking the theory</H2>
      <P>
        The claims above are all checkable in a few lines: unbiasedness of <MathInline>{"s^2"}</MathInline>, the MSE
        ranking of the three divisors, and Jensen&rsquo;s bias in <MathInline>{"s"}</MathInline>.
      </P>
      <CodeBlock
        filename="estimator_check.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
sigma2, n, reps = 4.0, 10, 200_000
x = rng.normal(0.0, np.sqrt(sigma2), size=(reps, n))

ss = np.sum((x - x.mean(axis=1, keepdims=True)) ** 2, axis=1)
for name, div in [("1/(n-1) unbiased", n - 1), ("1/n     MLE     ", n), ("1/(n+1) min-MSE ", n + 1)]:
    est = ss / div
    print(f"{name}: mean={est.mean():.3f}  bias={est.mean() - sigma2:+.3f}  "
          f"MSE={np.mean((est - sigma2) ** 2):.3f}")
# theory: MSE = 3.556 (n-1), 3.040 (n), 2.909 (n+1)  ->  most biased wins

s = np.sqrt(ss / (n - 1))
print(f"E[s] = {s.mean():.4f} < sigma = {np.sqrt(sigma2):.1f}   (Jensen)")`}
      />

      <H2>Interview problems</H2>
      <Callout kind="note" title="Problem 1 — The three divisors">
        <P>
          For normal data, compare the MSE of <MathInline>{"S_c = c\\sum_i (X_i - \\bar X)^2"}</MathInline> as an
          estimator of <MathInline>{"\\sigma^2"}</MathInline> for{" "}
          <MathInline>{"c = \\tfrac{1}{n-1}, \\tfrac1n, \\tfrac{1}{n+1}"}</MathInline>, and find the optimal{" "}
          <MathInline>{"c"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Let <MathInline>{"W = \\sum (X_i - \\bar X)^2 \\sim \\sigma^2\\chi^2_{n-1}"}</MathInline>,
          so <MathInline>{"\\mathbb{E}[W] = (n-1)\\sigma^2"}</MathInline> and{" "}
          <MathInline>{"\\operatorname{Var}(W) = 2(n-1)\\sigma^4"}</MathInline>. Then
        </P>
        <Math>{"\\operatorname{MSE}(cW) = c^2\\,2(n-1)\\sigma^4 + \\big(c(n-1) - 1\\big)^2\\sigma^4."}</Math>
        <P>
          Minimising the quadratic in <MathInline>{"c"}</MathInline> gives{" "}
          <MathInline>{"c^{\\star} = \\tfrac{n-1}{2(n-1) + (n-1)^2} = \\tfrac{1}{n+1}"}</MathInline>. Plugging in:{" "}
          <MathInline>{"\\operatorname{MSE} = \\tfrac{2}{n-1}\\sigma^4"}</MathInline> for the unbiased choice,{" "}
          <MathInline>{"\\tfrac{2n-1}{n^2}\\sigma^4"}</MathInline> for the MLE, and{" "}
          <MathInline>{"\\tfrac{2}{n+1}\\sigma^4"}</MathInline> for the optimum. The interviewer&rsquo;s point:
          unbiasedness costs MSE, and you should know <em>why</em> each divisor exists.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — German tank">
        <P>
          You observe serial numbers of <MathInline>{"n"}</MathInline> captured tanks, uniform without replacement from{" "}
          <MathInline>{"\\{1, \\dots, N\\}"}</MathInline>, with maximum <MathInline>{"m"}</MathInline>. Estimate{" "}
          <MathInline>{"N"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> The maximum is sufficient, and by symmetry the <MathInline>{"n"}</MathInline>{" "}
          observed tanks split <MathInline>{"\\{1,\\dots,N\\}"}</MathInline> into <MathInline>{"n+1"}</MathInline>{" "}
          exchangeable gaps, so the expected gap above the maximum is{" "}
          <MathInline>{"(N-n)/(n+1)"}</MathInline>:{" "}
          <MathInline>{"\\mathbb{E}[m] = N - \\tfrac{N-n}{n+1}"}</MathInline>. Solving for{" "}
          <MathInline>{"N"}</MathInline> gives the unbiased (indeed UMVU, being a function of the complete sufficient
          statistic)
        </P>
        <Math>{"\\hat N = m\\Big(1 + \\frac{1}{n}\\Big) - 1 = m + \\frac{m}{n} - 1."}</Math>
        <P>
          Intuition: add the average observed gap on top of the maximum. Numeric: <MathInline>{"n=5"}</MathInline>,{" "}
          <MathInline>{"m=60"}</MathInline> gives <MathInline>{"\\hat N = 60 \\cdot \\tfrac65 - 1 = 71"}</MathInline>.
          The Allies used this on tank gearbox serials; it beat intelligence estimates badly.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — Efficiency of the sample proportion">
        <P>
          You see <MathInline>{"k"}</MathInline> heads in <MathInline>{"n"}</MathInline> tosses. Show{" "}
          <MathInline>{"\\hat p = k/n"}</MathInline> is unbiased and efficient.
        </P>
        <P>
          <Strong>Solution.</Strong> <MathInline>{"\\mathbb{E}[\\hat p] = np/n = p"}</MathInline>: unbiased.{" "}
          <MathInline>{"\\operatorname{Var}(\\hat p) = p(1-p)/n"}</MathInline>. From the worked example above,{" "}
          <MathInline>{"I(p) = 1/\\big(p(1-p)\\big)"}</MathInline>, so the Cramér&ndash;Rao bound is{" "}
          <MathInline>{"p(1-p)/n"}</MathInline> — attained exactly, so no unbiased estimator does better at any{" "}
          <MathInline>{"n"}</MathInline>. The slick close: the Bernoulli score is linear in{" "}
          <MathInline>{"\\bar x"}</MathInline>, which is precisely the equality condition in the Cauchy&ndash;Schwarz
          step of the CR proof.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — Bias-correcting the uniform maximum">
        <P>
          From <MathInline>{"X_1, \\dots, X_n"}</MathInline> iid Uniform<MathInline>{"[0,\\theta]"}</MathInline>, the
          natural estimator is <MathInline>{"M = \\max_i X_i"}</MathInline>. Find its bias and fix it.
        </P>
        <P>
          <Strong>Solution.</Strong> <MathInline>{"\\mathbb{P}(M \\le t) = (t/\\theta)^n"}</MathInline>, so the density
          is <MathInline>{"n t^{n-1}/\\theta^n"}</MathInline> and{" "}
          <MathInline>{"\\mathbb{E}[M] = \\tfrac{n}{n+1}\\theta"}</MathInline> — biased low, because the maximum can
          never exceed <MathInline>{"\\theta"}</MathInline>. The corrected estimator{" "}
          <MathInline>{"\\hat\\theta = \\tfrac{n+1}{n}M"}</MathInline> is unbiased with variance{" "}
          <MathInline>{"\\theta^2/\\big(n(n+2)\\big)"}</MathInline> — shrinking like{" "}
          <MathInline>{"1/n^2"}</MathInline>, dramatically faster than the <MathInline>{"1/n"}</MathInline> of
          moment-based estimators. Non-regular models can beat the Cramér&ndash;Rao rate; the bound&rsquo;s
          smoothness assumptions fail here (the support depends on <MathInline>{"\\theta"}</MathInline>). Full story
          in <A href="/probstats/maximum-likelihood">maximum likelihood</A>.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — Mean versus median">
        <P>
          For normal data, both the sample mean and sample median estimate <MathInline>{"\\mu"}</MathInline>{" "}
          consistently. Which is better, and by how much?
        </P>
        <P>
          <Strong>Solution.</Strong> The sample median is asymptotically{" "}
          <MathInline>{"\\mathcal{N}\\big(\\mu, \\tfrac{1}{4f(\\mu)^2 n}\\big)"}</MathInline> where{" "}
          <MathInline>{"f"}</MathInline> is the density; for the normal,{" "}
          <MathInline>{"f(\\mu) = 1/(\\sigma\\sqrt{2\\pi})"}</MathInline>, giving variance{" "}
          <MathInline>{"\\tfrac{\\pi}{2}\\cdot\\tfrac{\\sigma^2}{n} \\approx 1.57\\,\\sigma^2/n"}</MathInline> versus{" "}
          <MathInline>{"\\sigma^2/n"}</MathInline> for the mean: the median is only{" "}
          <MathInline>{"2/\\pi \\approx 64\\%"}</MathInline> efficient — you throw away a third of your data by using
          it. The twist an interviewer wants: under fat tails the ranking flips (for the Cauchy the mean does not even
          converge — see <A href="/probstats/lln-and-clt">when the CLT fails</A>), which is why robust statistics
          exist and why the &ldquo;right&rdquo; estimator depends on the tail model.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> a systematic machine for generating good estimators — maximise the likelihood — and
        when that machine breaks. <A href="/probstats/maximum-likelihood">Maximum likelihood &amp; method of
        moments</A>.
      </P>
    </>
  );
}
