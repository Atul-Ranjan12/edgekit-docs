import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table, Code } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Copulas & dependence" };

export default function Page() {
  return (
    <>
      <H1>Copulas &amp; dependence</H1>
      <Lead>
        Every portfolio decision rests on a model of how assets move <em>together</em>. The number almost everyone uses —
        the Pearson correlation — measures only linear co-movement and is blind to exactly the dependence that destroys
        portfolios: joint crashes. This chapter separates the two questions a joint distribution answers (how does each
        asset behave alone, and how are they wired together), states Sklar&rsquo;s theorem that makes the separation
        exact, and shows why a Gaussian dependence model has <em>zero</em> tail dependence — the mathematical reason
        diversification evaporates precisely when you need it.
      </Lead>

      <Callout kind="tip" title="Intuition — correlation is a summary, dependence is a structure">
        <P>
          Two portfolios can both report &ldquo;correlation 0.3&rdquo; and be utterly different animals. In one, the
          assets co-move mildly all the time. In the other, they are nearly independent on calm days and lock together
          on crash days. Same correlation coefficient, wildly different risk: the second portfolio&rsquo;s
          diversification is a fair-weather friend. Correlation compresses an entire two-dimensional dependence
          structure into one number, and the compression throws away the corner of the distribution where accounts die.
          Copulas are the tool that keeps the structure.
        </P>
      </Callout>

      <H2>Where Pearson correlation fails</H2>
      <P>
        Pearson&rsquo;s <MathInline>{"\\rho"}</MathInline> is the covariance normalised to{" "}
        <MathInline>{"[-1, 1]"}</MathInline>:
      </P>
      <Math>{"\\rho(X, Y) = \\frac{\\operatorname{Cov}(X, Y)}{\\sigma_X\\,\\sigma_Y} = \\frac{\\mathbb{E}[(X-\\mu_X)(Y-\\mu_Y)]}{\\sigma_X\\,\\sigma_Y}."}</Math>
      <P>
        It measures the strength of the <em>best linear fit</em> between <MathInline>{"X"}</MathInline> and{" "}
        <MathInline>{"Y"}</MathInline> — nothing more. Three failure modes matter at the desk:
      </P>
      <Ul>
        <Li>
          <Strong>Nonlinearity.</Strong> If <MathInline>{"Y = X^2"}</MathInline> with{" "}
          <MathInline>{"X"}</MathInline> symmetric around zero, then <MathInline>{"\\rho = 0"}</MathInline> exactly —
          perfect deterministic dependence, zero measured correlation. Like Anscombe&rsquo;s quartet for regression,
          radically different joint scatters can share one correlation number.
        </Li>
        <Li>
          <Strong>Non-ellipticity.</Strong> Interpreting <MathInline>{"\\rho"}</MathInline> as &ldquo;the&rdquo;
          dependence is only justified for elliptical distributions (multivariate normal, multivariate t). Real return
          pairs are not elliptical: their dependence is asymmetric, stronger on the downside.
        </Li>
        <Li>
          <Strong>Tail blindness.</Strong> <MathInline>{"\\rho"}</MathInline> is dominated by the mass of ordinary days.
          Two assets can have modest full-sample correlation and still crash together with near certainty — the
          statistic barely notices, because crash days are rare in the average it computes.
        </Li>
      </Ul>
      <ChartFigure
        name="tut/correlation_scatter"
        alt="Scatter plots of asset return pairs at several correlation levels, showing how the same coefficient can summarise visibly different joint shapes"
        caption="Correlation summarises a scatter into one number. The summary is faithful only when the cloud is elliptical — for real return pairs, the corners (joint extremes) carry the risk, and the coefficient barely sees them."
      />

      <H2>Rank correlations: Kendall and Spearman</H2>
      <P>
        A first repair is to measure dependence on <em>ranks</em> rather than values. <Strong>Kendall&rsquo;s tau</Strong>{" "}
        asks: for a random pair of observations, are they concordant (both up or both down together) or discordant?
      </P>
      <Math>{"\\tau = \\mathbb{P}\\big[(X_1 - X_2)(Y_1 - Y_2) > 0\\big] - \\mathbb{P}\\big[(X_1 - X_2)(Y_1 - Y_2) < 0\\big]."}</Math>
      <P>
        <Strong>Spearman&rsquo;s rho</Strong> is the Pearson correlation of the ranks. Both are invariant under any
        strictly increasing transform of either variable: replace <MathInline>{"X"}</MathInline> with{" "}
        <MathInline>{"\\ln X"}</MathInline> or <MathInline>{"e^X"}</MathInline> and{" "}
        <MathInline>{"\\tau"}</MathInline> does not move, because ranks do not move. That invariance is the tell: rank
        correlations depend only on the dependence <em>structure</em>, not on the marginal distributions — they are
        properties of the copula, defined next.
      </P>
      <CodeBlock
        filename="rank_dependence.py"
        code={`import edgekit as ek

rets = prices.pct_change().dropna()          # DataFrame, one column per strategy

tau = ek.dependence.kendall_matrix(rets)     # rank-based dependence, robust to marginals
mst = ek.dependence.corr_mst(rets)           # minimum spanning tree on d = sqrt(2(1 - rho))
for a, b, dist in mst:
    print(f"{a} -- {b}: {dist:.3f}")         # the backbone of the correlation structure`}
      />

      <H2>Sklar&rsquo;s theorem — marginals versus wiring</H2>
      <P>
        The central result of dependence modelling says the split we have been gesturing at is exact. A{" "}
        <Strong>copula</Strong> is a joint CDF on <MathInline>{"[0,1]^d"}</MathInline> whose marginals are uniform — a
        pure dependence structure with the individual distributions stripped out.
      </P>
      <Callout kind="note" title="Derivation — any joint distribution factors into marginals plus a copula">
        <P>
          Let <MathInline>{"F(x, y)"}</MathInline> be a joint CDF with continuous marginals{" "}
          <MathInline>{"F_X"}</MathInline> and <MathInline>{"F_Y"}</MathInline>. The probability-integral transform says{" "}
          <MathInline>{"U = F_X(X)"}</MathInline> and <MathInline>{"V = F_Y(Y)"}</MathInline> are each uniform on{" "}
          <MathInline>{"(0,1)"}</MathInline>: for <MathInline>{"u \\in (0,1)"}</MathInline>,
        </P>
        <Math>{"\\mathbb{P}[U \\le u] = \\mathbb{P}\\big[X \\le F_X^{-1}(u)\\big] = F_X\\big(F_X^{-1}(u)\\big) = u."}</Math>
        <P>
          Define <MathInline>{"C(u, v) = \\mathbb{P}[U \\le u,\\, V \\le v]"}</MathInline> — the joint CDF of the
          transformed pair, which by construction has uniform marginals, i.e. is a copula. Substituting back:
        </P>
        <Math>{"F(x, y) = \\mathbb{P}\\big[F_X(X) \\le F_X(x),\\, F_Y(Y) \\le F_Y(y)\\big] = C\\big(F_X(x),\\, F_Y(y)\\big)."}</Math>
        <P>
          <Strong>Sklar&rsquo;s theorem:</Strong> every joint distribution is its marginals composed with a copula, and
          (for continuous marginals) the copula is unique. The marginals say how each asset behaves alone; the copula is
          the wiring diagram between them. You can mix and match — fat-tailed marginals with Gaussian wiring, or thin
          marginals with crash-prone wiring — and the risk consequences are entirely different.
        </P>
      </Callout>

      <H2>Gaussian versus t-copula</H2>
      <P>
        The two workhorse copulas both come from elliptical families. The <Strong>Gaussian copula</Strong> is the
        dependence structure of a multivariate normal: transform correlated normals through the normal CDF,{" "}
        <MathInline>{"U_i = \\Phi(Z_i)"}</MathInline>. The <Strong>t-copula</Strong> does the same with a multivariate
        Student-t: divide the normals by a shared <MathInline>{"\\sqrt{\\chi^2_\\nu / \\nu}"}</MathInline> draw first.
        That shared divisor is the whole story — when the chi-square draw is small, <em>every</em> component is inflated
        at once, manufacturing joint extremes that the Gaussian cannot produce.
      </P>
      <ChartFigure
        name="tut/copula_tails"
        alt="Side-by-side scatter plots of samples from a Gaussian copula and a t-copula with the same correlation, the t-copula showing pronounced clusters in the joint-extreme corners"
        caption="Same correlation, different wiring. Gaussian-copula samples (left) thin out in the corners — joint extremes are vanishingly rare. t-copula samples (right) cluster in the crash corner: the shared variance shock drags all components into the tail together."
      />

      <H2>Tail dependence — the killer fact</H2>
      <P>
        The property that separates them has a name. <Strong>Lower tail dependence</Strong> is the probability that one
        asset is in its worst <MathInline>{"q"}</MathInline>-fraction of outcomes <em>given</em> the other is:
      </P>
      <Math>{"\\lambda_L = \\lim_{q \\to 0^+} \\mathbb{P}\\big[Y \\le F_Y^{-1}(q) \\,\\big|\\, X \\le F_X^{-1}(q)\\big],"}</Math>
      <P>
        with <MathInline>{"\\lambda_U"}</MathInline> defined symmetrically in the upper corner. For the Gaussian copula
        with any correlation <MathInline>{"\\rho < 1"}</MathInline>:
      </P>
      <Math>{"\\lambda_L^{\\text{Gauss}} = \\lambda_U^{\\text{Gauss}} = 0."}</Math>
      <P>
        Zero. Not small — <em>zero</em>. Under Gaussian dependence, conditional on one asset having an extreme day, the
        probability the other one does too vanishes as you go further into the tail. The t-copula, by contrast, has
        strictly positive tail dependence for every <MathInline>{"\\rho > -1"}</MathInline>: the closed form is{" "}
        <MathInline>{"\\lambda = 2\\,t_{\\nu+1}\\big(-\\sqrt{(\\nu+1)(1-\\rho)/(1+\\rho)}\\big)"}</MathInline>, where{" "}
        <MathInline>{"t_{\\nu+1}"}</MathInline> is the Student-t CDF — increasing in <MathInline>{"\\rho"}</MathInline>,
        decreasing in the degrees of freedom <MathInline>{"\\nu"}</MathInline>, and positive even at{" "}
        <MathInline>{"\\rho = 0"}</MathInline>.
      </P>
      <Callout kind="warn" title="Why diversification fails in crashes">
        A portfolio built on a correlation matrix implicitly assumes Gaussian wiring, and Gaussian wiring says joint
        crashes are impossible in the limit. Reality runs on something much closer to a t-copula: a common shock
        (funding stress, forced deleveraging, a volatility spike) hits every position at once, and pairwise correlations
        that averaged 0.3 in calm markets look like 0.9 for the days that matter. The pre-2008 pricing of CDO tranches
        with a Gaussian copula is the canonical cautionary tale — the model assigned essentially zero probability to the
        joint defaults that then happened. &ldquo;Correlations go to one in a crisis&rdquo; is desk folklore for a
        precise mathematical statement: the empirical copula of returns has positive lower tail dependence, and your
        risk model&rsquo;s copula had none.
      </Callout>
      <ChartFigure
        name="tut/tail_dependence"
        alt="Conditional co-crash probability plotted against the quantile threshold for Gaussian and t copulas, the Gaussian curve decaying to zero and the t curve flattening at a positive level"
        caption="Empirical tail dependence: the probability both assets are below their q-quantile, given one is, as q shrinks. The Gaussian copula's curve decays to zero; the t-copula's flattens at a positive limit — joint crashes remain likely no matter how extreme the day."
      />

      <H2>Worked scenario — two strategies, calm correlation 0.3</H2>
      <P>
        Take two strategies whose daily returns show Pearson correlation <MathInline>{"\\rho = 0.3"}</MathInline> over a
        calm sample. You allocate half to each, expecting crash days to partially offset. How often do both land in
        their worst 5% of days at the same time?
      </P>
      <Callout kind="tip" title="Scenario — the same 0.3 under two wirings">
        <P>
          Under <Strong>independence</Strong> the co-crash probability would be{" "}
          <MathInline>{"0.05 \\times 0.05 = 0.25\\%"}</MathInline> of days. Under a <Strong>Gaussian copula</Strong> at{" "}
          <MathInline>{"\\rho = 0.3"}</MathInline>, simulation gives roughly{" "}
          <MathInline>{"0.9\\%"}</MathInline> — dependence helps the corner a bit, but the conditional probability{" "}
          <MathInline>{"\\mathbb{P}[\\text{both} \\mid \\text{one}] \\approx 0.9/5 \\approx 18\\%"}</MathInline> still
          fades toward zero at more extreme quantiles. Under a <Strong>t-copula</Strong> with{" "}
          <MathInline>{"\\nu = 4"}</MathInline> and the <em>same</em> <MathInline>{"\\rho = 0.3"}</MathInline>, the
          closed form gives <MathInline>{"\\lambda \\approx 2\\,t_5(-1.64) \\approx 0.16"}</MathInline> — and unlike the
          Gaussian&rsquo;s conditional probability, this one does <em>not</em> decay: on the very worst days, one
          strategy tanking implies roughly a one-in-six chance the other tanks with it, however far into the tail you
          look. At the 1% threshold the co-crash rate under the t-copula is several times the Gaussian&rsquo;s. Your
          &ldquo;diversified&rdquo; book is one book on exactly the days diversification was bought for.
        </P>
      </Callout>
      <CodeBlock
        filename="copula_stress.py"
        code={`import edgekit as ek

rets = strat_returns.dropna()                          # DataFrame: two strategy return columns

# Fit both wirings to the same data (correlation from Kendall tau: rho = sin(pi/2 * tau))
gauss = ek.dependence.fit_copula(rets, family="gaussian")
tcop = ek.dependence.fit_copula(rets, family="t", df=4.0)

# Empirical tail dependence in the historical sample
td = ek.dependence.tail_dependence(rets.iloc[:, 0], rets.iloc[:, 1], q=0.05)
print(td)                                              # {"lower": ..., "upper": ...}

# Simulate 100k joint days under each wiring and compare co-crash rates
u_g = ek.dependence.sample_copula(gauss, n=100_000)    # uniforms in (0,1)
u_t = ek.dependence.sample_copula(tcop, n=100_000)
co_crash_g = ((u_g < 0.05).all(axis=1)).mean()
co_crash_t = ((u_t < 0.05).all(axis=1)).mean()
print(f"co-crash 5%: gaussian {co_crash_g:.4f}, t {co_crash_t:.4f}")`}
      />
      <P>
        The workflow generalises: fit marginals however you like (empirical, fat-tailed), fit the copula on ranks, then
        stress the portfolio under t-wiring even if calm-period statistics look Gaussian. The copula samples are
        uniforms — push them through each strategy&rsquo;s inverse marginal CDF to get joint return scenarios for the{" "}
        <A href="/tutorials/monte-carlo">Monte-Carlo engine</A>.
      </P>

      <H2>Assumptions versus reality</H2>
      <Table
        head={["Correlation-matrix thinking assumes", "Reality", "Consequence"]}
        rows={[
          ["Dependence is fully captured by ρ", "Dependence is a structure (a copula), not a scalar", "Same ρ can hide benign or lethal wiring"],
          ["Elliptical (Gaussian) joint shape", "Asymmetric, crash-skewed dependence", "Downside co-movement underestimated"],
          ["Tail dependence λ = 0", "Empirical λ_L > 0 for most risk assets", "Joint crashes far likelier than modelled"],
          ["ρ is stable across regimes", "Correlations spike toward 1 in stress", "Diversification vanishes when needed most"],
        ]}
      />
      <Callout kind="note" title="Rank first, then correlate">
        A practical habit falls out of Sklar: estimate dependence on ranks (Kendall, Spearman), not raw returns. Rank
        statistics are invariant to each asset&rsquo;s marginal weirdness — fat tails, skew, volatility clustering from{" "}
        <A href="/tutorials/arima-and-garch">GARCH effects</A> — so they estimate the copula&rsquo;s parameters without
        contamination. This is exactly why <Code>fit_copula</Code> maps Kendall&rsquo;s tau to the correlation parameter
        via <MathInline>{"\\rho = \\sin(\\tfrac{\\pi}{2}\\tau)"}</MathInline> rather than using the Pearson estimate.
      </Callout>

      <P>
        <Strong>Next:</Strong> copulas describe how assets crash <em>together</em>; the marginals still need a model of
        how extreme a single crash can be. That is the domain of extreme value theory — the statistics of maxima and
        tails, where the Gaussian is not just inaccurate but structurally wrong.{" "}
        <A href="/tutorials/extreme-value-theory">Extreme value theory</A>.
      </P>
    </>
  );
}
