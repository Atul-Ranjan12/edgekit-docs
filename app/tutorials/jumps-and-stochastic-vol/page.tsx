import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table, Code } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Jumps & stochastic volatility" };

export default function Page() {
  return (
    <>
      <H1>Jumps &amp; stochastic volatility</H1>
      <Lead>
        Geometric Brownian motion is the frictionless baseline of <A href="/tutorials/stochastic-processes">Part
        VI</A> — and its failure table is a to-do list. This chapter crosses off the two biggest items. Adding a Poisson
        jump component (Merton) repairs the continuous-path lie; letting volatility be its own mean-reverting random
        process (Heston) repairs the constant-<MathInline>{"\\sigma"}</MathInline> lie. Together they generate the fat
        tails EVT measures <em>and</em> the implied-volatility smile the options market charges — the two symptoms turn
        out to share a mechanism.
      </Lead>

      <Callout kind="tip" title="Intuition — two ways to make a Gaussian world dangerous">
        <P>
          Take pure GBM and ask: how do I make its returns look like real returns? Two levers. <Strong>Jumps</Strong>{" "}
          add rare, discontinuous shocks — the overnight gap, the surprise announcement — that no amount of diffusion
          can produce. <Strong>Stochastic volatility</Strong> keeps the noise Gaussian at each instant but makes its
          scale wander: returns become a <em>mixture</em> of normals with different variances, and mixtures of normals
          are fat-tailed. Markets use both levers. Jumps dominate the extreme short-horizon tail; wandering volatility
          produces the clustering you see in every squared-return <A href="/tutorials/arima-and-garch">ACF</A>.
        </P>
      </Callout>

      <H2>Where GBM breaks — the recap</H2>
      <P>
        The assumptions table in <A href="/tutorials/stochastic-processes">Stochastic processes</A> listed four lies:
        Gaussian returns, constant volatility, continuous paths, independent increments. The first three are this
        chapter&rsquo;s subject, and they are coupled — you cannot fix the Gaussian tail honestly without deciding{" "}
        <em>why</em> it is fat. The two canonical answers:
      </P>
      <Ul>
        <Li>
          <Strong>Discontinuity:</Strong> prices jump. A hedger cannot trade through a jump, a stop cannot fill inside
          one, and a Gaussian diffusion assigns such moves essentially zero probability.
        </Li>
        <Li>
          <Strong>Non-stationary scale:</Strong> the volatility that multiplies the Gaussian noise is itself random,
          persistent, and correlated with the price — high-vol episodes cluster and tend to follow drops.
        </Li>
      </Ul>

      <ChartFigure
        name="tut/gbm_paths"
        alt="Simulated geometric Brownian motion paths fanning out smoothly from a common starting price, with no gaps and a steady spread"
        caption="The baseline being repaired: GBM paths are continuous everywhere and equally volatile everywhere. Compare with the Merton paths below — the difference is not cosmetic, it is where the tail risk lives."
      />
      <H2>Poisson processes and compound Poisson jumps</H2>
      <P>
        The clock for rare events is the <Strong>Poisson process</Strong> <MathInline>{"N_t"}</MathInline>: jumps arrive
        independently at rate <MathInline>{"\\lambda"}</MathInline> per unit time, so the number of jumps in{" "}
        <MathInline>{"[0, t]"}</MathInline> is Poisson with mean <MathInline>{"\\lambda t"}</MathInline>, and
        inter-arrival times are exponential. Attach a random size to each jump — log-price moves{" "}
        <MathInline>{"Y_i \\sim \\mathcal{N}(\\mu_J, \\sigma_J^2)"}</MathInline> — and the running sum{" "}
        <MathInline>{"\\sum_{i=1}^{N_t} Y_i"}</MathInline> is a <Strong>compound Poisson process</Strong>: flat between
        arrivals, discontinuous at them. This is the piece a diffusion cannot imitate.
      </P>

      <H2>Merton jump-diffusion</H2>
      <P>
        Merton&rsquo;s 1976 model welds compound Poisson jumps onto GBM:
      </P>
      <Math>{"\\frac{dS}{S} = (\\mu - \\lambda \\kappa)\\,dt + \\sigma\\,dW + \\big(e^{J} - 1\\big)\\,dN,"}</Math>
      <P>
        where <MathInline>{"J \\sim \\mathcal{N}(\\mu_J, \\sigma_J^2)"}</MathInline> is the jump in log-price,{" "}
        <MathInline>{"dN"}</MathInline> is the Poisson increment, and the drift is compensated by{" "}
        <MathInline>{"\\lambda\\kappa"}</MathInline> with{" "}
        <MathInline>{"\\kappa = e^{\\mu_J + \\sigma_J^2/2} - 1"}</MathInline> so the jumps do not smuggle in extra
        expected return. Between jumps the path is ordinary GBM; at a jump it gaps by the factor{" "}
        <MathInline>{"e^J"}</MathInline>.
      </P>
      <ChartFigure
        name="tut/merton_paths"
        alt="Simulated Merton jump-diffusion price paths showing smooth diffusive stretches interrupted by sudden discontinuous gaps, mostly downward"
        caption="Merton jump-diffusion paths: GBM most of the time, punctuated by Poisson-timed gaps. With mu_J < 0 the gaps are mostly down — the overnight-crash risk that no continuous process, and no stop-loss order, can protect against."
      />
      <Callout kind="note" title="Derivation — the Merton price as a Poisson-weighted Black-Scholes series">
        <P>
          Condition on the number of jumps by expiry. Given <MathInline>{"N_T = n"}</MathInline>, the log-price is
          Gaussian — a sum of the diffusion part and <MathInline>{"n"}</MathInline> independent normal jumps — so the
          terminal price is log-normal with variance <MathInline>{"\\sigma_n^2 T = \\sigma^2 T + n\\sigma_J^2"}</MathInline>{" "}
          and a drift adjusted to <MathInline>{"r_n = r - \\lambda\\kappa + n(\\mu_J + \\sigma_J^2/2)/T"}</MathInline>.
          Conditional on <MathInline>{"n"}</MathInline> jumps, the option value is therefore an ordinary Black-Scholes
          price at those inputs. Average over the Poisson counts:
        </P>
        <Math>{"C_{\\text{Merton}} = \\sum_{n=0}^{\\infty} \\frac{e^{-\\lambda' T} (\\lambda' T)^n}{n!}\\; C_{\\text{BS}}\\big(S, K, T, r_n, \\sigma_n\\big), \\qquad \\lambda' = \\lambda(1 + \\kappa)."}</Math>
        <P>
          <Strong>Why it matters:</Strong> the terminal distribution is a <em>log-normal mixture</em> — Poisson weights
          on ever-wider Gaussians. Mixtures are fat-tailed, so out-of-the-money options are worth more than
          Black-Scholes at any single <MathInline>{"\\sigma"}</MathInline> — invert the price to an implied vol and you
          get a smile from a five-parameter model. The series converges fast; a few dozen terms suffice, which is what{" "}
          <Code>merton_price</Code> truncates at.
        </P>
      </Callout>

      <H2>Heston stochastic volatility</H2>
      <P>
        The second repair makes variance itself a state variable. <Strong>Heston&rsquo;s model</Strong> is the SDE
        pair:
      </P>
      <Math>{"dS = \\mu\\,S\\,dt + \\sqrt{v}\\,S\\,dW^{(1)}, \\qquad dv = \\kappa(\\theta - v)\\,dt + \\xi\\sqrt{v}\\,dW^{(2)}, \\qquad \\operatorname{corr}\\big(dW^{(1)}, dW^{(2)}\\big) = \\rho."}</Math>
      <P>
        The variance <MathInline>{"v_t"}</MathInline> mean-reverts toward the long-run level{" "}
        <MathInline>{"\\theta"}</MathInline> at speed <MathInline>{"\\kappa"}</MathInline>, with vol-of-vol{" "}
        <MathInline>{"\\xi"}</MathInline> — the same square-root mean-reverting dynamic that a{" "}
        <A href="/tutorials/arima-and-garch">GARCH model</A> expresses in discrete time. The load-bearing parameter is{" "}
        <MathInline>{"\\rho"}</MathInline>, and for equities it is strongly negative: price drops and volatility spikes
        are the same shock. That is the <Strong>leverage effect</Strong>, and it is what makes return distributions{" "}
        <em>skewed</em>, not just fat.
      </P>
      <Ul>
        <Li>
          <Strong>Fat tails:</Strong> conditional on the variance path, returns are Gaussian — but variance wanders, so
          unconditional returns are a continuous mixture of normals. Excess kurtosis is automatic, growing with{" "}
          <MathInline>{"\\xi"}</MathInline> and the persistence <MathInline>{"1/\\kappa"}</MathInline>.
        </Li>
        <Li>
          <Strong>Volatility clustering:</Strong> mean reversion with persistence means high-variance states linger —
          the vol-clustering stylised fact falls out of the <MathInline>{"dv"}</MathInline> equation directly.
        </Li>
        <Li>
          <Strong>Skew:</Strong> with <MathInline>{"\\rho < 0"}</MathInline>, downside moves happen in high-variance
          states and get amplified; upside moves happen in calm states. The left tail fattens more than the right.
        </Li>
      </Ul>
      <ChartFigure
        name="tut/heston_smile"
        alt="Implied volatility versus strike generated by a Heston model with negative rho, showing a downward-sloping skew with a smile floor"
        caption="The implied-vol curve a Heston model generates. Vol-of-vol bends both wings up (a smile); negative rho tilts it into a skew — low strikes trade at higher implied vol because crashes and vol spikes arrive together. The market's observed surface has exactly this shape."
      />
      <P>
        Read against the option market&rsquo;s observed <A href="/tutorials/volatility-trading">volatility
        smile</A>: Black-Scholes at constant <MathInline>{"\\sigma"}</MathInline> predicts a flat implied-vol line.
        Jumps bend the short-dated wings up; stochastic volatility with{" "}
        <MathInline>{"\\rho < 0"}</MathInline> tilts the whole curve into the persistent equity skew. The smile is not
        an anomaly — it is the market pricing the very deviations from GBM this chapter models.
      </P>
      <ChartFigure
        name="tut/vol_smile"
        alt="Observed implied volatility smile across strikes compared to the flat line Black-Scholes would predict"
        caption="What the market actually charges: implied vol versus strike is a skewed smile, not the flat line of constant-sigma GBM. Merton jumps and Heston dynamics are the two standard mechanisms that reproduce it."
      />

      <H2>Variance as a mean-reverting process</H2>
      <P>
        Step back from option pricing and the <MathInline>{"dv"}</MathInline> equation is interesting on its own. It
        says variance is a <em>forecastable</em> time series: displaced from <MathInline>{"\\theta"}</MathInline>, it
        decays back at rate <MathInline>{"\\kappa"}</MathInline>, so today&rsquo;s variance predicts tomorrow&rsquo;s
        with a half-life of <MathInline>{"\\ln 2 / \\kappa"}</MathInline>. This is the continuous-time statement of the
        single most robust stylised fact in finance — volatility is persistent and mean-reverting — and it is the same
        structure a GARCH(1,1) recursion expresses bar by bar, where{" "}
        <MathInline>{"\\alpha + \\beta"}</MathInline> plays the role of persistence and{" "}
        <MathInline>{"\\omega/(1 - \\alpha - \\beta)"}</MathInline> the role of{" "}
        <MathInline>{"\\theta"}</MathInline>. Everything the <A href="/tutorials/arima-and-garch">ARIMA &amp; GARCH
        chapter</A> does with conditional variance — forecasting it, scaling positions by it, filtering returns to
        near-i.i.d. residuals — is the discrete shadow of the Heston variance equation.
      </P>
      <Callout kind="note" title="Simulating Heston honestly — full truncation">
        The variance SDE has no exact discretisation, and a naive Euler step can drive{" "}
        <MathInline>{"v"}</MathInline> negative, at which point <MathInline>{"\\sqrt{v}"}</MathInline> is undefined. The{" "}
        <Strong>full-truncation Euler</Strong> scheme — use <MathInline>{"\\max(v, 0)"}</MathInline> inside both the
        drift and the diffusion, keep the raw <MathInline>{"v"}</MathInline> in the state — is the standard low-bias
        fix, and it is what <Code>heston_paths</Code> implements. Related fine print: the Feller condition{" "}
        <MathInline>{"2\\kappa\\theta \\ge \\xi^2"}</MathInline> keeps the <em>continuous</em> process strictly
        positive, but realistic equity calibrations routinely violate it — the variance path genuinely visits zero, and
        the simulation scheme has to survive that rather than assume it away.
      </Callout>

      <H2>Worked scenario — same total σ, with and without jumps</H2>
      <Callout kind="tip" title="Scenario — where did the 1% days go?">
        <P>
          Build two return processes with the <em>same</em> annualised volatility of{" "}
          <MathInline>{"20\\%"}</MathInline> (daily <MathInline>{"\\sigma_d \\approx 1.26\\%"}</MathInline>). Process A:
          pure GBM. Process B: Merton with <MathInline>{"\\lambda = 5"}</MathInline> jumps/year,{" "}
          <MathInline>{"\\mu_J = -2\\%"}</MathInline>, <MathInline>{"\\sigma_J = 3\\%"}</MathInline>, and the diffusive{" "}
          <MathInline>{"\\sigma"}</MathInline> reduced so total variance matches:{" "}
          <MathInline>{"\\sigma_{\\text{diff}}^2 = 0.04 - \\lambda(\\mu_J^2 + \\sigma_J^2) = 0.04 - 5 \\times 0.0013 = 0.0335"}</MathInline>,
          i.e. <MathInline>{"\\sigma_{\\text{diff}} \\approx 18.3\\%"}</MathInline>. Same second moment — a variance
          scan cannot tell them apart. Now look at the tails. For GBM a{" "}
          <MathInline>{"-5\\%"}</MathInline> day is a <MathInline>{"4\\sigma"}</MathInline> event: probability{" "}
          <MathInline>{"\\approx 3 \\times 10^{-5}"}</MathInline> per day, once per ~130 years. For the jump process, a
          single jump lands below <MathInline>{"-5\\%"}</MathInline> with probability{" "}
          <MathInline>{"\\Phi\\big((-5+2)/3\\big) = \\Phi(-1) \\approx 16\\%"}</MathInline>, and jumps arrive 5 times a
          year — so roughly <Strong>0.8 such days per year</Strong>, about a hundred times the Gaussian rate. Identical
          headline vol, utterly different 99.9% quantiles: this is the mechanism behind the EVT chapter&rsquo;s{" "}
          <MathInline>{"\\xi > 0"}</MathInline>, and why sizing off <MathInline>{"\\sigma"}</MathInline> alone is a
          category error.
        </P>
      </Callout>
      <CodeBlock
        filename="jump_tails.py"
        code={`import numpy as np
import edgekit as ek

# Same total variance, with and without jumps
S_gbm = ek.sim.gbm_paths(100.0, 0.05, 0.20, t=1.0, steps=252, n_paths=20_000)
S_jump = ek.sim.merton_paths(100.0, 0.05, 0.183, lam=5.0, jump_mu=-0.02,
                             jump_sigma=0.03, t=1.0, steps=252, n_paths=20_000)

r_gbm = np.diff(np.log(S_gbm), axis=1).ravel()
r_jump = np.diff(np.log(S_jump), axis=1).ravel()
for p in (0.01, 0.001):                       # daily tail quantiles
    print(p, np.quantile(r_gbm, p), np.quantile(r_jump, p))

# Heston: joint price and variance paths (full-truncation Euler)
S, V = ek.sim.heston_paths(100.0, 0.05, v0=0.04, kappa=2.0, theta=0.04,
                           xi=0.6, rho=-0.7, t=1.0, steps=252, n_paths=10_000)

# The smile a jump model implies: invert Merton prices strike by strike
c = ek.options.merton_price(100.0, 90.0, 0.25, 0.02, 0.183,
                            lam=5.0, jump_mu=-0.02, jump_sigma=0.03, kind="put")`}
      />

      <H2>Assumptions versus reality</H2>
      <Table
        head={["Model", "Repairs", "Still assumes", "Consequence"]}
        rows={[
          ["GBM", "—", "Thin tails, constant σ, continuity", "The baseline null; wrong in every tail"],
          ["Merton", "Gaps, short-dated smile, kurtosis", "Constant σ between jumps; jump params stable", "No vol clustering; crash rate itself drifts"],
          ["Heston", "Clustering, skew, term structure of vol", "Continuous paths; one vol factor", "Underprices overnight gaps and short-dated wings"],
          ["Both (Bates)", "Tails and clustering together", "Parameters constant across regimes", "Calibration drifts — re-fit and monitor"],
        ]}
      />
      <Callout kind="warn" title="More parameters, more places to be fooled">
        Merton adds three parameters, Heston five, and both can fit yesterday&rsquo;s surface beautifully while
        mispricing tomorrow&rsquo;s. The estimation problem is real: jumps are rare (so{" "}
        <MathInline>{"\\lambda, \\mu_J, \\sigma_J"}</MathInline> have wide error bars) and vol-of-vol trades off against
        correlation in the fit. Use these models the way this course uses every model — as scenario generators for
        stress, not oracles. Simulating a strategy on Merton and Heston paths with matched overall volatility, as
        above, is one of the cheapest robustness checks in the{" "}
        <A href="/tutorials/simulating-markets">simulation toolkit</A>.
      </Callout>

      <P>
        <Strong>Next:</Strong> jumps and stochastic vol describe randomness in the <em>time</em> domain. There is a
        second lens — decompose the series into frequencies and ask which cycles are real. It is powerful, and it is
        one of the easiest ways in quantitative finance to fool yourself.{" "}
        <A href="/tutorials/fourier-and-cycles">Fourier analysis &amp; cycles</A>.
      </P>
    </>
  );
}
