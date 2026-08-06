import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Kalman filters & state-space models" };

export default function Page() {
  return (
    <>
      <H1>Kalman filters &amp; state-space models</H1>
      <Lead>
        Most quantities a trader cares about — the fair value under the noise, the current hedge ratio, the drift of a
        trend — are <em>hidden states</em>: you never observe them, only noisy measurements of them. State-space models
        make the hidden thing explicit, and the Kalman filter is the exact Bayesian machine for tracking it: every new
        observation updates your belief by a fraction of the surprise, with the fraction set by how much you trust your
        model versus your data. It is <A href="/tutorials/bayesian-methods">Bayesian updating</A>, industrialised.
      </Lead>

      <Callout kind="tip" title="Intuition — a moving average that knows what it is doing">
        <P>
          A moving average smooths a noisy price by averaging a window. But it makes two arbitrary choices: every point
          in the window counts equally, and everything before it counts for nothing. The Kalman filter replaces both
          with an answer derived from a model. If you tell it &ldquo;the true level drifts a little each bar
          (process noise), and my observation of it is fuzzy (measurement noise),&rdquo; it derives the <em>optimal</em>{" "}
          weighting — an exponential decay whose speed is not a parameter you tune but a consequence of the two noise
          levels. Better: it carries an error bar on its own estimate, and it updates in one line per bar. The same
          machinery that took Apollo to the moon tracks your hedge ratio; the only difference is the state you ask it to
          follow.
        </P>
      </Callout>

      <H2>State-space form</H2>
      <P>
        A (linear, Gaussian) state-space model is a pair of equations. The <Strong>state equation</Strong> says how the
        hidden state <MathInline>{"x_t"}</MathInline> evolves; the <Strong>observation equation</Strong> says how the
        data <MathInline>{"y_t"}</MathInline> you actually see is generated from it:
      </P>
      <Math>{"x_t = A\\,x_{t-1} + w_t, \\qquad w_t \\sim \\mathcal{N}(0, Q) \\quad \\text{(state / transition)}"}</Math>
      <Math>{"y_t = H\\,x_t + v_t, \\qquad v_t \\sim \\mathcal{N}(0, R) \\quad \\text{(observation / measurement)}"}</Math>
      <P>
        <MathInline>{"Q"}</MathInline> is the <Strong>process noise</Strong> — how fast the hidden truth wanders —
        and <MathInline>{"R"}</MathInline> is the <Strong>measurement noise</Strong> — how fuzzy each observation is.
        Their ratio is the model&rsquo;s single most important quantity, as we will see. The framework is deceptively
        general: AR processes, <A href="/tutorials/regime-detection">hidden Markov regime models</A>, time-varying
        regressions, and structural trend/cycle decompositions are all state-space models with different choices of{" "}
        <MathInline>{"A"}</MathInline>, <MathInline>{"H"}</MathInline>, <MathInline>{"Q"}</MathInline>,{" "}
        <MathInline>{"R"}</MathInline>. The simplest useful member is the <Strong>local level model</Strong>:{" "}
        <MathInline>{"A = H = 1"}</MathInline>, so the true level is a random walk and you observe it plus noise.
      </P>

      <H2>Predict, then update</H2>
      <P>
        The Kalman filter tracks the posterior of the state — a Gaussian, fully described by a mean{" "}
        <MathInline>{"\\hat{x}_t"}</MathInline> and a variance <MathInline>{"P_t"}</MathInline> — with a two-step cycle
        each bar. For the local level model:
      </P>
      <Ul>
        <Li>
          <Strong>Predict:</Strong> push yesterday&rsquo;s belief through the state equation. The mean is unchanged (a
          random walk&rsquo;s best forecast is its current value); the uncertainty grows by the process noise:{" "}
          <MathInline>{"\\hat{x}_{t|t-1} = \\hat{x}_{t-1}"}</MathInline>,{" "}
          <MathInline>{"P_{t|t-1} = P_{t-1} + Q"}</MathInline>.
        </Li>
        <Li>
          <Strong>Update:</Strong> observe <MathInline>{"y_t"}</MathInline>, compute the surprise (the{" "}
          <Strong>innovation</Strong> <MathInline>{"y_t - \\hat{x}_{t|t-1}"}</MathInline>), and move the estimate a
          fraction <MathInline>{"K_t"}</MathInline> of the way toward it.
        </Li>
      </Ul>
      <Math>{"K_t = \\frac{P_{t|t-1}}{P_{t|t-1} + R}, \\qquad \\hat{x}_t = \\hat{x}_{t|t-1} + K_t\\,\\big(y_t - \\hat{x}_{t|t-1}\\big), \\qquad P_t = (1 - K_t)\\,P_{t|t-1}."}</Math>
      <Callout kind="tip" title="Derivation — the update is Bayes&rsquo; rule for two Gaussians">
        <P>
          At time <MathInline>{"t"}</MathInline> you hold a Gaussian prior over the state,{" "}
          <MathInline>{"x \\sim \\mathcal{N}(\\hat{x}_{t|t-1},\\, P_{t|t-1})"}</MathInline>, and receive a Gaussian
          likelihood from the observation, <MathInline>{"y_t \\mid x \\sim \\mathcal{N}(x, R)"}</MathInline>. Bayes says
          multiply and renormalise. The product of two Gaussians in <MathInline>{"x"}</MathInline> is Gaussian, and —
          the key fact — <em>precisions</em> (inverse variances) <em>add</em>, while the posterior mean is the
          precision-weighted average:
        </P>
        <Math>{"\\frac{1}{P_t} = \\frac{1}{P_{t|t-1}} + \\frac{1}{R}, \\qquad \\hat{x}_t = P_t \\left( \\frac{\\hat{x}_{t|t-1}}{P_{t|t-1}} + \\frac{y_t}{R} \\right)."}</Math>
        <P>
          Rearrange the mean by adding and subtracting <MathInline>{"\\hat{x}_{t|t-1}"}</MathInline>:
        </P>
        <Math>{"\\hat{x}_t = \\hat{x}_{t|t-1} + \\underbrace{\\frac{P_{t|t-1}}{P_{t|t-1} + R}}_{K_t}\\,\\big(y_t - \\hat{x}_{t|t-1}\\big)."}</Math>
        <P>
          <Strong>Posterior mean = prior + gain × innovation.</Strong> Likewise{" "}
          <MathInline>{"P_t = (1-K_t)P_{t|t-1}"}</MathInline> follows from the precision sum. Nothing here is specific
          to filtering — it is the same conjugate normal-normal update as in{" "}
          <A href="/tutorials/bayesian-methods">Bayesian methods</A>. The Kalman filter is that update run in a loop,
          with the predict step inflating the prior variance by <MathInline>{"Q"}</MathInline> so old evidence decays
          instead of accumulating forever.
        </P>
      </Callout>
      <Callout kind="note" title="The gain is a trust ratio">
        <P>
          Stare at <MathInline>{"K = P/(P + R)"}</MathInline>: it is prior uncertainty over total uncertainty — a dial
          between zero and one measuring <em>how much to trust the data relative to the model</em>. If measurements are
          nearly noiseless (<MathInline>{"R \\to 0"}</MathInline>), <MathInline>{"K \\to 1"}</MathInline>: jump to the
          observation. If the state barely moves (<MathInline>{"Q \\to 0"}</MathInline>, so <MathInline>{"P"}</MathInline>{" "}
          shrinks), <MathInline>{"K \\to 0"}</MathInline>: ignore the noise, keep your estimate. In steady state{" "}
          <MathInline>{"K"}</MathInline> settles to a constant fixed by <MathInline>{"Q/R"}</MathInline>, and the filter
          becomes an exponentially-weighted average whose decay rate is <em>derived</em>, not chosen. Tuning a Kalman
          filter is deciding how fast you believe the world changes relative to how noisy your view of it is — a
          modelling statement, not a curve-fit.
        </P>
      </Callout>

      <Callout kind="tip" title="Scenario — one bar of filtering, by hand">
        <P>
          Numbers make the loop concrete. Yesterday you believed the fair level was{" "}
          <MathInline>{"\\hat{x} = 100.00"}</MathInline> with variance <MathInline>{"P = 1.00"}</MathInline>. Your model
          says the level drifts with process noise <MathInline>{"Q = 0.25"}</MathInline> per bar, and each observed
          price is fuzzy with measurement noise <MathInline>{"R = 4.00"}</MathInline>.{" "}
          <Strong>Predict:</Strong> mean stays 100.00, variance inflates to{" "}
          <MathInline>{"P_{t|t-1} = 1.00 + 0.25 = 1.25"}</MathInline>. Now a print arrives:{" "}
          <MathInline>{"y_t = 102.00"}</MathInline>, an innovation of <MathInline>{"+2.00"}</MathInline>.{" "}
          <Strong>Update:</Strong>
        </P>
        <Math>{"K = \\frac{1.25}{1.25 + 4.00} \\approx 0.24, \\qquad \\hat{x}_t = 100.00 + 0.24 \\times 2.00 = 100.48, \\qquad P_t = (1 - 0.24) \\times 1.25 \\approx 0.95."}</Math>
        <P>
          The filter concedes less than a quarter of the surprise — the observation is four times noisier than the
          prior is uncertain, so the data earns only 24% trust. Had <MathInline>{"R"}</MathInline> been 0.25 instead,{" "}
          <MathInline>{"K \\approx 0.83"}</MathInline> and the estimate would have jumped to 101.67. Same observation,
          same prior, opposite behaviour — the entire personality of a Kalman filter lives in the{" "}
          <MathInline>{"Q/R"}</MathInline> ratio. Note also that <MathInline>{"P"}</MathInline> fell from 1.25 to 0.95:
          every observation buys certainty, while every predict step leaks it; the steady state is where the two flows
          balance.
        </P>
      </Callout>

      <H2>The local level filter on prices</H2>
      <ChartFigure
        name="tut/kalman_filter_level"
        alt="A noisy price series with the Kalman filtered level running through it, tracking turns faster than a moving average of comparable smoothness and shown with a shrinking uncertainty band"
        caption="Local-level Kalman filter on a noisy series. The filtered mean (smooth line) tracks the hidden level through the noise, adapting at every bar: each estimate is the previous one plus gain times surprise. Unlike a moving average it has no window edge, no fixed lag, and it reports its own variance."
      />
      <CodeBlock
        filename="kalman_level.py"
        code={`import edgekit as ek

# Local-level Kalman filter: hidden random-walk level + observation noise.
# process_var (Q) = how fast the true level drifts; obs_var (R) = how noisy prices are.
# Their ratio sets the effective smoothing — small Q/R = smooth, large = responsive.
level = ek.timeseries.kalman_filter(bars["close"], process_var=1e-5, obs_var=1e-3)
level.tail()          # filtered estimate of the underlying level, one value per bar`}
      />

      <H2>Dynamic regression: a beta that breathes</H2>
      <P>
        Now make the hidden state a <em>regression coefficient</em>. Suppose{" "}
        <MathInline>{"y_t"}</MathInline> (a stock&rsquo;s return, or one leg of a pair) is driven by{" "}
        <MathInline>{"x_t"}</MathInline> (the market, or the other leg) through a beta that drifts:
      </P>
      <Math>{"\\beta_t = \\beta_{t-1} + w_t, \\qquad y_t = \\beta_t\\,x_t + v_t."}</Math>
      <P>
        This is still a linear-Gaussian state-space model — the observation matrix is just{" "}
        <MathInline>{"H_t = x_t"}</MathInline>, changing each bar — so the same predict/update cycle applies, with gain{" "}
        <MathInline>{"K_t = P_{t|t-1} x_t / (x_t^2 P_{t|t-1} + R)"}</MathInline> and update{" "}
        <MathInline>{"\\hat{\\beta}_t = \\hat{\\beta}_{t|t-1} + K_t (y_t - \\hat{\\beta}_{t|t-1} x_t)"}</MathInline>. The
        result is a time-varying beta estimated <em>causally</em> — at each bar it uses only past data, so it can feed a
        live strategy without lookahead.
      </P>
      <ChartFigure
        name="tut/dynamic_beta"
        alt="A time-varying regression beta estimated by the Kalman filter, evolving smoothly through a level shift, with a rolling OLS estimate lagging and jumping as the window passes the break"
        caption="Kalman dynamic beta vs rolling OLS through a structural break. The filter (smooth line) starts adapting the moment the relationship shifts, weighting evidence by recency. Rolling OLS (stepped line) barely moves until the break enters its window, then lurches as old data falls off the cliff edge — a change driven by the calendar, not by new information."
      />
      <Callout kind="tip" title="Why kalman_hedge beats rolling OLS — no window cliff">
        <P>
          The standard alternative is rolling OLS: re-fit the regression on the last <MathInline>{"n"}</MathInline>{" "}
          bars. Its flaw is structural. Every observation inside the window has <em>equal weight</em>, and the moment an
          observation turns <MathInline>{"n+1"}</MathInline> bars old its weight drops from{" "}
          <MathInline>{"1/n"}</MathInline> to zero — the <Strong>window cliff</Strong>. A single outlier therefore moves
          your beta twice: once entering the window, once leaving it, the second time for no economic reason at all. The
          Kalman filter has no window: influence decays smoothly and geometrically, set by the gain, so the estimate
          responds to new information and only to new information. For{" "}
          <A href="/tutorials/cointegration-and-pairs">pairs trading</A> this matters directly — a hedge ratio that
          lurches on stale data mis-sizes the spread and manufactures fake z-scores — which is why edgekit&rsquo;s{" "}
          pairs machinery hedges with <code>kalman_hedge</code> rather than a rolling regression.
        </P>
      </Callout>
      <ChartFigure
        name="tut/kalman_hedge"
        alt="Two cointegrated price series and the spread constructed with a Kalman-filtered hedge ratio, remaining stationary while the static-hedge spread drifts"
        caption="A Kalman-filtered hedge ratio holds a pair&rsquo;s spread stationary as the relationship drifts. With a static (or cliff-prone rolling) hedge, slow drift in the true ratio leaks trend into the spread and corrupts every z-score built on it."
      />
      <CodeBlock
        filename="dynamic_beta.py"
        code={`import edgekit as ek

y = stock.pct_change().dropna()      # dependent leg
x = market.pct_change().dropna()     # driver

# Time-varying regression coefficient, filtered causally bar by bar.
beta = ek.timeseries.dynamic_beta(y, x, process_var=1e-5, obs_var=1e-3)

# process_var is the knob: raise it and beta adapts faster (trust data);
# lower it and beta stiffens toward a constant OLS-like estimate (trust model).
beta.plot()`}
      />

      <H2>Assumptions vs reality</H2>
      <Table
        head={["The Kalman filter assumes", "Reality", "Consequence"]}
        rows={[
          ["Linear dynamics (A, H)", "Relationships bend; betas saturate", "Filter tracks the best local linear fit; fine for hedges, wrong for options"],
          ["Gaussian noise", "Fat tails and jumps in returns", "A jump reads as huge innovation — the state estimate overreacts"],
          ["Known Q and R", "You must choose or estimate them", "Q/R mis-set = over-smoothing or noise-chasing; validate out of sample"],
          ["Constant noise variances", "Volatility clusters (GARCH)", "Gain is too high in calm regimes, too low in storms"],
        ]}
      />
      <Callout kind="warn" title="The filter believes its model — completely">
        The Kalman filter is optimal <em>given</em> the state-space model, and silent about whether the model is right.
        Feed it a structural break it has no state for, and it will dutifully average through the new regime at the old
        gain. In practice: monitor the innovations. Under the model they should be white noise with the predicted
        variance; autocorrelated or persistently one-sided innovations are the filter telling you its world-view broke.
        That check is the state-space cousin of the live-vs-backtest reconciliation in{" "}
        <A href="/tutorials/backtest-to-live">Backtest to live</A>.
      </Callout>

      <H2>Beyond Gaussian: particle filters</H2>
      <P>
        Everything above leans on the Gaussian conjugacy that makes the posterior closed-form. When the model is
        nonlinear or the noise non-Gaussian — a state that jumps between regimes, stochastic volatility, tail-heavy
        observation noise — the posterior stops being Gaussian and the Kalman recursion stops being exact.{" "}
        <Strong>Particle filters</Strong> keep the predict/update logic but represent the posterior as a cloud of
        weighted samples (&ldquo;particles&rdquo;): predict by simulating each particle forward through the (arbitrary)
        state equation, update by re-weighting each particle by its likelihood, and resample when the weights
        degenerate. The price is Monte-Carlo error and real computational cost; the prize is Bayesian filtering for{" "}
        <em>any</em> state-space model you can simulate. If your innovations diagnostics keep failing Gaussianity, this
        is the road — via <A href="/tutorials/monte-carlo">Monte-Carlo methods</A> — but exhaust the linear-Gaussian
        toolbox first: it is exact, instant, and usually close enough.
      </P>

      <P>
        <Strong>Next:</Strong> the algorithms that make continuous models computable — root-finding, trees, and
        variance-reduced Monte Carlo — in{" "}
        <A href="/tutorials/numerical-methods">Numerical methods</A>.
      </P>
    </>
  );
}
