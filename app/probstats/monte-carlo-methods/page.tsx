import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Simulation & Monte Carlo" };

export default function Page() {
  return (
    <>
      <H1>Simulation &amp; Monte Carlo</H1>
      <Lead>
        When an expectation has no closed form — a path-dependent option, a drawdown distribution, a posterior — you
        estimate it by sampling. Monte Carlo turns every integral into an average, and the entire subject reduces to two
        questions: <em>how do I draw from the distribution I need?</em> and <em>how do I shrink the variance of the
        average?</em> This chapter derives the estimator and its <MathInline>{"1/\\sqrt{n}"}</MathInline> error law, builds
        the classic sampling algorithms (inverse transform, acceptance&ndash;rejection, Box&ndash;Muller, Cholesky), and
        ends with importance sampling — the tool that makes rare-event probabilities computable.
      </Lead>

      <Callout kind="tip" title="Intuition — integration by gambling">
        <P>
          Any expectation is an integral, and any integral over a probability density is an expectation. If you can draw
          samples <MathInline>{"X_1, \\dots, X_n"}</MathInline> from the density, the law of large numbers (
          <A href="/probstats/lln-and-clt">chapter 7</A>) guarantees the sample average of{" "}
          <MathInline>{"g(X_i)"}</MathInline> converges to <MathInline>{"\\mathbb{E}[g(X)]"}</MathInline>, and the CLT
          tells you exactly how fast. The magic is what the error rate does <em>not</em> depend on: the dimension of the
          integral. A 100-dimensional basket-option price converges at the same <MathInline>{"1/\\sqrt{n}"}</MathInline>{" "}
          rate as a one-dimensional one — which is why Monte Carlo owns high-dimensional finance while quadrature grids
          die of the curse of dimensionality.
        </P>
      </Callout>

      <H2>The Monte Carlo estimator and its error</H2>
      <P>
        Suppose you want <MathInline>{"\\theta = \\mathbb{E}[g(X)]"}</MathInline> and can simulate iid copies of{" "}
        <MathInline>{"X"}</MathInline>. The <Strong>Monte Carlo estimator</Strong> is the plain average
      </P>
      <Math>{"\\hat\\theta_n = \\frac{1}{n} \\sum_{i=1}^n g(X_i), \\qquad \\mathbb{E}[\\hat\\theta_n] = \\theta \\text{ (unbiased)}."}</Math>
      <Callout kind="tip" title="Proof — the standard error and the 1/√n law">
        <P>
          By independence, variances add:{" "}
          <MathInline>{"\\operatorname{Var}(\\hat\\theta_n) = \\tfrac{1}{n^2} \\sum_i \\operatorname{Var}(g(X_i)) = \\sigma_g^2 / n"}</MathInline>{" "}
          where <MathInline>{"\\sigma_g^2 = \\operatorname{Var}(g(X))"}</MathInline>. So the root-mean-square error is
        </P>
        <Math>{"\\operatorname{se}(\\hat\\theta_n) = \\frac{\\sigma_g}{\\sqrt{n}},"}</Math>
        <P>
          and by the CLT, <MathInline>{"\\hat\\theta_n \\approx \\mathcal{N}(\\theta, \\sigma_g^2/n)"}</MathInline> for
          large <MathInline>{"n"}</MathInline>, giving the reportable interval{" "}
          <MathInline>{"\\hat\\theta_n \\pm 1.96\\, \\hat\\sigma_g/\\sqrt{n}"}</MathInline> with{" "}
          <MathInline>{"\\hat\\sigma_g"}</MathInline> the sample standard deviation of the{" "}
          <MathInline>{"g(X_i)"}</MathInline>. Nothing in the derivation mentioned the dimension of{" "}
          <MathInline>{"X"}</MathInline> — only the variance of the <em>scalar</em>{" "}
          <MathInline>{"g(X)"}</MathInline> matters. The price of the square root: one more decimal digit of accuracy
          costs <MathInline>{"100\\times"}</MathInline> the samples. Every variance-reduction technique below exists to
          shrink <MathInline>{"\\sigma_g"}</MathInline> instead of growing <MathInline>{"n"}</MathInline>.
        </P>
      </Callout>
      <P>
        <Strong>Worked example — estimating <MathInline>{"\\pi"}</MathInline>.</Strong> Throw uniform points on the unit
        square; <MathInline>{"g(X) = \\mathbf{1}\\{x^2 + y^2 \\le 1\\}"}</MathInline> has mean{" "}
        <MathInline>{"p = \\pi/4 \\approx 0.7854"}</MathInline>, a Bernoulli with variance{" "}
        <MathInline>{"p(1-p) \\approx 0.1685"}</MathInline>. The estimator{" "}
        <MathInline>{"\\hat\\pi = 4\\bar{g}"}</MathInline> therefore has standard error{" "}
        <MathInline>{"4\\sqrt{0.1685/n} \\approx 1.642/\\sqrt{n}"}</MathInline>. With{" "}
        <MathInline>{"n = 10^6"}</MathInline> darts: se <MathInline>{"\\approx 0.00164"}</MathInline> — you get{" "}
        <MathInline>{"\\pi \\approx 3.14"}</MathInline> reliably, but the fourth digit is already a coin flip. To pin
        down <MathInline>{"3.14159"}</MathInline> (se <MathInline>{"\\approx 5 \\times 10^{-6}"}</MathInline>) you would
        need <MathInline>{"n \\approx (1.642/5\\times 10^{-6})^2 \\approx 10^{11}"}</MathInline> darts. Monte Carlo is a
        blunt instrument for precision — and a scalpel for dimension.
      </P>
      <Callout kind="note" title="Quant lens — the backtest is a Monte Carlo estimate">
        A backtest average of <MathInline>{"n"}</MathInline> trade returns <em>is</em>{" "}
        <MathInline>{"\\hat\\theta_n"}</MathInline> with <MathInline>{"g = "}</MathInline> P&amp;L per trade — same
        estimator, same <MathInline>{"\\sigma/\\sqrt{n}"}</MathInline> error bar, except the market hands you one sample
        path and you cannot rerun it. Simulation restores the ability to rerun: resample the trades (
        <A href="/probstats/resampling-and-bootstrap">bootstrap</A>) or simulate the price process (
        <A href="/tutorials/simulating-markets">simulating markets</A>) and the distribution of Sharpe, drawdown, and
        ruin becomes an ordinary Monte Carlo computation. That is the entire logic of{" "}
        <A href="/tutorials/monte-carlo">the applied Monte Carlo chapter</A>.
      </Callout>

      <H2>Inverse transform sampling</H2>
      <P>
        Every sampler starts from uniforms — that is what a random number generator emits. The{" "}
        <Strong>inverse transform method</Strong> converts them into any distribution with a computable quantile
        function: if <MathInline>{"U \\sim \\text{Unif}(0,1)"}</MathInline> and{" "}
        <MathInline>{"F"}</MathInline> is a CDF with generalised inverse{" "}
        <MathInline>{"F^{-1}(u) = \\inf\\{x : F(x) \\ge u\\}"}</MathInline>, then{" "}
        <MathInline>{"X = F^{-1}(U)"}</MathInline> has CDF <MathInline>{"F"}</MathInline>.
      </P>
      <Callout kind="tip" title="Proof — via the probability integral transform">
        <P>
          For any <MathInline>{"x"}</MathInline>, the event <MathInline>{"\\{F^{-1}(U) \\le x\\}"}</MathInline> is
          exactly <MathInline>{"\\{U \\le F(x)\\}"}</MathInline>: if <MathInline>{"u \\le F(x)"}</MathInline> then{" "}
          <MathInline>{"x"}</MathInline> is in the set whose infimum defines{" "}
          <MathInline>{"F^{-1}(u)"}</MathInline>, so <MathInline>{"F^{-1}(u) \\le x"}</MathInline>; conversely{" "}
          <MathInline>{"F^{-1}(u) \\le x"}</MathInline> implies <MathInline>{"F(x) \\ge u"}</MathInline> by right-continuity
          and monotonicity of <MathInline>{"F"}</MathInline>. Hence
        </P>
        <Math>{"\\mathbb{P}(X \\le x) = \\mathbb{P}(U \\le F(x)) = F(x),"}</Math>
        <P>
          since <MathInline>{"\\mathbb{P}(U \\le u) = u"}</MathInline>. This is the same probability integral transform
          proved in <A href="/probstats/order-statistics">order statistics</A> — there it turned data into uniforms
          (p-values); here it runs in reverse, turning uniforms into data.
        </P>
      </Callout>
      <P>
        <Strong>Worked example — exponential.</Strong> For{" "}
        <MathInline>{"F(x) = 1 - e^{-\\lambda x}"}</MathInline>, solve{" "}
        <MathInline>{"u = 1 - e^{-\\lambda x}"}</MathInline> to get{" "}
        <MathInline>{"x = -\\ln(1-u)/\\lambda"}</MathInline>, and since{" "}
        <MathInline>{"1-U \\sim U"}</MathInline>, the one-liner is{" "}
        <MathInline>{"X = -\\ln(U)/\\lambda"}</MathInline>. Concretely with{" "}
        <MathInline>{"\\lambda = 2"}</MathInline>: <MathInline>{"u = 0.30 \\Rightarrow x = -\\ln(0.70)/2 = 0.178"}</MathInline>;{" "}
        <MathInline>{"u = 0.95 \\Rightarrow x = -\\ln(0.05)/2 = 1.498"}</MathInline>. The method also covers discrete
        distributions (step through cumulative probabilities until they exceed <MathInline>{"u"}</MathInline>) — which
        is the honest answer to the interview staple &ldquo;simulate from an arbitrary CDF.&rdquo;
      </P>
      <ChartFigure
        name="ps/inverse_transform"
        alt="A CDF curve with uniform draws on the vertical axis mapped through the inverse CDF to samples on the horizontal axis, next to the resulting histogram matching the target density"
        caption="Inverse transform sampling: uniform draws on the vertical axis are pushed through the quantile function F^{-1} to the horizontal axis. Dense regions of the target density correspond to steep stretches of F, so equal slices of u land more points there — the histogram of the mapped samples reproduces the target."
      />

      <H2>Acceptance&ndash;rejection</H2>
      <P>
        When <MathInline>{"F^{-1}"}</MathInline> is unavailable but the density <MathInline>{"f"}</MathInline> is
        computable, sample from an easy <Strong>proposal</Strong> density <MathInline>{"h"}</MathInline> dominating{" "}
        <MathInline>{"f"}</MathInline>: choose <MathInline>{"M"}</MathInline> with{" "}
        <MathInline>{"f(x) \\le M h(x)"}</MathInline> for all <MathInline>{"x"}</MathInline>, then repeat: draw{" "}
        <MathInline>{"Y \\sim h"}</MathInline> and <MathInline>{"U \\sim \\text{Unif}(0,1)"}</MathInline>, and{" "}
        <Strong>accept</Strong> <MathInline>{"Y"}</MathInline> if{" "}
        <MathInline>{"U \\le f(Y) / (M h(Y))"}</MathInline>.
      </P>
      <Callout kind="tip" title="Proof sketch — accepted draws have density f, and efficiency is 1/M">
        <P>
          The joint chance of proposing near <MathInline>{"x"}</MathInline> <em>and</em> accepting is{" "}
          <MathInline>{"h(x)\\,dx \\cdot \\tfrac{f(x)}{M h(x)} = \\tfrac{f(x)}{M}\\,dx"}</MathInline>. Integrating over{" "}
          <MathInline>{"x"}</MathInline>, the overall acceptance probability is{" "}
          <MathInline>{"\\int f/M = 1/M"}</MathInline>. By Bayes, the density of <MathInline>{"Y"}</MathInline>{" "}
          <em>given acceptance</em> is
        </P>
        <Math>{"\\frac{f(x)/M}{1/M} = f(x)."}</Math>
        <P>
          Exactly the target — and the number of proposals per accepted sample is geometric with mean{" "}
          <MathInline>{"M"}</MathInline>. So the whole game is finding a proposal that hugs{" "}
          <MathInline>{"f"}</MathInline> tightly: <MathInline>{"M"}</MathInline> close to 1 means almost nothing is
          wasted. <Strong>Worked numbers:</Strong> to sample{" "}
          <MathInline>{"\\text{Beta}(2,2)"}</MathInline>, <MathInline>{"f(x) = 6x(1-x)"}</MathInline>, from a uniform
          proposal <MathInline>{"h = 1"}</MathInline>: the max of <MathInline>{"f"}</MathInline> is{" "}
          <MathInline>{"6 \\cdot \\tfrac12 \\cdot \\tfrac12 = 1.5"}</MathInline>, so{" "}
          <MathInline>{"M = 1.5"}</MathInline> and you accept <MathInline>{"1/1.5 = 66.7\\%"}</MathInline> of proposals
          — three draws for every two samples. In high dimensions <MathInline>{"M"}</MathInline> typically blows up
          exponentially, which is why rejection is a low-dimensional tool.
        </P>
      </Callout>

      <H2>Box&ndash;Muller and Cholesky: manufacturing normals</H2>
      <P>
        The normal CDF has no closed-form inverse, so normals get their own trick.{" "}
        <Strong>Box&ndash;Muller</Strong>: from two independent uniforms{" "}
        <MathInline>{"U_1, U_2"}</MathInline>,
      </P>
      <Math>{"Z_1 = \\sqrt{-2\\ln U_1}\\,\\cos(2\\pi U_2), \\qquad Z_2 = \\sqrt{-2\\ln U_1}\\,\\sin(2\\pi U_2)"}</Math>
      <P>are independent standard normals.</P>
      <Callout kind="tip" title="Proof sketch — Box–Muller via polar coordinates">
        <P>
          Write a standard normal pair in polar form, <MathInline>{"(Z_1, Z_2) = (R\\cos\\Theta, R\\sin\\Theta)"}</MathInline>.
          The joint density{" "}
          <MathInline>{"\\tfrac{1}{2\\pi} e^{-(z_1^2+z_2^2)/2}"}</MathInline> is rotationally symmetric, so{" "}
          <MathInline>{"\\Theta \\sim \\text{Unif}(0, 2\\pi)"}</MathInline> independently of{" "}
          <MathInline>{"R"}</MathInline>, and the squared radius satisfies
        </P>
        <Math>{"\\mathbb{P}(R^2 > r) = e^{-r/2} \\quad\\Longrightarrow\\quad R^2 \\sim \\text{Exponential}(1/2),"}</Math>
        <P>
          (the chi-square with 2 df from <A href="/probstats/common-distributions">the distribution zoo</A>). Both
          ingredients are inverse-transform-easy: <MathInline>{"R^2 = -2\\ln U_1"}</MathInline> and{" "}
          <MathInline>{"\\Theta = 2\\pi U_2"}</MathInline>. Substituting back gives the formulas. Note the trap this
          exposes: to get a uniform point on a <em>circle</em>, take{" "}
          <MathInline>{"(\\cos\\Theta, \\sin\\Theta)"}</MathInline> — but a uniform point in a <em>disk</em> needs{" "}
          <MathInline>{"R = \\sqrt{U}"}</MathInline>, not <MathInline>{"R = U"}</MathInline>, because area grows like{" "}
          <MathInline>{"r^2"}</MathInline>.
        </P>
      </Callout>
      <P>
        <Strong>Correlated normals via Cholesky.</Strong> Portfolios need normals with a prescribed covariance{" "}
        <MathInline>{"\\Sigma"}</MathInline>. Factor <MathInline>{"\\Sigma = L L^\\top"}</MathInline> (lower-triangular{" "}
        <MathInline>{"L"}</MathInline>, which exists because covariance matrices are PSD — see{" "}
        <A href="/probstats/joint-distributions">joint distributions</A>) and set{" "}
        <MathInline>{"X = LZ"}</MathInline> for iid standard normals <MathInline>{"Z"}</MathInline>. Then{" "}
        <MathInline>{"\\operatorname{Cov}(X) = L\\,\\mathbb{E}[ZZ^\\top]\\,L^\\top = LL^\\top = \\Sigma"}</MathInline>,
        and <MathInline>{"X"}</MathInline> is normal because linear combinations of normals are normal. In the{" "}
        <MathInline>{"2\\times 2"}</MathInline> correlation case the factorisation is worth memorising: solving
      </P>
      <Math>{"\\begin{pmatrix} 1 & \\rho \\\\ \\rho & 1 \\end{pmatrix} = \\begin{pmatrix} \\ell_{11} & 0 \\\\ \\ell_{21} & \\ell_{22} \\end{pmatrix} \\begin{pmatrix} \\ell_{11} & \\ell_{21} \\\\ 0 & \\ell_{22} \\end{pmatrix} \\;\\Longrightarrow\\; X_1 = Z_1, \\quad X_2 = \\rho Z_1 + \\sqrt{1 - \\rho^2}\\, Z_2."}</Math>
      <P>
        Check it: <MathInline>{"\\operatorname{Var}(X_2) = \\rho^2 + (1-\\rho^2) = 1"}</MathInline> and{" "}
        <MathInline>{"\\operatorname{Cov}(X_1, X_2) = \\rho"}</MathInline>. With{" "}
        <MathInline>{"\\rho = 0.6"}</MathInline>: <MathInline>{"X_2 = 0.6\\,Z_1 + 0.8\\,Z_2"}</MathInline> — the{" "}
        <MathInline>{"3\\text{-}4\\text{-}5"}</MathInline> triangle of correlated simulation. This one line is the seed
        of every correlated-asset simulator, and the regression-line structure it encodes is exactly the bivariate-normal
        conditional expectation derived in <A href="/probstats/joint-distributions">chapter 5</A>.
      </P>

      <H2>Importance sampling: buying variance with bias-free money</H2>
      <P>
        The naive estimator fails exactly where finance cares most: rare events. To estimate{" "}
        <MathInline>{"\\theta = \\mathbb{P}(Z > 4) \\approx 3.17 \\times 10^{-5}"}</MathInline> for{" "}
        <MathInline>{"Z \\sim \\mathcal{N}(0,1)"}</MathInline>, naive sampling waits ~31,600 draws per hit.{" "}
        <Strong>Importance sampling</Strong> samples where the action is and reweights. For any proposal density{" "}
        <MathInline>{"q"}</MathInline> that is positive wherever <MathInline>{"f g \\ne 0"}</MathInline>,
      </P>
      <Math>{"\\theta = \\int g(x) f(x)\\,dx = \\int g(x) \\frac{f(x)}{q(x)}\\, q(x)\\,dx = \\mathbb{E}_{q}\\!\\left[ g(Y) \\frac{f(Y)}{q(Y)} \\right], \\qquad Y \\sim q,"}</Math>
      <P>
        so the weighted average{" "}
        <MathInline>{"\\hat\\theta_{IS} = \\tfrac1n \\sum g(Y_i)\\, w(Y_i)"}</MathInline> with likelihood ratio{" "}
        <MathInline>{"w = f/q"}</MathInline> is <Strong>unbiased</Strong> — that one-line change of measure is the whole
        proof. The art is choosing <MathInline>{"q"}</MathInline> to shrink the variance of{" "}
        <MathInline>{"g \\cdot w"}</MathInline>; the theoretical optimum{" "}
        <MathInline>{"q^* \\propto |g| f"}</MathInline> achieves zero variance for one-signed{" "}
        <MathInline>{"g"}</MathInline> but requires knowing <MathInline>{"\\theta"}</MathInline> — so in practice you
        tilt toward it.
      </P>
      <P>
        <Strong>Worked example — the tail probability, tilted.</Strong> Shift the sampling distribution to{" "}
        <MathInline>{"q = \\mathcal{N}(4, 1)"}</MathInline>, centred on the rare region. The weight is{" "}
        <MathInline>{"w(y) = f(y)/q(y) = e^{-4y + 8}"}</MathInline>, and now roughly half the draws land in{" "}
        <MathInline>{"\\{y > 4\\}"}</MathInline> instead of one in 31,600. The variance collapses by a factor of several
        thousand — the simulation below measures a standard error roughly 80 times smaller, i.e. about{" "}
        <MathInline>{"6{,}500\\times"}</MathInline> fewer paths for the same accuracy. This is how desks compute deep-tail VaR, CVA, and far-out-of-the-money option prices (
        <A href="/tutorials/extreme-value-theory">extreme value theory</A> is the model-based complement).
      </P>
      <ChartFigure
        name="ps/importance_sampling"
        alt="A standard normal density with its far right tail highlighted, a shifted proposal density centred on the tail, and a comparison of estimator error bars showing the importance sampling estimate far tighter than the naive one"
        caption="Importance sampling for P(Z > 4). The naive sampler (left density) almost never visits the tail; the tilted proposal (shifted density) lands half its draws there, and the likelihood-ratio weights e^{-4y+8} undo the tilt exactly. Same unbiased target, orders of magnitude less variance."
      />
      <Callout kind="warn" title="The wrong-proposal danger — weights with infinite variance">
        Unbiasedness holds for <em>any</em> valid proposal; efficiency does not. If <MathInline>{"q"}</MathInline> has
        thinner tails than <MathInline>{"f"}</MathInline>, the weight <MathInline>{"f/q"}</MathInline> explodes on rare
        draws: the estimator stays unbiased but its variance can be infinite — the average looks stable for thousands of
        draws, then one astronomical weight rewrites it. Symptom: a handful of samples carry almost all the total weight
        (tiny effective sample size). Rule: the proposal must dominate the target in the tails — tilt with{" "}
        <em>fatter or shifted</em> tails, never thinner. This is the simulation-side twin of the fat-tail traps in{" "}
        <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>.
      </Callout>
      <CodeBlock
        filename="mc_tail_probability.py"
        code={`import math
import numpy as np

rng = np.random.default_rng(11)
n = 100_000
truth = 0.5 * math.erfc(4.0 / math.sqrt(2))   # P(Z > 4) = 3.167e-05

# Naive Monte Carlo: indicator of a rare event
z = rng.standard_normal(n)
naive = (z > 4.0).astype(float)

# Importance sampling: draw from N(4, 1), reweight by f/q = exp(-4y + 8)
y = rng.standard_normal(n) + 4.0
weighted = (y > 4.0) * np.exp(-4.0 * y + 8.0)

for name, s in [("naive", naive), ("importance", weighted)]:
    est, se = s.mean(), s.std(ddof=1) / np.sqrt(n)
    print(f"{name:>10}: {est:.3e} +/- {se:.1e}   (truth {truth:.3e})")
# naive     : 3.00e-05 +/- 1.7e-05  -- error the size of the answer
# importance: 3.17e-05 +/- 2.1e-07  -- ~80x smaller se => ~6,500x fewer paths`}
      />

      <H2>Variance reduction and the wider toolkit</H2>
      <P>
        Importance sampling is one member of a family, all attacking <MathInline>{"\\sigma_g"}</MathInline> rather than{" "}
        <MathInline>{"n"}</MathInline> — the mechanics are developed in{" "}
        <A href="/tutorials/numerical-methods">numerical methods</A>:
      </P>
      <Ul>
        <Li>
          <Strong>Antithetic variates:</Strong> pair each path driven by <MathInline>{"Z"}</MathInline> with its mirror{" "}
          <MathInline>{"-Z"}</MathInline>; for monotone payoffs the pair&rsquo;s errors negatively correlate and partly
          cancel.
        </Li>
        <Li>
          <Strong>Control variates:</Strong> simulate <MathInline>{"g(X)"}</MathInline> alongside a correlated quantity
          with <em>known</em> mean (e.g. price an Asian option using the geometric-average Asian, which has a closed
          form, as control) and subtract the control&rsquo;s error:{" "}
          <MathInline>{"\\hat\\theta_{cv} = \\bar{g} - \\beta(\\bar{c} - \\mathbb{E}[c])"}</MathInline>.
        </Li>
        <Li>
          <Strong>Stratification:</Strong> force the samples to cover the space evenly (fixed counts per stratum),
          removing between-stratum randomness.
        </Li>
        <Li>
          <Strong>Quasi-Monte Carlo:</Strong> replace random draws with low-discrepancy sequences (Sobol); error decays
          near <MathInline>{"1/n"}</MathInline> rather than <MathInline>{"1/\\sqrt{n}"}</MathInline> in moderate
          dimension — standard in production option pricers.
        </Li>
      </Ul>
      <Callout kind="note" title="Quant lens — pricing and Greeks by simulation">
        A derivatives desk prices by simulating risk-neutral GBM paths (<A href="/tutorials/stochastic-processes">
        stochastic processes</A>, <A href="/tutorials/options-and-greeks">options &amp; Greeks</A>): discount the average
        payoff, <MathInline>{"e^{-rT}\\,\\mathbb{E}^{\\mathbb{Q}}[\\text{payoff}]"}</MathInline>. Greeks are where method
        choice bites. The <Strong>bump-and-reprice</Strong> estimate{" "}
        <MathInline>{"(\\hat{V}(S_0 + \\epsilon) - \\hat{V}(S_0 - \\epsilon))/2\\epsilon"}</MathInline> is noisy unless
        both runs reuse the <em>same</em> random numbers (common random numbers — the difference of two independent
        noisy estimates has their variances <em>added</em>). The <Strong>pathwise</Strong> estimator differentiates the
        payoff along each path, <MathInline>{"\\mathbb{E}[\\partial \\text{payoff}/\\partial S_0]"}</MathInline> — one
        run, no bump bias, but it needs an almost-everywhere differentiable payoff (fails for digitals, where the
        likelihood-ratio method takes over).
      </Callout>

      <H2>Interview problems</H2>
      <Callout kind="note" title="Problem 1 — Simulate from an arbitrary CDF">
        <P>
          You have a uniform random generator and a CDF <MathInline>{"F"}</MathInline> (possibly with jumps and flat
          stretches). Produce samples with distribution <MathInline>{"F"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Return <MathInline>{"X = F^{-1}(U) = \\inf\\{x : F(x) \\ge U\\}"}</MathInline>. The
          generalised inverse handles both pathologies: a <em>jump</em> of <MathInline>{"F"}</MathInline> at{" "}
          <MathInline>{"x_0"}</MathInline> (an atom) means a whole interval of <MathInline>{"u"}</MathInline> maps to{" "}
          <MathInline>{"x_0"}</MathInline>, reproducing the point mass{" "}
          <MathInline>{"\\mathbb{P}(X = x_0) = F(x_0) - F(x_0^-)"}</MathInline>; a <em>flat stretch</em> (a gap in the
          support) is skipped because the infimum jumps across it. Proof of correctness is the equivalence{" "}
          <MathInline>{"\\{F^{-1}(U) \\le x\\} = \\{U \\le F(x)\\}"}</MathInline>, so{" "}
          <MathInline>{"\\mathbb{P}(X \\le x) = F(x)"}</MathInline>. For a discrete list of probabilities, this is
          &ldquo;walk the cumulative sums until they exceed <MathInline>{"u"}</MathInline>&rdquo; — say that in one
          breath and you have answered both the continuous and discrete versions.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — Estimate P(Z &gt; 4) efficiently">
        <P>
          Estimate <MathInline>{"\\mathbb{P}(Z > 4)"}</MathInline> for standard normal{" "}
          <MathInline>{"Z"}</MathInline> by simulation. Why is the naive approach hopeless, and what do you do instead?
        </P>
        <P>
          <Strong>Solution.</Strong> The truth is <MathInline>{"\\approx 3.2 \\times 10^{-5}"}</MathInline>. Naive MC
          averages a Bernoulli(<MathInline>{"p"}</MathInline>) indicator, so its relative standard error is{" "}
          <MathInline>{"\\sqrt{(1-p)/(np)} \\approx \\sqrt{1/(np)}"}</MathInline>: for 10% relative accuracy you need{" "}
          <MathInline>{"np \\approx 100"}</MathInline>, i.e. <MathInline>{"n \\approx 3.2 \\times 10^6"}</MathInline>{" "}
          draws — and a 20-sigma event would need more paths than atoms in reasonable computers. Instead sample{" "}
          <MathInline>{"Y \\sim \\mathcal{N}(4,1)"}</MathInline> and average{" "}
          <MathInline>{"\\mathbf{1}\\{Y > 4\\}\\, e^{-4Y + 8}"}</MathInline>: unbiased by the change-of-measure identity,
          and now half the draws hit the region. The weight formula is just the ratio of normal densities:{" "}
          <MathInline>{"e^{-y^2/2} / e^{-(y-4)^2/2} = e^{-4y + 8}"}</MathInline>. Mentioning that the proposal must
          dominate the target&rsquo;s tail — never tilt to a <em>thinner</em>-tailed proposal — is what separates a
          memorised answer from an understood one.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — Generate a correlated pair">
        <P>
          From iid standard normals <MathInline>{"Z_1, Z_2"}</MathInline>, construct{" "}
          <MathInline>{"(X_1, X_2)"}</MathInline> standard normal with correlation{" "}
          <MathInline>{"\\rho"}</MathInline>. Then: simulate two asset returns with vols{" "}
          <MathInline>{"\\sigma_1, \\sigma_2"}</MathInline> and correlation <MathInline>{"\\rho"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong>{" "}
          <MathInline>{"X_1 = Z_1, \\; X_2 = \\rho Z_1 + \\sqrt{1-\\rho^2}\\,Z_2"}</MathInline> — the 2&times;2 Cholesky
          factor of the correlation matrix. Verify in two lines:{" "}
          <MathInline>{"\\operatorname{Var}(X_2) = \\rho^2 + 1 - \\rho^2 = 1"}</MathInline>,{" "}
          <MathInline>{"\\operatorname{Cov}(X_1, X_2) = \\rho \\operatorname{Var}(Z_1) = \\rho"}</MathInline>. For
          returns, scale: <MathInline>{"r_i = \\mu_i + \\sigma_i X_i"}</MathInline>. The standard escalation —
          &ldquo;now do 3 assets&rdquo; — wants the general answer: Cholesky-factor{" "}
          <MathInline>{"\\Sigma = LL^\\top"}</MathInline> and set <MathInline>{"r = \\mu + LZ"}</MathInline>; and the
          trap to flag is that a hand-built &ldquo;correlation matrix&rdquo; can fail to be PSD (e.g. three pairwise
          correlations of <MathInline>{"-0.9"}</MathInline> are impossible), in which case Cholesky fails — correctly.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — The π-estimator sample-size budget">
        <P>
          You estimate <MathInline>{"\\pi"}</MathInline> by throwing uniform darts at the unit square and counting hits
          inside the quarter circle. How many darts for a standard error of <MathInline>{"0.001"}</MathInline>?
        </P>
        <P>
          <Strong>Solution.</Strong> The hit indicator is Bernoulli with{" "}
          <MathInline>{"p = \\pi/4"}</MathInline>, so{" "}
          <MathInline>{"\\operatorname{se}(\\hat\\pi) = 4\\sqrt{p(1-p)/n} = \\sqrt{\\pi(4-\\pi)/n} \\approx 1.642/\\sqrt{n}"}</MathInline>.
          Setting <MathInline>{"1.642/\\sqrt{n} = 0.001"}</MathInline> gives{" "}
          <MathInline>{"n \\approx 2.7 \\times 10^6"}</MathInline>. The follow-up interviewers like: each extra decimal
          digit multiplies <MathInline>{"n"}</MathInline> by 100 (the <MathInline>{"1/\\sqrt{n}"}</MathInline> law), so
          Monte Carlo is the wrong tool for computing <MathInline>{"\\pi"}</MathInline> to ten digits but the right tool
          for a 100-dimensional integral — the error rate never sees the dimension.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — Uniform points on a circle and a sphere">
        <P>
          How do you draw a uniform point (a) on the unit circle&rsquo;s boundary, (b) inside the disk, (c) on the
          surface of the unit sphere? Where do naive answers go wrong?
        </P>
        <P>
          <Strong>Solution.</Strong> (a) <MathInline>{"\\theta \\sim \\text{Unif}(0, 2\\pi)"}</MathInline>, point{" "}
          <MathInline>{"(\\cos\\theta, \\sin\\theta)"}</MathInline>. (b) The trap: taking radius{" "}
          <MathInline>{"R \\sim \\text{Unif}(0,1)"}</MathInline> over-weights the centre, because the area inside radius{" "}
          <MathInline>{"r"}</MathInline> grows like <MathInline>{"r^2"}</MathInline>. Uniformity needs{" "}
          <MathInline>{"\\mathbb{P}(R \\le r) = r^2"}</MathInline>, so by inverse transform{" "}
          <MathInline>{"R = \\sqrt{U}"}</MathInline>. (c) The trap: uniform latitude/longitude bunches points at the
          poles. Clean answers: draw <MathInline>{"Z = (Z_1, Z_2, Z_3)"}</MathInline> iid normal and return{" "}
          <MathInline>{"Z / \\lVert Z \\rVert"}</MathInline> — rotational symmetry of the Gaussian (the same fact behind
          Box&ndash;Muller) makes the direction exactly uniform in any dimension. Or rejection: sample the cube, keep
          points with <MathInline>{"\\lVert Z \\rVert \\le 1"}</MathInline>, normalise — but note the acceptance rate (
          <MathInline>{"\\pi/6 \\approx 52\\%"}</MathInline> in 3D) collapses exponentially with dimension, so the
          Gaussian trick is the one that scales.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> the mathematics is complete — now train it under fire. A method for classifying interview
        problems on sight, the canonical constants, and a twelve-problem gauntlet spanning the whole series:{" "}
        <A href="/probstats/interview-drills">Interview drills &amp; strategy</A>.
      </P>
    </>
  );
}
