import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/CodeBlock";
import { ChartFigure } from "@/components/ChartFigure";
import { H1, H2, H3, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";

export const metadata: Metadata = {
  title: "edgekit.orderflow",
  description: "Free order-flow and order-book data: where to get it, how to download months of it to your own computer, and how to measure and draw it.",
};

export default function OrderflowPage() {
  return (
    <>
      <H1>edgekit.orderflow</H1>
      <Lead>
        Who was in a hurry, and what was waiting for them. Order flow is the record of trades with the side that
        crossed the spread; the order book is the resting size on each side. This module downloads both from free
        public sources to your own disk, turns them into bars a strategy can use, and draws them.
      </Lead>

      <Callout kind="tip" title="Everything stays on your computer">
        <P>
          Every download goes straight from the exchange&rsquo;s public archive to a folder you choose. There is no
          edgekit server in between, no account and no API key.
        </P>
      </Callout>

      <H2>Free sources, and what each one gives you</H2>
      <Table
        head={["Source", "What", "History", "Size", "In edgekit"]}
        rows={[
          ["Binance klines", "Per bar: buy-aggressor volume and number of trades, so delta and CVD", "Back to 2017, any bar size", "Tiny", <Code key="a">fetch_flow_klines</Code>],
          ["data.binance.vision aggTrades", "Every trade with price, size and aggressor side (spot and futures)", "Daily files, years", "About 15 MB a day for BTCUSDT", <Code key="b">download_history</Code>],
          ["data.binance.vision bookDepth", "Resting size within 1% to 5% of the mid, twice a minute (futures)", "Daily files, since 2023", "About 0.5 MB a day", <Code key="c">download_history(kind=&quot;bookDepth&quot;)</Code>],
          ["data.binance.vision metrics", "Open interest and long/short ratios every 5 minutes (futures)", "Daily files", "Tiny", <Code key="d">download_history(kind=&quot;metrics&quot;)</Code>],
          ["Binance REST and websocket", "The live book (up to 5,000 levels) and live trades", "Now only", "—", <Code key="e">fetch_depth, record_depth</Code>],
          ["Tardis.dev sample days", "Full-depth book snapshots and incremental updates, many exchanges", "First day of each month, free", "50 MB to 1 GB a day", <Code key="f">load_book_snapshots</Code>],
        ]}
      />
      <P>
        Also free and worth knowing: Bybit&rsquo;s public trade archive (public.bybit.com), Kraken and Coinbase REST
        depth, Dukascopy tick data for forex (best bid and ask only), and LOBSTER&rsquo;s sample files for US stocks.
        Full historical depth for stocks and futures is not free anywhere; the honest route there is to record it
        yourself with <Code>record_depth</Code> or buy it.
      </P>

      <Callout kind="warn" title="What free data cannot do">
        <P>
          Trades with their side go back years, so delta, CVD, footprints and volume profiles can be backtested
          properly. The full order book cannot: nobody publishes its complete history for free, only depth bands and
          sample days. Treat live-book measures as context, or record your own history before testing them.
        </P>
      </Callout>

      <H2>Download months of order flow</H2>
      <P>
        One command. Each day&rsquo;s raw trades are turned into one-minute flow bars and the raw file is deleted, so
        six months of BTCUSDT (about 2.5 GB of raw trades) ends up as a 40 MB file. Days already downloaded are
        skipped, so you can stop and resume, or run it again next week to top up.
      </P>
      <CodeBlock
        filename="terminal"
        code={`pip install git+https://github.com/Atul-Ranjan12/edgekit.git

# six months of one-minute order flow for BTCUSDT, into ./orderflow_data
edgekit-orderflow BTCUSDT --start 2026-07-01 --end 2026-12-24

# other things you can ask for
edgekit-orderflow ETHUSDT --bars 5min                  # last 30 days, 5-minute bars
edgekit-orderflow BTCUSDT --kind bookDepth             # resting size by distance from the mid (futures)
edgekit-orderflow BTCUSDT --kind metrics               # open interest and long/short ratios
edgekit-orderflow BTCUSDT --market futures --keep-raw  # keep every raw trade (large)`}
      />
      <P>The same from Python:</P>
      <CodeBlock
        code={`from edgekit import orderflow as of

bars = of.download_history("BTCUSDT", "2026-07-01", "2026-12-24", out_dir="orderflow_data")
print(bars.tail())
#                         open     high      low    close   volume  buy_volume  sell_volume    delta  trades     vwap      cvd`}
      />
      <P>
        The result is a CSV (and a Parquet file when <Code>pyarrow</Code> is installed) with a UTC time index and the
        columns <Code>open, high, low, close, volume, buy_volume, sell_volume, delta, trades, vwap, cvd</Code>. Drop
        that CSV on the playground&rsquo;s market menu and the chart, your strategies and the agent all get delta and
        CVD for it.
      </P>

      <H2>From trades to bars</H2>
      <H3>load_agg_trades, fetch_agg_trades, flow_bars</H3>
      <CodeBlock
        code={`trades = of.load_agg_trades("BTCUSDT-aggTrades-2026-12-20.zip")   # price, qty, side (+1 buyer crossed, -1 seller)
bars = of.flow_bars(trades, "5min")                               # OHLCV + buy_volume, sell_volume, delta, trades, vwap

bars = of.fetch_flow_klines("BTCUSDT", "4h", "2018-01-01")        # the shortcut: years of bars with delta, no trade files`}
      />
      <ChartFigure name="of/cvd" alt="Price, per-bar delta and cumulative volume delta" caption="One day of BTCUSDT in 5-minute bars: price, delta per bar, and cumulative volume delta." />

      <H2>Measures</H2>
      <Table
        head={["Function", "What it tells you"]}
        rows={[
          [<Code key="a">delta(bars)</Code>, "Volume bought at the ask minus volume sold at the bid, per bar."],
          [<Code key="b">cvd(bars, window=None)</Code>, "Running sum of delta. With a window, a rolling sum, which does not depend on where the data starts."],
          [<Code key="c">delta_divergence(close, cvd, lookback)</Code>, "+1 where price makes a new low and CVD does not, −1 for the mirror at highs."],
          [<Code key="d">absorption(bars, window)</Code>, "One-sided volume per unit of range, as a z-score. High means a lot of aggression moved price very little."],
          [<Code key="e">large_trades(trades, quantile)</Code>, "The prints in the top slice by size."],
          [<Code key="f">footprint(trades, rule, tick)</Code>, "Bid volume and ask volume at each price inside each bar."],
          [<Code key="g">footprint_imbalance(fp, ratio)</Code>, "Diagonal imbalances: bought at a price against sold one step lower."],
          [<Code key="h">volume_profile(price, volume, tick)</Code>, "Volume at each price, the point of control and the value area."],
        ]}
      />
      <P>
        Every measure is causal: the value at a bar uses only that bar and earlier ones. In a strategy, <Code>lag()</Code>{" "}
        them like any indicator unless you fill at that bar&rsquo;s close.
      </P>
      <ChartFigure name="of/footprint" alt="Footprint chart" caption="A footprint: sold at the bid × bought at the ask at each price. Bold cells are 3:1 diagonal imbalances." />
      <ChartFigure name="of/profile" alt="Volume profile with point of control and value area" caption="Volume at price for one day, with the point of control and the 70% value area." className="mx-auto max-w-xl" />

      <H2>The order book</H2>
      <CodeBlock
        code={`book = of.fetch_depth("BTCUSDT", 1000)                    # the live book: bids and asks as (price, size) arrays
of.book_imbalance(book["bids"][:, 1], book["asks"][:, 1], 20)  # (bid - ask) / (bid + ask) over the best 20 levels
of.slippage(book["asks"], 5.0)                            # average fill, worst price and cost in bps of buying 5 BTC now
of.walls(book["bids"], 5)                                 # the five largest resting bids

of.record_depth("BTCUSDT", "book.csv", seconds=3600)      # build your own history: one snapshot a second for an hour
snaps = of.load_book_snapshots("book.csv")                # also reads Tardis book_snapshot files
bp, bs, ap, az = of.book_arrays(snaps)
of.microprice(bp[:, 0], bs[:, 0], ap[:, 0], az[:, 0])     # size-weighted mid
of.ofi(bp[:, 0], bs[:, 0], ap[:, 0], az[:, 0])            # order-flow imbalance (Cont, Kukanov and Stoikov)
heat = of.book_heatmap(snaps, rows=160)                   # price × time grid of resting size`}
      />
      <ChartFigure name="of/depth" alt="Cumulative order book depth" caption="Cumulative resting size on each side of the live book." />
      <ChartFigure name="of/heatmap" alt="Heatmap of resting liquidity through time" caption="Resting size by price through time, from a free Tardis sample day. The line is the mid." />

      <H2>Charts</H2>
      <P>
        In <A href="/docs/api/viz">edgekit.viz</A>, each in both themes: <Code>cvd_panel</Code>, <Code>footprint_chart</Code>,{" "}
        <Code>volume_profile_chart</Code>, <Code>depth_chart</Code> and <Code>book_heatmap_chart</Code>.{" "}
        <Code>examples/orderflow_sample.py</Code> in the repository downloads a sample and writes all five.
      </P>

      <H2>In a strategy</H2>
      <P>
        In the <A href="/playground">playground</A>, crypto bars already carry order flow. The same code runs offline
        on bars from <Code>fetch_flow_klines</Code> or <Code>download_history</Code>.
      </P>
      <CodeBlock
        code={`def prepare(self, bars):
    delta = bars["delta"].to_numpy(float)                 # also: buy_volume, sell_volume, trades
    flow = lag(zscore(delta, 50))                         # how one-sided the last closed bar was
    div = lag(of.delta_divergence(bars["close"], of.cvd(bars), 20))
    ...`}
      />
      <Ul>
        <Li><Strong>The playground&rsquo;s Order flow panel</Strong> shows the live ladder, tape, footprint, depth and a heatmap of the book for any crypto market, from Binance&rsquo;s public feed straight to your browser.</Li>
        <Li><Strong>Delta and CVD</Strong> are toggles on the chart toolbar, for the whole history.</Li>
        <Li><Strong>The permutation check</Strong> shuffles each bar&rsquo;s order flow together with its price move, so an order-flow strategy is judged against a fair null.</Li>
      </Ul>
    </>
  );
}
