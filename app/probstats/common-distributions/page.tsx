import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, H3, P, Lead, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "The distribution zoo" };

export default function Page() {
  return (
    <>
      <H1>The distribution zoo</H1>
      <Lead>
        Every named distribution is a story about how randomness gets generated — coin flips accumulated, waiting times
        elapsed, rare events counted, errors averaged. Interviews test the stories, not just the formulas. This chapter
        walks the whole zoo — sixteen distributions — deriving the non-obvious moments, proving the two memorylessness
        results, and tying each animal to where it appears on a trading desk.
      </Lead>

      <Callout kind="tip" title="Intuition — a distribution is a mechanism, not a formula">
        <P>
          Nobody memorises sixteen pmfs cold. What you memorise is sixteen <em>mechanisms</em>: a Binomial is
          &ldquo;count successes in independent tries&rdquo;, a Geometric is &ldquo;wait for the first success&rdquo;,
          a Poisson is &ldquo;count rare events at a constant rate&rdquo;. Name the mechanism and the formulas, moments,
          and limit theorems reconstruct themselves — story first, algebra second.
        </P>
      </Callout>

      <ChartFigure
        name="ps/distribution_zoo"
        alt="A grid of small plots showing the pmf or pdf of the major named distributions: Bernoulli, Binomial, Geometric, Poisson, Uniform, Exponential, Gamma, Beta, Normal, Lognormal, Student-t, and Pareto"
        caption="The zoo at a glance. Discrete pmfs on top, continuous pdfs below. Every one of these is the answer to a &lsquo;which distribution models X?&rsquo; interview question for some mechanism X."
      />

      <H2>Discrete distributions</H2>
      <H3>Bernoulli and Binomial</H3>
      <P>
        A <Strong>Bernoulli</Strong><MathInline>{"(p)"}</MathInline> variable is a single yes/no experiment:{" "}
        <MathInline>{"P(X=1)=p"}</MathInline>, <MathInline>{"P(X=0)=1-p"}</MathInline>. Its moments are immediate —{" "}
        <MathInline>{"\\mathbb{E}[X] = p"}</MathInline> and, since <MathInline>{"X^2 = X"}</MathInline>,{" "}
        <MathInline>{"\\operatorname{Var}(X) = p(1-p)"}</MathInline>. A <Strong>Binomial</Strong>
        <MathInline>{"(n,p)"}</MathInline> counts successes in <MathInline>{"n"}</MathInline> independent trials:
      </P>
      <Math>{"P(X = k) = \\binom{n}{k} p^k (1-p)^{n-k}, \\qquad k = 0, 1, \\dots, n."}</Math>
      <P>
        Writing <MathInline>{"X = \\sum_{i=1}^n X_i"}</MathInline> as a sum of indicators — the workhorse trick from{" "}
        <A href="/probstats/random-variables">Random variables &amp; moments</A> — linearity gives{" "}
        <MathInline>{"\\mathbb{E}[X] = np"}</MathInline> with no combinatorics, independence gives{" "}
        <MathInline>{"\\operatorname{Var}(X) = np(1-p)"}</MathInline>, and the MGF factorises to{" "}
        <MathInline>{"M_X(t) = (1 - p + pe^t)^n"}</MathInline>. In finance the Binomial is the win/loss record of{" "}
        <MathInline>{"n"}</MathInline> trades and the lattice of the binomial option-pricing tree.
      </P>
      <H3>Geometric</H3>
      <P>
        The <Strong>Geometric</Strong><MathInline>{"(p)"}</MathInline> waits for the first success:{" "}
        <MathInline>{"P(X = k) = (1-p)^{k-1} p"}</MathInline>. Its tail is clean —{" "}
        <MathInline>{"P(X > k) = (1-p)^k"}</MathInline>, the probability of <MathInline>{"k"}</MathInline> straight
        failures — and the tail-sum formula gives the mean instantly:
      </P>
      <Math>{"\\mathbb{E}[X] = \\sum_{k=0}^{\\infty} P(X > k) = \\sum_{k=0}^{\\infty} (1-p)^k = \\frac{1}{p}, \\qquad \\operatorname{Var}(X) = \\frac{1-p}{p^2}."}</Math>
      <Callout kind="tip" title="Proof — the Geometric is memoryless">
        <P>
          Claim: <MathInline>{"P(X > m + n \\mid X > m) = P(X > n)"}</MathInline>. Proof: using{" "}
          <MathInline>{"P(X > k) = (1-p)^k"}</MathInline>,
        </P>
        <Math>{"P(X > m+n \\mid X > m) = \\frac{P(X > m+n)}{P(X > m)} = \\frac{(1-p)^{m+n}}{(1-p)^m} = (1-p)^n = P(X > n). \\;\\blacksquare"}</Math>
        <P>
          Past failures tell you nothing about the remaining wait — the process restarts fresh at every step. It is the
          only discrete distribution on <MathInline>{"\\{1,2,\\dots\\}"}</MathInline> with this property (the tail must
          satisfy <MathInline>{"g(m+n) = g(m)g(n)"}</MathInline>, forcing <MathInline>{"g(k) = q^k"}</MathInline>) —
          the rigorous gambler&rsquo;s-fallacy rebuttal from{" "}
          <A href="/probstats/probability-axioms">Axioms, conditioning &amp; Bayes</A>: a fair game owes you nothing.
        </P>
      </Callout>
      <H3>Negative binomial</H3>
      <P>
        Wait for the <MathInline>{"r"}</MathInline>-th success and you get the <Strong>Negative binomial</Strong>
        <MathInline>{"(r,p)"}</MathInline>: the last trial is a success, the preceding{" "}
        <MathInline>{"k-1"}</MathInline> hold exactly <MathInline>{"r-1"}</MathInline> successes,
      </P>
      <Math>{"P(X = k) = \\binom{k-1}{r-1} p^r (1-p)^{k-r}, \\qquad k = r, r+1, \\dots"}</Math>
      <P>
        Since <MathInline>{"X"}</MathInline> is a sum of <MathInline>{"r"}</MathInline> independent Geometrics (wait,
        restart, repeat), linearity gives <MathInline>{"\\mathbb{E}[X] = r/p"}</MathInline> and{" "}
        <MathInline>{"\\operatorname{Var}(X) = r(1-p)/p^2"}</MathInline> — no new derivation needed. With variance
        exceeding its mean, it is the standard model for <em>overdispersed</em> counts (trade arrivals that cluster
        more than Poisson allows).
      </P>
      <H3>Hypergeometric</H3>
      <P>
        Sample <MathInline>{"n"}</MathInline> items <em>without replacement</em> from <MathInline>{"N"}</MathInline>{" "}
        containing <MathInline>{"K"}</MathInline> successes; the successes drawn are <Strong>Hypergeometric</Strong>:
      </P>
      <Math>{"P(X = k) = \\frac{\\binom{K}{k}\\binom{N-K}{n-k}}{\\binom{N}{n}}, \\qquad \\mathbb{E}[X] = n\\,\\frac{K}{N}, \\qquad \\operatorname{Var}(X) = n\\,\\frac{K}{N}\\Big(1 - \\frac{K}{N}\\Big)\\frac{N-n}{N-1}."}</Math>
      <P>
        The mean follows from indicators — each draw is marginally a success with probability{" "}
        <MathInline>{"K/N"}</MathInline> by symmetry, despite the dependence. The variance carries the{" "}
        <Strong>finite-population correction</Strong> <MathInline>{"(N-n)/(N-1)"}</MathInline>: sampling without
        replacement <em>shrinks</em> variance, and as <MathInline>{"N \\to \\infty"}</MathInline> it converges to the
        Binomial. It prices card counting and any &ldquo;pick from a finite universe&rdquo; setup — selecting stocks
        from an index containing <MathInline>{"K"}</MathInline> eventual winners.
      </P>
      <H3>Poisson</H3>
      <P>
        The <Strong>Poisson</Strong><MathInline>{"(\\lambda)"}</MathInline> counts rare events at a constant rate:
      </P>
      <Math>{"P(X = k) = e^{-\\lambda} \\frac{\\lambda^k}{k!}, \\qquad \\mathbb{E}[X] = \\operatorname{Var}(X) = \\lambda, \\qquad M_X(t) = e^{\\lambda(e^t - 1)}."}</Math>
      <Callout kind="tip" title="Proof sketch — Poisson as the limit of Binomials (law of rare events)">
        <P>
          Let <MathInline>{"X_n \\sim \\text{Binomial}(n, \\lambda/n)"}</MathInline>: many trials, tiny success
          probability, mean fixed at <MathInline>{"\\lambda"}</MathInline>. For fixed <MathInline>{"k"}</MathInline>,
        </P>
        <Math>{"P(X_n = k) = \\binom{n}{k}\\Big(\\frac{\\lambda}{n}\\Big)^k \\Big(1 - \\frac{\\lambda}{n}\\Big)^{n-k} = \\underbrace{\\frac{n(n-1)\\cdots(n-k+1)}{n^k}}_{\\to\\, 1} \\cdot \\frac{\\lambda^k}{k!} \\cdot \\underbrace{\\Big(1 - \\frac{\\lambda}{n}\\Big)^{n}}_{\\to\\, e^{-\\lambda}} \\cdot \\underbrace{\\Big(1 - \\frac{\\lambda}{n}\\Big)^{-k}}_{\\to\\, 1} \\;\\longrightarrow\\; e^{-\\lambda}\\frac{\\lambda^k}{k!}. \\;\\blacksquare"}</Math>
        <P>
          The Poisson therefore approximates any &ldquo;many chances, each unlikely&rdquo; count — bond defaults,
          limit-order arrivals, birthday collisions — with error{" "}
          <MathInline>{"O(\\lambda^2/n)"}</MathInline>, excellent whenever <MathInline>{"p \\lesssim 0.05"}</MathInline>.
        </P>
      </Callout>
      <P>
        <Strong>Worked example.</Strong> 200 bonds each default independently with probability 1.5% per year. The count
        is Binomial(200, 0.015) &asymp; Poisson(<MathInline>{"\\lambda = 3"}</MathInline>); at most one default:
      </P>
      <Math>{"P(X \\le 1) \\approx e^{-3}(1 + 3) = 4e^{-3} \\approx 0.199,"}</Math>
      <P>
        versus the exact Binomial answer 0.1963. Poisson counts also <em>add</em>: independent rates sum to a Poisson
        with rate <MathInline>{"\\lambda_1 + \\lambda_2"}</MathInline> (multiply the MGFs) — the superposition property
        of <A href="/probstats/poisson-processes">Poisson processes</A>.
      </P>

      <H2>Continuous distributions</H2>
      <H3>Uniform</H3>
      <P>
        The <Strong>Uniform</Strong><MathInline>{"(a,b)"}</MathInline> has constant density{" "}
        <MathInline>{"1/(b-a)"}</MathInline>, with <MathInline>{"\\mathbb{E}[X] = (a+b)/2"}</MathInline> and{" "}
        <MathInline>{"\\operatorname{Var}(X) = (b-a)^2/12"}</MathInline> (the 12 is worth memorising). Its real
        importance is as the <em>source</em> of all randomness: for any CDF <MathInline>{"F"}</MathInline>,{" "}
        <MathInline>{"F^{-1}(U)"}</MathInline> has distribution <MathInline>{"F"}</MathInline> — the inverse-transform
        method behind every <A href="/tutorials/monte-carlo">Monte-Carlo engine</A> and the probability integral
        transform behind p-values (<A href="/probstats/order-statistics">Order statistics &amp; extremes</A>).
      </P>
      <H3>Exponential</H3>
      <P>
        The <Strong>Exponential</Strong><MathInline>{"(\\lambda)"}</MathInline> is the continuous waiting time — the
        Geometric&rsquo;s limit as steps shrink:
      </P>
      <Math>{"f(x) = \\lambda e^{-\\lambda x}, \\quad x \\ge 0; \\qquad P(X > x) = e^{-\\lambda x}; \\qquad \\mathbb{E}[X] = \\frac{1}{\\lambda}, \\quad \\operatorname{Var}(X) = \\frac{1}{\\lambda^2}."}</Math>
      <Callout kind="tip" title="Proof — memorylessness, and why the Exponential is the only one">
        <P>
          <Strong>Memoryless:</Strong>{" "}
          <MathInline>{"P(X > s+t \\mid X > s) = e^{-\\lambda(s+t)}/e^{-\\lambda s} = e^{-\\lambda t} = P(X > t)."}</MathInline>{" "}
          <Strong>Uniqueness:</Strong> write <MathInline>{"g(t) = P(X > t)"}</MathInline>; memorylessness says{" "}
          <MathInline>{"g(s+t) = g(s)\\,g(t)"}</MathInline>. Then{" "}
          <MathInline>{"g(m/n) = g(1/n)^m = g(1)^{m/n}"}</MathInline> for all rationals by induction, and
          right-continuity of survival functions extends this to all reals:{" "}
          <MathInline>{"g(t) = g(1)^t = e^{-\\lambda t}"}</MathInline> with{" "}
          <MathInline>{"\\lambda = -\\ln g(1) > 0"}</MathInline>. The functional equation has no other monotone
          solution — memorylessness <em>is</em> the exponential. <MathInline>{"\\blacksquare"}</MathInline>
        </P>
      </Callout>
      <P>
        Two facts do heavy interview duty. <Strong>Minimum:</Strong> for independent{" "}
        <MathInline>{"X_i \\sim \\text{Exp}(\\lambda_i)"}</MathInline>,{" "}
        <MathInline>{"P(\\min_i X_i > t) = \\prod_i e^{-\\lambda_i t} = e^{-(\\sum_i \\lambda_i) t}"}</MathInline> —
        the minimum is Exponential with the <em>summed</em> rate. <Strong>Race:</Strong>{" "}
        <MathInline>{"P(X_1 < X_2) = \\lambda_1/(\\lambda_1 + \\lambda_2)"}</MathInline>. Both are solved below.
      </P>
      <H3>Gamma</H3>
      <P>
        Sum <MathInline>{"k"}</MathInline> independent Exponential<MathInline>{"(\\lambda)"}</MathInline> waits and you
        get the <Strong>Gamma</Strong><MathInline>{"(k, \\lambda)"}</MathInline> (the Erlang when{" "}
        <MathInline>{"k"}</MathInline> is an integer):
      </P>
      <Math>{"f(x) = \\frac{\\lambda^k x^{k-1} e^{-\\lambda x}}{\\Gamma(k)}, \\qquad \\mathbb{E}[X] = \\frac{k}{\\lambda}, \\qquad \\operatorname{Var}(X) = \\frac{k}{\\lambda^2},"}</Math>
      <P>
        with moments read off the sum-of-exponentials story by linearity — no integration required. The Gamma is the
        arrival time of the <MathInline>{"k"}</MathInline>-th Poisson event, and the conjugate prior for a Poisson rate
        in <A href="/probstats/bayesian-inference">Bayesian inference</A>.
      </P>
      <H3>Beta</H3>
      <P>
        The <Strong>Beta</Strong><MathInline>{"(\\alpha, \\beta)"}</MathInline> lives on <MathInline>{"[0,1]"}</MathInline>:
      </P>
      <Math>{"f(x) = \\frac{x^{\\alpha-1}(1-x)^{\\beta-1}}{B(\\alpha,\\beta)}, \\qquad \\mathbb{E}[X] = \\frac{\\alpha}{\\alpha+\\beta}, \\qquad \\operatorname{Var}(X) = \\frac{\\alpha\\beta}{(\\alpha+\\beta)^2(\\alpha+\\beta+1)}."}</Math>
      <P>
        Two stories generate it. As an <Strong>order statistic</Strong>: the <MathInline>{"k"}</MathInline>-th smallest
        of <MathInline>{"n"}</MathInline> uniforms is Beta<MathInline>{"(k, n+1-k)"}</MathInline> (derived in{" "}
        <A href="/probstats/order-statistics">Order statistics</A>). As a <Strong>conjugate prior</Strong>: a Beta
        prior on a win probability updated with Binomial data stays Beta — the machinery of{" "}
        <A href="/tutorials/bayesian-methods">Bayesian methods</A> and Thompson sampling in{" "}
        <A href="/tutorials/bandits-and-allocation">bandits &amp; allocation</A>. Beta(1,1) is the Uniform.
      </P>
      <H3>Normal</H3>
      <P>
        The <Strong>Normal</Strong><MathInline>{"(\\mu, \\sigma^2)"}</MathInline> is what averaging manufactures — by
        the <A href="/probstats/lln-and-clt">CLT</A>, the universal attractor of sums:
      </P>
      <Math>{"f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} \\exp\\Big(-\\frac{(x-\\mu)^2}{2\\sigma^2}\\Big)."}</Math>
      <Callout kind="tip" title="Derivation — the Normal MGF by completing the square">
        <P>
          For <MathInline>{"Z \\sim \\mathcal{N}(0,1)"}</MathInline>:
        </P>
        <Math>{"M_Z(t) = \\int_{-\\infty}^{\\infty} e^{tz} \\frac{e^{-z^2/2}}{\\sqrt{2\\pi}}\\,dz = e^{t^2/2} \\int_{-\\infty}^{\\infty} \\frac{e^{-(z-t)^2/2}}{\\sqrt{2\\pi}}\\,dz = e^{t^2/2},"}</Math>
        <P>
          since <MathInline>{"tz - z^2/2 = t^2/2 - (z-t)^2/2"}</MathInline> and the shifted normal density integrates
          to 1. For <MathInline>{"X = \\mu + \\sigma Z"}</MathInline>,{" "}
          <MathInline>{"M_X(t) = e^{\\mu t + \\sigma^2 t^2 / 2}"}</MathInline>; differentiate at zero to recover{" "}
          <MathInline>{"\\mathbb{E}[X] = \\mu"}</MathInline>,{" "}
          <MathInline>{"\\mathbb{E}[X^2] = \\mu^2 + \\sigma^2"}</MathInline>. <Strong>Stability</Strong> falls out too:
          MGFs of independent normals multiply into{" "}
          <MathInline>{"e^{(\\mu_1+\\mu_2)t + (\\sigma_1^2+\\sigma_2^2)t^2/2}"}</MathInline> — again a normal MGF, so
          the family is closed under addition, and stability with finite variance essentially{" "}
          <em>characterises</em> the normal. <MathInline>{"\\blacksquare"}</MathInline>
        </P>
      </Callout>
      <P>
        <Strong>Worked example.</Strong> Daily returns modelled as{" "}
        <MathInline>{"\\mathcal{N}(0.0004, 0.01^2)"}</MathInline>: what fraction of days lose more than 2%?
        Standardise: <MathInline>{"z = (-0.02 - 0.0004)/0.01 = -2.04"}</MathInline>, so{" "}
        <MathInline>{"P(R < -2\\%) = \\Phi(-2.04) \\approx 0.021"}</MathInline> — about five days a year. Keep{" "}
        <MathInline>{"\\Phi(1) \\approx 0.8413"}</MathInline>, <MathInline>{"\\Phi(2) \\approx 0.9772"}</MathInline>,{" "}
        <MathInline>{"\\Phi(3) \\approx 0.9987"}</MathInline> (68&ndash;95&ndash;99.7) in working memory.
      </P>
      <H3>Lognormal</H3>
      <P>
        If <MathInline>{"\\ln S \\sim \\mathcal{N}(\\mu, \\sigma^2)"}</MathInline> then <MathInline>{"S"}</MathInline>{" "}
        is <Strong>Lognormal</Strong> — positive, right-skewed, the terminal law of GBM in{" "}
        <A href="/tutorials/stochastic-processes">Stochastic processes</A>. Its moments come free from the normal MGF:{" "}
        <MathInline>{"\\mathbb{E}[S^k] = \\mathbb{E}[e^{k \\ln S}] = M_{\\ln S}(k)"}</MathInline>, so
      </P>
      <Math>{"\\mathbb{E}[S] = e^{\\mu + \\sigma^2/2}, \\qquad \\operatorname{median}(S) = e^{\\mu}, \\qquad \\operatorname{Var}(S) = e^{2\\mu + \\sigma^2}\\big(e^{\\sigma^2} - 1\\big)."}</Math>
      <P>
        The mean sits <em>above</em> the median by the factor <MathInline>{"e^{\\sigma^2/2}"}</MathInline>: a thin tail
        of huge outcomes drags the average up while the typical outcome lags. That wedge is{" "}
        <A href="/tutorials/returns-and-compounding">volatility drag</A> in distributional form — Problem 5 below.
      </P>
      <H3>Student-t</H3>
      <P>
        The <Strong>Student-t</Strong> with <MathInline>{"\\nu"}</MathInline> degrees of freedom is born as a ratio:
      </P>
      <Math>{"T = \\frac{Z}{\\sqrt{V/\\nu}}, \\qquad Z \\sim \\mathcal{N}(0,1), \\quad V \\sim \\chi^2_\\nu \\text{ independent}."}</Math>
      <P>
        Dividing by a scale estimate that is occasionally small fattens the tails: the density decays polynomially,
        like <MathInline>{"|t|^{-(\\nu+1)}"}</MathInline>, not exponentially. Moments exist only up to order{" "}
        <MathInline>{"\\nu - 1"}</MathInline>: the variance is <MathInline>{"\\nu/(\\nu-2)"}</MathInline> for{" "}
        <MathInline>{"\\nu > 2"}</MathInline> and <em>infinite</em> at <MathInline>{"\\nu = 2"}</MathInline>; at{" "}
        <MathInline>{"\\nu = 1"}</MathInline> (the Cauchy) even the mean fails. As{" "}
        <MathInline>{"\\nu \\to \\infty"}</MathInline> the t becomes the normal. Daily equity returns fit a t with{" "}
        <MathInline>{"\\nu \\approx 3"}</MathInline>&ndash;<MathInline>{"5"}</MathInline> far better than a normal —
        the fact driving the fat-tail warnings throughout the applied course.
      </P>
      <ChartFigure
        name="tut/normal_vs_fat"
        alt="A normal density overlaid with a fat-tailed Student-t density on a log scale, showing the t's tails sitting far above the normal's"
        caption="Normal vs Student-t tails. On the log scale the normal plunges quadratically while the t decays polynomially: events the Gaussian calls once-in-a-universe are routine under the t. Return data votes for the t."
      />
      <H3>Chi-square and F</H3>
      <P>
        The <Strong>Chi-square</Strong> <MathInline>{"\\chi^2_k = Z_1^2 + \\cdots + Z_k^2"}</MathInline> (squared
        standard normals) is Gamma<MathInline>{"(k/2, 1/2)"}</MathInline>, with{" "}
        <MathInline>{"\\mathbb{E}[\\chi^2_k] = k"}</MathInline> (each{" "}
        <MathInline>{"\\mathbb{E}[Z_i^2] = 1"}</MathInline>) and{" "}
        <MathInline>{"\\operatorname{Var}(\\chi^2_k) = 2k"}</MathInline> (each square contributes{" "}
        <MathInline>{"\\mathbb{E}[Z^4] - 1 = 2"}</MathInline>); it is the sampling distribution of the sample variance
        under normality. The <Strong>F distribution</Strong>{" "}
        <MathInline>{"F = (\\chi^2_{d_1}/d_1)/(\\chi^2_{d_2}/d_2)"}</MathInline> compares variances — the testing
        distribution of <A href="/probstats/hypothesis-testing">Hypothesis tests</A> and{" "}
        <A href="/probstats/regression-inference">Regression &amp; Gauss-Markov</A>; note{" "}
        <MathInline>{"t_\\nu^2 = F_{1,\\nu}"}</MathInline>.
      </P>
      <H3>Pareto and power laws</H3>
      <P>
        The <Strong>Pareto</Strong><MathInline>{"(\\alpha, x_m)"}</MathInline> has survival function{" "}
        <MathInline>{"P(X > x) = (x_m/x)^{\\alpha}"}</MathInline>, a pure power law. The{" "}
        <MathInline>{"k"}</MathInline>-th moment:
      </P>
      <Math>{"\\mathbb{E}[X^k] = \\int_{x_m}^{\\infty} x^k \\, \\alpha x_m^{\\alpha} x^{-\\alpha - 1}\\,dx \\;\\propto\\; \\int_{x_m}^{\\infty} x^{k - \\alpha - 1}\\,dx, \\quad \\text{finite} \\iff k < \\alpha."}</Math>
      <P>
        Moments simply <em>stop existing</em> above the tail index: <MathInline>{"\\alpha = 1.5"}</MathInline> gives a
        mean but infinite variance — sample averages converge, sample variances never settle, and the CLT fails (see{" "}
        <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>). Tail indices around 3&ndash;4 for equity returns and near
        1 for wealth are why <A href="/tutorials/extreme-value-theory">extreme value theory</A> exists: the largest
        observation in a power-law sample is the same order as the <em>sum</em>.
      </P>

      <H2>The relationship map</H2>
      <P>
        The zoo is a family tree, and interviewers love asking you to walk its edges. Bernoulli trials aggregate into
        the Binomial; waiting inside the same trials gives the Geometric and Negative binomial; removing replacement
        gives the Hypergeometric. Push <MathInline>{"n \\to \\infty"}</MathInline> with <MathInline>{"np"}</MathInline>{" "}
        fixed and the Binomial becomes the Poisson; let time flow continuously and the Geometric becomes the
        Exponential, whose sums are Gamma, whose event counts are Poisson — the two faces of the{" "}
        <A href="/probstats/poisson-processes">Poisson process</A>. Every finite-variance sum drifts to the Normal;
        exponentiating gives the Lognormal; squared normals sum to the Chi-square; a normal over a chi-square&rsquo;s
        root is the Student-t; two chi-squares in ratio give the F. Uniform order statistics are Betas, and Beta(1,1)
        closes the loop.
      </P>
      <ChartFigure
        name="ps/distribution_map"
        alt="A directed graph connecting the named distributions: Bernoulli to Binomial to Poisson and Normal, Geometric to Exponential to Gamma, normals to Chi-square, Student-t and F, uniforms to Beta"
        caption="The family tree. Arrows are limits (Binomial to Poisson, everything to Normal), sums (Exponential to Gamma, squared normals to Chi-square), and transformations (Normal to Lognormal, ratios to t and F). Knowing the edges means never re-deriving from scratch."
      />

      <H2>The zoo at a glance</H2>
      <Table
        head={["Distribution", "Support", "Mean", "Variance", "Shows up as"]}
        rows={[
          ["Bernoulli(p)", "{0, 1}", <MathInline key="a1">{"p"}</MathInline>, <MathInline key="a2">{"p(1-p)"}</MathInline>, "one trade: win or lose"],
          ["Binomial(n, p)", "0..n", <MathInline key="b1">{"np"}</MathInline>, <MathInline key="b2">{"np(1-p)"}</MathInline>, "wins in n trades; binomial tree"],
          ["Geometric(p)", "1, 2, ...", <MathInline key="c1">{"1/p"}</MathInline>, <MathInline key="c2">{"(1-p)/p^2"}</MathInline>, "trades until first win; streaks"],
          ["Neg. binomial(r, p)", "r, r+1, ...", <MathInline key="d1">{"r/p"}</MathInline>, <MathInline key="d2">{"r(1-p)/p^2"}</MathInline>, "overdispersed counts"],
          ["Hypergeometric", "0..n", <MathInline key="e1">{"nK/N"}</MathInline>, "binomial × FPC", "sampling w/o replacement"],
          ["Poisson(λ)", "0, 1, ...", <MathInline key="f1">{"\\lambda"}</MathInline>, <MathInline key="f2">{"\\lambda"}</MathInline>, "order arrivals, jumps, defaults"],
          ["Uniform(a, b)", "[a, b]", <MathInline key="g1">{"(a+b)/2"}</MathInline>, <MathInline key="g2">{"(b-a)^2/12"}</MathInline>, "source of all simulation"],
          ["Exponential(λ)", "[0, ∞)", <MathInline key="h1">{"1/\\lambda"}</MathInline>, <MathInline key="h2">{"1/\\lambda^2"}</MathInline>, "time to next order / jump"],
          ["Gamma(k, λ)", "[0, ∞)", <MathInline key="i1">{"k/\\lambda"}</MathInline>, <MathInline key="i2">{"k/\\lambda^2"}</MathInline>, "time to k-th arrival"],
          ["Beta(α, β)", "[0, 1]", <MathInline key="j1">{"\\alpha/(\\alpha+\\beta)"}</MathInline>, "see text", "win-rate posterior; order stats"],
          ["Normal(μ, σ²)", "ℝ", <MathInline key="k1">{"\\mu"}</MathInline>, <MathInline key="k2">{"\\sigma^2"}</MathInline>, "CLT limit of everything"],
          ["Lognormal(μ, σ²)", "(0, ∞)", <MathInline key="l1">{"e^{\\mu+\\sigma^2/2}"}</MathInline>, "see text", "prices under GBM"],
          ["Student-t(ν)", "ℝ", <MathInline key="m1">{"0 \\; (\\nu > 1)"}</MathInline>, <MathInline key="m2">{"\\nu/(\\nu-2)"}</MathInline>, "daily returns (ν ≈ 3–5)"],
          ["Chi-square(k)", "[0, ∞)", <MathInline key="n1">{"k"}</MathInline>, <MathInline key="n2">{"2k"}</MathInline>, "sample variance under normality"],
          ["F(d₁, d₂)", "[0, ∞)", <MathInline key="o1">{"d_2/(d_2-2)"}</MathInline>, "see text", "variance ratios, regression F-tests"],
          ["Pareto(α)", "[xₘ, ∞)", <MathInline key="p1">{"\\tfrac{\\alpha x_m}{\\alpha-1} \\; (\\alpha > 1)"}</MathInline>, "∞ if α ≤ 2", "tail risk, wealth, drawdowns"],
        ]}
      />

      <P>
        A seeded simulation confirms three headline claims — the Poisson limit, the summed-rate minimum of
        exponentials, and the Lognormal mean/median split:
      </P>
      <CodeBlock
        filename="zoo_checks.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
n_sims = 200_000

# 1) Binomial(200, 0.015) vs Poisson(3): P(X <= 1)
binom = rng.binomial(200, 0.015, n_sims)
pois = rng.poisson(3.0, n_sims)
print((binom <= 1).mean(), (pois <= 1).mean())   # 0.1961  0.1990  (exact: 0.1963, 0.1991)

# 2) min of Exp(1), Exp(2), Exp(3)  ~  Exp(6); P(the Exp(3) clock wins) = 3/6
e = rng.exponential(1.0 / np.array([1.0, 2.0, 3.0]), size=(n_sims, 3))
print(e.min(axis=1).mean(), (e.argmin(axis=1) == 2).mean())   # ~0.1667 (=1/6), ~0.500

# 3) Lognormal mu=0, sigma=0.8: mean e^{0.32}=1.377 vs median e^0=1
s = rng.lognormal(0.0, 0.8, n_sims)
print(s.mean(), np.median(s))   # ~1.377, ~1.000 — the mean/median wedge is real`}
      />

      <Callout kind="note" title="Quant lens — the zoo is a menu of nulls">
        Every distribution here is a null hypothesis a desk actually uses. Trade wins: Binomial — a 7-loss streak in
        100 trades at a 55% win rate is <em>expected</em>, not a broken strategy. Order arrivals and jumps: Poisson —
        clustering beyond Poisson variance is signal, not noise. Prices: Lognormal — the median path lags the mean by{" "}
        <MathInline>{"e^{\\sigma^2/2}"}</MathInline>. Returns: Student-t — a &ldquo;6-sigma&rdquo; day is a parameter
        error, not a market miracle. Choosing the wrong animal is the most common silent modelling error in
        backtesting; the <A href="/tutorials/why-backtests-lie">gauntlet</A> exists to catch it.
      </Callout>

      <H2>Interview problems</H2>
      <Callout kind="note" title="Problem 1 — Minimum of exponentials">
        <P>
          Three servers fail after independent Exponential times with rates 1, 2, and 3 per year. What is the law of
          the time to first failure, and the probability the rate-3 server fails first?
        </P>
        <P>
          <Strong>Solution.</Strong> Survival functions multiply for a minimum of independent variables:
        </P>
        <Math>{"P(\\min > t) = e^{-t} \\cdot e^{-2t} \\cdot e^{-3t} = e^{-6t} \\;\\Longrightarrow\\; \\min \\sim \\text{Exp}(6), \\quad \\mathbb{E}[\\min] = \\tfrac{1}{6} \\text{ year}."}</Math>
        <P>
          For the race, each clock wins in proportion to its rate:{" "}
          <MathInline>{"P(\\text{rate-3 first}) = 3/(1+2+3) = 1/2"}</MathInline>, from{" "}
          <MathInline>{"P(X_1 < X_2) = \\int_0^\\infty \\lambda_1 e^{-\\lambda_1 t} e^{-\\lambda_2 t} dt = \\lambda_1/(\\lambda_1+\\lambda_2)"}</MathInline>{" "}
          with clocks 1 and 2 grouped into one Exp(3) competitor. The encore: after the first failure, memorylessness
          restarts the survivors fresh.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — Sum and conditional of Poissons">
        <P>
          Buy orders arrive Poisson(2) per second and sell orders Poisson(3), independently. What is the distribution
          of total orders per second? Given exactly 10 orders arrived, how many were buys?
        </P>
        <P>
          <Strong>Solution.</Strong> MGFs multiply:{" "}
          <MathInline>{"e^{2(e^t-1)} \\cdot e^{3(e^t-1)} = e^{5(e^t-1)}"}</MathInline>, so the total is Poisson(5). For
          the conditional, compute directly with <MathInline>{"B \\sim \\text{Poi}(2)"}</MathInline>,{" "}
          <MathInline>{"S \\sim \\text{Poi}(3)"}</MathInline>:
        </P>
        <Math>{"P(B = k \\mid B + S = 10) = \\frac{e^{-2}\\frac{2^k}{k!} \\cdot e^{-3}\\frac{3^{10-k}}{(10-k)!}}{e^{-5}\\frac{5^{10}}{10!}} = \\binom{10}{k}\\Big(\\frac{2}{5}\\Big)^k\\Big(\\frac{3}{5}\\Big)^{10-k}."}</Math>
        <P>
          Binomial(10, 2/5) — given the total, each arrival is independently a buy with probability{" "}
          <MathInline>{"\\lambda_B/(\\lambda_B + \\lambda_S)"}</MathInline>: the splitting/thinning duality, the
          workhorse of <A href="/probstats/poisson-processes">Poisson processes</A>.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — Normal conditional probability">
        <P>
          A stock&rsquo;s annual return is <MathInline>{"\\mathcal{N}(8\\%, 20\\%^2)"}</MathInline>. Given the year is
          positive, what is the probability it exceeds 20%?
        </P>
        <P>
          <Strong>Solution.</Strong> Standardise:{" "}
          <MathInline>{"P(R > 0) = \\Phi(0.4) \\approx 0.6554"}</MathInline>,{" "}
          <MathInline>{"P(R > 0.20) = 1 - \\Phi(0.6) \\approx 0.2743"}</MathInline>. Since{" "}
          <MathInline>{"\\{R > 0.20\\} \\subset \\{R > 0\\}"}</MathInline>,
        </P>
        <Math>{"P(R > 0.20 \\mid R > 0) = \\frac{P(R > 0.20)}{P(R > 0)} \\approx \\frac{0.2743}{0.6554} \\approx 0.42."}</Math>
        <P>
          The trap is reaching for a joint density — nested events need only a ratio. A common follow-up is the
          truncated mean via the inverse Mills ratio:{" "}
          <MathInline>{"\\mathbb{E}[R \\mid R > 0] = \\mu + \\sigma\\,\\varphi(z_0)/\\Phi(-z_0) \\approx 19.2\\%"}</MathInline>{" "}
          with <MathInline>{"z_0 = -\\mu/\\sigma = -0.4"}</MathInline>.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — Which distribution models it?">
        <P>
          Rapid-fire: (a) days until your strategy&rsquo;s first losing day; (b) defaults this year in a book of 500
          loans; (c) a stock price in one year under constant vol; (d) the largest of 20 independent uniform bids;
          (e) daily P&amp;L of a strategy with occasional violent losses.
        </P>
        <P>
          <Strong>Solution.</Strong> (a) Geometric — memorylessness says a winning streak does not make a loss
          &ldquo;due&rdquo;. (b) Binomial(500, <MathInline>{"p"}</MathInline>), collapsing to Poisson(
          <MathInline>{"500p"}</MathInline>) — the law of rare events. (c) Lognormal — GBM exponentiates a normal.
          (d) Beta: the max of 20 uniforms is Beta(20, 1) with <MathInline>{"\\mathbb{E} = 20/21"}</MathInline>.
          (e) Student-t with low <MathInline>{"\\nu"}</MathInline> — polynomial tails, finite mean. The grading key is
          the <em>mechanism</em>: trials, rare counts, multiplicative growth, order statistics, fat tails.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — Lognormal mean vs median (the vol-drag trap)">
        <P>
          Log returns are <MathInline>{"\\mathcal{N}(0, 0.8^2)"}</MathInline>, so the price relative is{" "}
          <MathInline>{"S = e^X"}</MathInline> with{" "}
          <MathInline>{"\\mathbb{E}[S] = e^{0.32} \\approx 1.377"}</MathInline> — up 38%. Should a holder expect to
          make money?
        </P>
        <P>
          <Strong>Solution.</Strong> No — the <em>median</em> outcome is <MathInline>{"e^0 = 1"}</MathInline>: half of
          all paths finish flat or down, despite a +38% mean. The wedge is Jensen&rsquo;s inequality on the convex map{" "}
          <MathInline>{"x \\mapsto e^x"}</MathInline>:
        </P>
        <Math>{"\\mathbb{E}[e^X] = e^{\\mu + \\sigma^2/2} > e^{\\mu} = e^{\\operatorname{median}(X)} = \\operatorname{median}(e^X),"}</Math>
        <P>
          using that the median commutes with monotone maps while the mean does not: a few explosive paths carry the
          entire mean. This is volatility drag in distributional form — the median compound outcome grows at{" "}
          <MathInline>{"\\mu - \\sigma^2/2"}</MathInline> in GBM terms, so headline expected returns on high-variance
          assets overstate what the median holder gets. The inequality machinery arrives in{" "}
          <A href="/probstats/inequalities-and-bounds">Inequalities &amp; tail bounds</A>.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> portfolios live and die by how variables move <em>together</em> — joint densities,
        correlation, the bivariate normal, and conditional expectation as the best predictor.{" "}
        <A href="/probstats/joint-distributions">Joint distributions &amp; correlation</A>.
      </P>
    </>
  );
}
