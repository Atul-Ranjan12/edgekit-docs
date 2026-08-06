import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/CodeBlock";
import { ChartFigure } from "@/components/ChartFigure";
import { H1, H2, H3, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";

export const metadata: Metadata = { title: "edgekit.execution" };

export default function ExecutionPage() {
  return (
    <>
      <H1>edgekit.execution</H1>
      <Lead>
        Optimal execution and transaction-cost analysis — how to trade a position, not just when.
        The Almgren-Chriss impact/risk trade-off, the square-root impact law, TWAP and VWAP
        schedules, and the implementation-shortfall decomposition that tells you where your slippage
        actually went.
      </Lead>

      <P>
        <Strong>What&apos;s inside.</Strong> <Code>almgren_chriss</Code> solves the classic
        liquidation problem and returns an <Code>ACResult</Code> with the optimal trajectory and its
        cost/variance; <Code>sqrt_impact</Code> is the one-line empirical impact law;{" "}
        <Code>twap_schedule</Code> and <Code>vwap_schedule</Code> build the two benchmark
        schedules; and <Code>implementation_shortfall</Code> audits real fills against the decision
        price.
      </P>

      <Callout kind="note" title="Convention: quantities and costs">
        <P>
          Schedules are in the same units as the quantity you pass in and always sum to it.
          Impact and shortfall numbers are <Strong>fractions of price</Strong> unless the name says
          otherwise — <Code>implementation_shortfall</Code> reports in basis points, with{" "}
          <Code>side=+1</Code> for a buy and <Code>side=-1</Code> for a sell so that a{" "}
          <em>positive</em> number always means &ldquo;you paid&rdquo;.
        </P>
      </Callout>

      <H2>Optimal liquidation</H2>

      <H3>almgren_chriss</H3>
      <P>
        The Almgren-Chriss optimal execution trajectory. Trading fast costs impact; trading slow
        costs price risk; the risk-aversion <Code>lam</Code> sets the exchange rate between them.
        The closed-form solution decays the remaining position as{" "}
        <Code>x_j = x0 * sinh(kappa * (T - t_j)) / sinh(kappa * T)</Code> with urgency{" "}
        <Code>kappa = sqrt(lam * sigma^2 / eta)</Code>: risk-neutral traders (<Code>lam → 0</Code>)
        get TWAP, nervous traders front-load.
      </P>
      <CodeBlock code={`@dataclass
class ACResult:
    trajectory: np.ndarray    # remaining position at each of the n+1 grid times
    expected_cost: float
    cost_variance: float
    kappa: float

almgren_chriss(x0: float, t: float, n: int, sigma: float, eta: float, lam: float) -> ACResult`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">x0</Code>, "float", "—", "Initial position to liquidate (shares / contracts)."],
          [<Code key="b">t</Code>, "float", "—", "Liquidation horizon (e.g. in days)."],
          [<Code key="c">n</Code>, "int", "—", "Number of trading intervals."],
          [<Code key="d">sigma</Code>, "float", "—", "Price volatility per unit of t (price units)."],
          [<Code key="e">eta</Code>, "float", "—", "Temporary impact coefficient (cost per unit trade rate)."],
          [<Code key="f">lam</Code>, "float", "—", "Risk aversion; 0 = TWAP, larger = more front-loaded."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> an <Code>ACResult</Code> — <Code>trajectory</Code> (length{" "}
        <Code>n + 1</Code>, from <Code>x0</Code> down to 0), <Code>expected_cost</Code>,{" "}
        <Code>cost_variance</Code> and the urgency <Code>kappa</Code>.
      </P>
      <CodeBlock code={`import edgekit as ek
res = ek.execution.almgren_chriss(x0=100_000, t=1.0, n=13, sigma=0.4, eta=2.5e-6, lam=2e-6)
res.trajectory        # holdings at each interval boundary
-np.diff(res.trajectory)   # shares to trade in each interval
res.expected_cost, res.cost_variance`} />
      <P>
        Sweep <Code>lam</Code> and plot <Code>expected_cost</Code> vs{" "}
        <Code>sqrt(cost_variance)</Code> to trace the efficient frontier of execution — every point
        on it is optimal for <em>some</em> risk appetite; everything above it is just bad trading.
      </P>
      <ChartFigure
        name="tut/almgren_frontier"
        alt="Almgren-Chriss frontier chart"
        caption="The execution frontier: expected cost against cost risk as lam sweeps from patient to urgent."
      />

      <H2>Impact</H2>

      <H3>sqrt_impact</H3>
      <P>
        The square-root law — the most robust empirical regularity in market impact: trading{" "}
        <Code>q</Code> against average daily volume <Code>adv</Code> moves the price about{" "}
        <Code>c * sigma_daily * sqrt(q / adv)</Code>. Concave, so the second block of a big order
        is cheaper than the first — and brutal on capacity, because impact grows with the square
        root of size while your edge does not grow at all.
      </P>
      <CodeBlock code={`sqrt_impact(q: float, adv: float, sigma_daily: float, c: float = 1.0) -> float`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">q</Code>, "float", "—", "Order size (same units as adv)."],
          [<Code key="b">adv</Code>, "float", "—", "Average daily volume."],
          [<Code key="c">sigma_daily</Code>, "float", "—", "Daily return volatility (fraction)."],
          [<Code key="d">c</Code>, "float", "1.0", "Impact coefficient (empirically ~0.5–1.5)."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>float</Code> — expected impact as a fraction of price.
      </P>
      <CodeBlock code={`imp = ek.execution.sqrt_impact(q=50_000, adv=2_000_000, sigma_daily=0.02)
imp * 1e4    # in basis points; compare against your per-trade edge`} />
      <ChartFigure
        name="tut/impact_sqrt"
        alt="square-root impact chart"
        caption="Impact vs participation: the square-root law's concave bite out of a fixed per-trade edge."
      />

      <H2>Benchmark schedules</H2>

      <H3>twap_schedule</H3>
      <P>
        Time-weighted average price: the quantity split into <Code>n</Code> equal slices. The
        zero-information benchmark — also the Almgren-Chriss optimum when risk aversion is zero.
        If a clever schedule cannot beat TWAP after costs, trade TWAP.
      </P>
      <CodeBlock code={`twap_schedule(qty: float, n: int) -> np.ndarray`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">qty</Code>, "float", "—", "Total quantity to trade."],
          [<Code key="b">n</Code>, "int", "—", "Number of slices."],
        ]}
      />
      <P><Strong>Returns:</Strong> a length-<Code>n</Code> array of equal slices summing to <Code>qty</Code>.</P>
      <CodeBlock code={`slices = ek.execution.twap_schedule(10_000, n=8)   # eight lots of 1250`} />

      <H3>vwap_schedule</H3>
      <P>
        Volume-weighted: slices proportional to an expected intraday volume profile, so you trade
        heavily when the market does (open and close) and lightly through the lunchtime trough —
        holding your participation rate, and hence your impact, roughly constant.
      </P>
      <CodeBlock code={`vwap_schedule(qty: float, volume_profile) -> np.ndarray`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">qty</Code>, "float", "—", "Total quantity to trade."],
          [<Code key="b">volume_profile</Code>, "array-like", "—", "Expected volume per interval (any positive scale)."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> an array the length of the profile, proportional to it and
        summing to <Code>qty</Code>.
      </P>
      <CodeBlock code={`profile = bars.groupby(bars.index.time)["volume"].mean()   # historical U-shape
slices = ek.execution.vwap_schedule(10_000, profile.to_numpy())`} />

      <H2>Post-trade analysis</H2>

      <H3>implementation_shortfall</H3>
      <P>
        Perold&rsquo;s implementation shortfall: the all-in gap between the price when you{" "}
        <em>decided</em> and what you actually achieved, decomposed into delay cost (decision →
        arrival, the price drifting away while you hesitated) and execution cost (arrival → fills,
        the impact and spread you paid while working). The number your backtest silently assumed
        was zero.
      </P>
      <CodeBlock code={`implementation_shortfall(decision_price, fill_prices, fill_qtys, side: int = 1,
                         arrival_price: float | None = None) -> dict`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">decision_price</Code>, "float", "—", "Price when the trade decision was made."],
          [<Code key="b">fill_prices</Code>, "array-like", "—", "Price of each fill."],
          [<Code key="c">fill_qtys</Code>, "array-like", "—", "Quantity of each fill."],
          [<Code key="d">side</Code>, "int", "1", "+1 buy, -1 sell (positive output = cost either way)."],
          [<Code key="e">arrival_price</Code>, "float | None", "None", "Price when the order hit the market; enables the delay split."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>dict</Code> with <Code>&quot;total_bps&quot;</Code>,{" "}
        <Code>&quot;delay_bps&quot;</Code>, <Code>&quot;execution_bps&quot;</Code> and{" "}
        <Code>&quot;avg_fill&quot;</Code> (the quantity-weighted average fill price).
      </P>
      <CodeBlock code={`out = ek.execution.implementation_shortfall(
    decision_price=101.20, fill_prices=[101.32, 101.38, 101.45],
    fill_qtys=[400, 400, 200], side=+1, arrival_price=101.28)
out["total_bps"], out["delay_bps"], out["execution_bps"]
# chronic delay_bps: your signal is decaying before you act
# chronic execution_bps: you are trading too fast for the book`} />

      <Callout kind="warn" title="Close the loop with the backtest">
        <P>
          The point of TCA is comparison: <Code>total_bps</Code>, averaged over live trades, should
          match the cost your backtest charged per trade. If live shortfall runs at 9 bps and your
          backtest assumed 3, every backtested metric is wrong by the difference — re-run the{" "}
          <A href="/docs/api/validation">cost-stress</A> step with reality&rsquo;s number before
          trusting anything else.
        </P>
      </Callout>

      <H2>See also</H2>
      <Ul>
        <Li><A href="/tutorials/optimal-execution">Optimal execution</A> — the Almgren-Chriss derivation and the frontier.</Li>
        <Li><A href="/tutorials/execution-and-tca">Execution &amp; TCA</A> — the practice chapter.</Li>
        <Li><A href="/docs/api/microstructure">edgekit.microstructure</A> — estimate the impact parameters these functions consume.</Li>
        <Li><A href="/docs/api/costs">edgekit.costs</A> — the backtest-side cost models to reconcile against.</Li>
      </Ul>
    </>
  );
}
