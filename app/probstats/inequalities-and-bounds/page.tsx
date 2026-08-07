import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Inequalities & tail bounds" };

export default function Page() {
  return (
    <>
      <H1>Inequalities &amp; tail bounds</H1>
      <Lead>
        You rarely know the distribution of anything real. What you know is a mean, maybe a variance, maybe that the
        variable is bounded — and you still have to answer &ldquo;how likely is disaster?&rdquo; Probability
        inequalities are the machinery for saying something rigorous from almost nothing: Markov from a mean, Chebyshev
        from a variance, Hoeffding from boundedness, Jensen from curvature. This chapter proves each one, shows exactly
        when each is tight, and works the single most instructive comparison in the subject — one tail probability
        bounded four different ways.
      </Lead>

      <Callout kind="tip" title="Intuition — a hierarchy of ignorance">
        <P>
          Each inequality is a trade: the less you assume, the weaker (but more bulletproof) your conclusion. Know only
          the mean? Markov gives you a bound that decays like <MathInline>{"1/a"}</MathInline> — feeble, but
          unconditionally true. Add a variance and Chebyshev buys <MathInline>{"1/a^2"}</MathInline>. Add boundedness
          and Hoeffding buys <em>exponential</em> decay — the difference between &ldquo;a 10-sigma event has
          probability at most 1%&rdquo; and &ldquo;at most <MathInline>{"10^{-22}"}</MathInline>&rdquo;. Good prep questions
          walk this ladder deliberately: they hand you minimal information and test whether you reach for the matching
          rung, and whether you know that each bound is <em>achieved</em> by some worst-case distribution — that
          nothing stronger is available for free.
        </P>
      </Callout>

      <H2>Markov — from a mean alone</H2>
      <P>
        <Strong>Theorem (Markov).</Strong> If <MathInline>{"X \\ge 0"}</MathInline> and{" "}
        <MathInline>{"a > 0"}</MathInline>, then
      </P>
      <Math>{"P(X \\ge a) \\;\\le\\; \\frac{\\mathbb{E}[X]}{a}."}</Math>
      <Callout kind="tip" title="Proof — one line of truncation">
        <P>
          Since <MathInline>{"X \\ge 0"}</MathInline>, we may discard the part of <MathInline>{"X"}</MathInline> below{" "}
          <MathInline>{"a"}</MathInline> and floor the rest:{" "}
          <MathInline>{"X \\;\\ge\\; a\\,\\mathbf{1}\\{X \\ge a\\}"}</MathInline> pointwise (check both cases: if{" "}
          <MathInline>{"X \\ge a"}</MathInline> the right side is <MathInline>{"a"}</MathInline>; otherwise it is 0).
          Take expectations of both sides and use{" "}
          <MathInline>{"\\mathbb{E}[\\mathbf{1}\\{X \\ge a\\}] = P(X \\ge a)"}</MathInline>:
        </P>
        <Math>{"\\mathbb{E}[X] \\;\\ge\\; a\\,P(X \\ge a) \\quad\\Longrightarrow\\quad P(X \\ge a) \\le \\frac{\\mathbb{E}[X]}{a}. \\;\\blacksquare"}</Math>
        <P>
          <Strong>Sharpness:</Strong> the bound is achieved by the two-point distribution{" "}
          <MathInline>{"P(X = a) = \\mu/a"}</MathInline>, <MathInline>{"P(X = 0) = 1 - \\mu/a"}</MathInline> — all mass
          either at zero or exactly at the threshold. No assumption-free improvement exists.
        </P>
      </Callout>
      <P>
        <Strong>Worked example.</Strong> A strategy&rsquo;s daily loss (a non-negative variable on losing days)
        averages $10k. Markov: the probability of a $100k-plus loss day is at most 10%. Crude — but it required{" "}
        <em>nothing</em> except non-negativity and the mean, and it is already enough to falsify a vendor claiming
        &ldquo;$100k losses one day in a thousand&rdquo; while reporting a $10k average loss only if you also trust a
        variance. Non-negativity is essential: a mean-zero P&amp;L can breach any level with high probability.
      </P>

      <H2>Chebyshev — from a variance</H2>
      <P>
        <Strong>Theorem (Chebyshev).</Strong> For any <MathInline>{"X"}</MathInline> with mean{" "}
        <MathInline>{"\\mu"}</MathInline> and variance <MathInline>{"\\sigma^2"}</MathInline>, and any{" "}
        <MathInline>{"k > 0"}</MathInline>,
      </P>
      <Math>{"P\\big(|X - \\mu| \\ge k\\sigma\\big) \\;\\le\\; \\frac{1}{k^2}."}</Math>
      <Callout kind="tip" title="Proof — Markov applied to the squared deviation">
        <P>
          The variable <MathInline>{"(X - \\mu)^2"}</MathInline> is non-negative with mean{" "}
          <MathInline>{"\\sigma^2"}</MathInline>, so Markov applies to it at level{" "}
          <MathInline>{"k^2\\sigma^2"}</MathInline>:
        </P>
        <Math>{"P\\big(|X - \\mu| \\ge k\\sigma\\big) = P\\big((X-\\mu)^2 \\ge k^2\\sigma^2\\big) \\;\\le\\; \\frac{\\mathbb{E}[(X-\\mu)^2]}{k^2\\sigma^2} = \\frac{1}{k^2}. \\;\\blacksquare"}</Math>
        <P>
          The trick generalises: apply Markov to any increasing transform of <MathInline>{"|X - \\mu|"}</MathInline>.
          Higher moments give <MathInline>{"1/k^4"}</MathInline> and beyond; the exponential transform gives Chernoff
          below. <Strong>Sharpness:</Strong> Chebyshev is achieved by the three-point law{" "}
          <MathInline>{"P(X = \\mu \\pm k\\sigma) = \\tfrac{1}{2k^2}"}</MathInline>,{" "}
          <MathInline>{"P(X = \\mu) = 1 - \\tfrac{1}{k^2}"}</MathInline> — check: the variance is exactly{" "}
          <MathInline>{"\\sigma^2"}</MathInline> and the tail exactly <MathInline>{"1/k^2"}</MathInline>. So the bound
          is unimprovable in general, yet wildly loose for thin-tailed laws: at{" "}
          <MathInline>{"k = 3"}</MathInline> Chebyshev says 11.1% where the normal answer is 0.27%.
        </P>
      </Callout>
      <ChartFigure
        name="ps/chebyshev_bounds"
        alt="Tail probability versus threshold k for a standard normal, compared against the Chebyshev 1 over k squared bound and a Hoeffding-style exponential bound"
        caption="Three answers to P(|X - mu| &gt;= k sigma). Chebyshev's 1/k^2 (top) holds for every distribution with that variance; the exponential bound (middle) needs boundedness or subgaussian tails; the exact normal tail (bottom) needs the whole distribution. Information buys decay rate."
      />
      <P>
        <Strong>One-sided refinement (Cantelli).</Strong> If only the upper tail matters,
      </P>
      <Math>{"P(X - \\mu \\ge k\\sigma) \\;\\le\\; \\frac{1}{1 + k^2},"}</Math>
      <P>
        strictly better than <MathInline>{"1/k^2"}</MathInline> for the one-sided question (at{" "}
        <MathInline>{"k=1"}</MathInline>: 50% vs Chebyshev&rsquo;s vacuous 100%). <em>Sketch:</em> for any{" "}
        <MathInline>{"t > 0"}</MathInline>, <MathInline>{"X - \\mu \\ge k\\sigma"}</MathInline> implies{" "}
        <MathInline>{"(X - \\mu + t)^2 \\ge (k\\sigma + t)^2"}</MathInline>, so Markov gives{" "}
        <MathInline>{"P \\le (\\sigma^2 + t^2)/(k\\sigma + t)^2"}</MathInline>; minimise over{" "}
        <MathInline>{"t"}</MathInline> (the optimum is <MathInline>{"t = \\sigma/k"}</MathInline>) to get{" "}
        <MathInline>{"1/(1+k^2)"}</MathInline>. The free parameter <MathInline>{"t"}</MathInline> is a preview of the
        Chernoff method: introduce a knob, apply Markov, optimise the knob.
      </P>

      <H2>Jensen — from curvature</H2>
      <P>
        <Strong>Theorem (Jensen).</Strong> If <MathInline>{"\\varphi"}</MathInline> is convex, then{" "}
        <MathInline>{"\\varphi(\\mathbb{E}[X]) \\le \\mathbb{E}[\\varphi(X)]"}</MathInline>; if concave, the inequality
        flips. Strict convexity makes it strict unless <MathInline>{"X"}</MathInline> is degenerate.
      </P>
      <Callout kind="tip" title="Proof — the supporting line (full proof, discrete or not)">
        <P>
          Convexity means the graph of <MathInline>{"\\varphi"}</MathInline> sits above every tangent (supporting)
          line. Take the supporting line at the point <MathInline>{"\\mu = \\mathbb{E}[X]"}</MathInline>: there exists a
          slope <MathInline>{"c"}</MathInline> with
        </P>
        <Math>{"\\varphi(x) \\;\\ge\\; \\varphi(\\mu) + c\\,(x - \\mu) \\quad \\text{for all } x."}</Math>
        <P>
          Substitute <MathInline>{"x = X"}</MathInline> and take expectations: the linear term dies because{" "}
          <MathInline>{"\\mathbb{E}[X - \\mu] = 0"}</MathInline>, leaving{" "}
          <MathInline>{"\\mathbb{E}[\\varphi(X)] \\ge \\varphi(\\mu)"}</MathInline>.{" "}
          <MathInline>{"\\blacksquare"}</MathInline> (For the discrete two-point case this is literally the definition
          of convexity, <MathInline>{"\\varphi(\\lambda x + (1-\\lambda)y) \\le \\lambda\\varphi(x) + (1-\\lambda)\\varphi(y)"}</MathInline>,
          and induction extends it to any finite mixture — the classical proof; the supporting line does all cases at
          once.)
        </P>
      </Callout>
      <ChartFigure
        name="ps/jensen"
        alt="A convex curve with a chord above it connecting two points, showing that the average of the function values sits above the function of the average"
        caption="Jensen geometrically: for a convex function the chord lies above the curve, so averaging outputs (chord midpoint) beats applying the function to the averaged input (curve). Every vol-drag, E[1/X], and AM-GM fact is this one picture."
      />
      <P>
        Three applications carry most of the practical weight. <Strong>Reciprocals:</Strong>{" "}
        <MathInline>{"x \\mapsto 1/x"}</MathInline> is convex on <MathInline>{"(0,\\infty)"}</MathInline>, so{" "}
        <MathInline>{"\\mathbb{E}[1/X] \\ge 1/\\mathbb{E}[X]"}</MathInline> — the expected reciprocal of a random
        discount factor, price relative, or waiting time always exceeds the naive plug-in.{" "}
        <Strong>Vol drag:</Strong> <MathInline>{"\\ln"}</MathInline> is concave, so{" "}
        <MathInline>{"\\mathbb{E}[\\ln(1 + R)] \\le \\ln(1 + \\mathbb{E}[R])"}</MathInline>: compound (log) growth is
        always dragged below the arithmetic mean, the inequality behind the{" "}
        <MathInline>{"-\\sigma^2/2"}</MathInline> of{" "}
        <A href="/tutorials/stochastic-processes">Itô&rsquo;s lemma</A> and the lognormal mean/median wedge of{" "}
        <A href="/probstats/common-distributions">the distribution zoo</A>. <Strong>AM&ndash;GM:</Strong> put a uniform
        distribution on <MathInline>{"\\{\\ln a_1, \\dots, \\ln a_n\\}"}</MathInline> and exponentiate Jensen for the
        concave <MathInline>{"\\ln"}</MathInline>:
      </P>
      <Math>{"\\frac{1}{n}\\sum_i \\ln a_i \\le \\ln\\Big(\\frac{1}{n}\\sum_i a_i\\Big) \\quad\\Longrightarrow\\quad \\Big(\\prod_i a_i\\Big)^{1/n} \\le \\frac{1}{n}\\sum_i a_i."}</Math>

      <H2>Cauchy&ndash;Schwarz — from second moments</H2>
      <P>
        <Strong>Theorem.</Strong>{" "}
        <MathInline>{"\\mathbb{E}[UV]^2 \\le \\mathbb{E}[U^2]\\,\\mathbb{E}[V^2]"}</MathInline>. <em>Proof:</em>{" "}
        <MathInline>{"\\mathbb{E}[(U - tV)^2] \\ge 0"}</MathInline> is a quadratic in{" "}
        <MathInline>{"t"}</MathInline> with at most one root, so its discriminant is non-positive — which is exactly
        the claim (equality iff <MathInline>{"U"}</MathInline> is a.s. proportional to{" "}
        <MathInline>{"V"}</MathInline>). <MathInline>{"\\blacksquare"}</MathInline> Applied to centred variables it
        bounds covariance by the product of standard deviations, i.e.{" "}
        <MathInline>{"|\\rho| \\le 1"}</MathInline> — the fact used throughout{" "}
        <A href="/probstats/joint-distributions">Joint distributions &amp; correlation</A>. A desk-level corollary:
        the covariance of a signal with returns can never exceed{" "}
        <MathInline>{"\\sigma_{\\text{signal}}\\,\\sigma_{\\text{returns}}"}</MathInline>, which caps the Sharpe any
        linear rule built on that signal can achieve — the information-coefficient bound of{" "}
        <A href="/tutorials/the-math-of-edge">the math of edge</A>.
      </P>

      <H2>Chernoff and Hoeffding — exponential decay</H2>
      <P>
        <Strong>The Chernoff method</Strong> is Markov with a tunable exponential lens. For any{" "}
        <MathInline>{"t > 0"}</MathInline>, the map <MathInline>{"x \\mapsto e^{tx}"}</MathInline> is increasing, so
      </P>
      <Math>{"P(X \\ge a) = P\\big(e^{tX} \\ge e^{ta}\\big) \\;\\le\\; e^{-ta}\\,\\mathbb{E}\\big[e^{tX}\\big] = e^{-ta} M_X(t),"}</Math>
      <P>
        and since this holds for every <MathInline>{"t"}</MathInline>, optimise:{" "}
        <MathInline>{"P(X \\ge a) \\le \\min_{t > 0} e^{-ta} M_X(t)"}</MathInline>. The recipe: (1) exponentiate, (2)
        Markov, (3) factorise the MGF across independent summands — this is the step where independence pays, because{" "}
        <MathInline>{"M_{\\sum X_i}(t) = \\prod_i M_{X_i}(t)"}</MathInline> turns a sum into a product — then (4)
        minimise over <MathInline>{"t"}</MathInline>. For bounded summands, bounding each MGF by{" "}
        <MathInline>{"e^{t^2(b_i - a_i)^2/8}"}</MathInline> (Hoeffding&rsquo;s lemma — the honest technical step, proved
        by a Taylor argument on the log-MGF) yields the celebrated:
      </P>
      <P>
        <Strong>Theorem (Hoeffding).</Strong> If <MathInline>{"X_1, \\dots, X_n"}</MathInline> are independent with{" "}
        <MathInline>{"X_i \\in [a_i, b_i]"}</MathInline>, then for the sample mean{" "}
        <MathInline>{"\\bar{X}"}</MathInline> and any <MathInline>{"\\varepsilon > 0"}</MathInline>,
      </P>
      <Math>{"P\\big(\\bar{X} - \\mathbb{E}[\\bar{X}] \\ge \\varepsilon\\big) \\;\\le\\; \\exp\\left( -\\frac{2 n^2 \\varepsilon^2}{\\sum_{i=1}^n (b_i - a_i)^2} \\right) \\;\\overset{[0,1]}{=}\\; e^{-2n\\varepsilon^2}."}</Math>
      <P>
        <Strong>Interpretation:</Strong> the sample mean of bounded variables concentrates around the truth at an{" "}
        <em>exponential</em> rate — no normality assumed, no asymptotics, valid at every finite{" "}
        <MathInline>{"n"}</MathInline>. Doubling the sample squares the tail probability. This is the rigorous,
        non-asymptotic cousin of the CLT: the CLT tells you the <em>shape</em> of the fluctuation, Hoeffding gives a
        certificate against being fooled by it. Berry&ndash;Esseen (next chapter) quantifies how fast the CLT shape
        itself becomes trustworthy — error <MathInline>{"\\le 0.4748\\,\\rho_3/(\\sigma^3\\sqrt{n})"}</MathInline> in
        the CDF, so with skewed trade P&amp;L the Gaussian approximation converges at only{" "}
        <MathInline>{"1/\\sqrt{n}"}</MathInline>.
      </P>
      <P>
        <Strong>Worked example — how long a backtest?</Strong> Trades are wins or losses (bounded in{" "}
        <MathInline>{"[0,1]"}</MathInline> after coding a win as 1). You want the observed win rate within{" "}
        <MathInline>{"\\varepsilon = 3\\%"}</MathInline> of truth with 95% confidence. Two-sided Hoeffding:{" "}
        <MathInline>{"2e^{-2n(0.03)^2} \\le 0.05"}</MathInline> gives{" "}
        <MathInline>{"n \\ge \\ln(40)/(2 \\times 0.0009) \\approx 2{,}050"}</MathInline> trades. A claimed edge of 53%
        vs 50% needs <em>thousands</em> of trades before the data can certify it — arithmetic that should precede every
        backtest read-out, and the reason <A href="/tutorials/the-gauntlet">the gauntlet</A> demands sample-size
        honesty before it looks at a Sharpe ratio.
      </P>

      <H2>The union bound — and its multiple-testing sting</H2>
      <P>
        <Strong>Theorem (Boole).</Strong> For any events (no independence needed),{" "}
        <MathInline>{"P\\big(\\bigcup_{i=1}^n A_i\\big) \\le \\sum_{i=1}^n P(A_i)"}</MathInline>. <em>Proof:</em>{" "}
        induction from two events, where{" "}
        <MathInline>{"P(A \\cup B) = P(A) + P(B) - P(A \\cap B) \\le P(A) + P(B)"}</MathInline> by the
        inclusion&ndash;exclusion identity of{" "}
        <A href="/probstats/counting-and-combinatorics">Counting &amp; combinatorics</A>; alternatively note the
        indicator of the union is pointwise at most the sum of indicators and take expectations.{" "}
        <MathInline>{"\\blacksquare"}</MathInline>
      </P>
      <P>
        The sting: test 20 useless strategies at the 5% level and the union bound caps the chance that <em>some</em>{" "}
        strategy passes at <MathInline>{"20 \\times 0.05 = 1"}</MathInline> — vacuous, and under independence the true
        probability is <MathInline>{"1 - 0.95^{20} \\approx 64\\%"}</MathInline>. Flip it into a control: to keep the
        family-wise error below <MathInline>{"\\alpha"}</MathInline> across <MathInline>{"n"}</MathInline> tests, test
        each at <MathInline>{"\\alpha/n"}</MathInline> — the Bonferroni correction, proved by exactly this bound and
        developed with its refinements in{" "}
        <A href="/probstats/multiple-testing-and-paradoxes">Multiple testing &amp; paradoxes</A>. Combined with
        Hoeffding it also prices the maximum of many strategies&rsquo; luck — Problem 5 below.
      </P>

      <Table
        head={["Bound", "Requires", "Tail decay", "Tight when"]}
        rows={[
          [
            "Markov",
            <MathInline key="r1">{"X \\ge 0,\\; \\mathbb{E}[X]"}</MathInline>,
            <MathInline key="r2">{"1/a"}</MathInline>,
            "mass at 0 and at the threshold",
          ],
          [
            "Chebyshev",
            <MathInline key="r3">{"\\mu, \\sigma^2"}</MathInline>,
            <MathInline key="r4">{"1/k^2"}</MathInline>,
            "three-point worst case",
          ],
          [
            "Cantelli",
            <MathInline key="r5">{"\\mu, \\sigma^2"}</MathInline>,
            <MathInline key="r6">{"1/(1+k^2)"}</MathInline>,
            "one-sided questions",
          ],
          [
            "Jensen",
            "convexity of φ",
            "— (moment inequality)",
            "φ linear, or X degenerate",
          ],
          [
            "Hoeffding / Chernoff",
            "independence + boundedness (or MGF)",
            <MathInline key="r7">{"e^{-2n\\varepsilon^2}"}</MathInline>,
            "near-Gaussian bounded sums",
          ],
          [
            "Union bound",
            "nothing",
            "additive",
            "rare, nearly disjoint events",
          ],
        ]}
      />

      <P>
        A seeded simulation runs the whole ladder on one target — a fair coin showing at least 60% heads in 100 flips —
        against the exact answer computed in Problem 2:
      </P>
      <CodeBlock
        filename="bounds_ladder.py"
        code={`import numpy as np
from math import comb, exp, sqrt

rng = np.random.default_rng(11)

# Target: P(at least 60 heads in 100 fair flips)
n, p, k = 100, 0.5, 60
exact = sum(comb(n, j) for j in range(k, n + 1)) / 2**n
cheb = (p * (1 - p) / n) / 0.10**2          # Chebyshev, two-sided /2 not taken
cantelli = 1 / (1 + 0.10**2 * n / (p * (1 - p)))
hoeff = exp(-2 * n * 0.10**2)
# CLT with continuity correction: P(Z > (59.5 - 50)/5)
from math import erfc
clt = 0.5 * erfc((59.5 - 50) / 5 / sqrt(2))

sim = (rng.binomial(n, p, 2_000_000) >= k).mean()
print(f"exact    {exact:.5f}")   # 0.02844
print(f"sim      {sim:.5f}")     # ~0.0284
print(f"clt      {clt:.5f}")     # 0.02871  (continuity-corrected)
print(f"hoeffding{hoeff: .5f}")  # 0.13534  (valid bound, ~5x loose)
print(f"cantelli {cantelli:.5f}")# 0.71429  (loose)
print(f"chebyshev{cheb: .5f}")   # 2.50000  (vacuous here)`}
      />

      <Callout kind="note" title="Quant lens — bounds are risk statements you can sign">
        A model-based tail estimate (&ldquo;VaR says 1%&rdquo;) is only as good as the fitted distribution — and{" "}
        <A href="/tutorials/why-backtests-lie">fitted distributions lie</A> precisely in the tails. Inequality-based
        statements are different in kind: &ldquo;with only the variance assumed, the loss exceeds{" "}
        <MathInline>{"3\\sigma"}</MathInline> with probability at most 11%&rdquo; survives any distributional surprise,
        fat tails included. Desks use the ladder in both directions: Chebyshev-style bounds for worst-case risk
        language when tails are untrusted, and Hoeffding-style concentration for certification — how many trades
        before a win rate, hit ratio, or A/B execution improvement is believable. The habit to build: before quoting
        any backtest statistic, ask which rung of the ladder your sample size actually supports.
      </Callout>

      <H2>Practice problems</H2>

      <Callout kind="note" title="Problem 1 — Bound P(X ≥ 2μ)">
        <P>
          A non-negative random variable has mean <MathInline>{"\\mu"}</MathInline>. (a) Bound{" "}
          <MathInline>{"P(X \\ge 2\\mu)"}</MathInline>. (b) Show the bound cannot be improved. (c) If you also learn{" "}
          <MathInline>{"\\operatorname{Var}(X) = \\mu^2/4"}</MathInline>, improve it.
        </P>
        <P>
          <Strong>Solution.</Strong> (a) Markov: <MathInline>{"P(X \\ge 2\\mu) \\le \\mu/2\\mu = 1/2"}</MathInline>.
          (b) Take <MathInline>{"P(X = 2\\mu) = 1/2, P(X = 0) = 1/2"}</MathInline>: the mean is{" "}
          <MathInline>{"\\mu"}</MathInline> and the tail is exactly <MathInline>{"1/2"}</MathInline> — Markov is tight,
          so without more information <MathInline>{"1/2"}</MathInline> is the honest answer. (c) With a variance, use
          one-sided Cantelli with <MathInline>{"k\\sigma = \\mu"}</MathInline>, i.e.{" "}
          <MathInline>{"k = \\mu/\\sigma = 2"}</MathInline>:
        </P>
        <Math>{"P(X - \\mu \\ge \\mu) \\;\\le\\; \\frac{1}{1 + k^2} = \\frac{1}{5} = 0.2,"}</Math>
        <P>
          a 2.5&times; improvement from one extra number (plain Chebyshev would give{" "}
          <MathInline>{"1/4"}</MathInline>, and wastes half its budget on the impossible lower tail). The escalation
          pattern — quote Markov, prove tightness, then upgrade when handed the variance — is exactly the
          ladder-climbing these problems are built to exercise.
        </P>
      </Callout>

      <Callout kind="note" title="Problem 2 — 60% heads in 100 flips: Hoeffding vs CLT vs exact">
        <P>
          A fair coin is flipped 100 times. Estimate <MathInline>{"P(\\text{at least } 60 \\text{ heads})"}</MathInline>{" "}
          three ways and reconcile.
        </P>
        <P>
          <Strong>Solution.</Strong> <em>Hoeffding</em> (a bound):{" "}
          <MathInline>{"P(\\bar{X} - 0.5 \\ge 0.1) \\le e^{-2 \\cdot 100 \\cdot 0.01} = e^{-2} \\approx 0.135"}</MathInline>.{" "}
          <em>CLT</em> (an approximation): <MathInline>{"\\sigma_{\\bar{X}} = 0.05"}</MathInline>, so 60% is 2 standard
          errors out; with continuity correction,{" "}
          <MathInline>{"P \\approx P(Z \\ge 1.9) \\approx 0.029"}</MathInline>. <em>Exact</em>:{" "}
          <MathInline>{"2^{-100}\\sum_{k=60}^{100}\\binom{100}{k} \\approx 0.0284"}</MathInline>. Reconciliation: the
          exact answer is the truth; the CLT is a superb approximation here (symmetric, thin-tailed summands, decent{" "}
          <MathInline>{"n"}</MathInline>) but carries no guarantee; Hoeffding is 5&times; loose but is a{" "}
          <em>certificate</em> valid for every bounded distribution and every <MathInline>{"n"}</MathInline>. Knowing
          which of the three to reach for — and saying so unprompted — is the real mark of understanding.
        </P>
      </Callout>

      <Callout kind="note" title="Problem 3 — Jensen traps: E[S²] vs E[S]², and friends">
        <P>
          True or false, with proof: (a) <MathInline>{"\\mathbb{E}[S^2] \\ge \\mathbb{E}[S]^2"}</MathInline>; (b) for
          positive <MathInline>{"S"}</MathInline>, <MathInline>{"\\mathbb{E}[1/S] = 1/\\mathbb{E}[S]"}</MathInline>;
          (c) the expected Sharpe of a strategy equals the Sharpe of its expected returns; (d){" "}
          <MathInline>{"\\mathbb{E}[\\sqrt{S}] \\ge \\sqrt{\\mathbb{E}[S]}"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> (a) True — <MathInline>{"x^2"}</MathInline> is convex; the gap{" "}
          <MathInline>{"\\mathbb{E}[S^2] - \\mathbb{E}[S]^2"}</MathInline> is precisely the variance, so equality holds
          iff <MathInline>{"S"}</MathInline> is constant. (b) False —{" "}
          <MathInline>{"1/x"}</MathInline> is convex, so{" "}
          <MathInline>{"\\mathbb{E}[1/S] \\ge 1/\\mathbb{E}[S]"}</MathInline>, strictly unless degenerate. Concretely,{" "}
          <MathInline>{"S \\in \\{1, 3\\}"}</MathInline> equiprobable:{" "}
          <MathInline>{"\\mathbb{E}[1/S] = 2/3 > 1/2"}</MathInline>. (c) False in general — the Sharpe is a nonlinear
          (concave-in-places) function of estimated moments; noisy estimates bias it, one reason reported{" "}
          <A href="/tutorials/performance-metrics">backtest Sharpes</A> flatter. (d) False as stated —{" "}
          <MathInline>{"\\sqrt{x}"}</MathInline> is <em>concave</em>, so the inequality runs the other way:{" "}
          <MathInline>{"\\mathbb{E}[\\sqrt{S}] \\le \\sqrt{\\mathbb{E}[S]}"}</MathInline> (this is also why{" "}
          <MathInline>{"s = \\sqrt{s^2}"}</MathInline> underestimates <MathInline>{"\\sigma"}</MathInline> even when{" "}
          <MathInline>{"s^2"}</MathInline> is unbiased — see{" "}
          <A href="/probstats/estimators-and-sampling">Estimators &amp; sampling theory</A>). The meta-rule: identify
          convex vs concave, and Jensen dictates the direction; the size of the gap always scales with variance.
        </P>
      </Callout>

      <Callout kind="note" title="Problem 4 — How big is the max of n Gaussians?">
        <P>
          <MathInline>{"Z_1, \\dots, Z_n"}</MathInline> are standard normal (not necessarily independent). Show{" "}
          <MathInline>{"\\mathbb{E}[\\max_i Z_i] \\le \\sqrt{2 \\ln n}"}</MathInline>, and argue the rate is right.
        </P>
        <P>
          <Strong>Solution.</Strong> The slick proof is Jensen + union-bound logic through the MGF. For any{" "}
          <MathInline>{"t > 0"}</MathInline>:
        </P>
        <Math>{"e^{t\\,\\mathbb{E}[\\max Z_i]} \\;\\le\\; \\mathbb{E}\\big[e^{t \\max Z_i}\\big] = \\mathbb{E}\\big[\\max_i e^{t Z_i}\\big] \\;\\le\\; \\sum_{i=1}^n \\mathbb{E}\\big[e^{t Z_i}\\big] = n\\,e^{t^2/2}."}</Math>
        <P>
          Take logs: <MathInline>{"\\mathbb{E}[\\max Z_i] \\le \\ln n / t + t/2"}</MathInline>; minimise at{" "}
          <MathInline>{"t = \\sqrt{2\\ln n}"}</MathInline> to get{" "}
          <MathInline>{"\\mathbb{E}[\\max Z_i] \\le \\sqrt{2 \\ln n}"}</MathInline> — with no independence used
          anywhere. For iid Gaussians the bound is asymptotically exact (the tail{" "}
          <MathInline>{"P(Z > z) \\approx \\varphi(z)/z"}</MathInline> puts the top order statistic near{" "}
          <MathInline>{"\\sqrt{2\\ln n}"}</MathInline>), so the rate is correct: the best of{" "}
          <MathInline>{"n"}</MathInline> lucky draws grows only like <MathInline>{"\\sqrt{\\ln n}"}</MathInline> —
          slowly, but never zero. Numbers worth carrying: <MathInline>{"n = 20"}</MathInline> gives about 2.4;{" "}
          <MathInline>{"n = 1000"}</MathInline> about 3.7.
        </P>
      </Callout>

      <Callout kind="note" title="Problem 5 — The best of N random strategies">
        <P>
          A fund tries <MathInline>{"N = 100"}</MathInline> strategies with no true edge; each backtest Sharpe is
          approximately <MathInline>{"\\mathcal{N}(0, 1/\\sqrt{T}\\,^2\\cdot T) = \\mathcal{N}(0,1)"}</MathInline>{" "}
          after scaling by <MathInline>{"\\sqrt{T}"}</MathInline> years. How good will the best backtest look, and how
          many strategies until a &ldquo;2.5-Sharpe-t-stat&rdquo; discovery is expected by chance?
        </P>
        <P>
          <Strong>Solution.</Strong> By Problem 4, the expected best t-stat is about{" "}
          <MathInline>{"\\sqrt{2 \\ln 100} \\approx 3.03"}</MathInline> — a &ldquo;three-sigma discovery&rdquo;
          manufactured from pure noise. For the second part, the union bound (or independence) says a level-
          <MathInline>{"z"}</MathInline> exceedance is expected once{" "}
          <MathInline>{"N \\cdot P(Z > z) \\approx 1"}</MathInline>: with{" "}
          <MathInline>{"P(Z > 2.5) \\approx 0.0062"}</MathInline>, about{" "}
          <MathInline>{"N \\approx 160"}</MathInline> strategies suffice — an afternoon of parameter search. This{" "}
          <MathInline>{"\\sqrt{2 \\ln N}"}</MathInline> arithmetic is the entire mathematical core of data snooping: the
          more you search, the better your best <em>must</em> look, edge or not. Corrections (Bonferroni, deflated
          Sharpe) live in <A href="/probstats/multiple-testing-and-paradoxes">Multiple testing &amp; paradoxes</A> and{" "}
          <A href="/tutorials/overfitting-detection">Overfitting detection</A>.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> concentration bounds say averages settle; the limit theorems say <em>how</em> — the law
        of large numbers gives the destination and the central limit theorem the shape of the journey, including the
        exact arithmetic of how many trades an edge needs.{" "}
        <A href="/probstats/lln-and-clt">LLN &amp; the central limit theorem</A>.
      </P>
    </>
  );
}
