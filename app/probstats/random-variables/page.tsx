import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Random variables & moments" };

export default function Page() {
  return (
    <>
      <H1>Random variables &amp; moments</H1>
      <Lead>
        A random variable turns outcomes into numbers, and everything you compute about it flows through a handful
        of objects: the CDF, the density or mass function, the quantile function, and the moments. This chapter
        builds each one, proves the workhorse identities — linearity of expectation, LOTUS, the tail-sum formula,
        the change-of-variables rule, the normal MGF — and finishes with the indicator-variable method, the single
        most valuable trick in quant probability.
      </Lead>

      <Callout kind="tip" title="Intuition — the object is the distribution, not the number">
        <P>
          &ldquo;Tomorrow&rsquo;s return&rdquo; is not a number; it is a <em>menu</em> of numbers with weights. A
          random variable is that menu made precise, and the skill of this chapter is moving fluently between its
          equivalent descriptions: the CDF when you want probabilities of intervals and quantiles (VaR is a
          quantile), the density when you want to integrate, the MGF when you want moments or sums, and — most
          powerful of all — a decomposition into indicator variables when you want an expectation without touching
          the distribution at all.
        </P>
      </Callout>

      <H2>Random variables and the CDF</H2>
      <P>
        Formally, a <Strong>random variable</Strong> is a function{" "}
        <MathInline>{"X : \\Omega \\to \\mathbb{R}"}</MathInline> mapping each outcome to a number, measurable in
        the sense that events like <MathInline>{"\\{X \\le x\\}"}</MathInline> belong to the &sigma;-algebra of{" "}
        <A href="/probstats/probability-axioms">the axioms chapter</A> — so they <em>have</em> probabilities. That
        technical condition rarely bites in practice; what matters is the object it licenses, the{" "}
        <Strong>cumulative distribution function</Strong>:
      </P>
      <Math>{"F(x) = P(X \\le x)."}</Math>
      <P>Every CDF has exactly three properties, and any function with them is a CDF:</P>
      <Ul>
        <Li>
          <Strong>Non-decreasing:</Strong> <MathInline>{"x \\le y \\Rightarrow F(x) \\le F(y)"}</MathInline> —
          monotonicity of probability, since <MathInline>{"\\{X \\le x\\} \\subseteq \\{X \\le y\\}"}</MathInline>.
        </Li>
        <Li>
          <Strong>Limits:</Strong> <MathInline>{"F(-\\infty) = 0"}</MathInline>,{" "}
          <MathInline>{"F(+\\infty) = 1"}</MathInline> — by continuity of probability along shrinking/growing events.
        </Li>
        <Li>
          <Strong>Right-continuous:</Strong> <MathInline>{"F(x+\\varepsilon) \\downarrow F(x)"}</MathInline> as{" "}
          <MathInline>{"\\varepsilon \\downarrow 0"}</MathInline>, because{" "}
          <MathInline>{"\\{X \\le x + \\varepsilon\\} \\downarrow \\{X \\le x\\}"}</MathInline>. Left limits can jump,
          and the jump at <MathInline>{"x"}</MathInline> is exactly <MathInline>{"P(X = x)"}</MathInline>.
        </Li>
      </Ul>
      <P>
        Interval probabilities read straight off:{" "}
        <MathInline>{"P(a < X \\le b) = F(b) - F(a)"}</MathInline>. A <Strong>discrete</Strong> variable
        concentrates mass on points, described by the PMF <MathInline>{"p(x) = P(X = x)"}</MathInline> (the CDF is a
        staircase). A <Strong>continuous</Strong> variable has a density — the PDF{" "}
        <MathInline>{"f(x) = F'(x)"}</MathInline> — with{" "}
        <MathInline>{"P(a < X \\le b) = \\int_a^b f"}</MathInline> and{" "}
        <MathInline>{"P(X = x) = 0"}</MathInline> at every point: densities are <em>rates</em> of probability, and{" "}
        <MathInline>{"f(x) > 1"}</MathInline> is legal on a narrow enough interval.
      </P>
      <ChartFigure
        name="ps/pdf_cdf"
        alt="A probability density function above its cumulative distribution function, showing that area under the density equals the rise of the CDF and marking a quantile"
        caption="The two faces of one distribution: area under the PDF over an interval (top) equals the rise of the CDF across it (bottom). The quantile function runs the CDF backwards — pick a probability on the vertical axis, read off the threshold. VaR is literally this arrow."
      />
      <P>
        Running the CDF backwards gives the <Strong>quantile function</Strong>{" "}
        <MathInline>{"Q(u) = F^{-1}(u) = \\inf\\{x : F(x) \\ge u\\}"}</MathInline> — the level that cuts off
        probability <MathInline>{"u"}</MathInline> below. Quantiles are the language of risk: the 95% VaR of{" "}
        <A href="/tutorials/probability-and-distributions">the applied probability chapter</A> is{" "}
        <MathInline>{"Q(0.95)"}</MathInline> of the loss distribution, and{" "}
        <MathInline>{"F(X) \\sim \\text{Uniform}(0,1)"}</MathInline> for continuous <MathInline>{"F"}</MathInline> —
        the probability integral transform, proved in{" "}
        <A href="/probstats/order-statistics">order statistics</A> — grounds both simulation and p-values.
      </P>

      <H2>Transformations of random variables</H2>
      <P>
        Given <MathInline>{"Y = g(X)"}</MathInline>, what is <MathInline>{"Y"}</MathInline>&rsquo;s distribution?
        The robust method works through the CDF; for monotone <MathInline>{"g"}</MathInline> it yields a clean
        formula.
      </P>
      <Callout kind="tip" title="Proof — the change-of-variables formula">
        <P>
          Let <MathInline>{"g"}</MathInline> be strictly increasing and differentiable, with inverse{" "}
          <MathInline>{"g^{-1}"}</MathInline>. Then
        </P>
        <Math>{"F_Y(y) = P(g(X) \\le y) = P\\big(X \\le g^{-1}(y)\\big) = F_X\\big(g^{-1}(y)\\big)."}</Math>
        <P>Differentiate with the chain rule:</P>
        <Math>{"f_Y(y) = f_X\\big(g^{-1}(y)\\big) \\, \\frac{d}{dy} g^{-1}(y)."}</Math>
        <P>
          For decreasing <MathInline>{"g"}</MathInline> the inequality flips, producing a minus sign that the
          absolute value absorbs. General monotone case:
        </P>
        <Math>{"f_Y(y) = f_X\\big(g^{-1}(y)\\big) \\, \\Big| \\frac{d g^{-1}(y)}{dy} \\Big|. \\quad \\blacksquare"}</Math>
        <P>
          The Jacobian factor is conservation of probability: mass <MathInline>{"f_X(x)\\,dx"}</MathInline> in a
          small interval must reappear in the image interval of width{" "}
          <MathInline>{"|g'(x)|\\,dx"}</MathInline> — where <MathInline>{"g"}</MathInline> stretches, density
          thins. Non-monotone maps (like <MathInline>{"g(x) = x^2"}</MathInline>) sum this over each monotone
          branch.
        </P>
      </Callout>
      <Callout kind="tip" title="Worked example — from normal returns to lognormal prices">
        <P>
          Let <MathInline>{"X \\sim \\mathcal{N}(\\mu, \\sigma^2)"}</MathInline> be a log return and{" "}
          <MathInline>{"S = e^X"}</MathInline> the gross price relative. With{" "}
          <MathInline>{"g^{-1}(s) = \\ln s"}</MathInline> and derivative <MathInline>{"1/s"}</MathInline>:
        </P>
        <Math>{"f_S(s) = \\frac{1}{s\\,\\sigma\\sqrt{2\\pi}} \\exp\\!\\Big(-\\frac{(\\ln s - \\mu)^2}{2\\sigma^2}\\Big), \\qquad s > 0"}</Math>
        <P>
          — the lognormal density, the terminal distribution of{" "}
          <A href="/tutorials/stochastic-processes">geometric Brownian motion</A>. The{" "}
          <MathInline>{"1/s"}</MathInline> Jacobian is what skews it right: equal log-moves map to wider dollar
          intervals on the upside. Its mean&ndash;median gap is derived in the{" "}
          <A href="/probstats/common-distributions">zoo</A>.
        </P>
      </Callout>

      <H2>Expectation, linearity, and LOTUS</H2>
      <P>
        The <Strong>expectation</Strong> is the probability-weighted average:
      </P>
      <Math>{"\\mathbb{E}[X] = \\sum_x x\\,p(x) \\quad \\text{(discrete)}, \\qquad \\mathbb{E}[X] = \\int_{-\\infty}^{\\infty} x\\,f(x)\\,dx \\quad \\text{(continuous)},"}</Math>
      <P>
        defined whenever the sum/integral converges absolutely — a caveat with teeth, as the St. Petersburg and
        Cauchy examples below show. Its superpower is <Strong>linearity</Strong>:{" "}
        <MathInline>{"\\mathbb{E}[aX + bY] = a\\,\\mathbb{E}[X] + b\\,\\mathbb{E}[Y]"}</MathInline>,{" "}
        <em>with no independence assumption whatsoever</em>.
      </P>
      <Callout kind="tip" title="Proof — linearity needs no independence">
        <P>
          Discrete case; let <MathInline>{"p(x,y)"}</MathInline> be the joint PMF. By definition of the expectation
          of a function of <MathInline>{"(X, Y)"}</MathInline>,
        </P>
        <Math>{"\\mathbb{E}[aX + bY] = \\sum_x \\sum_y (ax + by)\\,p(x,y) = a \\sum_x x \\sum_y p(x,y) + b \\sum_y y \\sum_x p(x,y)."}</Math>
        <P>
          The inner sums collapse to the marginals <MathInline>{"p_X(x)"}</MathInline> and{" "}
          <MathInline>{"p_Y(y)"}</MathInline>, leaving{" "}
          <MathInline>{"a\\,\\mathbb{E}[X] + b\\,\\mathbb{E}[Y]"}</MathInline>. The joint distribution — where all
          dependence lives — was summed out without ever being factored. <span>&#9632;</span> This is why the
          indicator method later works on <em>wildly</em> dependent pieces, and why a book&rsquo;s expected PnL is
          the sum of per-trade expectancies no matter how correlated the trades are (their <em>risk</em> is another
          story — <A href="/probstats/joint-distributions">joint distributions</A>).
        </P>
      </Callout>
      <P>
        To average a <em>function</em> of <MathInline>{"X"}</MathInline> you do not need the distribution of{" "}
        <MathInline>{"g(X)"}</MathInline> — the <Strong>law of the unconscious statistician</Strong> (LOTUS) lets
        you integrate against <MathInline>{"X"}</MathInline>&rsquo;s own distribution:
      </P>
      <Math>{"\\mathbb{E}[g(X)] = \\sum_x g(x)\\,p(x) \\qquad \\text{or} \\qquad \\int g(x)\\,f(x)\\,dx."}</Math>
      <P>
        It is a theorem, not a definition (its name is a joke about forgetting it needed proof), and note the trap it
        does <em>not</em> license:{" "}
        <MathInline>{"\\mathbb{E}[g(X)] \\ne g(\\mathbb{E}[X])"}</MathInline> for nonlinear{" "}
        <MathInline>{"g"}</MathInline> — the gap is Jensen&rsquo;s inequality, quantified in{" "}
        <A href="/probstats/inequalities-and-bounds">inequalities &amp; tail bounds</A>, and it is the entire
        volatility-drag story (<MathInline>{"\\mathbb{E}[\\ln S] < \\ln \\mathbb{E}[S]"}</MathInline>).
      </P>

      <H2>The tail-sum formula</H2>
      <P>
        For a non-negative integer-valued variable there is a second, often far cleaner, route to the mean —
        summing the survival function:
      </P>
      <Math>{"\\mathbb{E}[X] = \\sum_{k=1}^{\\infty} P(X \\ge k)."}</Math>
      <Callout kind="tip" title="Proof — swap the order of a double sum">
        <P>
          Write <MathInline>{"X = \\sum_{k=1}^{X} 1"}</MathInline>, i.e.{" "}
          <MathInline>{"X = \\sum_{k \\ge 1} \\mathbf{1}\\{X \\ge k\\}"}</MathInline> — the variable counts how many
          thresholds it clears. Take expectations and use linearity (fine for non-negative terms):
        </P>
        <Math>{"\\mathbb{E}[X] = \\sum_{k \\ge 1} \\mathbb{E}\\big[\\mathbf{1}\\{X \\ge k\\}\\big] = \\sum_{k \\ge 1} P(X \\ge k). \\quad \\blacksquare"}</Math>
        <P>
          Equivalently: arrange the PMF as a table of <MathInline>{"P(X = n)"}</MathInline> repeated{" "}
          <MathInline>{"n"}</MathInline> times and sum by columns instead of rows. The continuous analogue, proved
          the same way with Fubini, is{" "}
          <MathInline>{"\\mathbb{E}[X] = \\int_0^\\infty P(X > t)\\,dt"}</MathInline> — the mean is the area under
          the survival curve.
        </P>
      </Callout>
      <Callout kind="tip" title="Worked example — geometric mean in two lines">
        <P>
          Let <MathInline>{"X"}</MathInline> be the number of trials to the first success, success probability{" "}
          <MathInline>{"p"}</MathInline>. Then <MathInline>{"P(X \\ge k) = (1-p)^{k-1}"}</MathInline> (the first{" "}
          <MathInline>{"k-1"}</MathInline> trials all fail), so
        </P>
        <Math>{"\\mathbb{E}[X] = \\sum_{k \\ge 1} (1-p)^{k-1} = \\frac{1}{1 - (1-p)} = \\frac{1}{p}."}</Math>
        <P>
          No differentiation of power series, no algebra. The tail-sum route is worth internalising —
          it also cracks &ldquo;expected maximum of dice&rdquo; (Problem 2 below) and any problem where{" "}
          <MathInline>{"P(X \\ge k)"}</MathInline> is easier than <MathInline>{"P(X = k)"}</MathInline>.
        </P>
      </Callout>

      <H2>Variance, covariance, and higher moments</H2>
      <P>
        <Strong>Variance</Strong> measures spread as expected squared deviation, with the computational identity
        obtained by expanding the square and applying linearity:
      </P>
      <Math>{"\\operatorname{Var}(X) = \\mathbb{E}\\big[(X - \\mu)^2\\big] = \\mathbb{E}[X^2] - \\mu^2, \\qquad \\mu = \\mathbb{E}[X]."}</Math>
      <P>Its algebra, all one-line consequences of linearity:</P>
      <Ul>
        <Li>
          <MathInline>{"\\operatorname{Var}(aX + b) = a^2 \\operatorname{Var}(X)"}</MathInline> — shifts do nothing,
          scales enter squared.
        </Li>
        <Li>
          <MathInline>{"\\operatorname{Var}(X + Y) = \\operatorname{Var}(X) + \\operatorname{Var}(Y) + 2\\operatorname{Cov}(X,Y)"}</MathInline>,
          where{" "}
          <MathInline>{"\\operatorname{Cov}(X,Y) = \\mathbb{E}[XY] - \\mathbb{E}[X]\\mathbb{E}[Y]"}</MathInline> —
          variances add <em>only</em> when covariances vanish; that failure of linearity is diversification.
        </Li>
      </Ul>
      <P>
        Standardised higher moments describe shape: <Strong>skewness</Strong>{" "}
        <MathInline>{"\\mathbb{E}[(X-\\mu)^3]/\\sigma^3"}</MathInline> (asymmetry — negative skew is the
        many-small-wins, rare-big-loss profile) and <Strong>kurtosis</Strong>{" "}
        <MathInline>{"\\mathbb{E}[(X-\\mu)^4]/\\sigma^4"}</MathInline> (tail weight — 3 for the normal, far above 3
        for real returns). They are the moments where Sharpe ratios go blind, as{" "}
        <A href="/tutorials/probability-and-distributions">the applied chapter</A> shows on data.
      </P>
      <Callout kind="tip" title="Worked example — mean and variance of one die">
        <P>
          <MathInline>{"\\mathbb{E}[X] = \\tfrac{1 + \\cdots + 6}{6} = \\tfrac{21}{6} = 3.5"}</MathInline>;{" "}
          <MathInline>{"\\mathbb{E}[X^2] = \\tfrac{1 + 4 + 9 + 16 + 25 + 36}{6} = \\tfrac{91}{6}"}</MathInline>; so{" "}
          <MathInline>{"\\operatorname{Var}(X) = \\tfrac{91}{6} - \\tfrac{49}{4} = \\tfrac{35}{12} \\approx 2.917"}</MathInline>,{" "}
          <MathInline>{"\\sigma \\approx 1.71"}</MathInline>. For the sum of two independent dice: mean 7, variance{" "}
          <MathInline>{"35/6"}</MathInline> — add means always, add variances because independent. Memorise{" "}
          <MathInline>{"35/12"}</MathInline>; dice problems are standard practice furniture.
        </P>
      </Callout>

      <H2>Moment generating functions</H2>
      <P>
        The <Strong>MGF</Strong> packs every moment into one function:
      </P>
      <Math>{"M_X(t) = \\mathbb{E}\\big[e^{tX}\\big], \\qquad \\text{finite for } t \\text{ in a neighbourhood of } 0."}</Math>
      <Callout kind="tip" title="Proof sketch — moments from derivatives, and uniqueness">
        <P>
          Expand the exponential and (where the expansion is justified) exchange expectation and sum:
        </P>
        <Math>{"M_X(t) = \\mathbb{E}\\Big[\\sum_{k \\ge 0} \\frac{(tX)^k}{k!}\\Big] = \\sum_{k \\ge 0} \\frac{\\mathbb{E}[X^k]}{k!}\\,t^k \\;\\Longrightarrow\\; M_X^{(k)}(0) = \\mathbb{E}[X^k]."}</Math>
        <P>
          Differentiate <MathInline>{"k"}</MathInline> times, set <MathInline>{"t = 0"}</MathInline>, and the{" "}
          <MathInline>{"k"}</MathInline>-th moment falls out. <Strong>Uniqueness</Strong> (stated, proof beyond
          scope): if the MGF is finite on an open interval around 0, it determines the distribution — two variables
          with the same MGF there are identically distributed. That, plus{" "}
          <MathInline>{"M_{X+Y} = M_X M_Y"}</MathInline> for independent variables, is why MGFs demolish
          sum-of-variables problems and drive the CLT proof in{" "}
          <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>. <span>&#9632;</span>
        </P>
      </Callout>
      <Callout kind="tip" title="Derivation — the normal MGF by completing the square">
        <P>
          For <MathInline>{"Z \\sim \\mathcal{N}(0,1)"}</MathInline>:
        </P>
        <Math>{"M_Z(t) = \\int \\frac{e^{tz}}{\\sqrt{2\\pi}} e^{-z^2/2}\\,dz = e^{t^2/2} \\int \\frac{1}{\\sqrt{2\\pi}} e^{-(z-t)^2/2}\\,dz = e^{t^2/2},"}</Math>
        <P>
          because <MathInline>{"tz - z^2/2 = t^2/2 - (z-t)^2/2"}</MathInline> and the remaining integrand is a
          shifted normal density integrating to 1. Then for{" "}
          <MathInline>{"X = \\mu + \\sigma Z \\sim \\mathcal{N}(\\mu, \\sigma^2)"}</MathInline>,
        </P>
        <Math>{"M_X(t) = e^{\\mu t}\\,M_Z(\\sigma t) = \\exp\\!\\Big(\\mu t + \\tfrac{1}{2}\\sigma^2 t^2\\Big). \\quad \\blacksquare"}</Math>
        <P>
          Check the machinery: <MathInline>{"M'(0) = \\mu"}</MathInline>,{" "}
          <MathInline>{"M''(0) = \\mu^2 + \\sigma^2"}</MathInline>, so{" "}
          <MathInline>{"\\operatorname{Var} = \\sigma^2"}</MathInline>. Set <MathInline>{"t = 1"}</MathInline>:{" "}
          <MathInline>{"\\mathbb{E}[e^X] = e^{\\mu + \\sigma^2/2}"}</MathInline> — the lognormal mean, volatility
          drag surfacing through an MGF. When the MGF fails to exist (Student-t, Cauchy, lognormal for{" "}
          <MathInline>{"t>0"}</MathInline>), the <Strong>characteristic function</Strong>{" "}
          <MathInline>{"\\varphi_X(t) = \\mathbb{E}[e^{itX}]"}</MathInline> — always finite, always unique — takes
          over; it is the tool of record in the CLT chapter.
        </P>
      </Callout>

      <H2>The indicator-variable method</H2>
      <P>
        The most useful trick in this entire series. An <Strong>indicator</Strong>{" "}
        <MathInline>{"\\mathbf{1}_A"}</MathInline> is 1 when <MathInline>{"A"}</MathInline> occurs, else 0, and its
        expectation <em>is</em> a probability: <MathInline>{"\\mathbb{E}[\\mathbf{1}_A] = P(A)"}</MathInline>. To
        find an expected <em>count</em>, write it as a sum of indicators and apply linearity — dependence between
        the events is irrelevant:
      </P>
      <Math>{"X = \\sum_{i=1}^{n} \\mathbf{1}_{A_i} \\;\\Longrightarrow\\; \\mathbb{E}[X] = \\sum_{i=1}^{n} P(A_i)."}</Math>
      <Ul>
        <Li>
          <Strong>Matches (fixed points).</Strong> A random permutation of <MathInline>{"n"}</MathInline> items:{" "}
          <MathInline>{"P(\\text{item } i \\text{ fixed}) = 1/n"}</MathInline>, so the expected number of fixed
          points is <MathInline>{"n \\cdot \\tfrac{1}{n} = 1"}</MathInline> — for every{" "}
          <MathInline>{"n"}</MathInline>, despite the heavy dependence (compare the derangement count in{" "}
          <A href="/probstats/counting-and-combinatorics">counting &amp; combinatorics</A>).
        </Li>
        <Li>
          <Strong>Empty boxes.</Strong> Throw <MathInline>{"n"}</MathInline> balls into{" "}
          <MathInline>{"n"}</MathInline> boxes uniformly:{" "}
          <MathInline>{"P(\\text{box } j \\text{ empty}) = (1 - \\tfrac{1}{n})^n"}</MathInline>, so the expected
          number of empty boxes is <MathInline>{"n(1 - \\tfrac1n)^n \\to n/e \\approx 0.368\\,n"}</MathInline> — the
          bootstrap&rsquo;s &ldquo;36.8% of observations left out of a resample.&rdquo;
        </Li>
        <Li>
          <Strong>Inversions.</Strong> In a random permutation, each of the{" "}
          <MathInline>{"\\binom{n}{2}"}</MathInline> pairs is inverted with probability{" "}
          <MathInline>{"1/2"}</MathInline> (symmetry), so the expected inversion count is{" "}
          <MathInline>{"\\tfrac{1}{2}\\binom{n}{2} = \\tfrac{n(n-1)}{4}"}</MathInline>.
        </Li>
      </Ul>
      <Callout kind="note" title="Quant lens — expectancy decomposes; risk does not">
        <P>
          Linearity over indicators is how a desk reasons about aggregates without modelling dependence: the
          expected number of stopped-out positions today is the sum of per-position stop probabilities; a
          book&rsquo;s expectancy is the sum of per-trade edges (<A href="/tutorials/the-math-of-edge">the math of
          edge</A>) even when every trade loads on the same regime. But remember the boundary: the moment the
          question involves <em>variance</em>, <em>drawdown</em>, or <em>tails</em>, the vanished covariances return
          with interest — 100 correlated 1R bets have the expectancy of 100 trades and the risk of far fewer
          independent ones. Expected values need no correlation model; risk numbers are nothing but one.
        </P>
      </Callout>
      <P>
        A seeded simulation confirms three headline results — fixed points, the geometric tail-sum mean, and the
        empty-box <MathInline>{"1/e"}</MathInline> fraction:
      </P>
      <CodeBlock
        filename="moments_checks.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
trials = 200_000

# 1) Expected fixed points of a random permutation of n = 52 items: exactly 1
n = 52
perms = np.argsort(rng.random((trials, n)), axis=1)
fixed = (perms == np.arange(n)).sum(axis=1)
print(f"E[fixed points] = {fixed.mean():.4f}   (theory 1)")

# 2) Geometric mean via simulation: trials to first six, p = 1/6
rolls = rng.geometric(1/6, size=trials)
print(f"E[rolls to a 6] = {rolls.mean():.4f}   (theory 6)")
# tail-sum check: sum_k P(X >= k) computed empirically
ks = np.arange(1, 61)
tail_sum = np.array([(rolls >= k).mean() for k in ks]).sum()
print(f"sum P(X >= k)   = {tail_sum:.4f}   (same number, by the tail-sum formula)")

# 3) Empty boxes: n balls in n boxes, expected empty fraction -> 1/e
m = 100
boxes = rng.integers(0, m, size=(trials // 10, m))
empty_frac = np.array([m - len(np.unique(row)) for row in boxes]).mean() / m
print(f"empty fraction  = {empty_frac:.4f}   ((1-1/m)^m = {(1 - 1/m)**m:.4f}, 1/e = {1/np.e:.4f})")`}
      />

      <H2>Practice problems</H2>
      <P>
        Five classics of expectation — each has a grind-it-out route and a slick route; lead with the slick one.
      </P>
      <Callout kind="note" title="Problem 1 — Expected rolls to see a 6">
        <P>Roll a fair die repeatedly. How many rolls, on average, until the first 6?</P>
        <P>
          <Strong>Solution.</Strong> Slick (first-step / memorylessness): let{" "}
          <MathInline>{"E"}</MathInline> be the answer. The first roll either succeeds (probability{" "}
          <MathInline>{"1/6"}</MathInline>) or fails and — because the die has no memory — leaves you facing the
          identical problem, one roll poorer:{" "}
          <MathInline>{"E = 1 + \\tfrac{5}{6}E \\Rightarrow E = 6"}</MathInline>. Systematic: geometric with{" "}
          <MathInline>{"p = 1/6"}</MathInline>, tail-sum gives{" "}
          <MathInline>{"\\sum_k (5/6)^{k-1} = 6"}</MathInline>. Be ready for the follow-up: after 10 non-sixes the
          expected number of <em>additional</em> rolls is still 6 (Problem 5) — contrast the all-even conditional of{" "}
          <A href="/probstats/probability-axioms">the axioms chapter</A>, where conditioning on the future changed
          everything.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — Expected maximum of two dice">
        <P>Roll two fair dice. What is the expected value of the larger one?</P>
        <P>
          <Strong>Solution.</Strong> Tail-sum on <MathInline>{"M = \\max"}</MathInline>:{" "}
          <MathInline>{"P(M \\ge k) = 1 - P(\\text{both} < k) = 1 - \\big(\\tfrac{k-1}{6}\\big)^2"}</MathInline>. So
        </P>
        <Math>{"\\mathbb{E}[M] = \\sum_{k=1}^{6} \\Big(1 - \\Big(\\frac{k-1}{6}\\Big)^2\\Big) = 6 - \\frac{0+1+4+9+16+25}{36} = 6 - \\frac{55}{36} = \\frac{161}{36} \\approx 4.47."}</Math>
        <P>
          Sanity checks worth running: above 3.5, below 6, and by the symmetry{" "}
          <MathInline>{"\\min + \\max = X_1 + X_2"}</MathInline>,{" "}
          <MathInline>{"\\mathbb{E}[\\min] = 7 - \\tfrac{161}{36} = \\tfrac{91}{36} \\approx 2.53"}</MathInline> —
          two answers for one. The CDF-of-the-max move generalises to any number of dice and to{" "}
          <A href="/probstats/order-statistics">order statistics</A> at large.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — Coupon collector, via indicators">
        <P>
          Each cereal box contains one of <MathInline>{"n"}</MathInline> coupon types, uniformly at random. How many
          boxes on average to collect all <MathInline>{"n"}</MathInline>? Evaluate for <MathInline>{"n = 6"}</MathInline>{" "}
          (rolling a die until every face appears).
        </P>
        <P>
          <Strong>Solution.</Strong> Decompose into stages: with <MathInline>{"k"}</MathInline> types already
          collected, each box is new with probability <MathInline>{"\\tfrac{n-k}{n}"}</MathInline>, so the stage is
          geometric with mean <MathInline>{"\\tfrac{n}{n-k}"}</MathInline>. Linearity across stages:
        </P>
        <Math>{"\\mathbb{E}[T] = \\sum_{k=0}^{n-1} \\frac{n}{n-k} = n \\sum_{j=1}^{n} \\frac{1}{j} = n H_n \\approx n(\\ln n + 0.5772)."}</Math>
        <P>
          For <MathInline>{"n = 6"}</MathInline>:{" "}
          <MathInline>{"6\\big(1 + \\tfrac12 + \\tfrac13 + \\tfrac14 + \\tfrac15 + \\tfrac16\\big) = 6 \\cdot \\tfrac{49}{20} = 14.7"}</MathInline>{" "}
          rolls. The last coupon alone costs <MathInline>{"n"}</MathInline> boxes on average — completeness is
          expensive. Full treatment in <A href="/probstats/probability-brainteasers">the brainteaser canon</A>.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — St. Petersburg: infinite mean, finite price">
        <P>
          A fair coin is flipped until the first head; if it lands on flip <MathInline>{"n"}</MathInline> you are
          paid <MathInline>{"2^n"}</MathInline>. What is the fair price of this game?
        </P>
        <P>
          <Strong>Solution.</Strong>{" "}
          <MathInline>{"\\mathbb{E} = \\sum_{n \\ge 1} 2^{-n} \\cdot 2^n = \\sum_{n \\ge 1} 1 = \\infty"}</MathInline>{" "}
          — yet nobody pays more than about $20. The resolutions to present: (i) expectation means an absolutely
          convergent sum, and this one diverges — the &ldquo;mean&rdquo; is not a usable summary; (ii) any real
          counterparty is finitely capitalised — capping the bank at <MathInline>{"2^{30}"}</MathInline> (~$1B)
          truncates the sum to 30, a ~$30 game; (iii) log utility (Bernoulli&rsquo;s fix) gives a modest certainty
          equivalent — the concavity that drives Kelly sizing in{" "}
          <A href="/tutorials/kelly-and-position-sizing">position sizing</A>. The quant moral: a payoff dominated by
          vanishingly rare astronomical outcomes has an expectation no realisable sample mean approaches — a first
          sighting of the fat-tail failures in <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — Memorylessness, precisely">
        <P>
          For geometric <MathInline>{"X"}</MathInline> (trials to first success), show{" "}
          <MathInline>{"P(X > m + k \\mid X > m) = P(X > k)"}</MathInline>, and use it to re-derive{" "}
          <MathInline>{"\\mathbb{E}[X] = 1/p"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Since <MathInline>{"P(X > k) = (1-p)^k"}</MathInline>,
        </P>
        <Math>{"P(X > m+k \\mid X > m) = \\frac{(1-p)^{m+k}}{(1-p)^m} = (1-p)^k = P(X > k)."}</Math>
        <P>
          Past failures carry zero information — the process restarts at every trial. For the mean, condition on
          the first trial:{" "}
          <MathInline>{"\\mathbb{E}[X] = p \\cdot 1 + (1-p)(1 + \\mathbb{E}[X])"}</MathInline>, since after a
          failure the memoryless clock restarts. Solving gives{" "}
          <MathInline>{"\\mathbb{E}[X] = 1/p"}</MathInline>. The geometric is the <em>only</em> discrete
          distribution with this property (the exponential is its continuous twin — uniqueness proved in{" "}
          <A href="/probstats/common-distributions">the distribution zoo</A>), and it is the clean rebuttal of the
          gambler&rsquo;s fallacy: &ldquo;due&rdquo; is precisely what memorylessness forbids.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> the indicator method you just met deserves a chapter of its own — linearity of
        expectation as a first-class problem-solving tool, with the classic problems it demolishes.{" "}
        <A href="/probstats/expectation-and-linearity">Expectation &amp; the linearity trick</A>.
      </P>
    </>
  );
}
