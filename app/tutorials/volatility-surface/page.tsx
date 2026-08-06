import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table, Code } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "The volatility surface" };

export default function Page() {
  return (
    <>
      <H1>The volatility surface</H1>
      <Lead>
        In <A href="/tutorials/volatility-trading">volatility trading</A> you inverted one option price into one implied
        vol. But an option market quotes hundreds of prices at once — every strike, every expiry — and inverting them
        all yields a <em>surface</em>: implied volatility as a function of moneyness and time. This chapter maps that
        surface — why it smiles, the no-arbitrage constraints that discipline its shape, the SVI parameterisation that
        fits it, the variance swap that trades a whole slice of it — and closes with the fundamental theorem of vol
        trading: the delta-hedging P&amp;L identity that turns the surface into a market for realized-vs-implied bets.
      </Lead>

      <Callout kind="tip" title="Intuition — the surface is a table of prices for insurance">
        <P>
          Each point on the surface answers one question: what does the market charge, per unit of volatility, to
          insure a move to <em>this</em> price level by <em>this</em> date? Reading across strikes tells you which
          outcomes the market fears (downside protection costs more — the skew); reading across expiries tells you{" "}
          <em>when</em> it fears them (event dates bulge; long-dated vol reverts to a long-run mean). A single
          Black-Scholes <MathInline>{"\\sigma"}</MathInline> flattens this rich object to one number. The surface is the
          market&rsquo;s entire probability distribution for the underlying, encoded in vol units — and a vol
          trader&rsquo;s job is to find the coordinates where that encoding disagrees with reality.
        </P>
      </Callout>

      <H2>From one vol to a surface</H2>
      <P>
        Fix an expiry and sweep across strikes: implied vol traces the <Strong>smile</Strong> (in equities, a downward{" "}
        <Strong>skew</Strong> — OTM puts dearest). Fix a strike and sweep across expiries: vol traces a{" "}
        <Strong>term structure</Strong>, typically upward-sloping in calm markets (long-dated uncertainty accumulates)
        and <em>inverted</em> in panics (the crash is priced as imminent, not chronic). Put the two together and you
        have <MathInline>{"\\sigma_{\\mathrm{imp}}(K, T)"}</MathInline>, the surface.
      </P>
      <ChartFigure
        name="tut/vol_smile"
        alt="Implied volatility versus strike forming a downward-tilted smile, steeper on the put side"
        caption="One expiry slice of the surface: the smile. Black-Scholes predicts a flat line; the market prints a skewed U. The two standard explanations — fat-tailed returns and the leverage effect — both raise the price of downside strikes relative to the Gaussian benchmark."
      />
      <P>
        Why does the smile exist at all? Two mechanisms, both departures from geometric Brownian motion:
      </P>
      <Ul>
        <Li>
          <Strong>Fat tails.</Strong> Real returns jump. Far-OTM options are bets on the tails, and heavy tails make
          them worth more than any single lognormal density allows — so inverting their prices through Black-Scholes
          forces the wing vols up. The <A href="/tutorials/jumps-and-stochastic-vol">jumps chapter</A> makes this
          quantitative: Merton jump-diffusion prices, pushed back through the BS formula, produce a smile mechanically.
        </Li>
        <Li>
          <Strong>The leverage effect.</Strong> Volatility rises when prices fall (negative spot-vol correlation), so
          down-moves arrive with extra variance. Puts pay off precisely in the high-vol state, making them worth more —
          the <em>asymmetry</em> of the smile, the skew.
        </Li>
      </Ul>
      <P>
        The natural coordinates are <Strong>log-moneyness</Strong>{" "}
        <MathInline>{"k = \\ln(K / F)"}</MathInline> (strike over forward — comparable across spot levels and expiries)
        and <Strong>total implied variance</Strong>:
      </P>
      <Math>{"w(k, T) = \\sigma_{\\mathrm{imp}}^2(k, T)\\,T."}</Math>
      <P>
        Total variance is the quantity no-arbitrage speaks about. Two constraints, stated intuitively:{" "}
        <Strong>butterfly</Strong> — at fixed <MathInline>{"T"}</MathInline>, the smile cannot be so convex or so steep
        that the implied probability density goes negative (a butterfly spread of calls has a non-negative payoff, so
        it must have a non-negative price); and <Strong>calendar</Strong> — total variance must be non-decreasing in{" "}
        <MathInline>{"T"}</MathInline> at fixed moneyness (a longer option spans every outcome the shorter one does; if{" "}
        <MathInline>{"w"}</MathInline> ever fell with maturity you could buy the long, sell the short, and lock in a
        riskless profit). A fitted surface violating either is not a market view — it is an error.
      </P>

      <H2>Raw SVI: five parameters per expiry</H2>
      <P>
        You cannot trade a scatter of noisy quotes; you need a smooth curve with few parameters. The industry standard
        is Gatheral&rsquo;s <Strong>raw SVI</Strong> (&ldquo;stochastic volatility inspired&rdquo;) form for total
        variance at one expiry:
      </P>
      <Math>{"w(k) = a + b\\Big(\\rho\\,(k - m) + \\sqrt{(k - m)^2 + \\sigma^2}\\Big)."}</Math>
      <P>Each parameter moves one feature of the smile:</P>
      <Table
        head={["Parameter", "Controls", "Effect when increased"]}
        rows={[
          ["a", "Overall level", "Lifts the whole smile (total variance floor)"],
          ["b", "Wing slope", "Steepens both wings — more smile"],
          ["ρ ∈ (−1, 1)", "Asymmetry", "ρ < 0 tilts the smile down to the right: equity skew"],
          ["m", "Horizontal shift", "Slides the vertex along log-moneyness"],
          ["σ > 0", "Vertex curvature", "Rounds the bottom — smaller σ, sharper kink at the money"],
        ]}
      />
      <P>
        The wings grow linearly in <MathInline>{"|k|"}</MathInline> (slopes{" "}
        <MathInline>{"b(1 \\pm \\rho)"}</MathInline>), which matches both observation and the theoretical bound that
        total variance can grow at most linearly in log-moneyness. edgekit fits the five parameters with a built-in
        Nelder&ndash;Mead search — no gradients, pure numpy.
      </P>
      <CodeBlock
        filename="svi.py"
        code={`import numpy as np
import edgekit as ek

# market quotes for one expiry: strikes -> implied vols
k = np.log(strikes / fwd)                  # log-moneyness
params = ek.options.svi_fit(k, ivs, t=0.25)
params                                     # {"a","b","rho","m","sig"}

# evaluate the fitted smile on a dense grid
grid = np.linspace(-0.4, 0.4, 101)
smile = ek.options.svi_iv(params, grid, t=0.25)`}
      />
      <ChartFigure
        name="tut/svi_smile"
        alt="Market implied vol quotes as scattered points with the fitted five-parameter raw SVI curve passing smoothly through them"
        caption="Raw SVI fitted to one expiry's quotes. Five parameters reproduce the level (a), wing steepness (b), skew (rho), vertex location (m) and curvature (sig) of the whole smile. The fit smooths quote noise and lets you interpolate a consistent vol at any strike — but always check the fitted slice against the butterfly and calendar constraints."
      />

      <H2>Variance swaps: trading a whole slice</H2>
      <P>
        A <Strong>variance swap</Strong> pays realized variance minus a fixed strike{" "}
        <MathInline>{"K_{\\mathrm{var}}"}</MathInline> at expiry — the purest realized-vs-implied instrument, no deltas,
        no strikes, no rebalancing. Its fair strike is readable directly off the smile.
      </P>
      <Callout kind="tip" title="Derivation sketch — the fair strike from the strip of options">
        <P>
          By It&ocirc;, the gap between realized variance and the log-contract payoff integrates cleanly: for any
          continuous path,
        </P>
        <Math>{"\\int_0^T \\sigma_t^2\\,dt = 2\\int_0^T \\frac{dS_t}{S_t} - 2\\ln\\frac{S_T}{S_0}."}</Math>
        <P>
          The first term is a self-financing futures strategy (worth zero risk-premium in expectation); everything
          reduces to pricing the <Strong>log contract</Strong> <MathInline>{"-\\ln(S_T/F)"}</MathInline>. Any smooth
          payoff can be replicated statically by a portfolio of calls and puts across strikes, and for the log payoff
          the required weight at strike <MathInline>{"K"}</MathInline> is{" "}
          <MathInline>{"1/K^2"}</MathInline> — OTM puts below the forward, OTM calls above it. Hence
        </P>
        <Math>{"K_{\\mathrm{var}} = \\frac{2e^{rT}}{T}\\Bigg[\\int_0^{F} \\frac{P(K)}{K^2}\\,dK + \\int_{F}^{\\infty} \\frac{C(K)}{K^2}\\,dK\\Bigg]."}</Math>
        <P>
          <Strong>Two readings.</Strong> First, the fair variance strike is an average over the <em>entire smile</em> —
          the wings enter with weight <MathInline>{"1/K^2"}</MathInline>, so a variance swap is implicitly long the
          skew, and <MathInline>{"\\sqrt{K_{\\mathrm{var}}}"}</MathInline> sits <em>above</em> ATM implied vol whenever
          the smile is not flat. Second, this is exactly the VIX construction: the VIX is the square root of the
          30-day <MathInline>{"K_{\\mathrm{var}}"}</MathInline> computed from the S&amp;P strip. edgekit&rsquo;s{" "}
          <Code>variance_swap_strike</Code> discretises the integral over your strike grid.
        </P>
      </Callout>
      <CodeBlock
        filename="varswap.py"
        code={`import edgekit as ek

kvar = ek.options.variance_swap_strike(strikes, ivs, s=100.0,
                                       t=30/365, r=0.04)
fair_vol = kvar ** 0.5      # in vol units — the 'VIX' of this strip
# short the swap: receive kvar, pay realized variance at expiry`}
      />

      <H2>The fundamental theorem of vol trading</H2>
      <P>
        Most vol trades are still expressed with plain options, delta-hedged. What exactly does the hedger earn? The
        answer is the single most important identity in this part of the book.
      </P>
      <Callout kind="tip" title="Derivation — hedging P&L = ½ Γ S² (σ²_real − σ²_imp) dt">
        <P>
          Sell an option at implied vol <MathInline>{"\\sigma_{\\mathrm{imp}}"}</MathInline>, and delta-hedge using the
          Black-Scholes delta computed at that same vol. Over a step <MathInline>{"dt"}</MathInline> the hedged book
          (short option, long <MathInline>{"\\Delta"}</MathInline> stock) changes by the Taylor expansion terms delta
          does not cancel:
        </P>
        <Math>{"d\\Pi = -\\Theta\\,dt - \\tfrac{1}{2}\\Gamma\\,(dS)^2 + \\mathcal{O}(dt^{3/2})."}</Math>
        <P>
          But the option was <em>priced</em> at <MathInline>{"\\sigma_{\\mathrm{imp}}"}</MathInline>, and the
          Black-Scholes equation ties its theta to its gamma at that vol (ignoring rates for clarity):
        </P>
        <Math>{"\\Theta = -\\tfrac{1}{2}\\Gamma\\,S^2\\sigma_{\\mathrm{imp}}^2."}</Math>
        <P>
          Meanwhile the <em>world</em> moves at realized vol: <MathInline>{"(dS)^2 = \\sigma_{\\mathrm{real}}^2 S^2\\,dt"}</MathInline>.
          Substitute both:
        </P>
        <Math>{"d\\Pi = \\tfrac{1}{2}\\,\\Gamma\\,S^2\\big(\\sigma_{\\mathrm{imp}}^2 - \\sigma_{\\mathrm{real}}^2\\big)\\,dt,"}</Math>
        <P>
          and the buyer&rsquo;s side is the negative: a hedged <em>long</em> option earns{" "}
          <MathInline>{"\\tfrac12 \\Gamma S^2 (\\sigma_{\\mathrm{real}}^2 - \\sigma_{\\mathrm{imp}}^2)\\,dt"}</MathInline>{" "}
          each step. <Strong>Every Greek except the vol gap has vanished.</Strong> Direction is hedged away; what
          remains is gamma-weighted variance mispricing, accrued continuously. This is why implied-vs-realized is{" "}
          <em>the</em> vol trade: buy options where the surface implies less variance than will realize, sell where it
          implies more, and the hedge converts that view into P&amp;L. The gamma weight is also the catch — the P&amp;L
          accrues fastest where <MathInline>{"\\Gamma"}</MathInline> is large (near the money, near expiry), so{" "}
          <em>when</em> the vol gap materialises matters as much as whether it does.
        </P>
      </Callout>
      <ChartFigure
        name="tut/option_greeks"
        alt="Black-Scholes greeks across spot, showing gamma peaking at the money where the hedging P&L accrues fastest"
        caption="Gamma (from the options chapter) is the weight in the hedging P&L identity. It peaks at the money and sharpens toward expiry — so a hedged position monetises a vol gap fastest exactly when spot sits near the strike late in the option's life."
      />

      <H2>Discrete hedging: the P&amp;L is a distribution</H2>
      <P>
        The identity holds in the continuous limit. Real hedgers rebalance discretely — weekly, daily — and between
        rebalances the <MathInline>{"(dS)^2"}</MathInline> term is a random draw, not its expectation. The result: the
        vol gap sets the <em>mean</em> P&amp;L, and discreteness adds noise around it that shrinks like{" "}
        <MathInline>{"1/\\sqrt{n}"}</MathInline> in the number of rebalances. <Code>delta_hedge_sim</Code> simulates
        exactly this: a world moving at <MathInline>{"\\sigma_{\\mathrm{real}}"}</MathInline>, a hedge computed at{" "}
        <MathInline>{"\\sigma_{\\mathrm{hedge}}"}</MathInline>, and the P&amp;L distribution across paths.
      </P>
      <CodeBlock
        filename="hedge_sim.py"
        code={`import edgekit as ek

# short a 1y ATM call at 20% implied; the world realizes 30%
sim = ek.options.delta_hedge_sim(s0=100, k=100, t=1.0, r=0.0,
                                 sigma_real=0.30, sigma_hedge=0.20,
                                 steps=52, n_paths=2000)
sim["mean"]   # ≈ vega × (σ_imp − σ_real): negative — seller mispriced vol
sim["std"]    # discrete-hedging noise around the vol-gap mean
sim["pnl"]    # full distribution across paths — plot it`}
      />
      <Callout kind="tip" title="Scenario — the hedging-error histogram when realized beats implied">
        <P>
          Run the block above: short a 1-year ATM call sold at <MathInline>{"20\\%"}</MathInline> implied, hedged
          weekly (52 steps), in a world realizing <MathInline>{"30\\%"}</MathInline>. The identity predicts the mean
          loss — integrate <MathInline>{"\\tfrac12\\Gamma S^2(\\sigma_{\\mathrm{real}}^2 - \\sigma_{\\mathrm{imp}}^2)"}</MathInline>{" "}
          over the year, or shortcut it with vega: an ATM 1-year call has vega{" "}
          <MathInline>{"\\approx 0.4\\,S\\,\\sqrt{T}/\\sqrt{2\\pi} \\approx \\$0.40"}</MathInline> per vol point on{" "}
          <MathInline>{"S_0 = \\$100"}</MathInline>, so ten points of vol gap costs the seller roughly{" "}
          <MathInline>{"\\$4"}</MathInline> per option. The simulation prints{" "}
          <MathInline>{"\\text{mean} \\approx -\\$4.1"}</MathInline>, <MathInline>{"\\text{std} \\approx \\$2.3"}</MathInline>.
          Note what the histogram says: with <em>weekly</em> hedging, a ten-vol-point edge is only{" "}
          <MathInline>{"\\approx 1.8"}</MathInline> standard deviations — around 4% of paths the seller{" "}
          <em>profits despite being wrong</em> about vol, because the paths happened to wiggle where gamma was small.
          Hedge daily and the noise drops by <MathInline>{"\\sqrt{5}"}</MathInline> to{" "}
          <MathInline>{"\\approx \\$1.0"}</MathInline>, and the vol gap dominates. Discreteness is why vol P&amp;L must
          be judged as a distribution — over many paths or many months — never one trade at a time.
        </P>
      </Callout>
      <ChartFigure
        name="tut/delta_hedge_pnl"
        alt="Histogram of delta-hedging P&L across simulated paths, centred on the negative vol-gap mean with dispersion from discrete rebalancing"
        caption="P&L distribution for the short-a-20-vol-call-in-a-30-vol-world hedger, 52 rebalances. The centre of mass is the vol-gap loss the identity predicts; the spread is discrete-hedging noise, shrinking like 1/sqrt(n) as rebalancing gets finer. The right tail shows the sobering part: being right about vol does not guarantee winning on any single path."
      />
      <Callout kind="warn" title="The surface is a consensus, not a truth">
        Realized-vs-implied is a statistical edge with the payoff shape of <em>insurance dealing</em>: selling rich vol
        wins steadily until the tail arrives — the same negative skew as{" "}
        <A href="/tutorials/carry-and-term-structure">carry</A>, and the same sizing discipline applies. And the
        smile&rsquo;s &ldquo;overpricing&rdquo; of wings is partly real risk premium for jumps the diffusion identity
        above cannot see. Before trading any surface signal, put it through{" "}
        <A href="/tutorials/the-gauntlet">the gauntlet</A> with the tail explicitly stressed.
      </Callout>

      <P>
        <Strong>Next:</Strong> every trade in this part — factor rebalances, event entries, carry rolls, hedge
        adjustments — must actually be executed, and execution has a price. How to trade a position into existence
        without paying away the edge: <A href="/tutorials/optimal-execution">Optimal execution</A>.
      </P>
    </>
  );
}
