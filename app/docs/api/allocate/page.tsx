import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/CodeBlock";
import { ChartFigure } from "@/components/ChartFigure";
import { H1, H2, H3, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";

export const metadata: Metadata = { title: "edgekit.allocate" };

export default function AllocatePage() {
  return (
    <>
      <H1>edgekit.allocate</H1>
      <Lead>
        Capital allocation across strategies as a multi-armed bandit — explore the streams you are
        unsure about, exploit the ones that are working, and measure the price of not knowing in
        advance. Thompson sampling, UCB, EWMA weighting, and the regret curve that scores them all.
      </Lead>

      <P>
        <Strong>What&apos;s inside.</Strong> Three weighting rules over a panel of strategy
        returns — <Code>thompson</Code> (posterior-probability-of-being-best, the Bayesian
        explorer), <Code>ucb</Code> (mean plus an optimism bonus, the frequentist one) and{" "}
        <Code>ewma_weights</Code> (recency-weighted risk-adjusted momentum, the pragmatist) — plus{" "}
        <Code>regret</Code>, the cumulative gap to the best-in-hindsight arm that tells you whether
        any of the cleverness paid.
      </P>

      <Callout kind="note" title="Convention: one column per strategy, weights sum to 1">
        <P>
          Every function takes a <Code>pd.DataFrame</Code> of per-period returns with{" "}
          <Strong>one column per strategy</Strong> (R-multiples or fractional returns — just be
          consistent). Weight vectors come back as a <Code>pd.Series</Code> indexed by column name,
          non-negative and summing to 1. These are <em>relative</em> allocations: scale the whole
          book with <A href="/docs/api/sizing">edgekit.sizing</A>, and remember the weights are
          only as causal as the window you compute them on — allocate at <Code>t</Code> using
          returns through <Code>t - 1</Code>.
        </P>
      </Callout>

      <H2>Weighting rules</H2>

      <P>Three personalities for the same job — pick by how much history you have and how much you trust it:</P>
      <Table
        head={["Rule", "Explores via", "Best when"]}
        rows={[
          [<Code key="a">thompson</Code>, "posterior uncertainty", "short / uneven histories; you want principled exploration"],
          [<Code key="b">ucb</Code>, "optimism bonus (c * se)", "you want a deterministic, tunable exploration knob"],
          [<Code key="c">ewma_weights</Code>, "recency (forgetting)", "regimes rotate and old evidence should expire"],
        ]}
      />

      <H3>thompson</H3>
      <P>
        Thompson sampling: put a Normal posterior on each strategy&rsquo;s mean return
        (known-variance approximation — the posterior narrows as <Code>1/sqrt(n)</Code>), draw
        from all posteriors many times, and weight each strategy by how often it wins the draw.
        Short, noisy histories keep wide posteriors and still get capital; long, mediocre ones get
        starved. Exploration falls out of the arithmetic — no epsilon knob to tune.
      </P>
      <CodeBlock code={`thompson(returns: pd.DataFrame, n_draws: int = 2000, rng=None) -> pd.Series`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">returns</Code>, "pd.DataFrame", "—", "Per-period returns, one column per strategy."],
          [<Code key="b">n_draws</Code>, "int", "2000", "Posterior draws used to estimate P(best)."],
          [<Code key="c">rng</Code>, "np.random.Generator", "None", "Seeded generator; defaults to bootstrap_rng()."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>pd.Series</Code> of weights (each strategy&rsquo;s
        probability of being the best arm), non-negative, summing to 1. Deterministic given a
        seeded <Code>rng</Code>.
      </P>
      <CodeBlock code={`import edgekit as ek
from edgekit.core import bootstrap_rng
w = ek.allocate.thompson(strat_rets, rng=bootstrap_rng())
w.sort_values(ascending=False)   # P(each strategy is the best one)`} />
      <ChartFigure
        name="tut/thompson_posteriors"
        alt="Thompson posteriors chart"
        caption="Posterior distributions over each strategy's mean — overlap is where exploration budget goes."
      />

      <H3>ucb</H3>
      <P>
        Upper Confidence Bound: score each strategy at roughly{" "}
        <Code>mean + c * se</Code> — its mean return plus an optimism bonus of <Code>c</Code>{" "}
        standard errors — then floor negative scores at zero and normalise. &ldquo;Optimism in the
        face of uncertainty&rdquo;: unproven strategies ride their upside until the data shrinks
        it. Larger <Code>c</Code> explores harder; <Code>c = 0</Code> is pure greedy exploitation.
      </P>
      <CodeBlock code={`ucb(returns: pd.DataFrame, c: float = 2.0) -> pd.Series`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">returns</Code>, "pd.DataFrame", "—", "Per-period returns, one column per strategy."],
          [<Code key="b">c</Code>, "float", "2.0", "Exploration coefficient — standard errors of optimism."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>pd.Series</Code> of normalised non-negative weights
        (strategies whose upper bound is still negative get exactly 0).
      </P>
      <CodeBlock code={`w = ek.allocate.ucb(strat_rets, c=2.0)
(w == 0).sum()   # arms whose optimistic case is still a loser`} />

      <H3>ewma_weights</H3>
      <P>
        The pragmatist&rsquo;s rule: exponentially-weighted mean return over EWMA volatility — a
        recency-weighted Sharpe — floored at zero and normalised. No posterior, no bonus term,
        just &ldquo;give capital to what has recently worked, per unit of recent risk&rdquo;. The{" "}
        <Code>halflife</Code> is the whole personality of the rule: 63 days forgets a quarter ago;
        shorter chases, longer forgives.
      </P>
      <CodeBlock code={`ewma_weights(returns: pd.DataFrame, halflife: int = 63) -> pd.Series`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">returns</Code>, "pd.DataFrame", "—", "Per-period returns, one column per strategy."],
          [<Code key="b">halflife</Code>, "int", "63", "EWMA halflife in periods (63 ~ a quarter of daily data)."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>pd.Series</Code> of weights proportional to{" "}
        <Code>max(ewma_mean, 0) / ewma_vol</Code>, summing to 1 (strategies with negative recent
        mean get 0).
      </P>
      <CodeBlock code={`w = ek.allocate.ewma_weights(strat_rets, halflife=63)
# re-run on a schedule; weights drift as regimes rotate
weights_by_month = {m: ek.allocate.ewma_weights(strat_rets.loc[:m]) for m in month_ends}`} />

      <H2>Scoring the allocator</H2>

      <H3>regret</H3>
      <P>
        Regret is the honest scoreboard for any allocation rule: the cumulative return of the
        single best strategy <em>in hindsight</em> minus what your weights actually realised.
        Every allocator pays some regret — hindsight is unfair — but a good one&rsquo;s regret
        curve flattens as it learns, while a bad one&rsquo;s keeps climbing at a constant slope.
        Pass no weights and it scores the equal-weight portfolio, the benchmark any clever rule
        must beat.
      </P>
      <CodeBlock code={`regret(returns: pd.DataFrame, weights: pd.DataFrame | None = None) -> pd.Series`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">returns</Code>, "pd.DataFrame", "—", "Per-period returns, one column per strategy."],
          [<Code key="b">weights</Code>, "pd.DataFrame | None", "None", "Per-period weights (same shape); equal-weight if None."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>pd.Series</Code> — the cumulative regret curve
        (best-in-hindsight cumulative return minus realised), indexed like the input.
      </P>
      <CodeBlock code={`reg_eq = ek.allocate.regret(strat_rets)                 # equal-weight baseline
reg_th = ek.allocate.regret(strat_rets, weights=W_th)   # your Thompson weights
# flattening curve = the allocator locked onto the right arm
(reg_th.diff().tail(63).mean(), reg_eq.diff().tail(63).mean())`} />
      <ChartFigure
        name="tut/bandit_regret"
        alt="bandit regret chart"
        caption="Cumulative regret: Thompson flattens as it learns; equal-weight pays a constant toll."
      />

      <Callout kind="warn" title="Bandit allocation cannot rescue dead strategies">
        <P>
          These rules divide capital among streams that have <em>already survived</em> the{" "}
          <A href="/docs/concepts/gauntlet">gauntlet</A>. Feeding an allocator a panel of unvetted
          backtests just concentrates capital in whichever one is most overfit — the bandit
          machinery will happily &ldquo;learn&rdquo; noise, and its regret will look great right
          up until the chosen arm reverts. Validate first, allocate second, and monitor with{" "}
          <A href="/docs/api/monitor">edgekit.monitor</A> after.
        </P>
      </Callout>

      <H2>See also</H2>
      <Ul>
        <Li><A href="/tutorials/bandits-and-allocation">Bandits &amp; allocation</A> — the chapter behind this module.</Li>
        <Li><A href="/docs/api/sizing">edgekit.sizing</A> — scale the whole book once the relative weights are set.</Li>
        <Li><A href="/docs/api/monitor">edgekit.monitor</A> — detect when a favoured arm dies.</Li>
        <Li><A href="/docs/api/optimize">edgekit.optimize</A> — covariance-aware weighting when correlations matter more than exploration.</Li>
      </Ul>
    </>
  );
}
