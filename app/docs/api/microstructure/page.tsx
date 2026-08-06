import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/CodeBlock";
import { ChartFigure } from "@/components/ChartFigure";
import { H1, H2, H3, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";

export const metadata: Metadata = { title: "edgekit.microstructure" };

export default function MicrostructurePage() {
  return (
    <>
      <H1>edgekit.microstructure</H1>
      <Lead>
        Liquidity and trading-cost estimators that work from plain OHLCV bars — no order book, no
        tick feed. Effective spread (Roll, Corwin-Schultz), price impact (Amihud, Kyle&rsquo;s
        lambda) and order-flow toxicity (VPIN). These are the numbers that decide whether an edge
        that exists on paper survives the act of trading it.
      </Lead>

      <P>
        <Strong>What&apos;s inside.</Strong> <Code>tick_rule</Code> classifies trade direction from
        price changes and feeds the signed-volume estimators. <Code>roll_spread</Code> and{" "}
        <Code>corwin_schultz</Code> estimate the effective bid-ask spread from closes and
        high/lows respectively. <Code>amihud</Code> and <Code>kyle_lambda</Code> measure how much
        price a unit of volume moves. <Code>vpin</Code> tracks the buy/sell imbalance in volume
        time — the toxicity gauge that spikes before liquidity vanishes.
      </P>

      <Callout kind="warn" title="These are estimators, not measurements">
        <P>
          Every function here infers a hidden quantity from bar data, and each has a known failure
          mode: Roll returns <Code>NaN</Code> whenever the close-to-close autocovariance is
          positive (trending markets), Corwin-Schultz assumes highs and lows straddle the spread,
          and VPIN&rsquo;s bulk classification is an approximation of true signed flow. Treat them
          as ranking tools — is liquidity better or worse than last month, is asset A cheaper to
          trade than asset B — not as ground truth for a cost model.
        </P>
      </Callout>

      <H2>Trade classification</H2>

      <H3>tick_rule</H3>
      <P>
        The tick rule: a bar is a &ldquo;buy&rdquo; if price ticked up, a &ldquo;sell&rdquo; if it
        ticked down, and inherits the previous sign when the price is unchanged. Crude, but the
        standard first step to signed volume when you have no quote data — and the input{" "}
        <Code>kyle_lambda</Code> and the imbalance-bar builders use.
      </P>
      <CodeBlock code={`tick_rule(close) -> np.ndarray`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">close</Code>, "Series or array", "—", "Close (or trade) prices."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> an array of <Code>+1</Code> / <Code>-1</Code> signs, same length
        as the input, with zero-change bars carrying the previous sign forward.
      </P>
      <CodeBlock code={`import edgekit as ek
signs = ek.microstructure.tick_rule(bars["close"])
signed_vol = signs * bars["volume"].to_numpy()`} />

      <H2>Spread estimators</H2>

      <H3>roll_spread</H3>
      <P>
        Roll (1984): if the mid-price is a random walk and trades bounce between bid and ask, the
        bounce induces <em>negative</em> autocovariance in price changes, and the effective spread
        is <Code>2 * sqrt(-cov)</Code>. Elegant, and honest about its limits — when the
        autocovariance comes out non-negative (any trending stretch), there is no spread signal in
        the data and you get <Code>NaN</Code>, not a made-up number.
      </P>
      <CodeBlock code={`roll_spread(close) -> float`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">close</Code>, "Series or array", "—", "Close prices (use a window of recent bars)."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>float</Code> — the effective spread in price units, or{" "}
        <Code>NaN</Code> when the price-change autocovariance is <Code>&gt;= 0</Code>.
      </P>
      <CodeBlock code={`s = ek.microstructure.roll_spread(bars["close"].tail(250))
s / bars["close"].iloc[-1]   # as a fraction of price`} />

      <H3>corwin_schultz</H3>
      <P>
        Corwin-Schultz (2012): highs and lows over one day vs two days separate volatility (grows
        with time) from spread (does not). Produces a spread <em>series</em> rather than one
        number, so you can watch trading cost widen into an event. Estimates are clipped at zero —
        the raw formula happily goes negative on quiet days.
      </P>
      <CodeBlock code={`corwin_schultz(high, low) -> pd.Series`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">high</Code>, "Series", "—", "Bar highs."],
          [<Code key="b">low</Code>, "Series", "—", "Bar lows, same index."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>pd.Series</Code> of fractional spread estimates indexed
        like the input, clipped at <Code>&gt;= 0</Code>.
      </P>
      <CodeBlock code={`cs = ek.microstructure.corwin_schultz(bars["high"], bars["low"])
cs.rolling(21).mean().plot()   # monthly-smoothed effective spread`} />
      <ChartFigure
        name="tut/spread_estimators"
        alt="spread estimators chart"
        caption="Roll and Corwin-Schultz spread estimates against a widening true spread."
      />

      <H2>Impact &amp; illiquidity</H2>

      <H3>amihud</H3>
      <P>
        The Amihud illiquidity ratio: average absolute return per dollar of volume, on a rolling
        window, scaled by 1e6 to land in readable units. The workhorse cross-sectional liquidity
        measure — high Amihud means small flows move the price a lot, i.e. your size will cost
        you. Rankings from this simple ratio track sophisticated impact models remarkably well.
      </P>
      <CodeBlock code={`amihud(close, volume, window: int = 21) -> pd.Series`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">close</Code>, "Series", "—", "Close prices."],
          [<Code key="b">volume</Code>, "Series", "—", "Bar volume, same index."],
          [<Code key="c">window</Code>, "int", "21", "Rolling window in bars."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>pd.Series</Code> — rolling mean of{" "}
        <Code>|r| / (close * volume)</Code>, scaled by 1e6, indexed like the input.
      </P>
      <CodeBlock code={`illiq = ek.microstructure.amihud(bars["close"], bars["volume"])
illiq.iloc[-1] / illiq.median()   # >2 means liquidity has halved vs normal`} />
      <ChartFigure
        name="tut/amihud_illiq"
        alt="amihud illiquidity chart"
        caption="Rolling Amihud illiquidity — spikes mark the stretches where size gets expensive."
      />

      <H3>kyle_lambda</H3>
      <P>
        Kyle&rsquo;s lambda: the slope of a rolling OLS of price changes on signed volume (signs
        from <Code>tick_rule</Code>). This is price impact as a regression coefficient — how many
        price units one unit of net order flow buys. Where Amihud is a ratio, lambda is a fitted
        sensitivity, and its rises flag the moments when the market stops absorbing flow.
      </P>
      <CodeBlock code={`kyle_lambda(close, volume, window: int = 63) -> pd.Series`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">close</Code>, "Series", "—", "Close prices."],
          [<Code key="b">volume</Code>, "Series", "—", "Bar volume, same index."],
          [<Code key="c">window</Code>, "int", "63", "Rolling regression window in bars."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>pd.Series</Code> of rolling impact slopes indexed like
        the input (first <Code>window - 1</Code> values <Code>NaN</Code>).
      </P>
      <CodeBlock code={`lam = ek.microstructure.kyle_lambda(bars["close"], bars["volume"])
# expected impact of trading q units in a bar: ~ lam * q`} />

      <H2>Order-flow toxicity</H2>

      <H3>vpin</H3>
      <P>
        VPIN (Easley, López de Prado, O&rsquo;Hara): volume-synchronised probability of informed
        trading. Volume is diced into equal-size buckets; each bucket&rsquo;s flow is split into
        buy/sell via bulk volume classification — the normal CDF of the standardised price change
        allocates the fraction — and VPIN is the rolling average absolute imbalance. High VPIN
        means the flow is one-sided and market makers are being run over; it spiked hours before
        the 2010 flash crash.
      </P>
      <CodeBlock code={`vpin(close, volume, n_buckets: int = 50, window: int = 50) -> pd.Series`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">close</Code>, "Series", "—", "Close prices."],
          [<Code key="b">volume</Code>, "Series", "—", "Bar volume, same index."],
          [<Code key="c">n_buckets</Code>, "int", "50", "Volume buckets the sample is diced into."],
          [<Code key="d">window</Code>, "int", "50", "Buckets averaged into each VPIN value."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>pd.Series</Code> of VPIN values in <Code>[0, 1]</Code>{" "}
        (higher = more toxic flow), indexed by the bar closing each bucket.
      </P>
      <CodeBlock code={`v = ek.microstructure.vpin(bars["close"], bars["volume"])
v > v.quantile(0.95)   # the "stand aside" flag for liquidity-taking strategies`} />

      <H2>See also</H2>
      <Ul>
        <Li><A href="/tutorials/microstructure-estimators">Microstructure estimators</A> — derivations and failure modes for everything above.</Li>
        <Li><A href="/tutorials/market-microstructure">Market microstructure</A> — the order-book mechanics these estimators approximate.</Li>
        <Li><A href="/docs/api/execution">edgekit.execution</A> — turn an impact estimate into a trading schedule.</Li>
        <Li><A href="/docs/api/costs">edgekit.costs</A> — the cost models your backtests charge.</Li>
      </Ul>
    </>
  );
}
