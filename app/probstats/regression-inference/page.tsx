import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Regression & Gauss-Markov" };

export default function Page() {
  return (
    <>
      <H1>Regression &amp; Gauss&ndash;Markov</H1>
      <Lead>
        Ordinary least squares is the single most-used statistical tool in finance — every beta, every alpha, every
        factor loading is a regression coefficient. This chapter builds OLS from two directions (calculus and
        geometry), states the Gauss&ndash;Markov assumptions with full precision and proves the BLUE property,
        derives the two great failure formulas — omitted-variable bias and measurement-error attenuation — and
        finishes with regression to the mean, the statistical illusion most often mistaken for skill.
      </Lead>

      <Callout kind="tip" title="Intuition — a slope is a covariance in disguise">
        <P>
          Everything in this chapter flows from one identity: the fitted slope of{" "}
          <MathInline>{"y"}</MathInline> on <MathInline>{"x"}</MathInline> is{" "}
          <MathInline>{"\\hat{\\beta} = \\mathrm{Cov}(x,y)/\\mathrm{Var}(x)"}</MathInline> — how much{" "}
          <MathInline>{"y"}</MathInline> co-moves with <MathInline>{"x"}</MathInline>, per unit of{" "}
          <MathInline>{"x"}</MathInline>&rsquo;s own movement. Once you see that, the pathologies become mechanical:
          leave out a variable correlated with <MathInline>{"x"}</MathInline> and its covariance leaks into the
          numerator (omitted-variable bias); add noise to <MathInline>{"x"}</MathInline> and the denominator inflates
          while the numerator does not (attenuation). Diagnosing a regression is an audit of one fraction.
        </P>
      </Callout>

      <H2>OLS view one — calculus and the normal equations</H2>
      <P>
        Data <MathInline>{"(x_i, y_i)"}</MathInline>, model <MathInline>{"y_i = \\alpha + \\beta x_i + \\varepsilon_i"}</MathInline>.
        OLS picks the line minimising the residual sum of squares{" "}
        <MathInline>{"S(\\alpha, \\beta) = \\sum_i (y_i - \\alpha - \\beta x_i)^2"}</MathInline>. Setting both partial
        derivatives to zero gives the <Strong>normal equations</Strong>:
      </P>
      <Math>{"\\frac{\\partial S}{\\partial \\alpha} = -2\\sum_i (y_i - \\alpha - \\beta x_i) = 0, \\qquad \\frac{\\partial S}{\\partial \\beta} = -2\\sum_i x_i (y_i - \\alpha - \\beta x_i) = 0."}</Math>
      <P>
        The first says residuals sum to zero (the line passes through{" "}
        <MathInline>{"(\\bar{x}, \\bar{y})"}</MathInline>); substituting it into the second and solving:
      </P>
      <Math>{"\\hat{\\beta} = \\frac{\\sum_i (x_i - \\bar{x})(y_i - \\bar{y})}{\\sum_i (x_i - \\bar{x})^2} = \\frac{\\widehat{\\mathrm{Cov}}(x, y)}{\\widehat{\\mathrm{Var}}(x)} = \\hat{\\rho}\\,\\frac{s_y}{s_x}, \\qquad \\hat{\\alpha} = \\bar{y} - \\hat{\\beta}\\bar{x}."}</Math>
      <P>
        In matrix form with design matrix <MathInline>{"X"}</MathInline> (a column of ones plus regressors), minimise{" "}
        <MathInline>{"\\|y - X\\beta\\|^2"}</MathInline>; the gradient{" "}
        <MathInline>{"-2X^{\\top}(y - X\\beta) = 0"}</MathInline> gives{" "}
        <MathInline>{"X^{\\top}X\\hat{\\beta} = X^{\\top}y"}</MathInline>, hence{" "}
        <MathInline>{"\\hat{\\beta} = (X^{\\top}X)^{-1}X^{\\top}y"}</MathInline> whenever{" "}
        <MathInline>{"X^{\\top}X"}</MathInline> is invertible.
      </P>
      <Callout kind="tip" title="Worked example — a regression by hand">
        <P>
          Data: <MathInline>{"x = (1,2,3,4,5)"}</MathInline>, <MathInline>{"y = (2,2,4,4,6)"}</MathInline>. Then{" "}
          <MathInline>{"\\bar{x} = 3"}</MathInline>, <MathInline>{"\\bar{y} = 3.6"}</MathInline>,{" "}
          <MathInline>{"S_{xx} = 4+1+0+1+4 = 10"}</MathInline>, and{" "}
          <MathInline>{"S_{xy} = (-2)(-1.6) + (-1)(-1.6) + 0 + (1)(0.4) + (2)(2.4) = 10"}</MathInline>. So
        </P>
        <Math>{"\\hat{\\beta} = 10/10 = 1.0, \\qquad \\hat{\\alpha} = 3.6 - 3 = 0.6."}</Math>
        <P>
          Residuals <MathInline>{"(0.4, -0.6, 0.4, -0.6, 0.4)"}</MathInline> sum to zero as required;{" "}
          <MathInline>{"\\mathrm{RSS} = 1.2"}</MathInline>, <MathInline>{"\\mathrm{TSS} = 11.2"}</MathInline>, so{" "}
          <MathInline>{"R^2 = 1 - 1.2/11.2 \\approx 0.89"}</MathInline>. The error variance estimate is{" "}
          <MathInline>{"s^2 = \\mathrm{RSS}/(n-2) = 0.4"}</MathInline>, giving{" "}
          <MathInline>{"\\mathrm{se}(\\hat{\\beta}) = \\sqrt{s^2/S_{xx}} = 0.2"}</MathInline> and{" "}
          <MathInline>{"t = 1.0/0.2 = 5.0"}</MathInline> on 3 degrees of freedom (<MathInline>{"p \\approx 0.015"}</MathInline>) —
          a slope this clean in five points is already strong evidence.
        </P>
      </Callout>

      <H2>OLS view two — geometry and projection</H2>
      <P>
        The fitted values are <MathInline>{"\\hat{y} = X\\hat{\\beta} = X(X^{\\top}X)^{-1}X^{\\top}y = Hy"}</MathInline>,
        where <MathInline>{"H"}</MathInline> is the <Strong>hat matrix</Strong>. Check its two defining properties:{" "}
        <MathInline>{"H^{\\top} = H"}</MathInline> and{" "}
        <MathInline>{"H^2 = X(X^{\\top}X)^{-1}X^{\\top}X(X^{\\top}X)^{-1}X^{\\top} = H"}</MathInline> — a symmetric
        idempotent matrix, i.e. an <Strong>orthogonal projection</Strong>. OLS projects the data vector{" "}
        <MathInline>{"y"}</MathInline> onto the column space of <MathInline>{"X"}</MathInline>; the residual vector{" "}
        <MathInline>{"e = (I - H)y"}</MathInline> is what is left, and it is orthogonal to every regressor by
        construction:
      </P>
      <Math>{"X^{\\top}e = X^{\\top}(y - X\\hat{\\beta}) = X^{\\top}y - X^{\\top}X\\hat{\\beta} = 0 \\quad (\\text{the normal equations, re-read})."}</Math>
      <P>
        Pythagoras then gives the variance decomposition{" "}
        <MathInline>{"\\|y - \\bar{y}\\mathbf{1}\\|^2 = \\|\\hat{y} - \\bar{y}\\mathbf{1}\\|^2 + \\|e\\|^2"}</MathInline>{" "}
        (TSS = ESS + RSS), and <MathInline>{"R^2"}</MathInline> is the squared cosine of the angle between the
        centred <MathInline>{"y"}</MathInline> and its projection. Every regression fact has a picture: adding a
        regressor enlarges the subspace, so RSS can only fall — which is exactly why raw{" "}
        <MathInline>{"R^2"}</MathInline> is gameable.
      </P>
      <ChartFigure
        name="ps/ols_geometry"
        alt="Vector diagram of the data vector projected orthogonally onto the plane spanned by the regressors, with the residual perpendicular to the plane"
        caption="OLS as orthogonal projection: y is dropped perpendicularly onto the span of the regressors; the fitted value is the shadow, the residual the perpendicular. Residuals orthogonal to regressors is not an assumption — it is the definition of the estimator."
      />

      <H2>The Gauss&ndash;Markov theorem</H2>
      <P>
        When is OLS not just <em>a</em> line but the <em>best</em> one? The assumptions must be stated exactly —
        interviews and referee reports both live in the gap between the folklore version and the real one. For the
        model <MathInline>{"y = X\\beta + \\varepsilon"}</MathInline>:
      </P>
      <Ul>
        <Li>
          <Strong>GM1 — linearity:</Strong> the data are generated by{" "}
          <MathInline>{"y = X\\beta + \\varepsilon"}</MathInline> for some true{" "}
          <MathInline>{"\\beta"}</MathInline> (linear <em>in parameters</em>; <MathInline>{"X"}</MathInline> may
          contain squares, logs, dummies).
        </Li>
        <Li>
          <Strong>GM2 — strict exogeneity:</Strong>{" "}
          <MathInline>{"\\mathbb{E}[\\varepsilon \\mid X] = 0"}</MathInline>. The errors have mean zero given{" "}
          <em>every</em> observation of every regressor. This is the assumption OVB, simultaneity, and
          measurement error all violate — the load-bearing one.
        </Li>
        <Li>
          <Strong>GM3 — no perfect collinearity:</Strong> <MathInline>{"\\mathrm{rank}(X) = k"}</MathInline>, so{" "}
          <MathInline>{"(X^{\\top}X)^{-1}"}</MathInline> exists.
        </Li>
        <Li>
          <Strong>GM4 — spherical errors:</Strong>{" "}
          <MathInline>{"\\mathrm{Var}(\\varepsilon \\mid X) = \\sigma^2 I"}</MathInline> — homoskedastic (equal
          variance) <em>and</em> uncorrelated across observations.
        </Li>
      </Ul>
      <P>
        <Strong>Note what is absent:</Strong> no normality, no i.i.d. regressors, nothing about causality.{" "}
        <Strong>Theorem (Gauss&ndash;Markov).</Strong> Under GM1&ndash;GM4, the OLS estimator{" "}
        <MathInline>{"\\hat{\\beta}"}</MathInline> is <Strong>BLUE</Strong>: among all estimators that are linear in{" "}
        <MathInline>{"y"}</MathInline> and unbiased, it has the smallest variance (in the positive semi-definite
        ordering — smallest variance for every linear combination of coefficients).
      </P>
      <Callout kind="tip" title="Proof sketch — BLUE">
        <P>
          Any linear estimator is <MathInline>{"\\tilde{\\beta} = Cy"}</MathInline>. Write{" "}
          <MathInline>{"C = (X^{\\top}X)^{-1}X^{\\top} + D"}</MathInline>. Unbiasedness for <em>all</em>{" "}
          <MathInline>{"\\beta"}</MathInline> requires{" "}
          <MathInline>{"\\mathbb{E}[\\tilde{\\beta}] = CX\\beta = \\beta"}</MathInline>, i.e.{" "}
          <MathInline>{"CX = I"}</MathInline>, which forces <MathInline>{"DX = 0"}</MathInline>. Then, using GM4,
        </P>
        <Math>{"\\mathrm{Var}(\\tilde{\\beta}) = \\sigma^2 C C^{\\top} = \\sigma^2\\big[(X^{\\top}X)^{-1} + DD^{\\top}\\big],"}</Math>
        <P>
          because the cross terms contain <MathInline>{"DX = 0"}</MathInline>. Since{" "}
          <MathInline>{"DD^{\\top}"}</MathInline> is positive semi-definite,{" "}
          <MathInline>{"\\mathrm{Var}(\\tilde{\\beta}) \\succeq \\sigma^2 (X^{\\top}X)^{-1} = \\mathrm{Var}(\\hat{\\beta})"}</MathInline>,
          with equality iff <MathInline>{"D = 0"}</MathInline>. <em>QED.</em> Every deviation from OLS that stays
          linear and unbiased adds variance — the theorem is an accounting identity once you see the decomposition.
          But note its limits: drop <em>unbiased</em> and shrinkage estimators (ridge, Bayesian posteriors from{" "}
          <A href="/probstats/bayesian-inference">last chapter</A>) can beat OLS on MSE; drop GM4 and GLS is better.
        </P>
      </Callout>
      <P>
        Adding normality of errors upgrades algebra to exact distributions:{" "}
        <MathInline>{"\\hat{\\beta} \\sim \\mathcal{N}\\big(\\beta, \\sigma^2 (X^{\\top}X)^{-1}\\big)"}</MathInline>,{" "}
        <MathInline>{"(n-k)s^2/\\sigma^2 \\sim \\chi^2_{n-k}"}</MathInline> independent of{" "}
        <MathInline>{"\\hat{\\beta}"}</MathInline>, so each coefficient&rsquo;s{" "}
        <MathInline>{"t_j = (\\hat{\\beta}_j - \\beta_j^0)/\\mathrm{se}(\\hat{\\beta}_j) \\sim t_{n-k}"}</MathInline>{" "}
        — the same machinery as <A href="/probstats/hypothesis-testing">hypothesis testing</A>. Joint restrictions
        use the F statistic{" "}
        <MathInline>{"F = \\frac{(\\mathrm{RSS}_r - \\mathrm{RSS}_u)/q}{\\mathrm{RSS}_u/(n-k)}"}</MathInline>.
        For fit, <MathInline>{"R^2 = 1 - \\mathrm{RSS}/\\mathrm{TSS}"}</MathInline> never decreases when regressors
        are added; adjusted{" "}
        <MathInline>{"\\bar{R}^2 = 1 - (1 - R^2)\\frac{n-1}{n-k}"}</MathInline> charges a small rent per regressor —
        but the honest referee is out-of-sample performance, not any in-sample statistic (
        <A href="/tutorials/overfitting-detection">overfitting detection</A>).
      </P>
      <ChartFigure
        name="tut/ols_fit"
        alt="Scatter of points with the fitted least-squares line and vertical residual segments from each point to the line"
        caption="The fitted line minimises the sum of squared vertical distances. Note the asymmetry baked into the objective: x is treated as given, y as noisy — which is why regressing y on x and x on y give different lines (Problem 1)."
      />

      <H2>Omitted-variable bias — derived</H2>
      <P>
        Suppose the truth involves two regressors, <MathInline>{"y = \\beta_1 x_1 + \\beta_2 x_2 + \\varepsilon"}</MathInline>{" "}
        (variables centred, GM2 holding in the long model), but you run the <em>short</em> regression of{" "}
        <MathInline>{"y"}</MathInline> on <MathInline>{"x_1"}</MathInline> alone.
      </P>
      <Callout kind="tip" title="Derivation — the OVB formula">
        <P>The short slope is the covariance ratio; substitute the true model into it:</P>
        <Math>{"b_1 = \\frac{\\mathrm{Cov}(x_1, y)}{\\mathrm{Var}(x_1)} = \\frac{\\mathrm{Cov}(x_1, \\beta_1 x_1 + \\beta_2 x_2 + \\varepsilon)}{\\mathrm{Var}(x_1)} = \\beta_1 + \\beta_2\\,\\underbrace{\\frac{\\mathrm{Cov}(x_1, x_2)}{\\mathrm{Var}(x_1)}}_{\\delta_{21}}."}</Math>
        <P>
          So <Strong>short = long + effect of omitted &times; regression of omitted on included</Strong>:{" "}
          <MathInline>{"\\mathrm{bias} = \\beta_2\\,\\delta_{21}"}</MathInline>, where{" "}
          <MathInline>{"\\delta_{21}"}</MathInline> is the slope you would get regressing{" "}
          <MathInline>{"x_2"}</MathInline> on <MathInline>{"x_1"}</MathInline>. The bias vanishes only if the omitted
          variable is irrelevant (<MathInline>{"\\beta_2 = 0"}</MathInline>) or uncorrelated with the included one
          (<MathInline>{"\\delta_{21} = 0"}</MathInline>). The sign is the product of the two signs — which is why
          interviewers can ask you to reason out the <em>direction</em> of a bias without any numbers.
        </P>
      </Callout>
      <Table
        head={["", "Cov(x₁, x₂) > 0", "Cov(x₁, x₂) < 0"]}
        rows={[
          ["β₂ > 0 (omitted helps y)", "upward bias", "downward bias"],
          ["β₂ < 0 (omitted hurts y)", "downward bias", "upward bias"],
        ]}
      />

      <H2>Measurement error — attenuation, derived</H2>
      <P>
        Now suppose the model is clean, <MathInline>{"y = \\beta x + \\varepsilon"}</MathInline>, but you observe{" "}
        <MathInline>{"x"}</MathInline> only through noise:{" "}
        <MathInline>{"x^* = x + u"}</MathInline>, with <MathInline>{"u"}</MathInline> independent of{" "}
        <MathInline>{"x"}</MathInline> and <MathInline>{"\\varepsilon"}</MathInline>, variance{" "}
        <MathInline>{"\\sigma_u^2"}</MathInline>. Regressing <MathInline>{"y"}</MathInline> on{" "}
        <MathInline>{"x^*"}</MathInline>:
      </P>
      <Math>{"b \\;\\to\\; \\frac{\\mathrm{Cov}(x^*, y)}{\\mathrm{Var}(x^*)} = \\frac{\\mathrm{Cov}(x + u,\\; \\beta x + \\varepsilon)}{\\sigma_x^2 + \\sigma_u^2} = \\beta\\,\\underbrace{\\frac{\\sigma_x^2}{\\sigma_x^2 + \\sigma_u^2}}_{\\lambda \\,\\in\\, (0,1)}."}</Math>
      <P>
        The numerator keeps only <MathInline>{"\\beta\\sigma_x^2"}</MathInline> (noise is uncorrelated with
        everything), while the denominator inflates by <MathInline>{"\\sigma_u^2"}</MathInline>. The slope is
        multiplied by the <Strong>reliability ratio</Strong> <MathInline>{"\\lambda"}</MathInline> — always{" "}
        <em>attenuated toward zero</em>, never inflated. Signal-to-noise 1:1 halves your measured beta. In quant
        work the regressor is almost always estimated (a signal, a factor exposure, a past beta), so raw
        cross-sectional slopes on estimated quantities are systematically too flat — the root of beta shrinkage
        (Problem 5).
      </P>
      <P>Both failure formulas are two-line simulations — verify them:</P>
      <CodeBlock
        filename="ovb_attenuation_check.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
n, beta1, beta2 = 200_000, 1.0, 0.5

# omitted-variable bias: Cov(x1,x2)=0.6 -> short slope = 1 + 0.5*0.6 = 1.30
x1 = rng.standard_normal(n)
x2 = 0.6 * x1 + 0.8 * rng.standard_normal(n)
y = beta1 * x1 + beta2 * x2 + rng.standard_normal(n)
b_short = np.cov(x1, y)[0, 1] / x1.var()
print(f"short slope {b_short:.3f}   OVB formula {beta1 + beta2 * 0.6:.3f}")

# attenuation: sigma_u = 0.5 -> lambda = 1/(1+0.25) = 0.80
x_obs = x1 + 0.5 * rng.standard_normal(n)
y2 = beta1 * x1 + rng.standard_normal(n)
b_att = np.cov(x_obs, y2)[0, 1] / x_obs.var()
print(f"noisy slope {b_att:.3f}   attenuation formula {beta1 / 1.25:.3f}")`}
      />

      <H2>When the error assumptions fail</H2>
      <P>
        <Strong>Multicollinearity (GM3 stressed).</Strong> With correlated regressors the variance of{" "}
        <MathInline>{"\\hat{\\beta}_j"}</MathInline> is{" "}
        <MathInline>{"\\sigma^2 / \\big(n\\,\\widehat{\\mathrm{Var}}(x_j)(1 - R_j^2)\\big)"}</MathInline>, where{" "}
        <MathInline>{"R_j^2"}</MathInline> comes from regressing <MathInline>{"x_j"}</MathInline> on the other
        regressors. The <Strong>variance inflation factor</Strong>{" "}
        <MathInline>{"\\mathrm{VIF}_j = 1/(1 - R_j^2)"}</MathInline> quantifies the damage:{" "}
        <MathInline>{"R_j^2 = 0.9"}</MathInline> means VIF 10, standard errors{" "}
        <MathInline>{"\\times\\sqrt{10} \\approx 3.2"}</MathInline>. Estimates stay unbiased but individual
        coefficients become unstable while the joint fit is fine — highly collinear factor exposures produce exactly
        this signature.
      </P>
      <P>
        <Strong>Heteroskedasticity (GM4a broken).</Strong> If{" "}
        <MathInline>{"\\mathrm{Var}(\\varepsilon_i \\mid X) = \\sigma_i^2"}</MathInline> varies, OLS remains
        unbiased and consistent, but it is no longer BLUE and — the practical disaster — the textbook standard
        errors are simply wrong, usually too small where high-variance points align with extreme{" "}
        <MathInline>{"x"}</MathInline>. The fix is not to re-estimate the slope but the uncertainty:{" "}
        <Strong>White&rsquo;s robust (sandwich) estimator</Strong>{" "}
        <MathInline>{"(X^{\\top}X)^{-1}\\big(\\textstyle\\sum_i e_i^2 x_i x_i^{\\top}\\big)(X^{\\top}X)^{-1}"}</MathInline>{" "}
        lets each observation report its own squared residual.
      </P>
      <P>
        <Strong>Autocorrelation (GM4b broken).</Strong> With serially correlated errors — routine in finance:
        overlapping returns, persistent volatility — effective sample size shrinks by the{" "}
        <MathInline>{"(1 + 2\\sum_k \\rho_k)"}</MathInline> factor derived in{" "}
        <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>, and naive standard errors overstate precision.{" "}
        <Strong>Newey&ndash;West / HAC</Strong> standard errors extend the sandwich with cross-products at nearby
        lags, downweighted linearly out to a chosen bandwidth. edgekit&rsquo;s factor utilities apply these by
        default (<A href="/docs/api/factors">factors API</A>); see also{" "}
        <A href="/probstats/time-series-statistics">time-series statistics</A>.
      </P>
      <ChartFigure
        name="ps/heteroskedasticity"
        alt="Scatter with a fan-shaped spread of residuals widening with x, fitted line overlaid, illustrating heteroskedastic errors"
        caption="Heteroskedasticity: the residual spread fans out with x. The fitted slope is still unbiased, but textbook standard errors — which assume one sigma for all points — misreport uncertainty; robust (White) errors reweight by each point's own squared residual."
      />

      <H2>Regression to the mean</H2>
      <P>
        The name &ldquo;regression&rdquo; comes from Galton&rsquo;s discovery, and the phenomenon is a theorem about
        the bivariate normal derived in <A href="/probstats/joint-distributions">joint distributions</A>: if{" "}
        <MathInline>{"(X, Y)"}</MathInline> are bivariate normal with correlation{" "}
        <MathInline>{"\\rho"}</MathInline>, then
      </P>
      <Math>{"\\mathbb{E}[Y \\mid X = x] = \\mu_Y + \\rho\\,\\frac{\\sigma_Y}{\\sigma_X}(x - \\mu_X) \\quad\\Longrightarrow\\quad \\mathbb{E}[Z_Y \\mid Z_X = z] = \\rho\\,z."}</Math>
      <P>
        In standardised units, the predicted outcome is the observed one <em>shrunk by</em>{" "}
        <MathInline>{"\\rho"}</MathInline>. Whenever <MathInline>{"|\\rho| < 1"}</MathInline>, extreme observations
        are followed, on average, by less extreme ones — with no causal mechanism whatsoever. Model performance as
        skill + luck: the skill component repeats, the luck redraws, so the year-2 expectation of a year-1 outlier
        is pulled toward the mean by exactly the fraction of variance that was luck. The sophomore slump, the
        &ldquo;curse&rdquo; of magazine covers, and most hot-hand fund narratives are this equation wearing costumes.
        Numeric: fund returns with year-to-year correlation 0.3; a fund that just printed a{" "}
        <MathInline>{"+2\\sigma"}</MathInline> year has expected next year{" "}
        <MathInline>{"0.3 \\times 2 = +0.6\\sigma"}</MathInline> — still good, but the naive extrapolation is off by
        70% of its excess.
      </P>
      <Callout kind="warn" title="Regression is association, not causation">
        Gauss&ndash;Markov says nothing about <em>why</em> x and y co-move. GM2 fails silently under simultaneity
        (price and volume cause each other), selection (you only observe surviving funds —{" "}
        <A href="/probstats/multiple-testing-and-paradoxes">survivorship</A>), and confounding (OVB above). A
        regression coefficient is a conditional-mean slope in the sampled population; promoting it to &ldquo;if I
        change x, y will respond by beta&rdquo; requires causal assumptions no amount of fit statistics can supply.
        Every quant blow-up story features a regression read causally that was merely associational.
      </Callout>
      <Callout kind="note" title="Quant lens — alpha, beta, and the factor regression">
        <P>
          The canonical desk regression is{" "}
          <MathInline>{"r_t^{\\text{strat}} = \\alpha + \\beta\\, r_t^{\\text{mkt}} + \\varepsilon_t"}</MathInline>:{" "}
          <MathInline>{"\\beta"}</MathInline> measures hedgeable market exposure,{" "}
          <MathInline>{"\\alpha"}</MathInline> the residual edge, and the t-stat on{" "}
          <MathInline>{"\\alpha"}</MathInline> is the strategy&rsquo;s real report card — a strategy can have a
          glowing Sharpe that is nothing but <MathInline>{"\\beta \\times"}</MathInline> a bull market. Everything in
          this chapter bites at once: returns are heteroskedastic and autocorrelated (use HAC errors), factor
          exposures are estimated with noise (attenuation), omitting a factor the strategy loads on inflates{" "}
          <MathInline>{"\\alpha"}</MathInline> (OVB — the &ldquo;alpha&rdquo; of a small-cap strategy regressed only
          on the market is mostly the omitted size factor). Multi-factor extensions and edgekit&rsquo;s
          implementation live in <A href="/tutorials/regression-and-factor-models">regression &amp; factor
          models</A>.
        </P>
      </Callout>

      <H2>Interview problems</H2>
      <Callout kind="note" title="Problem 1 — regress y on x, then x on y">
        <P>
          The slope of y on x is <MathInline>{"b_{yx}"}</MathInline>; of x on y is{" "}
          <MathInline>{"b_{xy}"}</MathInline>. What is <MathInline>{"b_{yx} b_{xy}"}</MathInline>? Why isn&rsquo;t{" "}
          <MathInline>{"b_{xy} = 1/b_{yx}"}</MathInline>?
        </P>
        <P>
          <Strong>Solution.</Strong>{" "}
          <MathInline>{"b_{yx} = \\rho\\,\\sigma_y/\\sigma_x"}</MathInline> and{" "}
          <MathInline>{"b_{xy} = \\rho\\,\\sigma_x/\\sigma_y"}</MathInline>, so the product is{" "}
          <MathInline>{"\\rho^2 = R^2"}</MathInline>. They are mutual inverses only when{" "}
          <MathInline>{"|\\rho| = 1"}</MathInline>. The reason: each regression minimises errors in <em>its own</em>{" "}
          vertical direction, shrinking its slope toward zero by a factor <MathInline>{"\\rho"}</MathInline> relative
          to the SD line (slope <MathInline>{"\\sigma_y/\\sigma_x"}</MathInline>). In standardised units both slopes
          equal <MathInline>{"\\rho < 1"}</MathInline> — both predictions regress to the mean, in opposite
          directions. This is the algebraic heart of the previous section.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — duplicate every observation">
        <P>
          You copy your dataset so every point appears twice, then rerun OLS. What happens to{" "}
          <MathInline>{"\\hat{\\beta}"}</MathInline>, the standard errors, and the t-stats? What real situation does
          this parody?
        </P>
        <P>
          <Strong>Solution.</Strong> The normal equations scale by 2 on both sides, so{" "}
          <MathInline>{"\\hat{\\beta}"}</MathInline>, the residuals, <MathInline>{"R^2"}</MathInline>, and{" "}
          <MathInline>{"s^2"}</MathInline> are all unchanged. But the reported variance{" "}
          <MathInline>{"s^2(X^{\\top}X)^{-1}"}</MathInline> halves (as <MathInline>{"X^{\\top}X"}</MathInline>{" "}
          doubles), so standard errors shrink by <MathInline>{"\\sqrt{2}"}</MathInline> and t-stats inflate by{" "}
          <MathInline>{"\\sqrt{2}"}</MathInline> — with zero new information. The software believed GM4&rsquo;s
          &ldquo;uncorrelated errors&rdquo; while you fed it perfectly correlated pairs. That is precisely what
          autocorrelated returns or overlapping windows do covertly: observations that are partial copies of each
          other. Effective n, not nominal n, sets precision — the fix is HAC errors or non-overlapping sampling.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — sign the omitted-variable bias">
        <P>
          You regress stock returns on a value signal, omitting momentum. Momentum predicts returns positively, and
          value and momentum scores are negatively correlated. Is your value coefficient biased up or down?
        </P>
        <P>
          <Strong>Solution.</Strong> By the OVB formula, bias{" "}
          <MathInline>{"= \\beta_{\\text{mom}} \\times \\delta"}</MathInline> where{" "}
          <MathInline>{"\\delta"}</MathInline> is the slope of momentum on value. Here{" "}
          <MathInline>{"\\beta_{\\text{mom}} > 0"}</MathInline> and <MathInline>{"\\delta < 0"}</MathInline>, so the
          bias is <em>negative</em>: the short regression <em>understates</em> value&rsquo;s effect, because every
          high-value name drags in a momentum headwind that gets billed to the value signal. Controlling for
          momentum would raise the value coefficient. The two-sign product rule answers any variant in one breath —
          then add the caveat that if the &ldquo;omitted&rdquo; variable is a collider or a consequence of the
          included one, controlling for it <em>introduces</em> bias instead (Problem 4).
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — when should you add a control?">
        <P>Adding a control variable: always safer? When does it help, and when does it actively hurt?</P>
        <P>
          <Strong>Solution.</Strong> Add a control when it is a <em>confounder</em> — it affects{" "}
          <MathInline>{"y"}</MathInline> and correlates with your regressor of interest: that removes OVB by moving
          its covariance out of the error term (restoring GM2). It hurts when: (i) it is a{" "}
          <em>consequence</em> of the regressor (post-treatment) — controlling for it absorbs part of the very
          effect you are measuring; (ii) it is a <em>collider</em> (both x and y affect it) — conditioning opens a
          spurious path (Berkson&rsquo;s paradox,{" "}
          <A href="/probstats/multiple-testing-and-paradoxes">next chapter</A>); (iii) it is nearly collinear with x
          — no bias, but VIF blows up your standard errors. The one-line answer: controls are causal decisions, not
          statistical hygiene — you need a story about the arrows, not just a bigger <MathInline>{"R^2"}</MathInline>.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — why shrink estimated betas?">
        <P>
          Market betas estimated on 60 months are used to predict next-period betas. The cross-sectional regression
          of realised on estimated betas has slope well below 1. Why, and what is the fix?
        </P>
        <P>
          <Strong>Solution.</Strong> An estimated beta is the true beta plus estimation noise:{" "}
          <MathInline>{"\\hat{\\beta}_i = \\beta_i + u_i"}</MathInline>. Predicting anything from{" "}
          <MathInline>{"\\hat{\\beta}"}</MathInline> is a regression on a noisy regressor, so the slope is
          attenuated by the reliability{" "}
          <MathInline>{"\\lambda = \\sigma^2_{\\beta}/(\\sigma^2_{\\beta} + \\sigma^2_u)"}</MathInline> — mechanical
          measurement-error attenuation, not mean-reversion in true betas (though that adds too). The fix is to
          shrink each estimate toward the cross-sectional mean:{" "}
          <MathInline>{"\\beta^{\\text{adj}}_i = \\lambda\\,\\hat{\\beta}_i + (1 - \\lambda) \\times 1"}</MathInline>{" "}
          — Vasicek&rsquo;s adjustment, which is exactly the precision-weighted normal&ndash;normal posterior of{" "}
          <A href="/probstats/bayesian-inference">the previous chapter</A> with the cross-section as prior
          (Blume&rsquo;s 0.67/0.33 rule is the fixed-weight folk version). One phenomenon, three names:
          attenuation, shrinkage, empirical Bayes.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> one regression is inference; fifty regressions until one works is a different sport
        with different rules — and most published &ldquo;alpha&rdquo; loses to them.{" "}
        <A href="/probstats/multiple-testing-and-paradoxes">Multiple testing &amp; paradoxes</A>.
      </P>
    </>
  );
}
