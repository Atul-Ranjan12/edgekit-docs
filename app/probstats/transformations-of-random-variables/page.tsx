import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Transformations of random variables" };

export default function Page() {
  return (
    <>
      <H1>Transformations of random variables</H1>
      <Lead>
        You rarely get to work with the variable you were given: prices are exponentials of returns, risk is a
        maximum over desks, a portfolio is a sum. This chapter builds the complete toolkit for finding the
        distribution of <MathInline>{"Y = g(X)"}</MathInline> — the CDF method as universal fallback, the
        change-of-variables formula and its Jacobian, convolutions for sums, product CDFs for extremes, and the
        probability integral transform that turns uniform noise into any distribution you like. The recurring
        picture is conservation of mass: a transformation moves probability around without creating or destroying
        it, and every formula here is an accounting identity for where the mass went.
      </Lead>

      <Callout kind="tip" title="Intuition — probability is mass; a transformation is a flow">
        <P>
          Picture the distribution of <MathInline>{"X"}</MathInline> as a unit of sand spread along the line with
          local thickness <MathInline>{"f_X"}</MathInline>. The map <MathInline>{"g"}</MathInline> picks up every
          grain at <MathInline>{"x"}</MathInline> and drops it at <MathInline>{"g(x)"}</MathInline>: no sand is
          created or lost, but compression piles the same sand higher and stretching thins it out. Every formula in
          this chapter — the Jacobian factor, the convolution integral, the chi-square density blowing up at zero —
          is this one picture written in calculus. When in doubt, forget densities entirely and track the mass
          directly through the CDF: that method never fails.
        </P>
      </Callout>

      <H2>The CDF method: the universal fallback</H2>
      <P>
        To find the distribution of <MathInline>{"Y = g(X)"}</MathInline>, compute{" "}
        <MathInline>{"F_Y(y) = P(g(X) \\le y)"}</MathInline> by expressing the event{" "}
        <MathInline>{"\\{g(X) \\le y\\}"}</MathInline> as a set of <MathInline>{"x"}</MathInline>-values, reading
        its probability off <MathInline>{"F_X"}</MathInline>, and differentiating. This works for <em>any</em>{" "}
        <MathInline>{"g"}</MathInline> — monotone or not — because it manipulates probabilities (honest numbers)
        rather than densities (rates). Every fancier formula below is a shortcut through this computation.
      </P>
      <Callout kind="tip" title="Worked example — Y = X² for a uniform, and for a normal">
        <P>
          <Strong>Uniform.</Strong> Let <MathInline>{"U \\sim \\mathrm{Unif}(0,1)"}</MathInline>,{" "}
          <MathInline>{"Y = U^2"}</MathInline>. For <MathInline>{"y \\in (0,1)"}</MathInline>,{" "}
          <MathInline>{"F_Y(y) = P(U^2 \\le y) = P(U \\le \\sqrt{y}) = \\sqrt{y}"}</MathInline>, so
        </P>
        <Math>{"f_Y(y) = \\frac{d}{dy}\\sqrt{y} = \\frac{1}{2\\sqrt{y}}, \\qquad 0 < y < 1."}</Math>
        <P>
          The density is unbounded near 0 — more on why in a moment — yet integrates to 1:{" "}
          <MathInline>{"\\int_0^1 \\tfrac{1}{2\\sqrt{y}}\\,dy = 1"}</MathInline>; and since{" "}
          <MathInline>{"F_Y(1/4) = 1/2"}</MathInline>, half the mass lands below <MathInline>{"1/4"}</MathInline>.
        </P>
        <P>
          <Strong>Normal.</Strong> Let <MathInline>{"X \\sim N(0,1)"}</MathInline>,{" "}
          <MathInline>{"Y = X^2"}</MathInline>. Now the map is two-to-one, and the CDF method handles it without
          blinking: <MathInline>{"F_Y(y) = P(-\\sqrt{y} \\le X \\le \\sqrt{y}) = 2\\Phi(\\sqrt{y}) - 1"}</MathInline>{" "}
          for <MathInline>{"y > 0"}</MathInline>. Differentiating with the chain rule,
        </P>
        <Math>{"f_Y(y) = 2\\,\\varphi(\\sqrt{y}) \\cdot \\frac{1}{2\\sqrt{y}} = \\frac{1}{\\sqrt{2\\pi y}}\\,e^{-y/2}, \\qquad y > 0."}</Math>
        <P>
          This is the <Strong>chi-square distribution with 1 degree of freedom</Strong> — the building block of
          every variance estimate. Both densities blow up at 0 for the same reason: squaring compresses the whole
          neighbourhood of <MathInline>{"x = 0"}</MathInline> (where the parent density is largest) into a tiny
          sliver near <MathInline>{"y = 0"}</MathInline>, and the sand piles up.
        </P>
      </Callout>

      <H2>Change of variables: the Jacobian factor</H2>
      <P>
        When <MathInline>{"g"}</MathInline> is strictly monotone and differentiable, the CDF method can be run once
        and packaged as a formula. For increasing <MathInline>{"g"}</MathInline>,{" "}
        <MathInline>{"F_Y(y) = F_X(g^{-1}(y))"}</MathInline> and the chain rule differentiates it; for decreasing{" "}
        <MathInline>{"g"}</MathInline> a minus sign appears, and the absolute value covers both cases:
      </P>
      <Math>{"f_Y(y) = f_X\\big(g^{-1}(y)\\big)\\,\\left|\\frac{d\\,g^{-1}(y)}{dy}\\right|."}</Math>
      <P>
        Read the factor <MathInline>{"|d g^{-1}/dy|"}</MathInline> as a <Strong>local exchange rate between
        lengths</Strong>: a small interval <MathInline>{"[y, y + dy]"}</MathInline> of output is the image of an
        input interval of length <MathInline>{"|d g^{-1}/dy|\\,dy"}</MathInline>, whose mass is exactly what lands
        on <MathInline>{"[y, y+dy]"}</MathInline>. Equate that mass to <MathInline>{"f_Y(y)\\,dy"}</MathInline>,
        cancel the <MathInline>{"dy"}</MathInline>, and the formula appears. Where the map stretches, the same mass
        covers more ground and the density is diluted; where it compresses, the density is concentrated.
      </P>
      <Callout kind="warn" title="Density is not probability">
        <P>
          A density carries <em>units</em>: probability per unit length of <MathInline>{"y"}</MathInline>. Measure
          a waiting time in seconds instead of hours and the density changes by a factor of 3600 while every
          actual probability stays fixed. That is why densities can exceed 1 (the{" "}
          <MathInline>{"1/(2\\sqrt{y})"}</MathInline> above is 5 at <MathInline>{"y = 0.01"}</MathInline>) and even
          diverge, and why <MathInline>{"f_Y(y) \\ne f_X(g^{-1}(y))"}</MathInline>: forgetting the Jacobian
          silently asserts that the map neither stretches nor compresses anything — true only for shifts.
          Probabilities are invariant under the flow; densities are not.
        </P>
      </Callout>
      <ChartFigure
        name="ps/change_of_variables"
        alt="Histogram of Y equals U squared for U uniform on (0,1), with the theoretical density one over two root y overlaid, showing density diverging near zero"
        caption="Mass conservation under squaring: the histogram of Y = U² matches the theoretical density 1/(2√y), which diverges at 0. The map compresses the input interval (0,1) hardest near 0 — the whole stretch of u-values below 0.1 lands in (0, 0.01) — so the same probability mass occupies less room and the density piles up. Mass is conserved; density is not."
      />
      <Callout kind="tip" title="Worked example — linear maps, and a scale check">
        <P>
          For <MathInline>{"Y = aX + b"}</MathInline>: <MathInline>{"g^{-1}(y) = (y-b)/a"}</MathInline>, Jacobian{" "}
          <MathInline>{"1/|a|"}</MathInline>, so{" "}
          <MathInline>{"f_Y(y) = \\tfrac{1}{|a|} f_X\\big(\\tfrac{y-b}{a}\\big)"}</MathInline>. This is why the{" "}
          <MathInline>{"N(\\mu, \\sigma^2)"}</MathInline> density carries a{" "}
          <MathInline>{"1/\\sigma"}</MathInline> out front, and why an{" "}
          <MathInline>{"\\mathrm{Exp}(\\lambda)"}</MathInline> density is{" "}
          <MathInline>{"\\lambda e^{-\\lambda y}"}</MathInline>: stretching a standard exponential by{" "}
          <MathInline>{"1/\\lambda"}</MathInline> dilutes its density by the same factor. Sanity-check every
          transformation against the linear case — a formula that gets <MathInline>{"aX"}</MathInline> wrong is
          missing its Jacobian.
        </P>
      </Callout>

      <H2>Log and exp: the lognormal</H2>
      <P>
        The most important nonlinear map in finance is the exponential. If{" "}
        <MathInline>{"X \\sim N(\\mu, \\sigma^2)"}</MathInline> and <MathInline>{"Y = e^X"}</MathInline>, then{" "}
        <MathInline>{"g^{-1}(y) = \\ln y"}</MathInline> with Jacobian <MathInline>{"1/y"}</MathInline>, and the
        change-of-variables formula gives the <Strong>lognormal</Strong> density
      </P>
      <Math>{"f_Y(y) = \\frac{1}{y\\,\\sigma\\sqrt{2\\pi}}\\,\\exp\\!\\left(-\\frac{(\\ln y - \\mu)^2}{2\\sigma^2}\\right), \\qquad y > 0."}</Math>
      <P>
        Asset prices are modelled lognormal for a structural reason: prices compound multiplicatively, so the log
        price is a <em>sum</em> of many small log returns, approximately normal by the CLT (
        <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>). Exponentiating yields a lognormal price —
        automatically positive, skewed right, fat upper tail. The applied consequences of working in logs are
        developed in <A href="/tutorials/returns-and-compounding">returns &amp; compounding</A>.
      </P>
      <Callout kind="warn" title="The mean of a lognormal is NOT e^μ">
        <P>
          The median of <MathInline>{"Y = e^X"}</MathInline> is <MathInline>{"e^\\mu"}</MathInline> — monotone maps
          carry quantiles across exactly. The <em>mean</em> is strictly larger:
        </P>
        <Math>{"\\mathbb{E}[e^X] = e^{\\mu + \\sigma^2/2} \\;>\\; e^{\\mu} = e^{\\mathbb{E}[X]}."}</Math>
        <P>
          The convex function <MathInline>{"e^x"}</MathInline> amplifies upside deviations more than it damps
          downside ones, so averaging after the map beats mapping the average — a first sighting of Jensen&rsquo;s
          inequality, proved properly in{" "}
          <A href="/probstats/inequalities-and-bounds">inequalities &amp; bounds</A>. With{" "}
          <MathInline>{"\\sigma = 0.2"}</MathInline> (an ordinary annual equity vol) the factor is{" "}
          <MathInline>{"e^{0.02} \\approx 1.020"}</MathInline> — a 2% gap between mean and median, every year, from
          curvature alone.
        </P>
      </Callout>
      <Callout kind="note" title="Quant lens — volatility drag is a change of variables">
        <P>
          A strategy whose <em>log</em> return has mean <MathInline>{"\\mu"}</MathInline> and variance{" "}
          <MathInline>{"\\sigma^2"}</MathInline> per period grows wealth at median rate{" "}
          <MathInline>{"e^\\mu"}</MathInline> but expected rate <MathInline>{"e^{\\mu + \\sigma^2/2}"}</MathInline>;
          equivalently, a simple return with mean <MathInline>{"m"}</MathInline> compounds at roughly{" "}
          <MathInline>{"m - \\sigma^2/2"}</MathInline> in log terms. That <MathInline>{"\\sigma^2/2"}</MathInline>{" "}
          is <em>volatility drag</em>: two strategies with identical average returns but different vols end at
          different wealth, and the arithmetic-mean backtest column overstates what you will compound — the median
          outcome, not the mean, is what a single account experiences (
          <A href="/tutorials/position-sizing">position sizing</A>). When a backtest metric and your account
          balance disagree, suspect a transformation applied on the wrong side of the expectation.
        </P>
      </Callout>

      <H2>Min and max: extremes via CDFs</H2>
      <P>
        For extremes of <Strong>independent</Strong> variables the CDF method is the natural tool, because max and
        min turn into intersections of independent events:
      </P>
      <Math>{"P(\\max_i X_i \\le x) = \\prod_{i=1}^n F_i(x), \\qquad P(\\min_i X_i > x) = \\prod_{i=1}^n \\big(1 - F_i(x)\\big)."}</Math>
      <P>
        The maximum is small only if <em>everyone</em> is small; the minimum is large only if <em>everyone</em> is
        large. For i.i.d. variables these become <MathInline>{"F(x)^n"}</MathInline> and{" "}
        <MathInline>{"1 - (1 - F(x))^n"}</MathInline>. The full machinery of ranked values — every intermediate
        rank, not just the two ends — is the subject of{" "}
        <A href="/probstats/order-statistics">order statistics</A>.
      </P>
      <Callout kind="tip" title="Worked example — the minimum of exponentials is exponential">
        <P>
          Let <MathInline>{"X_i \\sim \\mathrm{Exp}(\\lambda_i)"}</MathInline> be independent, so{" "}
          <MathInline>{"P(X_i > x) = e^{-\\lambda_i x}"}</MathInline>. Then
        </P>
        <Math>{"P\\big(\\min_i X_i > x\\big) = \\prod_i e^{-\\lambda_i x} = e^{-(\\lambda_1 + \\cdots + \\lambda_n)x},"}</Math>
        <P>
          so <MathInline>{"\\min_i X_i \\sim \\mathrm{Exp}(\\lambda_1 + \\cdots + \\lambda_n)"}</MathInline>:
          exponential with the <em>summed</em> rates. Servers failing at rates 1, 2, and 3 per year produce a
          first failure at rate 6 — expected wait two months; moreover{" "}
          <MathInline>{"P(X_j \\text{ is the minimum}) = \\lambda_j / \\sum_i \\lambda_i"}</MathInline>. This pair
          of facts is the engine room of <A href="/probstats/poisson-processes">Poisson processes</A>: merging
          independent streams adds their rates because the next arrival is a minimum of exponential waits.
        </P>
      </Callout>

      <H2>Sums: convolution</H2>
      <P>
        For independent <MathInline>{"X"}</MathInline> and <MathInline>{"Y"}</MathInline>, the density of{" "}
        <MathInline>{"S = X + Y"}</MathInline> is the <Strong>convolution</Strong>
      </P>
      <Math>{"f_S(s) = \\int_{-\\infty}^{\\infty} f_X(x)\\,f_Y(s - x)\\,dx, \\qquad P(S = s) = \\sum_x P(X = x)\\,P(Y = s - x) \\text{ (discrete)}."}</Math>
      <P>
        Read it as a sweep over the ways to land on <MathInline>{"s"}</MathInline>: whatever the first variable
        contributes, the second must supply exactly the rest, and independence multiplies the densities. The
        discrete version is how two dice make 7 more often than 12 — more ways to split it.
      </P>
      <Callout kind="tip" title="Derivation — the triangle density of two uniforms">
        <P>
          Let <MathInline>{"U_1, U_2 \\sim \\mathrm{Unif}(0,1)"}</MathInline> independent,{" "}
          <MathInline>{"S = U_1 + U_2 \\in (0, 2)"}</MathInline>. The integrand{" "}
          <MathInline>{"f_{U_1}(x) f_{U_2}(s-x)"}</MathInline> equals 1 exactly on the overlap of{" "}
          <MathInline>{"(0,1)"}</MathInline> and <MathInline>{"(s-1, s)"}</MathInline>, so the density of{" "}
          <MathInline>{"S"}</MathInline> is the <em>length of that overlap</em>:
        </P>
        <Math>{"f_S(s) = \\begin{cases} s, & 0 \\le s \\le 1, \\\\ 2 - s, & 1 \\le s \\le 2. \\end{cases}"}</Math>
        <P>
          A triangle peaking at 1: slide a unit window across a unit block and record the overlap — maximal when
          centred, shrinking linearly toward the ends. There are simply more ways to make 1 than to make 0.1 (both
          variables must be tiny). Add a third uniform and the density turns piecewise quadratic and bell-ish; add
          thirty and it is visually indistinguishable from a normal — convolution smooths, and iterated convolution
          is the CLT in the making (<A href="/probstats/lln-and-clt">LLN &amp; CLT</A>).
        </P>
      </Callout>
      <P>
        One closure fact to keep loaded — <Strong>normal + normal = normal:</Strong> for independent{" "}
        <MathInline>{"X \\sim N(\\mu_1, \\sigma_1^2)"}</MathInline> and{" "}
        <MathInline>{"Y \\sim N(\\mu_2, \\sigma_2^2)"}</MathInline>,{" "}
        <MathInline>{"X + Y \\sim N(\\mu_1 + \\mu_2,\\; \\sigma_1^2 + \\sigma_2^2)"}</MathInline>. Grinding the
        convolution integral proves it, but the civilised route is through transforms:{" "}
        <A href="/probstats/generating-functions">generating functions</A> turn convolution into multiplication —
        whenever a convolution integral looks painful, that chapter&rsquo;s machinery is the shortcut.
      </P>

      <H2>Ratios: the Cauchy distribution</H2>
      <P>
        Let <MathInline>{"X, Y \\sim N(0,1)"}</MathInline> be independent and{" "}
        <MathInline>{"Z = X/Y"}</MathInline>. Given <MathInline>{"Y = y"}</MathInline>,{" "}
        <MathInline>{"Z = X/y"}</MathInline> has density <MathInline>{"|y|\\,\\varphi(zy)"}</MathInline> (the
        linear-map rule again); averaging over <MathInline>{"y"}</MathInline>:
      </P>
      <Math>{"f_Z(z) = \\int_{-\\infty}^{\\infty} |y|\\,\\varphi(zy)\\,\\varphi(y)\\,dy = \\frac{1}{2\\pi}\\int_{-\\infty}^{\\infty} |y|\\,e^{-(1+z^2)y^2/2}\\,dy = \\frac{1}{\\pi(1 + z^2)}."}</Math>
      <P>
        (The last integral is elementary after substituting <MathInline>{"t = y^2"}</MathInline>.) This is the{" "}
        <Strong>Cauchy distribution</Strong> — bell-shaped near the centre, pathological in the tails:{" "}
        <MathInline>{"f_Z(z) \\sim 1/(\\pi z^2)"}</MathInline>, so{" "}
        <MathInline>{"\\int |z| f_Z(z)\\,dz"}</MathInline> diverges and <Strong>the Cauchy has no mean</Strong> —
        not a large mean, no mean. The mechanism is visible in the construction: the denominator spends real time
        near zero, and dividing by a near-zero produces occasional enormous outputs.
      </P>
      <P>
        The consequence for averages is brutal: if <MathInline>{"Z_1, \\dots, Z_n"}</MathInline> are i.i.d. Cauchy,
        their sample mean is <em>exactly Cauchy again</em> — averaging a million observations leaves you precisely
        as uncertain as one. The LLN&rsquo;s hypothesis <MathInline>{"\\mathbb{E}|Z| < \\infty"}</MathInline> fails
        and its conclusion fails with it, the canonical fat-tail failure dissected in{" "}
        <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>. Any pipeline that averages ratios of noisy quantities —
        hedge ratios from short windows, statistics with tiny denominators — is flirting with this regime, and the
        symptom is sample means that never settle down.
      </P>

      <H2>The probability integral transform</H2>
      <P>
        One transformation is so useful it gets its own name. Let <MathInline>{"X"}</MathInline> have a
        continuous, strictly increasing CDF <MathInline>{"F"}</MathInline>:
      </P>
      <Ul>
        <Li>
          <Strong>Forward:</Strong> <MathInline>{"F(X) \\sim \\mathrm{Unif}(0,1)"}</MathInline> — any continuous
          variable, pushed through its own CDF, becomes uniform.
        </Li>
        <Li>
          <Strong>Backward:</Strong> if <MathInline>{"U \\sim \\mathrm{Unif}(0,1)"}</MathInline>, then{" "}
          <MathInline>{"F^{-1}(U) \\sim F"}</MathInline> — a uniform, pushed through any inverse CDF, acquires
          that distribution.
        </Li>
      </Ul>
      <Callout kind="tip" title="Proof — both directions in two lines">
        <P>
          Forward: for <MathInline>{"u \\in (0,1)"}</MathInline>,{" "}
          <MathInline>{"P(F(X) \\le u) = P(X \\le F^{-1}(u)) = F(F^{-1}(u)) = u"}</MathInline> — the uniform CDF.
          Backward: <MathInline>{"P(F^{-1}(U) \\le x) = P(U \\le F(x)) = F(x)"}</MathInline>.{" "}
          <span>&#9632;</span> Both lines are one move — <MathInline>{"F"}</MathInline> is monotone, so applying it
          to both sides of an inequality preserves the event. Intuitively, <MathInline>{"F(X)"}</MathInline> is
          the <em>rank</em> of <MathInline>{"X"}</MathInline> within its own distribution, and your rank in your
          own distribution is uniform by construction.
        </P>
      </Callout>
      <P>
        The backward direction is <Strong>inverse-transform sampling</Strong>, the foundation of simulation: a
        generator that only produces uniforms can produce anything with a computable inverse CDF — for the
        exponential, <MathInline>{"F^{-1}(u) = -\\ln(1-u)/\\lambda"}</MathInline>, verified in code below. This is
        how <A href="/probstats/monte-carlo-methods">Monte Carlo methods</A> manufacture their raw material; the
        forward direction is how models are audited (a correct model&rsquo;s CDF applied to real data must be
        uniform), and why order statistics of <em>any</em> continuous distribution reduce to those of uniforms (
        <A href="/probstats/order-statistics">order statistics</A>) — rank first, transform later.
      </P>

      <H2>Several variables at once: the multivariate Jacobian</H2>
      <P>
        The one-dimensional formula generalises verbatim, the derivative promoted to a determinant: if{" "}
        <MathInline>{"g: \\mathbb{R}^n \\to \\mathbb{R}^n"}</MathInline> is a differentiable bijection and{" "}
        <MathInline>{"\\mathbf{Y} = g(\\mathbf{X})"}</MathInline>, then
      </P>
      <Math>{"f_{\\mathbf{Y}}(\\mathbf{y}) = f_{\\mathbf{X}}\\big(g^{-1}(\\mathbf{y})\\big)\\,\\big|\\det J_{g^{-1}}(\\mathbf{y})\\big|,"}</Math>
      <P>
        where <MathInline>{"J_{g^{-1}}"}</MathInline> is the matrix of partial derivatives of the inverse map. The
        determinant is the volume exchange rate: a small box <MathInline>{"d\\mathbf{y}"}</MathInline> of output
        pulls back to a parallelepiped of volume <MathInline>{"|\\det J|\\,d\\mathbf{y}"}</MathInline>, and mass
        conservation does the rest — the same sand-pile argument, one dimension up.
      </P>
      <Callout kind="tip" title="Worked example — Box-Muller: two uniforms in, two normals out">
        <P>
          Let <MathInline>{"U_1, U_2 \\sim \\mathrm{Unif}(0,1)"}</MathInline> be independent and set
        </P>
        <Math>{"Z_1 = \\sqrt{-2\\ln U_1}\\,\\cos(2\\pi U_2), \\qquad Z_2 = \\sqrt{-2\\ln U_1}\\,\\sin(2\\pi U_2)."}</Math>
        <P>
          Claim: <MathInline>{"Z_1, Z_2"}</MathInline> are independent standard normals. Sketch: the joint density
          of two standard normals, <MathInline>{"\\tfrac{1}{2\\pi} e^{-(z_1^2 + z_2^2)/2}"}</MathInline>, becomes
          in polar coordinates (area element <MathInline>{"r\\,dr\\,d\\theta"}</MathInline>, Jacobian{" "}
          <MathInline>{"r"}</MathInline>) the product{" "}
          <MathInline>{"\\big(\\tfrac{1}{2\\pi}\\,d\\theta\\big)\\big(r e^{-r^2/2}\\,dr\\big)"}</MathInline>: a
          uniform angle, independent of a radius whose square is <MathInline>{"\\mathrm{Exp}(1/2)"}</MathInline>.
          Box-Muller builds exactly that pair from two uniforms —{" "}
          <MathInline>{"\\Theta = 2\\pi U_2"}</MathInline> is the uniform angle, and{" "}
          <MathInline>{"R^2 = -2\\ln U_1"}</MathInline> is <MathInline>{"\\mathrm{Exp}(1/2)"}</MathInline> by
          inverse-transform sampling — then converts back to Cartesian. <span>&#9632;</span> Note the miracle:
          the outputs share one <MathInline>{"R"}</MathInline> and one <MathInline>{"\\Theta"}</MathInline> yet
          come out independent — a rotational-symmetry fingerprint unique to the Gaussian, and a workhorse of{" "}
          <A href="/probstats/monte-carlo-methods">Monte Carlo methods</A>.
        </P>
      </Callout>

      <H2>Simulation check: triangle density and inverse-transform sampling</H2>
      <P>
        Two claims verified numerically: the triangle density, and inverse-transform exponentials vs numpy.
      </P>
      <CodeBlock
        filename="transform_checks.py"
        code={`import numpy as np

rng = np.random.default_rng(23)
n = 1_000_000

# --- 1. Triangle density of U1 + U2 ---------------------------------
s = rng.random(n) + rng.random(n)
tri = lambda x: np.where(x <= 1, x, 2 - x)          # theoretical density
for lo, hi in [(0.4, 0.5), (0.95, 1.05), (1.7, 1.8)]:
    emp = np.mean((s >= lo) & (s < hi)) / (hi - lo)  # empirical density
    mid = (lo + hi) / 2
    print(f"density near s={mid:.2f}:  empirical {emp:.4f}   theory {tri(mid):.4f}")

# --- 2. Inverse-transform exponential vs numpy's exponential --------
lam = 1.5
u = rng.random(n)
x_inv = -np.log(1 - u) / lam          # F^{-1}(U) = -ln(1-U)/lambda
x_np  = rng.exponential(1 / lam, n)   # numpy's own sampler

print(f"\\nmean:   inverse {x_inv.mean():.4f}   numpy {x_np.mean():.4f}   theory {1/lam:.4f}")
print(f"var:    inverse {x_inv.var():.4f}   numpy {x_np.var():.4f}   theory {1/lam**2:.4f}")
for q in [0.5, 0.95]:
    th = -np.log(1 - q) / lam
    print(f"q={q}:  inverse {np.quantile(x_inv, q):.4f}   "
          f"numpy {np.quantile(x_np, q):.4f}   theory {th:.4f}")
# The two samplers agree to Monte Carlo error: F^{-1}(U) IS the exponential.`}
      />

      <H2>Practice problems</H2>
      <P>
        Five problems testing whether the mass-conservation picture is really installed — each a
        one-transformation question with a standard trap.
      </P>
      <Callout kind="note" title="Problem 1 — the reciprocal of a uniform">
        <P>
          <MathInline>{"X \\sim \\mathrm{Unif}(1, 2)"}</MathInline>, <MathInline>{"Y = 1/X"}</MathInline>. Find the
          density of <MathInline>{"Y"}</MathInline> and check it integrates to 1.
        </P>
        <P>
          <Strong>Solution.</Strong> <MathInline>{"Y"}</MathInline> lives on{" "}
          <MathInline>{"(1/2, 1)"}</MathInline>. CDF method with a decreasing map:{" "}
          <MathInline>{"F_Y(y) = P(1/X \\le y) = P(X \\ge 1/y) = 2 - 1/y"}</MathInline>, using{" "}
          <MathInline>{"F_X(x) = x - 1"}</MathInline>. Differentiate:{" "}
          <MathInline>{"f_Y(y) = 1/y^2"}</MathInline> on <MathInline>{"(1/2, 1)"}</MathInline>. Check:{" "}
          <MathInline>{"\\int_{1/2}^{1} y^{-2}\\,dy = [-1/y]_{1/2}^{1} = -1 + 2 = 1"}</MathInline>. &#10003; The
          density is 4 at <MathInline>{"y = 1/2"}</MathInline> and 1 at <MathInline>{"y = 1"}</MathInline>:
          inversion compresses the far end of <MathInline>{"(1,2)"}</MathInline> into a sliver near{" "}
          <MathInline>{"1/2"}</MathInline>, so mass piles up there. The naive answer &ldquo;uniform on{" "}
          <MathInline>{"(1/2, 1)"}</MathInline>&rdquo; is the missing-Jacobian error: nonlinear maps do not preserve
          uniformity.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — the maximum of n uniforms">
        <P>
          <MathInline>{"U_1, \\dots, U_n \\sim \\mathrm{Unif}(0,1)"}</MathInline> i.i.d.,{" "}
          <MathInline>{"M = \\max_i U_i"}</MathInline>. Find the distribution of <MathInline>{"M"}</MathInline> and
          its expectation.
        </P>
        <P>
          <Strong>Solution.</Strong> Product of CDFs:{" "}
          <MathInline>{"F_M(x) = P(\\text{all } U_i \\le x) = x^n"}</MathInline> on{" "}
          <MathInline>{"(0,1)"}</MathInline>, so <MathInline>{"f_M(x) = n x^{n-1}"}</MathInline>, piling up against
          1 as <MathInline>{"n"}</MathInline> grows. Expectation:{" "}
          <MathInline>{"\\mathbb{E}[M] = \\int_0^1 n x^n\\,dx = \\tfrac{n}{n+1}"}</MathInline> — with{" "}
          <MathInline>{"n = 9"}</MathInline>, <MathInline>{"0.9"}</MathInline>; with{" "}
          <MathInline>{"n = 99"}</MathInline>, <MathInline>{"0.99"}</MathInline>; the gap to 1 shrinks like{" "}
          <MathInline>{"1/(n+1)"}</MathInline>. The best backtest among <MathInline>{"n"}</MathInline> random
          strategies behaves the same way — the running maximum drifts up mechanically, edge or no edge, the
          selection-bias engine quantified in{" "}
          <A href="/probstats/multiple-testing-and-paradoxes">multiple testing &amp; paradoxes</A>.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — the half-normal">
        <P>
          <MathInline>{"X \\sim N(0,1)"}</MathInline>, <MathInline>{"Y = |X|"}</MathInline>. Find the density and
          mean of <MathInline>{"Y"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> The map is two-to-one, so use the CDF: for{" "}
          <MathInline>{"y > 0"}</MathInline>,{" "}
          <MathInline>{"F_Y(y) = P(-y \\le X \\le y) = 2\\Phi(y) - 1"}</MathInline>, giving{" "}
          <MathInline>{"f_Y(y) = 2\\varphi(y) = \\sqrt{2/\\pi}\\,e^{-y^2/2}"}</MathInline> — the{" "}
          <Strong>half-normal</Strong>: the two symmetric branches of mass fold onto one side and the density
          doubles. Mean:{" "}
          <MathInline>{"\\mathbb{E}|X| = 2\\int_0^\\infty y\\,\\varphi(y)\\,dy = 2\\varphi(0) = \\sqrt{2/\\pi} \\approx 0.798"}</MathInline>,
          since the integrand is <MathInline>{"-\\varphi'(y)"}</MathInline>. Takeaway: mean absolute deviation{" "}
          <MathInline>{"\\approx 0.8\\sigma"}</MathInline> for Gaussians — a quick fat-tail diagnostic when the
          observed ratio drifts from 0.8.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — sum of two exponentials, by convolution">
        <P>
          <MathInline>{"X, Y \\sim \\mathrm{Exp}(\\lambda)"}</MathInline> independent. Find the density of{" "}
          <MathInline>{"S = X + Y"}</MathInline> by convolution.
        </P>
        <P>
          <Strong>Solution.</Strong> Both densities vanish on negatives, so the integral runs over{" "}
          <MathInline>{"(0, s)"}</MathInline>:
        </P>
        <Math>{"f_S(s) = \\int_0^s \\lambda e^{-\\lambda x}\\,\\lambda e^{-\\lambda(s-x)}\\,dx = \\lambda^2 e^{-\\lambda s} \\int_0^s dx = \\lambda^2 s\\,e^{-\\lambda s}, \\qquad s > 0."}</Math>
        <P>
          The integrand is constant because the exponents recombine into{" "}
          <MathInline>{"e^{-\\lambda s}"}</MathInline> whatever the split — every division of the total wait is
          equally likely. The result is the <Strong>Gamma</Strong>
          <MathInline>{"(2, \\lambda)"}</MathInline> density: zero at 0 (two waits are rarely <em>both</em> tiny),
          peak at <MathInline>{"s = 1/\\lambda"}</MathInline>; iterating gives Gamma
          <MathInline>{"(n, \\lambda)"}</MathInline> — the arrival times of a{" "}
          <A href="/probstats/poisson-processes">Poisson process</A>.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — build a density from a uniform">
        <P>
          Given <MathInline>{"U \\sim \\mathrm{Unif}(0,1)"}</MathInline>, construct a random variable with
          density <MathInline>{"f(x) = 2x"}</MathInline> on <MathInline>{"(0,1)"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Inverse transform. The target CDF is{" "}
          <MathInline>{"F(x) = \\int_0^x 2t\\,dt = x^2"}</MathInline>, whose inverse is{" "}
          <MathInline>{"F^{-1}(u) = \\sqrt{u}"}</MathInline>. So{" "}
          <MathInline>{"X = \\sqrt{U}"}</MathInline> does it — check directly:{" "}
          <MathInline>{"P(\\sqrt{U} \\le x) = P(U \\le x^2) = x^2"}</MathInline>. &#10003; A pleasing duality with
          the chapter&rsquo;s opening example: squaring a uniform piles mass toward 0; square-rooting piles it
          toward 1 — and <MathInline>{"\\sqrt{U}"}</MathInline> is also the distribution of{" "}
          <MathInline>{"\\max(U_1, U_2)"}</MathInline> from Problem 2. Lesson: if you can write the CDF and invert
          it, you can simulate the distribution — no rejection, no special functions, one line of code.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> convolution integrals were the hard way — transforms turn sums into products and
        distributional identities into algebra:{" "}
        <A href="/probstats/generating-functions">Generating functions</A>.
      </P>
    </>
  );
}
