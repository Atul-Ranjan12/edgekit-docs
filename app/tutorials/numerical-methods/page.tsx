import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Numerical methods" };

export default function Page() {
  return (
    <>
      <H1>Numerical methods</H1>
      <Lead>
        Most of quantitative finance has no closed form. Implied volatility is the root of an equation nobody can
        invert; American options have no Black-Scholes; most expectations are integrals nobody can do. What stands
        between the model and a number is a small set of numerical methods — root-finding, quadrature, trees, and
        Monte Carlo — plus the variance-reduction tricks that make Monte Carlo cheap enough to use. This chapter builds
        each one and races them against each other on the same option.
      </Lead>

      <Callout kind="tip" title="Intuition — accuracy is bought, and every method has a price list">
        <P>
          Every numerical method converts compute into accuracy at a different exchange rate. Bisection buys one{" "}
          <em>bit</em> of accuracy per function call; Newton&rsquo;s method roughly <em>doubles the number of correct
          digits</em> per call; a binomial tree&rsquo;s error shrinks like <MathInline>{"1/n"}</MathInline>; crude Monte
          Carlo crawls at <MathInline>{"1/\\sqrt{n}"}</MathInline> — to get one more digit you need a hundred times the
          paths. The craft is matching the method to the problem: fast converters when you have smoothness and
          derivatives, robust plodders when you have nothing, and — when you are stuck with Monte Carlo, as you usually
          are in high dimensions — variance reduction, which changes not the exchange <em>rate</em> but the constant in
          front of it, often by a factor of ten or more. Free accuracy, if you know the derivations.
        </P>
      </Callout>

      <H2>Root-finding: bisection and Newton</H2>
      <P>
        The prototype problem: find <MathInline>{"x"}</MathInline> with <MathInline>{"f(x) = 0"}</MathInline>.{" "}
        <Strong>Bisection</Strong> starts with a bracket <MathInline>{"[a, b]"}</MathInline> where{" "}
        <MathInline>{"f"}</MathInline> changes sign, evaluates the midpoint, keeps the half that still brackets the
        root, and repeats. The bracket halves each step, so the error after <MathInline>{"k"}</MathInline> steps is{" "}
        <MathInline>{"(b-a)/2^k"}</MathInline> — <em>linear</em> convergence, one bit per evaluation, guaranteed for any
        continuous <MathInline>{"f"}</MathInline>. <Strong>Newton&rsquo;s method</Strong> is greedier: linearise{" "}
        <MathInline>{"f"}</MathInline> at the current guess and jump to where the tangent line crosses zero,
      </P>
      <Math>{"x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}."}</Math>
      <P>
        Near a simple root the error <em>squares</em> each step (<MathInline>{"e_{n+1} \\approx C e_n^2"}</MathInline>):
        quadratic convergence, doubling the correct digits per iteration — three or four steps to machine precision. The
        price is fragility: it needs the derivative, and a bad start can diverge. Production code hybridises — Newton
        steps inside a bisection-maintained bracket.
      </P>
      <Callout kind="note" title="How implied_vol works">
        Implied volatility is exactly this problem: solve{" "}
        <MathInline>{"f(\\sigma) = \\mathrm{BS}(S, K, T, r, \\sigma) - C_{\\mathrm{mkt}} = 0"}</MathInline>. It is a
        Newton solver&rsquo;s dream: <MathInline>{"f'(\\sigma)"}</MathInline> is <em>vega</em>, available in closed
        form, and BS price is monotonically increasing in <MathInline>{"\\sigma"}</MathInline>, so the root is unique.
        The update is <MathInline>{"\\sigma_{n+1} = \\sigma_n - (\\mathrm{BS}(\\sigma_n) - C_{\\mathrm{mkt}})/\\mathrm{vega}(\\sigma_n)"}</MathInline>,
        and edgekit&rsquo;s <code>implied_vol</code> converges in a handful of iterations — falling back to bisection
        where vega collapses (deep in/out-of-the-money, short expiry), precisely the regions where Newton stalls on a
        flat function. See <A href="/tutorials/options-and-greeks">Options &amp; greeks</A> for what the resulting
        surface means.
      </Callout>

      <H2>Numerical integration</H2>
      <P>
        Prices are expectations, and expectations are integrals:{" "}
        <MathInline>{"\\mathbb{E}[g(X)] = \\int g(x)\\,p(x)\\,dx"}</MathInline>. In one dimension, deterministic{" "}
        <Strong>quadrature</Strong> is unbeatable. The trapezoid rule joins sample points with straight lines (error{" "}
        <MathInline>{"O(h^2)"}</MathInline> for step <MathInline>{"h"}</MathInline>); Simpson&rsquo;s rule fits
        parabolas through triples of points,
      </P>
      <Math>{"\\int_a^b g(x)\\,dx \\approx \\frac{h}{3}\\big(g_0 + 4g_1 + 2g_2 + 4g_3 + \\cdots + g_n\\big), \\qquad \\text{error } O(h^4),"}</Math>
      <P>
        so doubling the points buys <em>sixteen</em> times the accuracy on smooth integrands. This is how you price a
        European option under any density you can evaluate — integrate payoff times density on a grid. The catch is the{" "}
        <Strong>curse of dimensionality</Strong>: a grid in <MathInline>{"d"}</MathInline> dimensions needs{" "}
        <MathInline>{"m^d"}</MathInline> points, hopeless for a basket of 20 assets or a path-dependent payoff over 252
        steps. High dimensions belong to Monte Carlo, whose <MathInline>{"1/\\sqrt{n}"}</MathInline> rate is slow but —
        crucially — <em>dimension-independent</em>.
      </P>

      <H2>Binomial trees: CRR and its convergence</H2>
      <P>
        Between closed forms and Monte Carlo sit trees. The <Strong>Cox-Ross-Rubinstein</Strong> tree chops{" "}
        <MathInline>{"[0, T]"}</MathInline> into <MathInline>{"n"}</MathInline> steps of{" "}
        <MathInline>{"\\Delta t = T/n"}</MathInline> and lets the price jump up by <MathInline>{"u"}</MathInline> or
        down by <MathInline>{"d"}</MathInline> each step, with a <em>risk-neutral</em> up-probability{" "}
        <MathInline>{"p"}</MathInline> chosen to match the risk-free drift and the volatility:
      </P>
      <Math>{"u = e^{\\sigma\\sqrt{\\Delta t}}, \\qquad d = \\tfrac{1}{u}, \\qquad p = \\frac{e^{r \\Delta t} - d}{u - d}."}</Math>
      <P>
        Price by <Strong>backward induction</Strong>: at expiry the option is worth its payoff at each terminal node;
        step backwards, each node&rsquo;s value is the discounted expectation{" "}
        <MathInline>{"e^{-r\\Delta t}\\big(p\\,V_{\\mathrm{up}} + (1-p)\\,V_{\\mathrm{down}}\\big)"}</MathInline> — and
        for an <em>American</em> option, the maximum of that and immediate exercise. That one extra{" "}
        <MathInline>{"\\max"}</MathInline> is why trees matter: early exercise breaks every closed form, and the tree
        handles it for free. As <MathInline>{"n \\to \\infty"}</MathInline> the binomial terminal distribution converges
        (CLT again) to the log-normal of <A href="/tutorials/stochastic-processes">GBM</A>, and the European tree price
        converges to Black-Scholes with error <MathInline>{"O(1/n)"}</MathInline> — visibly oscillating around the true
        value as strikes fall between or on node levels.
      </P>
      <ChartFigure
        name="tut/binomial_convergence"
        alt="Binomial tree option price versus number of steps, oscillating around and converging to the Black-Scholes value, with the error envelope shrinking like one over n"
        caption="CRR tree price vs steps n, against the Black-Scholes closed form (horizontal line). The tree price oscillates — even/odd step counts straddle the strike differently — inside an envelope that shrinks like 1/n. By n = 500 the error is sub-cent; the American premium is then the gap the closed form cannot see."
      />
      <CodeBlock
        filename="tree.py"
        code={`import edgekit as ek

# American put on the house scenario: S=100, K=100, T=1y, r=5%, sigma=20%.
amer = ek.options.binomial_tree(100, 100, 1.0, 0.05, 0.20, n=500, kind="put", american=True)

# Same tree, European exercise — converges to Black-Scholes as n grows.
euro = ek.options.binomial_tree(100, 100, 1.0, 0.05, 0.20, n=500, kind="put", american=False)

amer - euro    # > 0: the early-exercise premium, priced by one extra max()`}
      />

      <H2>Monte Carlo, and why variance reduction pays</H2>
      <P>
        Crude Monte Carlo prices by simulating <MathInline>{"n"}</MathInline> paths and averaging discounted payoffs{" "}
        <MathInline>{"Y_i"}</MathInline>. The standard error is{" "}
        <MathInline>{"\\sigma_Y/\\sqrt{n}"}</MathInline> — to halve it, quadruple the paths. Variance reduction attacks{" "}
        <MathInline>{"\\sigma_Y"}</MathInline> instead of <MathInline>{"n"}</MathInline>.
      </P>

      <H2>Antithetic variates</H2>
      <P>
        Simulate paths in mirrored pairs: for every draw of Gaussian shocks <MathInline>{"Z"}</MathInline>, also run{" "}
        <MathInline>{"-Z"}</MathInline>, and average the pair&rsquo;s payoffs{" "}
        <MathInline>{"\\bar{Y} = \\tfrac12 (Y + Y')"}</MathInline>.
      </P>
      <Callout kind="tip" title="Derivation — variance of the pair average">
        <P>
          For the average of two identically-distributed estimates with correlation{" "}
          <MathInline>{"\\rho = \\operatorname{Corr}(Y, Y')"}</MathInline>:
        </P>
        <Math>{"\\operatorname{Var}\\!\\Big(\\frac{Y + Y'}{2}\\Big) = \\frac{1}{4}\\big(\\sigma^2 + \\sigma^2 + 2\\rho\\sigma^2\\big) = \\frac{\\sigma^2}{2}\\,(1 + \\rho)."}</Math>
        <P>
          Independent pairs (<MathInline>{"\\rho = 0"}</MathInline>) give <MathInline>{"\\sigma^2/2"}</MathInline> —
          exactly what two plain paths give, no gain. But if the payoff is <em>monotone</em> in the shocks (a call is:
          bigger shocks, bigger payoff), then <MathInline>{"Y' = g(-Z)"}</MathInline> is <em>anticorrelated</em> with{" "}
          <MathInline>{"Y = g(Z)"}</MathInline>, <MathInline>{"\\rho < 0"}</MathInline>, and the pair average beats two
          independent paths — at half the random-number cost, since each pair reuses its draws. When one path lands
          high, its mirror lands low; the errors cancel <em>by construction</em>. For payoffs that are close to linear
          in the shocks, <MathInline>{"\\rho \\to -1"}</MathInline> and the variance nearly vanishes.
        </P>
      </Callout>

      <H2>Control variates</H2>
      <P>
        Pair each payoff <MathInline>{"Y"}</MathInline> with a correlated quantity <MathInline>{"X"}</MathInline> whose
        true mean you <em>know</em> — for options, the terminal price itself:{" "}
        <MathInline>{"\\mathbb{E}[S_T] = S_0 e^{rT}"}</MathInline> under the risk-neutral measure. Then estimate with
        the corrected average
      </P>
      <Math>{"\\hat{\\theta} = \\bar{Y} - \\beta\\,\\big(\\bar{X} - \\mathbb{E}[X]\\big)."}</Math>
      <P>
        Whatever luck pushed the simulated <MathInline>{"\\bar{X}"}</MathInline> above its known mean also pushed{" "}
        <MathInline>{"\\bar{Y}"}</MathInline> up; subtracting <MathInline>{"\\beta"}</MathInline> times the observable
        error removes the shared luck. Minimising{" "}
        <MathInline>{"\\operatorname{Var}(\\hat\\theta) = \\operatorname{Var}(Y) - 2\\beta\\operatorname{Cov}(Y,X) + \\beta^2 \\operatorname{Var}(X)"}</MathInline>{" "}
        over <MathInline>{"\\beta"}</MathInline> gives the optimal coefficient and the payoff:
      </P>
      <Math>{"\\beta^* = \\frac{\\operatorname{Cov}(Y, X)}{\\operatorname{Var}(X)}, \\qquad \\operatorname{Var}(\\hat{\\theta}) = \\sigma_Y^2\\,(1 - \\rho_{XY}^2)."}</Math>
      <P>
        The same <MathInline>{"\\beta"}</MathInline> as an OLS slope, and the same <MathInline>{"1 - \\rho^2"}</MathInline>{" "}
        as a regression&rsquo;s unexplained variance — this <em>is</em> regression, applied to simulation error. With{" "}
        <MathInline>{"\\rho = 0.95"}</MathInline>, variance drops <MathInline>{"10\\times"}</MathInline>; at{" "}
        <MathInline>{"\\rho = 0.99"}</MathInline>, <MathInline>{"50\\times"}</MathInline>.
      </P>

      <H2>Low-discrepancy sequences</H2>
      <P>
        Random points clump and leave voids — that irregularity <em>is</em> the{" "}
        <MathInline>{"1/\\sqrt{n}"}</MathInline>. <Strong>Quasi-Monte Carlo</Strong> abandons randomness for sequences
        engineered to fill space evenly. The <Strong>Halton sequence</Strong> builds coordinate{" "}
        <MathInline>{"j"}</MathInline> by reflecting the integers written in base <MathInline>{"p_j"}</MathInline> (the{" "}
        <MathInline>{"j"}</MathInline>-th prime) about the decimal point: in base 2 the sequence runs{" "}
        <MathInline>{"\\tfrac12, \\tfrac14, \\tfrac34, \\tfrac18, \\tfrac58, \\dots"}</MathInline> — each new point
        landing in the largest remaining gap. Integration error for such sequences obeys the Koksma-Hlawka bound,
      </P>
      <Math>{"\\text{error} \\;=\\; O\\!\\left(\\frac{(\\log n)^d}{n}\\right) \\quad \\text{vs} \\quad O\\!\\left(n^{-1/2}\\right) \\text{ for Monte Carlo,}"}</Math>
      <P>
        which is nearly <MathInline>{"1/n"}</MathInline> in modest dimension <MathInline>{"d"}</MathInline> — a
        square-root improvement in the exponent, worth orders of magnitude at large <MathInline>{"n"}</MathInline>. The{" "}
        <MathInline>{"(\\log n)^d"}</MathInline> factor is the warning label: as <MathInline>{"d"}</MathInline> grows
        the advantage fades (in practice QMC still wins well past the bound&rsquo;s pessimism, because payoffs
        concentrate their variance in a few effective dimensions). Push Halton uniforms through the inverse normal CDF
        and you have evenly-spaced Gaussians ready for any path simulator from{" "}
        <A href="/tutorials/simulating-markets">Simulating markets</A>.
      </P>
      <ChartFigure
        name="tut/variance_reduction"
        alt="Log-log plot of pricing error versus number of paths for crude Monte Carlo, antithetic variates, control variates, and Halton quasi-Monte Carlo, showing parallel one-half slopes with lower constants and a steeper slope for quasi-Monte Carlo"
        caption="Error vs n for pricing the same option, log-log. Crude MC falls with slope −1/2; antithetic and control variates run parallel but lower — same rate, smaller constant, with the control variate's drop set by 1−rho². The Halton line falls with slope near −1: a different exchange rate entirely."
      />
      <Callout kind="tip" title="Scenario — one option, four methods">
        <P>
          Price the European call with <MathInline>{"S = K = 100"}</MathInline>, <MathInline>{"T = 1"}</MathInline>,{" "}
          <MathInline>{"r = 5\\%"}</MathInline>, <MathInline>{"\\sigma = 20\\%"}</MathInline>. Black-Scholes says{" "}
          <MathInline>{"C = 10.45"}</MathInline> — the target. A CRR tree is within a cent by{" "}
          <MathInline>{"n \\approx 200"}</MathInline> steps (error <MathInline>{"\\sim 1/n"}</MathInline>). Crude Monte
          Carlo with <MathInline>{"n = 10{,}000"}</MathInline> paths: the discounted payoff has{" "}
          <MathInline>{"\\sigma_Y \\approx 14.7"}</MathInline>, so the standard error is{" "}
          <MathInline>{"14.7/\\sqrt{10^4} \\approx 0.15"}</MathInline> — a penny and a half of noise per dollar of
          option. Antithetic pairing (<MathInline>{"\\rho \\approx -0.6"}</MathInline> for this payoff) cuts the
          variance by <MathInline>{"1+\\rho"}</MathInline>, standard error to roughly{" "}
          <MathInline>{"0.07"}</MathInline>. A control variate on <MathInline>{"S_T"}</MathInline>{" "}
          (<MathInline>{"\\rho_{XY} \\approx 0.94"}</MathInline> at the money) multiplies variance by{" "}
          <MathInline>{"1 - 0.94^2 \\approx 0.12"}</MathInline>: standard error{" "}
          <MathInline>{"\\approx 0.05"}</MathInline>, a <MathInline>{"9\\times"}</MathInline> path saving. Halton
          quasi-normals at the same <MathInline>{"n"}</MathInline> land within about a cent. Moral: before buying
          compute, spend ten lines of code — the tricks stack, and together they buy a{" "}
          <MathInline>{"10\\text{–}100\\times"}</MathInline> effective speed-up.
        </P>
      </Callout>
      <CodeBlock
        filename="variance_reduction.py"
        code={`import numpy as np
import edgekit as ek

S0, K, T, r, sigma = 100.0, 100.0, 1.0, 0.05, 0.20
n = 10_000
disc = np.exp(-r * T)

def terminal(z):                       # exact GBM terminal price from N(0,1) draws
    return S0 * np.exp((r - 0.5 * sigma**2) * T + sigma * np.sqrt(T) * z)

# 1) Antithetic: second half of draws is the negation of the first.
z = ek.sim.antithetic(n)[:, 0]
pay = disc * np.maximum(terminal(z) - K, 0.0)
est_anti = pay.mean()

# 2) Control variate: S_T has known risk-neutral mean S0 * e^{rT}.
st = terminal(np.random.default_rng(11).standard_normal(n))
y = disc * np.maximum(st - K, 0.0)
cv = ek.sim.control_variate(y, st, S0 * np.exp(r * T))
cv["estimate"], cv["beta"], cv["var_reduction"]

# 3) Quasi-Monte Carlo: Halton points -> normals -> paths.
zq = ek.sim.quasi_normals(n)[:, 0]      # norm_ppf(halton), evenly spaced draws
est_qmc = (disc * np.maximum(terminal(zq) - K, 0.0)).mean()`}
      />

      <H2>Choosing a method</H2>
      <Table
        head={["Method", "Error rate", "Best for", "Breaks down when"]}
        rows={[
          ["Newton root-finding", "quadratic (digits double)", "implied vol, yields — smooth monotone f", "flat vega / bad start; keep a bisection bracket"],
          ["Simpson quadrature", "O(h^4)", "1-D expectations with known density", "dimension > ~3 (grid explodes)"],
          ["CRR binomial tree", "O(1/n)", "American / early-exercise features", "path-dependence, many state variables"],
          ["MC + variance reduction", "O(1/sqrt(n)), smaller constant", "high dimensions, any payoff", "control poorly correlated; payoff non-monotone (antithetic)"],
          ["Quasi-MC (Halton)", "~O((log n)^d / n)", "smooth payoffs, moderate d", "large d; naive error bars (points are not random)"],
        ]}
      />
      <Callout kind="warn" title="Quasi-random points have no standard error">
        A Halton estimate comes with no honest confidence interval — the points are deterministic, so the usual{" "}
        <MathInline>{"\\hat\\sigma/\\sqrt{n}"}</MathInline> is meaningless (and flattered by the even spacing). Practice
        randomises the sequence (a random shift or scramble per replication) to recover error bars. And all variance
        reduction shares one caveat: it sharpens the estimate <em>of the model&rsquo;s price</em>. If the model is GBM
        and reality has jumps and fat tails, you now have a beautifully precise wrong answer — the gap that{" "}
        <A href="/tutorials/monte-carlo">Monte-Carlo methods</A> stress-tests with fatter-tailed generators.
      </Callout>

      <P>
        <Strong>Next:</Strong> what happens when the object you estimate is an entire matrix — and most of its
        eigenvalues are noise. <A href="/tutorials/random-matrix-theory">Random matrix theory</A>.
      </P>
    </>
  );
}
