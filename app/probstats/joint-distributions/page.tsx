import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Joint distributions & correlation" };

export default function Page() {
  return (
    <>
      <H1>Joint distributions &amp; correlation</H1>
      <Lead>
        One random variable describes a coin; markets are thousands of coins flipped together, and everything that
        matters — diversification, hedging, factor exposure, contagion — lives in how they co-move. This chapter builds
        the machinery of joint behaviour: joint and conditional densities, convolution, covariance and its
        Cauchy&ndash;Schwarz bound, the bivariate normal whose conditional mean <em>is</em> the regression line, and
        conditional expectation as the provably best predictor, with the tower property and the law of total variance
        as its calculus.
      </Lead>

      <Callout kind="tip" title="Intuition — the joint distribution is where portfolios live">
        <P>
          Marginals are the biographies of individual assets; the joint distribution is the story of the whole market.
          Two portfolios can hold assets with <em>identical</em> marginal distributions and have wildly different risk:
          if the pieces move together, the diversification you thought you bought does not exist. Every question of the
          form &ldquo;what should I expect for Y, having seen X?&rdquo; — the primal question of forecasting — is a
          question about a conditional distribution. And the single most-used regression in finance, beta against the
          market, will fall out of this chapter as a two-line consequence of the bivariate normal.
        </P>
      </Callout>

      <H2>Joint, marginal, conditional</H2>
      <P>
        For two discrete variables the <Strong>joint pmf</Strong> is{" "}
        <MathInline>{"p(x, y) = P(X = x, Y = y)"}</MathInline>; for continuous variables the{" "}
        <Strong>joint density</Strong> <MathInline>{"f(x,y)"}</MathInline> assigns probability{" "}
        <MathInline>{"\\iint_A f"}</MathInline> to a region <MathInline>{"A"}</MathInline>. Marginals come from summing
        or integrating the partner out, and conditionals from dividing:
      </P>
      <Math>{"f_X(x) = \\int f(x, y)\\,dy, \\qquad f_{Y \\mid X}(y \\mid x) = \\frac{f(x, y)}{f_X(x)}."}</Math>
      <P>
        The conditional density is a genuine density in <MathInline>{"y"}</MathInline> for each fixed{" "}
        <MathInline>{"x"}</MathInline> — renormalised by the marginal so it integrates to one. <Strong>Independence</Strong>{" "}
        is the special case where conditioning changes nothing, which is equivalent to factorisation:
      </P>
      <Math>{"X \\perp Y \\iff f(x, y) = f_X(x)\\,f_Y(y) \\text{ for all } x, y \\iff f_{Y\\mid X}(y \\mid x) = f_Y(y)."}</Math>
      <P>
        <Strong>Worked example.</Strong> A two-asset market has joint pmf for (stock up/down, bond up/down):
      </P>
      <Table
        head={["", "Bond up", "Bond down", "Marginal (stock)"]}
        rows={[
          ["Stock up", "0.15", "0.35", "0.50"],
          ["Stock down", "0.30", "0.20", "0.50"],
          ["Marginal (bond)", "0.45", "0.55", "1.00"],
        ]}
      />
      <P>
        Marginally, stock and bond are near coin-flips. But{" "}
        <MathInline>{"P(\\text{bond up} \\mid \\text{stock down}) = 0.30/0.50 = 0.60"}</MathInline> versus the
        unconditional 0.45 — bonds rally when stocks fall. Independence fails because{" "}
        <MathInline>{"0.15 \\ne 0.50 \\times 0.45 = 0.225"}</MathInline>. This flight-to-quality asymmetry is exactly
        the information a joint distribution carries and marginals discard — and it is the entire basis of the 60/40
        portfolio.
      </P>

      <H2>Convolution — the distribution of a sum</H2>
      <P>
        If <MathInline>{"X \\perp Y"}</MathInline>, the density of <MathInline>{"S = X + Y"}</MathInline> is the{" "}
        <Strong>convolution</Strong>: condition on <MathInline>{"X = x"}</MathInline>, note{" "}
        <MathInline>{"S = s"}</MathInline> requires <MathInline>{"Y = s - x"}</MathInline>, and integrate over the ways:
      </P>
      <Math>{"f_S(s) = \\int_{-\\infty}^{\\infty} f_X(x)\\, f_Y(s - x)\\,dx."}</Math>
      <Callout kind="tip" title="Derivation — sum of two uniforms is a triangle">
        <P>
          Let <MathInline>{"X, Y \\sim \\text{Unif}(0,1)"}</MathInline> independent. The integrand is 1 exactly when{" "}
          <MathInline>{"0 \\le x \\le 1"}</MathInline> and <MathInline>{"0 \\le s - x \\le 1"}</MathInline>, i.e.{" "}
          <MathInline>{"\\max(0, s-1) \\le x \\le \\min(1, s)"}</MathInline>. The length of that interval is
        </P>
        <Math>{"f_S(s) = \\begin{cases} s & 0 \\le s \\le 1 \\\\ 2 - s & 1 < s \\le 2 \\end{cases}"}</Math>
        <P>
          — the triangular density peaking at 1. One convolution already begins the march toward the bell: corners
          smooth, mass concentrates in the middle. Convolve again (three uniforms) and you get piecewise parabolas
          hugging a normal — the CLT of <A href="/probstats/lln-and-clt">LLN &amp; the CLT</A> visibly at work.
        </P>
      </Callout>
      <P>
        For normals, convolution is best done with MGFs (derived in{" "}
        <A href="/probstats/common-distributions">the distribution zoo</A>): independent{" "}
        <MathInline>{"\\mathcal{N}(\\mu_1, \\sigma_1^2)"}</MathInline> and{" "}
        <MathInline>{"\\mathcal{N}(\\mu_2, \\sigma_2^2)"}</MathInline> have MGF product{" "}
        <MathInline>{"e^{(\\mu_1 + \\mu_2)t + (\\sigma_1^2 + \\sigma_2^2)t^2/2}"}</MathInline>, so the sum is{" "}
        <MathInline>{"\\mathcal{N}(\\mu_1 + \\mu_2,\\, \\sigma_1^2 + \\sigma_2^2)"}</MathInline>. Means add; for{" "}
        <em>independent</em> variables, variances add. Correlation is precisely what breaks that second rule.
      </P>

      <H2>Covariance and correlation</H2>
      <P>
        <Strong>Covariance</Strong> measures linear co-movement:
      </P>
      <Math>{"\\operatorname{Cov}(X, Y) = \\mathbb{E}\\big[(X - \\mu_X)(Y - \\mu_Y)\\big] = \\mathbb{E}[XY] - \\mu_X \\mu_Y."}</Math>
      <P>
        It is symmetric, bilinear (<MathInline>{"\\operatorname{Cov}(aX + bZ, Y) = a\\operatorname{Cov}(X,Y) + b\\operatorname{Cov}(Z,Y)"}</MathInline>),
        equals the variance on the diagonal, and vanishes under independence (because{" "}
        <MathInline>{"\\mathbb{E}[XY] = \\mathbb{E}[X]\\mathbb{E}[Y]"}</MathInline> factorises). The variance of a sum
        picks up a cross term:
      </P>
      <Math>{"\\operatorname{Var}(X + Y) = \\operatorname{Var}(X) + \\operatorname{Var}(Y) + 2\\operatorname{Cov}(X, Y)."}</Math>
      <P>
        <Strong>Correlation</Strong> is covariance made scale-free,{" "}
        <MathInline>{"\\rho = \\operatorname{Cov}(X,Y)/(\\sigma_X \\sigma_Y)"}</MathInline>, and it is trapped in{" "}
        <MathInline>{"[-1, 1]"}</MathInline> by Cauchy&ndash;Schwarz:
      </P>
      <Callout kind="tip" title="Proof — Cauchy–Schwarz, hence |ρ| ≤ 1">
        <P>
          For any random variables <MathInline>{"U, V"}</MathInline> with finite second moments and any real{" "}
          <MathInline>{"t"}</MathInline>,
        </P>
        <Math>{"0 \\le \\mathbb{E}\\big[(U - tV)^2\\big] = \\mathbb{E}[U^2] - 2t\\,\\mathbb{E}[UV] + t^2\\,\\mathbb{E}[V^2]."}</Math>
        <P>
          A quadratic in <MathInline>{"t"}</MathInline> that never goes negative must have non-positive discriminant:{" "}
          <MathInline>{"4\\,\\mathbb{E}[UV]^2 - 4\\,\\mathbb{E}[U^2]\\mathbb{E}[V^2] \\le 0"}</MathInline>, i.e.{" "}
          <MathInline>{"\\mathbb{E}[UV]^2 \\le \\mathbb{E}[U^2]\\,\\mathbb{E}[V^2]"}</MathInline>. Apply this to the
          centred variables <MathInline>{"U = X - \\mu_X"}</MathInline>, <MathInline>{"V = Y - \\mu_Y"}</MathInline> to
          get <MathInline>{"\\operatorname{Cov}(X,Y)^2 \\le \\sigma_X^2 \\sigma_Y^2"}</MathInline>, hence{" "}
          <MathInline>{"|\\rho| \\le 1"}</MathInline>. Equality holds iff{" "}
          <MathInline>{"\\mathbb{E}[(U - tV)^2] = 0"}</MathInline> for some <MathInline>{"t"}</MathInline> — iff{" "}
          <MathInline>{"Y"}</MathInline> is an exact linear function of <MathInline>{"X"}</MathInline>.{" "}
          <MathInline>{"\\blacksquare"}</MathInline>
        </P>
      </Callout>
      <P>
        <Strong>Zero correlation is not independence.</Strong> The canonical counterexample: let{" "}
        <MathInline>{"X \\sim \\mathcal{N}(0,1)"}</MathInline> and <MathInline>{"Y = X^2"}</MathInline>. Then{" "}
        <MathInline>{"\\operatorname{Cov}(X, Y) = \\mathbb{E}[X^3] - \\mathbb{E}[X]\\mathbb{E}[X^2] = 0"}</MathInline>{" "}
        by symmetry (odd moments of a symmetric law vanish), yet <MathInline>{"Y"}</MathInline> is a deterministic
        function of <MathInline>{"X"}</MathInline> — maximal dependence, zero correlation. Correlation sees only the{" "}
        <em>linear</em> shadow of dependence. Markets exploit the gap: index returns and index <em>volatility</em> are
        nearly uncorrelated in sign yet fiercely dependent — the leverage effect that{" "}
        <A href="/tutorials/copulas-and-dependence">copulas</A> exist to capture.
      </P>
      <ChartFigure
        name="tut/correlation_scatter"
        alt="Scatter plots of paired data at several correlation levels, from strongly negative through zero to strongly positive"
        caption="What correlation looks like in a scatter. But beware the converse: a symmetric U-shaped cloud has zero correlation and total dependence. The coefficient measures linear association only."
      />

      <H2>The bivariate normal</H2>
      <P>
        The <Strong>bivariate normal</Strong> is the joint law of two Gaussians glued together with a single dependence
        parameter <MathInline>{"\\rho"}</MathInline>:
      </P>
      <Math>{"f(x, y) = \\frac{1}{2\\pi \\sigma_X \\sigma_Y \\sqrt{1 - \\rho^2}} \\exp\\left[ -\\frac{1}{2(1-\\rho^2)}\\left( z_X^2 - 2\\rho\\, z_X z_Y + z_Y^2 \\right) \\right],"}</Math>
      <P>
        with <MathInline>{"z_X = (x - \\mu_X)/\\sigma_X"}</MathInline>,{" "}
        <MathInline>{"z_Y = (y - \\mu_Y)/\\sigma_Y"}</MathInline>. Its contours are ellipses tilted by correlation, and
        its conditional distribution is the most important calculation in applied statistics:
      </P>
      <Callout kind="tip" title="Derivation — the conditional law, and the regression line falls out">
        <P>
          Fix <MathInline>{"x"}</MathInline> and view the exponent as a function of{" "}
          <MathInline>{"z_Y"}</MathInline>. Complete the square:
        </P>
        <Math>{"z_X^2 - 2\\rho z_X z_Y + z_Y^2 = (z_Y - \\rho z_X)^2 + (1 - \\rho^2) z_X^2,"}</Math>
        <P>
          so, after dividing by the marginal of <MathInline>{"X"}</MathInline> (which absorbs the{" "}
          <MathInline>{"(1-\\rho^2) z_X^2"}</MathInline> piece), the conditional density of{" "}
          <MathInline>{"Y"}</MathInline> given <MathInline>{"X = x"}</MathInline> is proportional to{" "}
          <MathInline>{"\\exp\\big[-(z_Y - \\rho z_X)^2 / (2(1-\\rho^2))\\big]"}</MathInline> — again normal:
        </P>
        <Math>{"Y \\mid X = x \\;\\sim\\; \\mathcal{N}\\!\\left( \\mu_Y + \\rho\\,\\frac{\\sigma_Y}{\\sigma_X}(x - \\mu_X),\\;\\; \\sigma_Y^2 (1 - \\rho^2) \\right)."}</Math>
        <P>
          Read it slowly, because three classical facts are hiding in it. (1) The conditional mean is <em>linear</em> in{" "}
          <MathInline>{"x"}</MathInline> with slope{" "}
          <MathInline>{"\\beta = \\rho\\,\\sigma_Y/\\sigma_X = \\operatorname{Cov}(X,Y)/\\operatorname{Var}(X)"}</MathInline>{" "}
          — the OLS regression coefficient of <A href="/probstats/regression-inference">Regression &amp; Gauss-Markov</A>{" "}
          and the market beta of <A href="/tutorials/regression-and-factor-models">factor models</A>, derived rather
          than assumed. (2) The conditional variance <MathInline>{"\\sigma_Y^2(1-\\rho^2)"}</MathInline> does not depend
          on <MathInline>{"x"}</MathInline> — knowing <MathInline>{"X"}</MathInline> removes exactly the fraction{" "}
          <MathInline>{"\\rho^2"}</MathInline> of the variance, which is why <MathInline>{"R^2 = \\rho^2"}</MathInline>{" "}
          in simple regression. (3) Because the slope multiplies <MathInline>{"\\rho < 1"}</MathInline>, extreme{" "}
          <MathInline>{"x"}</MathInline> predicts a less extreme <MathInline>{"y"}</MathInline> — regression to the
          mean, as a theorem.
        </P>
      </Callout>
      <ChartFigure
        name="ps/bivariate_normal"
        alt="Elliptical contours of a bivariate normal density with the conditional mean line drawn through them, flatter than the 45-degree axis of the ellipse"
        caption="Bivariate normal contours with the regression line E[Y|X=x]. Note the line is flatter than the ellipse&rsquo;s major axis — the geometric face of regression to the mean: best predictions shrink toward the mean by the factor rho."
      />
      <P>
        <Strong>Worked example.</Strong> A stock and the index have annual returns that are bivariate normal with{" "}
        <MathInline>{"\\mu_S = 12\\%, \\sigma_S = 30\\%"}</MathInline>,{" "}
        <MathInline>{"\\mu_M = 8\\%, \\sigma_M = 18\\%"}</MathInline>, <MathInline>{"\\rho = 0.6"}</MathInline>. Given
        the index falls 10%, the stock&rsquo;s conditional distribution has mean{" "}
        <MathInline>{"0.12 + 0.6 \\cdot \\tfrac{0.30}{0.18}(-0.10 - 0.08) = 0.12 - 0.18 = -6\\%"}</MathInline> and
        standard deviation <MathInline>{"0.30\\sqrt{1 - 0.36} = 24\\%"}</MathInline>. The slope{" "}
        <MathInline>{"0.6 \\times 0.30/0.18 = 1.0"}</MathInline> is the stock&rsquo;s beta; the residual 24% is its
        idiosyncratic risk.
      </P>
      <P>
        <Strong>A Gaussian privilege.</Strong> For jointly normal variables, <MathInline>{"\\rho"}</MathInline> is the{" "}
        <em>entire</em> dependence structure — zero correlation implies full independence (the joint density factorises
        when <MathInline>{"\\rho = 0"}</MathInline>). For every other family, correlation is a one-number summary of
        something richer, and tail dependence can hide behind modest <MathInline>{"\\rho"}</MathInline>. Assuming
        Gaussian dependence for assets whose crashes are synchronised is the modelling error behind 2008&rsquo;s copula
        disasters — see <A href="/tutorials/copulas-and-dependence">Copulas &amp; dependence</A>.
      </P>
      <P>
        The <Strong>multivariate normal</Strong> <MathInline>{"\\mathbf{X} \\sim \\mathcal{N}(\\boldsymbol{\\mu}, \\Sigma)"}</MathInline>{" "}
        generalises: it is <em>defined</em> by the property that every linear combination{" "}
        <MathInline>{"\\mathbf{a}^\\top \\mathbf{X}"}</MathInline> is univariate normal, with mean{" "}
        <MathInline>{"\\mathbf{a}^\\top \\boldsymbol{\\mu}"}</MathInline> and variance{" "}
        <MathInline>{"\\mathbf{a}^\\top \\Sigma\\, \\mathbf{a}"}</MathInline>. That last expression forces{" "}
        <MathInline>{"\\Sigma"}</MathInline> to be <Strong>positive semi-definite</Strong>: it is a variance, and
        variances cannot be negative — so{" "}
        <MathInline>{"\\mathbf{a}^\\top \\Sigma \\mathbf{a} \\ge 0"}</MathInline> for every{" "}
        <MathInline>{"\\mathbf{a}"}</MathInline> by construction, which is why a &ldquo;correlation matrix&rdquo; you
        invent by hand can fail to correspond to any possible world (and why{" "}
        <A href="/tutorials/random-matrix-theory">estimated covariance matrices</A> need care). Portfolio variance is
        the special case <MathInline>{"\\mathbf{a} = \\mathbf{w}"}</MathInline>, the vector of weights.
      </P>

      <H2>Conditional expectation — the best predictor</H2>
      <P>
        <MathInline>{"\\mathbb{E}[Y \\mid X]"}</MathInline> is a <em>random variable</em> — a function of{" "}
        <MathInline>{"X"}</MathInline> that answers &ldquo;what is my best guess of <MathInline>{"Y"}</MathInline> once
        I see <MathInline>{"X"}</MathInline>?&rdquo; And &ldquo;best&rdquo; is a theorem, not a slogan:
      </P>
      <Callout kind="tip" title="Proof — E[Y|X] minimises mean squared error">
        <P>
          Let <MathInline>{"g(X)"}</MathInline> be any predictor and write{" "}
          <MathInline>{"m(X) = \\mathbb{E}[Y \\mid X]"}</MathInline>. Decompose:
        </P>
        <Math>{"\\mathbb{E}\\big[(Y - g(X))^2\\big] = \\mathbb{E}\\big[(Y - m(X))^2\\big] + \\mathbb{E}\\big[(m(X) - g(X))^2\\big] + 2\\,\\mathbb{E}\\big[(Y - m(X))(m(X) - g(X))\\big]."}</Math>
        <P>
          The cross term dies by conditioning: given <MathInline>{"X"}</MathInline>, the factor{" "}
          <MathInline>{"m(X) - g(X)"}</MathInline> is a constant and{" "}
          <MathInline>{"\\mathbb{E}[Y - m(X) \\mid X] = 0"}</MathInline> by definition of{" "}
          <MathInline>{"m"}</MathInline>; the tower property below then kills the unconditional expectation too. What
          remains is minimised by choosing <MathInline>{"g = m"}</MathInline>, and the minimum MSE is the leftover{" "}
          <MathInline>{"\\mathbb{E}[\\operatorname{Var}(Y \\mid X)]"}</MathInline>.{" "}
          <MathInline>{"\\blacksquare"}</MathInline> Every forecasting model — OLS, trees, neural networks — is an
          attempt to approximate this one object with finite data.
        </P>
      </Callout>
      <Callout kind="tip" title="Proof — the tower property (discrete case)">
        <P>
          Claim: <MathInline>{"\\mathbb{E}\\big[\\mathbb{E}[Y \\mid X]\\big] = \\mathbb{E}[Y]"}</MathInline>. Expand the
          outer expectation over the values of <MathInline>{"X"}</MathInline>:
        </P>
        <Math>{"\\sum_x P(X = x) \\sum_y y\\, P(Y = y \\mid X = x) = \\sum_y y \\sum_x P(Y = y \\mid X = x) P(X = x) = \\sum_y y\\, P(Y = y) = \\mathbb{E}[Y],"}</Math>
        <P>
          where the inner step is the law of total probability from{" "}
          <A href="/probstats/probability-axioms">Axioms, conditioning &amp; Bayes</A>. Averaging your conditional
          forecasts over what you might observe returns your unconditional forecast — you cannot expect to change your
          expectation. (This &ldquo;no free updates&rdquo; principle becomes the martingale property in{" "}
          <A href="/probstats/martingales-and-stopping">Martingales &amp; optional stopping</A>.){" "}
          <MathInline>{"\\blacksquare"}</MathInline>
        </P>
      </Callout>
      <P>
        Variance decomposes the same way — <Strong>the law of total variance</Strong> (&ldquo;Adam &amp; Eve&rdquo;,
        Eve for <em>E</em>-<em>V</em>-<em>E</em>):
      </P>
      <Math>{"\\operatorname{Var}(Y) = \\mathbb{E}\\big[\\operatorname{Var}(Y \\mid X)\\big] + \\operatorname{Var}\\big(\\mathbb{E}[Y \\mid X]\\big)."}</Math>
      <Callout kind="tip" title="Derivation — Adam &amp; Eve in three lines">
        <P>
          Start from <MathInline>{"\\operatorname{Var}(Y) = \\mathbb{E}[Y^2] - \\mathbb{E}[Y]^2"}</MathInline> and hit
          each term with the tower property:{" "}
          <MathInline>{"\\mathbb{E}[Y^2] = \\mathbb{E}\\big[\\operatorname{Var}(Y \\mid X) + \\mathbb{E}[Y \\mid X]^2\\big]"}</MathInline>{" "}
          (the conditional version of the same identity), and{" "}
          <MathInline>{"\\mathbb{E}[Y]^2 = \\big(\\mathbb{E}\\,\\mathbb{E}[Y \\mid X]\\big)^2"}</MathInline>. Subtract:
        </P>
        <Math>{"\\operatorname{Var}(Y) = \\mathbb{E}\\big[\\operatorname{Var}(Y \\mid X)\\big] + \\Big( \\mathbb{E}\\big[\\mathbb{E}[Y\\mid X]^2\\big] - \\big(\\mathbb{E}\\,\\mathbb{E}[Y \\mid X]\\big)^2 \\Big) = \\mathbb{E}\\big[\\operatorname{Var}(Y \\mid X)\\big] + \\operatorname{Var}\\big(\\mathbb{E}[Y \\mid X]\\big). \\;\\blacksquare"}</Math>
        <P>
          Total risk = average <em>within-scenario</em> risk + <em>between-scenario</em> risk. For a strategy whose
          P&amp;L depends on a hidden regime, the second term is regime risk — invisible in any single regime&rsquo;s
          backtest, and the reason <A href="/tutorials/regime-detection">regime detection</A> matters.
        </P>
      </Callout>
      <ChartFigure
        name="ps/conditional_expectation"
        alt="A scatter of Y against X with the conditional mean curve overlaid, and vertical slices showing the conditional distribution of Y at several values of X"
        caption="Conditional expectation as a curve through vertical slices: at each x, average the Y values in the slice. The curve minimises mean squared error among all functions of X; the scatter around it is E[Var(Y|X)], the irreducible noise."
      />
      <P>
        A closing definition worth a mention: variables are <Strong>exchangeable</Strong> if their joint law is
        invariant under permutations — weaker than iid (exchangeable variables can be correlated, like draws without
        replacement) yet strong enough to power symmetry arguments: any of <MathInline>{"n"}</MathInline> exchangeable
        variables is the maximum with probability exactly <MathInline>{"1/n"}</MathInline>. De Finetti&rsquo;s theorem
        says exchangeable sequences are mixtures of iid ones — the philosophical bedrock of{" "}
        <A href="/probstats/bayesian-inference">Bayesian inference</A>.
      </P>
      <P>
        A seeded simulation verifies the two headline formulas — the bivariate-normal conditional law and Adam &amp;
        Eve:
      </P>
      <CodeBlock
        filename="joint_checks.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
n = 500_000

# Bivariate normal: stock (12%, 30%), index (8%, 18%), rho = 0.6
mu_s, sig_s, mu_m, sig_m, rho = 0.12, 0.30, 0.08, 0.18, 0.6
z1, z2 = rng.standard_normal(n), rng.standard_normal(n)
m = mu_m + sig_m * z1                                   # index return
s = mu_s + sig_s * (rho * z1 + np.sqrt(1 - rho**2) * z2)  # stock return

# Conditional law given index ~ -10%: theory mean -6%, sd 24%
sl = (m > -0.105) & (m < -0.095)
print(s[sl].mean(), s[sl].std())        # ~ -0.060, ~0.240

# Adam & Eve: Var(S) = E[Var(S|M)] + Var(E[S|M])
within = (1 - rho**2) * sig_s**2        # 0.0576
between = (rho * sig_s / sig_m)**2 * sig_m**2  # beta^2 * Var(M) = 0.0324
print(s.var(), within + between)        # both ~0.0900 = 0.30^2`}
      />

      <Callout kind="note" title="Quant lens — diversification is a statement about the joint distribution">
        For an equal-weight portfolio of <MathInline>{"n"}</MathInline> assets, each with variance{" "}
        <MathInline>{"\\sigma^2"}</MathInline> and pairwise correlation <MathInline>{"\\rho"}</MathInline>, the
        portfolio variance is{" "}
        <MathInline>{"\\tfrac{\\sigma^2}{n} + \\tfrac{n-1}{n}\\rho\\sigma^2 \\to \\rho\\sigma^2"}</MathInline>. The
        idiosyncratic term dies at rate <MathInline>{"1/n"}</MathInline>; the correlated term <em>never dies</em>.
        Diversification eliminates only the independent part of risk, and its limit is set entirely by the average
        correlation — which is why portfolios that look diversified in calm markets (low{" "}
        <MathInline>{"\\rho"}</MathInline>) concentrate violently in crises, when correlations lurch toward one. Risk
        budgets built off the joint distribution, not a stack of marginals, are the subject of{" "}
        <A href="/tutorials/portfolio-construction">Portfolio construction</A> and{" "}
        <A href="/tutorials/risk-management">Risk management</A>.
      </Callout>

      <H2>Interview problems</H2>

      <Callout kind="note" title="Problem 1 — E[X | X + Y]">
        <P>
          <MathInline>{"X, Y"}</MathInline> are iid with finite mean. Find{" "}
          <MathInline>{"\\mathbb{E}[X \\mid X + Y = s]"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> By symmetry (exchangeability), <MathInline>{"X"}</MathInline> and{" "}
          <MathInline>{"Y"}</MathInline> have identical conditional laws given the sum, so{" "}
          <MathInline>{"\\mathbb{E}[X \\mid S] = \\mathbb{E}[Y \\mid S]"}</MathInline>. But linearity forces{" "}
          <MathInline>{"\\mathbb{E}[X \\mid S] + \\mathbb{E}[Y \\mid S] = \\mathbb{E}[X + Y \\mid S] = S"}</MathInline>.
          Therefore
        </P>
        <Math>{"\\mathbb{E}[X \\mid X + Y = s] = \\frac{s}{2},"}</Math>
        <P>
          with no distribution needed — the answer an interviewer wants in one breath. Generalisation: for{" "}
          <MathInline>{"n"}</MathInline> iid terms,{" "}
          <MathInline>{"\\mathbb{E}[X_1 \\mid \\sum_{i=1}^n X_i = s] = s/n"}</MathInline>. The grinding alternative
          (write the joint density, condition, integrate) takes ten minutes and works only for named distributions;
          symmetry works for all of them.
        </P>
      </Callout>

      <Callout kind="note" title="Problem 2 — Correlation of X and X + Y">
        <P>
          <MathInline>{"X, Y"}</MathInline> are iid with variance <MathInline>{"\\sigma^2"}</MathInline>. Find{" "}
          <MathInline>{"\\operatorname{Corr}(X, X + Y)"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Bilinearity:{" "}
          <MathInline>{"\\operatorname{Cov}(X, X+Y) = \\operatorname{Var}(X) + \\operatorname{Cov}(X, Y) = \\sigma^2 + 0"}</MathInline>.
          The scales: <MathInline>{"\\sigma_X = \\sigma"}</MathInline>,{" "}
          <MathInline>{"\\sigma_{X+Y} = \\sigma\\sqrt{2}"}</MathInline>. So
        </P>
        <Math>{"\\operatorname{Corr}(X, X+Y) = \\frac{\\sigma^2}{\\sigma \\cdot \\sigma\\sqrt{2}} = \\frac{1}{\\sqrt{2}} \\approx 0.707."}</Math>
        <P>
          Follow-up the interviewer is holding: with <MathInline>{"n"}</MathInline> terms,{" "}
          <MathInline>{"\\operatorname{Corr}(X_1, \\sum_1^n X_i) = 1/\\sqrt{n}"}</MathInline>. This is why a single
          asset correlates <MathInline>{"1/\\sqrt{n}"}</MathInline> with an equal-weight basket containing it, and why
          an index component can look &ldquo;highly correlated with the market&rdquo; on no signal at all — a trap in
          naive <A href="/tutorials/alpha-vs-beta">alpha attribution</A>.
        </P>
      </Callout>

      <Callout kind="note" title="Problem 3 — Sum of n dice, given the first">
        <P>
          Roll five fair dice. The first shows a 6. What is the expected total of all five?
        </P>
        <P>
          <Strong>Solution.</Strong> Independence means conditioning on the first die leaves the others untouched:
        </P>
        <Math>{"\\mathbb{E}\\Big[\\sum_{i=1}^5 X_i \\,\\Big|\\, X_1 = 6\\Big] = 6 + 4 \\times 3.5 = 20."}</Math>
        <P>
          The point of the question is the contrast with Problem 1: conditioning on a <em>component</em> shifts the
          expectation additively, while conditioning on the <em>sum</em> redistributes it symmetrically. A sharper
          variant: given the <em>total</em> of five dice is 20, the expected first die is{" "}
          <MathInline>{"20/5 = 4"}</MathInline> by exchangeability — same machinery, opposite direction. Confusing the
          two directions (conditioning on parts vs wholes) is the most common error in this problem family — the
          gambler&rsquo;s fallacy is exactly the belief that components must compensate within a fixed-sum story that
          nobody promised.
        </P>
      </Callout>

      <Callout kind="note" title="Problem 4 — Joint law of the min and max of uniforms">
        <P>
          <MathInline>{"U_1, \\dots, U_n"}</MathInline> are iid Unif(0,1). Find the joint density of{" "}
          <MathInline>{"(m, M) = (\\min, \\max)"}</MathInline>, and{" "}
          <MathInline>{"\\mathbb{E}[M - m]"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Start from the joint CDF-style event: for{" "}
          <MathInline>{"x < y"}</MathInline>,{" "}
          <MathInline>{"P(m > x, M \\le y) = P(\\text{all } U_i \\in (x, y]) = (y - x)^n"}</MathInline>. Differentiate
          once in <MathInline>{"y"}</MathInline> and once in <MathInline>{"x"}</MathInline> (with a sign for the
          direction of the min event):
        </P>
        <Math>{"f_{m,M}(x, y) = n(n-1)(y - x)^{n-2}, \\qquad 0 \\le x < y \\le 1."}</Math>
        <P>
          Marginally <MathInline>{"M = U_{(n)}"}</MathInline> is Beta(<MathInline>{"n"}</MathInline>, 1) with mean{" "}
          <MathInline>{"n/(n+1)"}</MathInline> and <MathInline>{"m = U_{(1)}"}</MathInline> is Beta(1,{" "}
          <MathInline>{"n"}</MathInline>) with mean <MathInline>{"1/(n+1)"}</MathInline>, so the expected range is{" "}
          <MathInline>{"\\mathbb{E}[M - m] = \\tfrac{n}{n+1} - \\tfrac{1}{n+1} = \\tfrac{n-1}{n+1}"}</MathInline>. Note
          min and max are <em>positively correlated</em> (a high min drags the max up) — independence would be the wrong
          instinct. The full order-statistics toolkit arrives in{" "}
          <A href="/probstats/order-statistics">Order statistics &amp; extremes</A>.
        </P>
      </Callout>

      <Callout kind="note" title="Problem 5 — Variance of a correlated portfolio">
        <P>
          Two assets have volatilities 20% and 30% with correlation 0.5. You hold weights 60/40. What is the portfolio
          volatility? What correlation would make a 50/50 portfolio of two 20%-vol assets completely riskless?
        </P>
        <P>
          <Strong>Solution.</Strong> Apply{" "}
          <MathInline>{"\\sigma_p^2 = w_1^2\\sigma_1^2 + w_2^2\\sigma_2^2 + 2 w_1 w_2 \\rho \\sigma_1 \\sigma_2"}</MathInline>:
        </P>
        <Math>{"\\sigma_p^2 = 0.36(0.04) + 0.16(0.09) + 2(0.6)(0.4)(0.5)(0.2)(0.3) = 0.0144 + 0.0144 + 0.0144 = 0.0432,"}</Math>
        <P>
          so <MathInline>{"\\sigma_p = \\sqrt{0.0432} \\approx 20.8\\%"}</MathInline> — barely above the safer
          asset&rsquo;s 20%, despite 40% of the book in the 30%-vol asset: that is diversification quantified. For the
          second part, set{" "}
          <MathInline>{"\\sigma_p^2 = \\tfrac14\\sigma^2 + \\tfrac14\\sigma^2 + \\tfrac12\\rho\\sigma^2 = \\tfrac{\\sigma^2}{2}(1 + \\rho) = 0"}</MathInline>{" "}
          — which requires <MathInline>{"\\rho = -1"}</MathInline>: perfect negative correlation, i.e. an exact hedge.
          Cauchy&ndash;Schwarz says no joint distribution can do better, which is why a true riskless hedge requires a{" "}
          <em>linear</em> relationship — the deep reason derivatives are hedged with their underlyings and not with
          proxies.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> exact distributions are a luxury; often all you have is a mean and a variance, and you
        still need to bound the probability of disaster. Markov, Chebyshev, Jensen, Hoeffding — the art of saying
        something rigorous with almost no assumptions.{" "}
        <A href="/probstats/inequalities-and-bounds">Inequalities &amp; tail bounds</A>.
      </P>
    </>
  );
}
