import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/CodeBlock";
import { ChartFigure } from "@/components/ChartFigure";
import { H1, H2, H3, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";

export const metadata: Metadata = { title: "edgekit.sim" };

export default function SimPage() {
  return (
    <>
      <H1>edgekit.sim</H1>
      <Lead>
        One home for path simulation — GBM, jumps, stochastic vol, GARCH and regime-switching —
        plus the variance-reduction and quasi-random machinery that makes Monte Carlo answers
        arrive sooner. Every stochastic function takes an <Code>rng</Code> and defaults to the
        library-wide <Code>bootstrap_rng()</Code>, so every simulation in edgekit is reproducible
        given a seed.
      </Lead>

      <P>
        <Strong>What&apos;s inside.</Strong> Three price-path models — <Code>gbm_paths</Code>{" "}
        (the baseline), <Code>merton_paths</Code> (adds jumps), <Code>heston_paths</Code> (adds
        stochastic volatility) — and two return-path models, <Code>garch_paths</Code> (volatility
        clustering) and <Code>regime_switching_paths</Code> (calm/panic states). Then the tools
        that sharpen any of them: <Code>antithetic</Code> and <Code>control_variate</Code> for
        variance reduction, <Code>halton</Code> and <Code>quasi_normals</Code> for low-discrepancy
        sampling.
      </P>

      <Callout kind="note" title="Convention: shapes and seeding">
        <P>
          Price-path functions return arrays of shape <Code>(n_paths, steps + 1)</Code> — row 0 of
          every path is <Code>s0</Code>. Return-path functions return{" "}
          <Code>(n_paths, n)</Code> per-period returns. Pass{" "}
          <Code>rng=bootstrap_rng(seed)</Code> to make any run repeatable; omit it and you get the
          library default seed, so two calls in the same session still agree.
        </P>
      </Callout>

      <H2>Price paths</H2>

      <H3>gbm_paths</H3>
      <P>
        Geometric Brownian motion — the Black-Scholes world. Constant drift, constant volatility,
        lognormal terminal prices. Wrong in every interesting way (no fat tails, no clustering, no
        jumps), which is precisely why it is the baseline: anything your strategy does on GBM paths
        it does by construction, not by edge.
      </P>
      <CodeBlock code={`gbm_paths(s0, mu, sigma, t=1.0, steps=252, n_paths=1000, rng=None) -> np.ndarray`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">s0</Code>, "float", "—", "Starting price."],
          [<Code key="b">mu</Code>, "float", "—", "Annualised drift."],
          [<Code key="c">sigma</Code>, "float", "—", "Annualised volatility."],
          [<Code key="d">t</Code>, "float", "1.0", "Horizon in years."],
          [<Code key="e">steps</Code>, "int", "252", "Time steps over the horizon."],
          [<Code key="f">n_paths</Code>, "int", "1000", "Number of paths."],
          [<Code key="g">rng</Code>, "np.random.Generator", "None", "Seeded generator; defaults to bootstrap_rng()."],
        ]}
      />
      <P><Strong>Returns:</Strong> an <Code>(n_paths, steps + 1)</Code> array of prices.</P>
      <CodeBlock code={`import edgekit as ek
from edgekit.core import bootstrap_rng
S = ek.sim.gbm_paths(100.0, mu=0.07, sigma=0.2, rng=bootstrap_rng())
S[:, -1].mean()   # ~ 100 * exp(0.07)`} />

      <H3>merton_paths</H3>
      <P>
        GBM plus a compound-Poisson jump component (Merton 1976). Jumps arrive at rate{" "}
        <Code>lam</Code> per year with lognormal sizes — the model that admits crashes are a thing
        that happens <em>between</em> ticks, not a large diffusion move. The one to use when you
        want gap risk in a stop-loss study.
      </P>
      <CodeBlock code={`merton_paths(s0, mu, sigma, lam, jump_mu, jump_sigma,
             t=1.0, steps=252, n_paths=1000, rng=None) -> np.ndarray`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">s0, mu, sigma</Code>, "float", "—", "As in gbm_paths (diffusion part)."],
          [<Code key="b">lam</Code>, "float", "—", "Jump intensity — expected jumps per year."],
          [<Code key="c">jump_mu</Code>, "float", "—", "Mean log jump size (negative for crash-like jumps)."],
          [<Code key="d">jump_sigma</Code>, "float", "—", "Std of log jump size."],
          [<Code key="e">t / steps / n_paths / rng</Code>, "—", "1.0 / 252 / 1000 / None", "As in gbm_paths."],
        ]}
      />
      <P><Strong>Returns:</Strong> an <Code>(n_paths, steps + 1)</Code> array of prices.</P>
      <CodeBlock code={`S = ek.sim.merton_paths(100.0, mu=0.07, sigma=0.15,
                        lam=1.0, jump_mu=-0.08, jump_sigma=0.05)  # ~1 crash/yr`} />

      <H3>heston_paths</H3>
      <P>
        The Heston stochastic-volatility model: variance itself follows a mean-reverting square-root
        process, correlated with returns via <Code>rho</Code> (negative <Code>rho</Code> = the
        leverage effect — vol spikes when prices fall). Discretised with the full-truncation Euler
        scheme, the standard fix that keeps variance from going negative without biasing the drift.
      </P>
      <CodeBlock code={`heston_paths(s0, mu, v0, kappa, theta, xi, rho,
             t=1.0, steps=252, n_paths=1000, rng=None) -> tuple[np.ndarray, np.ndarray]`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">s0, mu</Code>, "float", "—", "Starting price and annualised drift."],
          [<Code key="b">v0</Code>, "float", "—", "Starting variance (vol squared)."],
          [<Code key="c">kappa</Code>, "float", "—", "Mean-reversion speed of variance."],
          [<Code key="d">theta</Code>, "float", "—", "Long-run variance level."],
          [<Code key="e">xi</Code>, "float", "—", "Vol-of-vol."],
          [<Code key="f">rho</Code>, "float", "—", "Return–variance correlation (typically negative)."],
          [<Code key="g">t / steps / n_paths / rng</Code>, "—", "1.0 / 252 / 1000 / None", "As in gbm_paths."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a tuple <Code>(S, V)</Code> — prices and variance paths, each{" "}
        <Code>(n_paths, steps + 1)</Code>.
      </P>
      <CodeBlock code={`S, V = ek.sim.heston_paths(100.0, mu=0.05, v0=0.04, kappa=2.0,
                           theta=0.04, xi=0.5, rho=-0.7)
np.sqrt(V[:, -1]).mean()   # terminal vol hovers near sqrt(theta)`} />

      <H2>Return paths</H2>

      <H3>garch_paths</H3>
      <P>
        Simulate GARCH(1,1) return paths — the model that reproduces volatility clustering: big
        days follow big days. Use these paths to test anything that conditions on realised vol
        (vol targeting, ATR stops) against a world where quiet and violent stretches alternate the
        way real markets do.
      </P>
      <CodeBlock code={`garch_paths(mu, omega, alpha, beta, n=1000, n_paths=100, rng=None) -> np.ndarray`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">mu</Code>, "float", "—", "Per-period mean return."],
          [<Code key="b">omega</Code>, "float", "—", "Baseline variance constant."],
          [<Code key="c">alpha</Code>, "float", "—", "Reaction to yesterday's shock."],
          [<Code key="d">beta</Code>, "float", "—", "Persistence of yesterday's variance (alpha + beta < 1)."],
          [<Code key="e">n</Code>, "int", "1000", "Periods per path."],
          [<Code key="f">n_paths</Code>, "int", "100", "Number of paths."],
          [<Code key="g">rng</Code>, "np.random.Generator", "None", "Seeded generator."],
        ]}
      />
      <P><Strong>Returns:</Strong> an <Code>(n_paths, n)</Code> array of per-period returns.</P>
      <CodeBlock code={`# feed fitted params straight back in
fit = ek.timeseries.garch11(rets)
R = ek.sim.garch_paths(mu=0.0, omega=fit["omega"], alpha=fit["alpha"], beta=fit["beta"])`} />

      <H3>regime_switching_paths</H3>
      <P>
        A two-state Markov world: a calm regime (small positive drift, low vol) and a panic regime
        (negative drift, high vol), with sticky transition probabilities. The defaults are
        deliberately equity-like. Returns both the return paths <em>and</em> the hidden state
        matrix, so you can score a regime detector against the truth it never gets to see in real
        data.
      </P>
      <CodeBlock code={`regime_switching_paths(mu=(0.0008, -0.0005), sigma=(0.008, 0.025),
                       p_stay=(0.98, 0.95), n=1000, n_paths=100, rng=None)
    -> tuple[np.ndarray, np.ndarray]`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">mu</Code>, "tuple", "(0.0008, -0.0005)", "Per-period drift in (calm, panic)."],
          [<Code key="b">sigma</Code>, "tuple", "(0.008, 0.025)", "Per-period vol in (calm, panic)."],
          [<Code key="c">p_stay</Code>, "tuple", "(0.98, 0.95)", "Probability of remaining in each state."],
          [<Code key="d">n / n_paths / rng</Code>, "—", "1000 / 100 / None", "Periods, paths, generator."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a tuple <Code>(returns, states)</Code> — both{" "}
        <Code>(n_paths, n)</Code>; <Code>states</Code> holds 0 (calm) / 1 (panic).
      </P>
      <CodeBlock code={`R, Z = ek.sim.regime_switching_paths(n=2000, n_paths=50)
R[Z == 1].std() / R[Z == 0].std()   # ~3x vol ratio between regimes`} />

      <H2>Variance reduction</H2>

      <H3>antithetic</H3>
      <P>
        Antithetic normals: draw half the sample, mirror it. Every draw <Code>z</Code> is paired
        with <Code>-z</Code>, so odd-moment sampling error cancels exactly and smooth-payoff
        estimates tighten at zero extra cost. Feed these into any path builder in place of raw
        normals.
      </P>
      <CodeBlock code={`antithetic(n: int, d: int = 1, rng=None) -> np.ndarray`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">n</Code>, "int", "—", "Total draws (second half is the negation of the first)."],
          [<Code key="b">d</Code>, "int", "1", "Dimensions per draw."],
          [<Code key="c">rng</Code>, "np.random.Generator", "None", "Seeded generator."],
        ]}
      />
      <P><Strong>Returns:</Strong> an <Code>(n, d)</Code> array of standard normals with exact mirror symmetry.</P>
      <CodeBlock code={`z = ek.sim.antithetic(10_000)
z.mean()   # exactly 0.0 by construction`} />

      <H3>control_variate</H3>
      <P>
        The control-variate estimator: you want <Code>E[y]</Code>, you also simulated{" "}
        <Code>x</Code> whose true mean you <em>know</em> (a GBM terminal price, a vanilla option
        under Black-Scholes). Regress <Code>y</Code> on <Code>x</Code> and subtract the known
        error — the variance drops by the squared correlation between them.
      </P>
      <CodeBlock code={`control_variate(y, x, x_true_mean) -> dict`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">y</Code>, "array-like", "—", "Simulated values of the target quantity."],
          [<Code key="b">x</Code>, "array-like", "—", "Simulated control, same draws / same length."],
          [<Code key="c">x_true_mean</Code>, "float", "—", "The control's exact analytic mean."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>dict</Code> with <Code>&quot;estimate&quot;</Code> (the
        corrected mean), <Code>&quot;beta&quot;</Code> (the regression coefficient) and{" "}
        <Code>&quot;var_reduction&quot;</Code> (variance ratio vs the naive mean).
      </P>
      <CodeBlock code={`# price an exotic using the vanilla as control
out = ek.sim.control_variate(exotic_payoffs, vanilla_payoffs, x_true_mean=bs_price)
out["estimate"], out["var_reduction"]   # e.g. 5-20x fewer paths needed`} />
      <ChartFigure
        name="tut/variance_reduction"
        alt="variance reduction chart"
        caption="Naive vs antithetic vs control-variate estimator error at the same path budget."
      />

      <H2>Quasi-random sequences</H2>

      <H3>halton</H3>
      <P>
        The Halton low-discrepancy sequence — deterministic points that fill the unit cube far more
        evenly than random draws, using the first <Code>d</Code> primes as bases. Integration error
        shrinks near <Code>1/n</Code> instead of <Code>1/sqrt(n)</Code> in low dimensions. No{" "}
        <Code>rng</Code>: the sequence is the same every time, by design.
      </P>
      <CodeBlock code={`halton(n: int, d: int = 1) -> np.ndarray`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">n</Code>, "int", "—", "Number of points."],
          [<Code key="b">d</Code>, "int", "1", "Dimensions (first d primes as bases; keep d modest)."],
        ]}
      />
      <P><Strong>Returns:</Strong> an <Code>(n, d)</Code> array of points in <Code>(0, 1)</Code>.</P>
      <CodeBlock code={`u = ek.sim.halton(1024, d=2)   # evenly-spread pairs, no clumps`} />

      <H3>quasi_normals</H3>
      <P>
        Halton points mapped through the inverse normal CDF (the same Acklam{" "}
        <Code>_norm_ppf</Code> the risk module uses) — quasi-random standard normals, ready to
        drive a path simulation with low-discrepancy shocks instead of pseudo-random ones.
      </P>
      <CodeBlock code={`quasi_normals(n: int, d: int = 1) -> np.ndarray`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">n</Code>, "int", "—", "Number of draws."],
          [<Code key="b">d</Code>, "int", "1", "Dimensions."],
        ]}
      />
      <P><Strong>Returns:</Strong> an <Code>(n, d)</Code> array of deterministic quasi-normal draws.</P>
      <CodeBlock code={`z = ek.sim.quasi_normals(4096)
z.mean(), z.std()   # ~0, ~1 — but far smoother tails coverage than pseudo-random`} />

      <H2>See also</H2>
      <Ul>
        <Li><A href="/tutorials/simulating-markets">Simulating markets</A> and <A href="/tutorials/jumps-and-stochastic-vol">Jumps &amp; stochastic vol</A> — the chapters behind these models.</Li>
        <Li><A href="/tutorials/numerical-methods">Numerical methods</A> — variance reduction and quasi-random sequences in depth.</Li>
        <Li><A href="/docs/api/dependence">edgekit.dependence</A> — copula sampling for <em>joint</em> scenarios.</Li>
        <Li><A href="/docs/api/options">edgekit.options</A> — pricers to pair with these paths.</Li>
      </Ul>
    </>
  );
}
