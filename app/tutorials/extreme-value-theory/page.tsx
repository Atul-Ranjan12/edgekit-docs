import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Extreme value theory" };

export default function Page() {
  return (
    <>
      <H1>Extreme value theory</H1>
      <Lead>
        The central limit theorem governs averages, and averages are not what kill trading accounts — single worst days
        are. Extreme value theory is the branch of statistics built for the tail itself: it says what the distribution
        of maxima and threshold exceedances <em>must</em> look like, gives the tail a one-parameter fingerprint{" "}
        <MathInline>{"\\xi"}</MathInline>, and lets you estimate a 99.9% VaR from a sample that has never seen a
        1-in-1000 day. This chapter builds the two limit theorems, the Hill estimator and its honesty problem, and the
        EVT formulas for VaR and expected shortfall.
      </Lead>

      <Callout kind="tip" title="Intuition — why the CLT says nothing about your worst day">
        <P>
          The CLT is a statement about <em>sums</em>: add enough independent returns and the total is approximately
          normal <em>near its centre</em>. Convergence in the tails is agonisingly slow, and more fundamentally, your
          risk is not a sum — it is a <em>maximum</em>. &ldquo;What is my worst day in the next four years?&rdquo; is a
          question about <MathInline>{"M_n = \\max(X_1, \\dots, X_n)"}</MathInline>, and the CLT is silent about it. The
          right question is: does the maximum, suitably rescaled, converge to <em>anything</em>? It does — and the
          answer is one of the cleanest results in probability.
        </P>
      </Callout>

      <H2>Fisher&ndash;Tippett&ndash;Gnedenko: three tails, one family</H2>
      <P>
        Let <MathInline>{"X_1, \\dots, X_n"}</MathInline> be i.i.d. losses and{" "}
        <MathInline>{"M_n"}</MathInline> their maximum. The <Strong>Fisher&ndash;Tippett&ndash;Gnedenko theorem</Strong>{" "}
        says: if there exist normalising sequences <MathInline>{"a_n > 0,\\; b_n"}</MathInline> such that{" "}
        <MathInline>{"(M_n - b_n)/a_n"}</MathInline> converges to a non-degenerate distribution, that distribution must
        be the <Strong>generalised extreme value</Strong> (GEV) family:
      </P>
      <Math>{"G_\\xi(x) = \\exp\\!\\Big[-\\big(1 + \\xi x\\big)^{-1/\\xi}\\Big], \\qquad 1 + \\xi x > 0,"}</Math>
      <P>
        with the <MathInline>{"\\xi = 0"}</MathInline> case read as the limit{" "}
        <MathInline>{"\\exp(-e^{-x})"}</MathInline>. One parameter sorts every distribution into three domains of
        attraction:
      </P>
      <Ul>
        <Li>
          <Strong>Gumbel (<MathInline>{"\\xi = 0"}</MathInline>):</Strong> light, exponential-type tails — the normal
          and log-normal live here. Extremes exist at every size but become rare very fast.
        </Li>
        <Li>
          <Strong>Fréchet (<MathInline>{"\\xi > 0"}</MathInline>):</Strong> heavy power-law tails — Student-t, Pareto,
          and, empirically, financial returns. Extremes are polynomially likely; some moments are infinite.
        </Li>
        <Li>
          <Strong>Weibull (<MathInline>{"\\xi < 0"}</MathInline>):</Strong> bounded tails with a hard upper endpoint —
          relevant for capped payoffs, not for market losses.
        </Li>
      </Ul>
      <P>
        This is the tail-side analogue of the CLT: just as sums forget their parent distribution and become normal,
        maxima forget theirs and become GEV. The parent only survives through one number,{" "}
        <MathInline>{"\\xi"}</MathInline>.
      </P>
      <ChartFigure
        name="tut/normal_vs_fat"
        alt="A normal density overlaid with a fat-tailed return distribution on log scale, the fat tail sitting orders of magnitude above the Gaussian in the extremes"
        caption="Why the domain matters: on a log scale, a fat (Fréchet-domain) tail sits orders of magnitude above the Gaussian at extreme levels. A risk model that assumes xi = 0 when the data has xi > 0 is not slightly wrong in the tail — it is wrong by factors of hundreds."
      />

      <H2>Peaks over threshold and the GPD</H2>
      <P>
        Fitting a GEV to block maxima (one worst day per year, say) wastes data. The modern route keeps every loss
        beyond a high threshold <MathInline>{"u"}</MathInline> and models the <em>excesses</em>{" "}
        <MathInline>{"X - u"}</MathInline>. The <Strong>Pickands&ndash;Balkema&ndash;de Haan theorem</Strong> is the
        licence: for any distribution in a GEV domain of attraction, as{" "}
        <MathInline>{"u"}</MathInline> rises the conditional distribution of excesses converges to the{" "}
        <Strong>generalised Pareto distribution</Strong> (GPD),
      </P>
      <Math>{"\\mathbb{P}[X - u \\le y \\mid X > u] \\;\\longrightarrow\\; G_{\\xi,\\beta}(y) = 1 - \\Big(1 + \\frac{\\xi y}{\\beta}\\Big)^{-1/\\xi},"}</Math>
      <P>
        with scale <MathInline>{"\\beta > 0"}</MathInline> and the <em>same</em> shape{" "}
        <MathInline>{"\\xi"}</MathInline> as the GEV. So the recipe — <Strong>peaks over threshold</Strong> (POT) — is:
        pick <MathInline>{"u"}</MathInline> (a high sample quantile, e.g. the 95th), collect the exceedances, fit{" "}
        <MathInline>{"(\\xi, \\beta)"}</MathInline>, and you own a parametric model of the tail beyond your data.
      </P>
      <ChartFigure
        name="tut/gpd_tail_fit"
        alt="Empirical survival function of large losses on log-log axes with a fitted generalised Pareto tail extending smoothly beyond the largest observed loss"
        caption="A GPD fitted to losses beyond the 95% threshold. The fitted curve tracks the empirical tail through the data and then keeps going — a principled extrapolation to loss levels the sample never reached, which is exactly what a 99.9% VaR requires."
      />
      <Callout kind="note" title="ξ is the tail's fingerprint — and it kills moments">
        For <MathInline>{"\\xi > 0"}</MathInline> the GPD tail decays like a power law,{" "}
        <MathInline>{"\\mathbb{P}[X > x] \\sim x^{-1/\\xi}"}</MathInline>, so moments of order{" "}
        <MathInline>{"\\ge 1/\\xi"}</MathInline> are infinite. At <MathInline>{"\\xi = 0.5"}</MathInline> the variance
        does not exist; at <MathInline>{"\\xi = 1"}</MathInline> even the mean is gone. Equity index returns typically
        fit around <MathInline>{"\\xi \\approx 0.2\\text{–}0.4"}</MathInline> — variance exists, but the fourth moment
        (kurtosis) is on the edge, which is why sample kurtosis never converges and why{" "}
        <A href="/tutorials/why-backtests-lie">backtest statistics</A> built on it are so unstable.
      </Callout>

      <H2>Block maxima or threshold exceedances?</H2>
      <P>
        The two theorems suggest two workflows, and the choice is mostly settled in POT&rsquo;s favour for financial
        data:
      </P>
      <Ul>
        <Li>
          <Strong>Block maxima (GEV):</Strong> split the sample into blocks (years), keep each block&rsquo;s worst day,
          fit the GEV to those maxima. Clean theory, brutal data efficiency — 8 years of daily data yields 8
          observations, and the second-worst day of a bad year is discarded even if it dwarfs the worst day of a calm
          year.
        </Li>
        <Li>
          <Strong>Peaks over threshold (GPD):</Strong> keep <em>every</em> loss beyond{" "}
          <MathInline>{"u"}</MathInline> — typically 5% of the sample rather than one point per year. Same shape
          parameter, an order of magnitude more tail data, and a direct route to VaR via the survival-function
          decomposition below.
        </Li>
      </Ul>
      <P>
        The price POT pays is the threshold choice: too low and the GPD limit has not kicked in (bias), too high and
        the fit starves (variance). It is the same bias-variance dial as the Hill estimator&rsquo;s{" "}
        <MathInline>{"k"}</MathInline>, and the honest response is the same — show the estimate&rsquo;s sensitivity to
        the dial, not a single number.
      </P>

      <H2>The Hill estimator — and Hill-plot honesty</H2>
      <P>
        For Fréchet-domain data there is a beautifully direct estimator of the tail index{" "}
        <MathInline>{"\\alpha = 1/\\xi"}</MathInline>. Sort the losses,{" "}
        <MathInline>{"X_{(1)} \\ge X_{(2)} \\ge \\dots"}</MathInline>, take the top{" "}
        <MathInline>{"k"}</MathInline>, and average the log-spacings:
      </P>
      <Math>{"\\hat{\\alpha}_{\\text{Hill}} = \\Bigg[\\frac{1}{k} \\sum_{i=1}^{k} \\ln \\frac{X_{(i)}}{X_{(k+1)}}\\Bigg]^{-1}."}</Math>
      <P>
        The catch is <MathInline>{"k"}</MathInline>. Small <MathInline>{"k"}</MathInline> uses only the deepest tail —
        low bias, huge variance. Large <MathInline>{"k"}</MathInline> drags in observations from the body where the
        power law has not kicked in — small variance, growing bias. The honest practice is the{" "}
        <Strong>Hill plot</Strong>: draw <MathInline>{"\\hat{\\alpha}"}</MathInline> against{" "}
        <MathInline>{"k"}</MathInline> and look for a stable plateau. If there is no plateau, the data has not told you
        its tail index, and reporting a single number is theatre.
      </P>
      <ChartFigure
        name="tut/hill_plot"
        alt="Hill estimator of the tail index plotted against the number of order statistics k, volatile for small k, flattening into a plateau, then drifting as bias takes over"
        caption="The Hill plot: tail-index estimate versus k. Left edge: few exceedances, wild variance. Right edge: body contamination, systematic bias. The defensible estimate is the plateau in between — and if no plateau exists, no honest point estimate does either."
      />

      <H2>EVT-VaR and expected shortfall</H2>
      <P>
        The payoff of POT is closed-form tail risk. With <MathInline>{"n"}</MathInline> observations,{" "}
        <MathInline>{"N_u"}</MathInline> exceedances of <MathInline>{"u"}</MathInline>, and a fitted{" "}
        <MathInline>{"(\\xi, \\beta)"}</MathInline>, the VaR at tail probability{" "}
        <MathInline>{"\\alpha"}</MathInline> (e.g. 0.001) and its expected shortfall are:
      </P>
      <Math>{"\\operatorname{VaR}_\\alpha = u + \\frac{\\beta}{\\xi}\\Bigg[\\Big(\\frac{n\\,\\alpha}{N_u}\\Big)^{-\\xi} - 1\\Bigg], \\qquad \\operatorname{ES}_\\alpha = \\frac{\\operatorname{VaR}_\\alpha + \\beta - \\xi u}{1 - \\xi}."}</Math>
      <Callout kind="note" title="Derivation — VaR from the GPD survival function">
        <P>
          For a loss <MathInline>{"x > u"}</MathInline>, decompose the survival probability and substitute the GPD for
          the conditional excess:
        </P>
        <Math>{"\\mathbb{P}[X > x] = \\mathbb{P}[X > u]\\;\\mathbb{P}[X > x \\mid X > u] \\approx \\frac{N_u}{n}\\Big(1 + \\xi\\,\\frac{x - u}{\\beta}\\Big)^{-1/\\xi}."}</Math>
        <P>
          The VaR at level <MathInline>{"\\alpha"}</MathInline> is the loss whose survival probability equals{" "}
          <MathInline>{"\\alpha"}</MathInline>. Set the right-hand side to <MathInline>{"\\alpha"}</MathInline> and
          solve for <MathInline>{"x"}</MathInline>:
        </P>
        <Math>{"\\Big(1 + \\xi\\,\\frac{x - u}{\\beta}\\Big)^{-1/\\xi} = \\frac{n\\,\\alpha}{N_u} \\;\\Longrightarrow\\; x = u + \\frac{\\beta}{\\xi}\\Big[\\big(\\tfrac{n\\alpha}{N_u}\\big)^{-\\xi} - 1\\Big]. \\quad\\blacksquare"}</Math>
        <P>
          For the ES, use the GPD&rsquo;s mean-excess property: beyond any higher threshold{" "}
          <MathInline>{"v > u"}</MathInline> the excess is again GPD with the same <MathInline>{"\\xi"}</MathInline> and
          scale <MathInline>{"\\beta + \\xi(v - u)"}</MathInline>, so the expected excess over{" "}
          <MathInline>{"\\operatorname{VaR}_\\alpha"}</MathInline> is{" "}
          <MathInline>{"\\big(\\beta + \\xi(\\operatorname{VaR}_\\alpha - u)\\big)/(1 - \\xi)"}</MathInline>. Adding the
          VaR back and simplifying gives the ES formula — finite only when{" "}
          <MathInline>{"\\xi < 1"}</MathInline>, another way the shape parameter polices which risk numbers exist.
        </P>
      </Callout>
      <ChartFigure
        name="tut/var_cvar"
        alt="A loss distribution with the VaR quantile marked and the expected-shortfall region shaded beyond it"
        caption="VaR is a quantile of the loss distribution; ES is the average loss beyond it. Empirical estimates of both stop at the edge of the sample — EVT replaces the empirical tail with a fitted GPD so both can be evaluated past the worst observed day."
      />

      <H2>Worked scenario — extrapolating beyond the sample</H2>
      <Callout kind="tip" title="Scenario — 8 years of daily returns, and a 1-in-1000-day question">
        <P>
          You hold <MathInline>{"n = 2000"}</MathInline> daily equity returns (~8 years). The empirical 99% VaR is easy:
          the 20th worst day, say <MathInline>{"3.1\\%"}</MathInline>. Now risk asks for the{" "}
          <Strong>99.9%</Strong> VaR — a 1-in-1000-day loss. The empirical answer would be the 2nd worst observation:
          a sample statistic with catastrophic variance, and by construction it can never exceed your worst day. POT
          instead: threshold at the 95% quantile <MathInline>{"u = 1.8\\%"}</MathInline>, so{" "}
          <MathInline>{"N_u = 100"}</MathInline> exceedances; the fit gives{" "}
          <MathInline>{"\\hat\\xi = 0.30"}</MathInline>, <MathInline>{"\\hat\\beta = 0.9\\%"}</MathInline>. Plug into
          the formula with <MathInline>{"\\alpha = 0.001"}</MathInline>:
        </P>
        <Math>{"\\operatorname{VaR}_{0.001} = 1.8 + \\frac{0.9}{0.30}\\Big[\\big(\\tfrac{2000 \\times 0.001}{100}\\big)^{-0.30} - 1\\Big] = 1.8 + 3.0\\,\\big[50^{0.30} - 1\\big] \\approx 1.8 + 3.0 \\times 2.23 \\approx 8.5\\%."}</Math>
        <P>
          An <MathInline>{"8.5\\%"}</MathInline> one-day loss — plausibly worse than anything in the sample — with{" "}
          <MathInline>{"\\operatorname{ES}_{0.001} \\approx (8.5 + 0.9 - 0.3 \\times 1.8)/0.7 \\approx 12.7\\%"}</MathInline>.
          A Gaussian fitted to the same data (<MathInline>{"\\sigma \\approx 1.2\\%"}</MathInline>) would have said{" "}
          <MathInline>{"3.09 \\times 1.2 \\approx 3.7\\%"}</MathInline> — less than half the EVT number. The Gaussian is
          not conservative in the tail; it is the most optimistic model you could legally write down.
        </P>
      </Callout>
      <CodeBlock
        filename="evt_var.py"
        code={`import edgekit as ek

r = prices.pct_change().dropna()             # daily returns, Series

# Fit the tail: losses beyond the 95% quantile, GPD via probability-weighted moments
fit = ek.risk.gpd_fit(-r, q=0.95)
print(fit)                                   # {"xi": ..., "beta": ..., "threshold": ..., "n_exceed": ...}

# EVT-based 99.9% VaR and expected shortfall (positive loss fractions)
var999, es999 = ek.risk.evt_var_es(r, alpha=0.001, q=0.95)
print(f"VaR 99.9%: {var999:.4f}, ES 99.9%: {es999:.4f}")

# Hill tail index for the honesty check — vary k, look for the plateau
for k in (25, 50, 100, 200):
    print(k, ek.risk.hill(-r, k=k))          # alpha = 1/xi; stable region = trustworthy`}
      />

      <H2>Assumptions versus reality</H2>
      <Table
        head={["EVT assumes", "Reality", "Consequence"]}
        rows={[
          ["i.i.d. observations", "Volatility clusters — extremes arrive in bursts", "Effective sample smaller; fit on residuals or accept wider error bands"],
          ["Threshold u high enough for GPD limit", "Finite samples force a bias-variance compromise", "ξ estimates drift with u — report sensitivity, not one number"],
          ["A stationary tail", "Regimes change; microstructure and leverage evolve", "Yesterday's ξ may not govern tomorrow's crash"],
          ["Enough exceedances to fit (ξ, β)", "The tail is, by definition, data-poor", "Confidence intervals on 99.9% VaR are wide — honesty requires showing them"],
        ]}
      />
      <Callout kind="warn" title="EVT is disciplined extrapolation, not prophecy">
        The theorems earn EVT its extrapolation: <em>if</em> the tail is in a domain of attraction, its shape beyond the
        sample is pinned down by <MathInline>{"\\xi"}</MathInline>. But the fit still rides on ~100 tail points, the
        i.i.d. assumption is wrong in the small (use <A href="/tutorials/arima-and-garch">GARCH</A>-filtered residuals
        when it matters), and no theorem covers a mechanism change. Treat EVT-VaR the way this course treats every
        estimate — as a distribution, not a number — and pair it with the resampling machinery of the{" "}
        <A href="/tutorials/monte-carlo">Monte-Carlo chapter</A>.
      </Callout>

      <P>
        <Strong>Next:</Strong> EVT measures the fat tail; the natural follow-up is what <em>generates</em> it. Jump
        processes and stochastic volatility are the two standard mechanisms that turn Gaussian noise into
        Fréchet-domain returns — and they explain the option-market smile along the way.{" "}
        <A href="/tutorials/jumps-and-stochastic-vol">Jumps &amp; stochastic volatility</A>.
      </P>
    </>
  );
}
