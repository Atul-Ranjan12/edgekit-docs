import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/CodeBlock";
import { H1, H2, H3, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";

export const metadata: Metadata = { title: "edgekit.options" };

export default function OptionsPage() {
  return (
    <>
      <H1>edgekit.options</H1>
      <Lead>
        Black-Scholes — European option pricing, the full first-order Greeks, and an implied-volatility
        solver, with a continuous dividend / carry yield <Code>q</Code> throughout. Enough to price,
        hedge, and back out vol without pulling in a derivatives library.
      </Lead>

      <P>
        <Strong>What&apos;s inside.</Strong> The two normal-distribution primitives (<Code>norm_cdf</Code>,{" "}
        <Code>norm_pdf</Code>) the formulas are built on, the price itself (<Code>bs_price</Code>), the
        Greek bundle (<Code>bs_greeks</Code>), and a Newton/bisection implied-vol root-finder
        (<Code>implied_vol</Code>). Calls and puts are selected with <Code>kind=&quot;call&quot;</Code> /{" "}
        <Code>&quot;put&quot;</Code>; the dividend yield <Code>q</Code> also serves as the foreign rate
        for FX or the convenience-adjusted carry for a future.
      </P>

      <Callout kind="warn" title="Know your Greek units before you size a hedge">
        <P>The Greeks are reported in raw Black-Scholes units, <em>not</em> the rescaled forms desks often quote:</P>
        <Ul>
          <Li><Strong>delta</Strong> — change in option value per <Code>$1</Code> move in spot.</Li>
          <Li><Strong>gamma</Strong> — change in delta per <Code>$1</Code> move in spot (i.e. per <Code>$1²</Code>).</Li>
          <Li><Strong>vega</Strong> — per <Code>1.00</Code> (100 vol-points) change in sigma; <Strong>divide by 100</Strong> for the per-1%-vol figure traders usually quote.</Li>
          <Li><Strong>theta</Strong> — per <em>year</em>; <Strong>divide by 365</Strong> for per-calendar-day decay.</Li>
          <Li><Strong>rho</Strong> — per <Code>1.00</Code> (100 bp × 100) change in the rate.</Li>
        </Ul>
      </Callout>

      <H2>Distribution primitives</H2>

      <H3>norm_cdf</H3>
      <P>Standard-normal cumulative distribution function — the <Code>N(·)</Code> in the Black-Scholes price. Vectorised over array input.</P>
      <CodeBlock code={`norm_cdf(x) -> float | np.ndarray`} />
      <Ul>
        <Li><Code>x</Code> — a scalar or array of standardised values.</Li>
      </Ul>
      <P><Strong>Returns:</Strong> the cumulative probability <Code>P(Z ≤ x)</Code>, same shape as the input.</P>

      <H3>norm_pdf</H3>
      <P>Standard-normal probability density function — the <Code>n(·)</Code> that appears in gamma and vega.</P>
      <CodeBlock code={`norm_pdf(x) -> float | np.ndarray`} />
      <Ul>
        <Li><Code>x</Code> — a scalar or array of standardised values.</Li>
      </Ul>
      <P><Strong>Returns:</Strong> the density at <Code>x</Code>, same shape as the input.</P>

      <H2>Pricing</H2>

      <H3>bs_price</H3>
      <P>
        The Black-Scholes-Merton price of a European call or put with continuous yield <Code>q</Code>.
        The core valuation everything else in the module supports.
      </P>
      <CodeBlock code={`bs_price(S, K, t, r, sigma, kind="call", q=0.0) -> float`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">S</Code>, "float", "—", "Spot price of the underlying."],
          [<Code key="b">K</Code>, "float", "—", "Strike price."],
          [<Code key="c">t</Code>, "float", "—", "Time to expiry in years."],
          [<Code key="d">r</Code>, "float", "—", "Continuously-compounded risk-free rate."],
          [<Code key="e">sigma</Code>, "float", "—", "Volatility (annualised, e.g. 0.20 for 20%)."],
          [<Code key="f">kind</Code>, "str", '"call"', '"call" or "put".'],
          [<Code key="g">q</Code>, "float", "0.0", "Continuous dividend / carry yield."],
        ]}
      />
      <P><Strong>Returns:</Strong> a <Code>float</Code> option premium in the underlying&apos;s currency.</P>
      <CodeBlock code={`import edgekit as ek
ek.options.bs_price(S=100, K=105, t=0.5, r=0.03, sigma=0.20, kind="call")`} />

      <H2>Greeks &amp; implied vol</H2>

      <H3>bs_greeks</H3>
      <P>
        All five first-order Greeks in one call — delta, gamma, vega, theta, rho — for the same option
        as <Code>bs_price</Code>. Read the units callout above before you size a hedge off these.
      </P>
      <CodeBlock code={`bs_greeks(S, K, t, r, sigma, kind="call", q=0.0) -> dict`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">S</Code>, "float", "—", "Spot price."],
          [<Code key="b">K</Code>, "float", "—", "Strike."],
          [<Code key="c">t</Code>, "float", "—", "Time to expiry (years)."],
          [<Code key="d">r</Code>, "float", "—", "Risk-free rate."],
          [<Code key="e">sigma</Code>, "float", "—", "Volatility."],
          [<Code key="f">kind</Code>, "str", '"call"', '"call" or "put".'],
          [<Code key="g">q</Code>, "float", "0.0", "Dividend / carry yield."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>dict</Code> with keys <Code>&quot;delta&quot;</Code> (per $1
        spot), <Code>&quot;gamma&quot;</Code> (per $1² spot), <Code>&quot;vega&quot;</Code> (per 1.00
        vol — ÷100 for per-1%), <Code>&quot;theta&quot;</Code> (per year — ÷365 for per-day), and{" "}
        <Code>&quot;rho&quot;</Code> (per 1.00 rate).
      </P>
      <CodeBlock code={`g = ek.options.bs_greeks(S=100, K=100, t=0.25, r=0.03, sigma=0.20)
g["delta"]
g["vega"] / 100     # per 1% vol move
g["theta"] / 365    # per calendar day`} />

      <H3>implied_vol</H3>
      <P>
        Back out the volatility that reprices a European option to an observed <Code>price</Code> — a
        Newton root-find with a bisection fallback. The inverse of <Code>bs_price</Code>: feed it a
        market premium, get the market&apos;s vol view.
      </P>
      <CodeBlock code={`implied_vol(price, S, K, t, r, kind="call", q=0.0, tol=1e-6, max_iter=100) -> float`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">price</Code>, "float", "—", "Observed option premium to match."],
          [<Code key="b">S</Code>, "float", "—", "Spot price."],
          [<Code key="c">K</Code>, "float", "—", "Strike."],
          [<Code key="d">t</Code>, "float", "—", "Time to expiry (years)."],
          [<Code key="e">r</Code>, "float", "—", "Risk-free rate."],
          [<Code key="f">kind</Code>, "str", '"call"', '"call" or "put".'],
          [<Code key="g">q</Code>, "float", "0.0", "Dividend / carry yield."],
          [<Code key="h">tol</Code>, "float", "1e-6", "Price convergence tolerance."],
          [<Code key="i">max_iter</Code>, "int", "100", "Maximum solver iterations."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>float</Code> implied volatility.{" "}
        <Strong>Returns <Code>nan</Code> when <Code>price</Code> is below intrinsic value</Strong> (no
        real vol reproduces it).
      </P>
      <CodeBlock code={`iv = ek.options.implied_vol(price=6.20, S=100, K=100, t=0.25, r=0.03, kind="call")
# nan if price < max(S - K, 0) discounted (below intrinsic)`} />

      <H2>Trees, jumps &amp; the surface</H2>

      <P>
        Beyond flat-vol Black-Scholes: <Code>binomial_tree</Code> prices American exercise,{" "}
        <Code>merton_price</Code> adds jumps, <Code>svi_fit</Code> / <Code>svi_iv</Code> parameterise a
        smile, <Code>delta_hedge_sim</Code> shows what hedging at the wrong vol actually costs, and{" "}
        <Code>variance_swap_strike</Code> turns a strip of quotes into the fair variance level.
      </P>

      <H3>binomial_tree</H3>
      <P>
        A Cox-Ross-Rubinstein binomial tree — the workhorse for <Strong>American</Strong> options,
        where early exercise makes the closed form unavailable. With <Code>american=False</Code> it
        converges to <Code>bs_price</Code> as <Code>n</Code> grows, which is also the standard sanity
        check on the tree itself.
      </P>
      <CodeBlock code={`binomial_tree(s, k, t, r, sigma, n=500, kind="call", american=True) -> float`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">s</Code>, "float", "—", "Spot price."],
          [<Code key="b">k</Code>, "float", "—", "Strike."],
          [<Code key="c">t</Code>, "float", "—", "Time to expiry (years)."],
          [<Code key="d">r</Code>, "float", "—", "Risk-free rate."],
          [<Code key="e">sigma</Code>, "float", "—", "Volatility."],
          [<Code key="f">n</Code>, "int", "500", "Tree steps (error shrinks ~1/n)."],
          [<Code key="g">kind</Code>, "str", '"call"', '"call" or "put".'],
          [<Code key="h">american</Code>, "bool", "True", "Allow early exercise at every node."],
        ]}
      />
      <P><Strong>Returns:</Strong> a <Code>float</Code> option premium.</P>
      <CodeBlock code={`import edgekit as ek
am = ek.options.binomial_tree(s=100, k=105, t=0.5, r=0.03, sigma=0.20, kind="put")
eu = ek.options.binomial_tree(s=100, k=105, t=0.5, r=0.03, sigma=0.20, kind="put", american=False)
am - eu   # the early-exercise premium`} />

      <H3>merton_price</H3>
      <P>
        Merton&apos;s jump-diffusion price — a Poisson-weighted series of Black-Scholes prices, each
        conditioned on a number of jumps. Jumps are what a diffusion cannot fake: they produce the
        short-dated smile and price the crash risk flat-vol BS ignores. Truncated at{" "}
        <Code>n_terms</Code> terms (the Poisson weights die fast).
      </P>
      <CodeBlock code={`merton_price(s, k, t, r, sigma, lam, jump_mu, jump_sigma, kind="call", n_terms=40) -> float`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">s</Code>, "float", "—", "Spot price."],
          [<Code key="b">k</Code>, "float", "—", "Strike."],
          [<Code key="c">t</Code>, "float", "—", "Time to expiry (years)."],
          [<Code key="d">r</Code>, "float", "—", "Risk-free rate."],
          [<Code key="e">sigma</Code>, "float", "—", "Diffusive volatility (between jumps)."],
          [<Code key="f">lam</Code>, "float", "—", "Jump intensity (expected jumps per year)."],
          [<Code key="g">jump_mu</Code>, "float", "—", "Mean log-jump size (negative = crash-shaped)."],
          [<Code key="h">jump_sigma</Code>, "float", "—", "Log-jump size volatility."],
          [<Code key="i">kind</Code>, "str", '"call"', '"call" or "put".'],
          [<Code key="j">n_terms</Code>, "int", "40", "Poisson series truncation."],
        ]}
      />
      <P><Strong>Returns:</Strong> a <Code>float</Code> option premium (→ <Code>bs_price</Code> as <Code>lam → 0</Code>).</P>
      <CodeBlock code={`ek.options.merton_price(s=100, k=90, t=0.25, r=0.03, sigma=0.15,
                        lam=0.5, jump_mu=-0.10, jump_sigma=0.15, kind="put")
# downside puts price well above flat-vol BS — that's the jump premium`} />

      <H3>svi_fit</H3>
      <P>
        Fit the raw SVI (stochastic volatility inspired) parameterisation to an implied-vol smile —
        total variance <Code>w(k) = a + b·(rho·(k−m) + sqrt((k−m)² + sig²))</Code> — via a built-in
        Nelder-Mead (pure numpy, no scipy). Five parameters give you a smooth, arbitrage-resistant
        curve through noisy strike quotes.
      </P>
      <CodeBlock code={`svi_fit(log_moneyness, iv, t) -> dict`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">log_moneyness</Code>, "array", "—", "log(K/F) per quote."],
          [<Code key="b">iv</Code>, "array", "—", "Implied vol per quote (e.g. from implied_vol)."],
          [<Code key="c">t</Code>, "float", "—", "Time to expiry of the slice (years)."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>dict</Code> of the raw-SVI parameters{" "}
        <Code>&quot;a&quot;</Code>, <Code>&quot;b&quot;</Code>, <Code>&quot;rho&quot;</Code>,{" "}
        <Code>&quot;m&quot;</Code>, <Code>&quot;sig&quot;</Code> — feed it straight to{" "}
        <Code>svi_iv</Code>.
      </P>
      <CodeBlock code={`params = ek.options.svi_fit(k_log, ivs, t=0.25)`} />

      <H3>svi_iv</H3>
      <P>
        Evaluate a fitted SVI slice at any log-moneyness — the interpolator/extrapolator you quote off
        once <Code>svi_fit</Code> has parameterised the smile.
      </P>
      <CodeBlock code={`svi_iv(params, log_moneyness, t) -> np.ndarray`} />
      <Ul>
        <Li><Code>params</Code> — the dict returned by <Code>svi_fit</Code>.</Li>
        <Li><Code>log_moneyness</Code> — the log(K/F) grid to evaluate at.</Li>
        <Li><Code>t</Code> — the slice expiry (years).</Li>
      </Ul>
      <P><Strong>Returns:</Strong> a numpy array of implied vols on the grid.</P>
      <CodeBlock code={`import numpy as np
grid = np.linspace(-0.3, 0.3, 61)
smile = ek.options.svi_iv(params, grid, t=0.25)   # the smooth fitted smile`} />

      <H3>delta_hedge_sim</H3>
      <P>
        Simulate the P&amp;L of a short option delta-hedged at <Code>sigma_hedge</Code> while the world
        actually moves at <Code>sigma_real</Code> — the cleanest demonstration that an option position
        is a <em>volatility</em> bet: hedge at the true vol and the mean P&amp;L is ~0 with residual
        discrete-hedging noise; sell at an implied above realized and the gap is your expected profit.
        Deterministic given a seeded <Code>rng</Code>.
      </P>
      <CodeBlock code={`delta_hedge_sim(s0, k, t, r, sigma_real, sigma_hedge, steps=52, n_paths=2000, kind="call", rng=None) -> dict`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">s0</Code>, "float", "—", "Initial spot."],
          [<Code key="b">k</Code>, "float", "—", "Strike."],
          [<Code key="c">t</Code>, "float", "—", "Expiry (years)."],
          [<Code key="d">r</Code>, "float", "—", "Risk-free rate."],
          [<Code key="e">sigma_real</Code>, "float", "—", "The vol the paths are generated with (realized)."],
          [<Code key="f">sigma_hedge</Code>, "float", "—", "The vol the BS delta is computed at (implied)."],
          [<Code key="g">steps</Code>, "int", "52", "Rehedge count over the option's life."],
          [<Code key="h">n_paths</Code>, "int", "2000", "Monte-Carlo paths."],
          [<Code key="i">kind</Code>, "str", '"call"', '"call" or "put".'],
          [<Code key="j">rng</Code>, "Generator | None", "None", "numpy Generator; defaults to bootstrap_rng()."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>dict</Code> with keys <Code>&quot;pnl&quot;</Code> (per-path
        P&amp;L array), <Code>&quot;mean&quot;</Code>, and <Code>&quot;std&quot;</Code>.
      </P>
      <CodeBlock code={`sim = ek.options.delta_hedge_sim(s0=100, k=100, t=0.25, r=0.03,
                                 sigma_real=0.18, sigma_hedge=0.22)
sim["mean"]   # > 0: sold at 22 vol, world delivered 18 — the vol premium captured`} />

      <H3>variance_swap_strike</H3>
      <P>
        The fair strike of a variance swap by discrete static replication — a weighted strip of OTM
        options across <Code>strikes</Code> replicates the log contract, whose price is the
        risk-neutral expected variance. This is the machinery behind a VIX-style index, in one call.
      </P>
      <CodeBlock code={`variance_swap_strike(strikes, ivs, s, t, r=0.0) -> float`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">strikes</Code>, "array", "—", "The strike grid of the quote strip."],
          [<Code key="b">ivs</Code>, "array", "—", "Implied vol at each strike."],
          [<Code key="c">s</Code>, "float", "—", "Spot price."],
          [<Code key="d">t</Code>, "float", "—", "Expiry (years)."],
          [<Code key="e">r</Code>, "float", "0.0", "Risk-free rate."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>float</Code> — the fair variance strike <Code>K_var</Code> in
        vol² units (take <Code>sqrt</Code> for the vol-swap-style number).
      </P>
      <CodeBlock code={`kvar = ek.options.variance_swap_strike(strikes, ivs, s=100, t=30/365)
kvar ** 0.5   # the VIX-style vol level implied by the strip`} />

      <H2>See also</H2>
      <Ul>
        <Li><A href="/docs/api/timeseries">edgekit.timeseries</A> — realized / EWMA / GARCH vol to compare against implied.</Li>
        <Li><A href="/docs/api/risk">edgekit.risk</A> — tail-risk metrics for an options-overlaid book.</Li>
      </Ul>
    </>
  );
}
