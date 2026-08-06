import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/CodeBlock";
import { H1, H2, H3, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";

export const metadata: Metadata = { title: "edgekit.strategy" };

export default function StrategyPage() {
  return (
    <>
      <H1>edgekit.strategy</H1>
      <Lead>
        Small, illustrative strategy templates expressed against the causal <Code>Strategy</Code> interface. Each
        subclasses <Code>BaseStrategy</Code>: <Code>prepare</Code> builds lagged indicator arrays,{" "}
        <Code>entry</Code>/<Code>exit</Code> make per-bar decisions, and <Code>.backtest(bars)</Code> runs the
        R-multiple bar loop. Bring your own strategy by subclassing the base.
      </Lead>

      <P>
        <Strong>What&apos;s inside.</Strong> The abstract base <Code>BaseStrategy</Code>, plus two concrete templates:{" "}
        <Code>ORB</Code> (an intraday opening-range breakout) and <Code>SmaCross</Code> (a fast/slow moving-average
        crossover). Both are plain textbook demos built on the same interface.
      </P>

      <Callout kind="note" title="These are demonstrations, not signals">
        The bundled strategies exist to exercise the engine and the gauntlet — they are illustrative, not tuned edges
        (unfiltered, they are typically net-negative after costs). The workflow is always: implement a candidate, then
        put it through <A href="/docs/concepts/gauntlet">the gauntlet</A>. Most candidates should be rejected (see{" "}
        <A href="/docs/examples/orb-gauntlet">the ORB example</A>).
      </Callout>

      <H2>BaseStrategy (ABC)</H2>
      <P>
        The abstract base implementing the engine&apos;s <Code>Strategy</Code> protocol. Subclasses set a{" "}
        <Code>name</Code> and implement three methods; they inherit the one-line backtest wiring.
      </P>
      <CodeBlock code={`prepare(self, bars) -> dict                        # precompute causal indicator arrays (the P dict)
entry(self, bars, P, i) -> EntryIntent | None      # entry decision on a flat bar i
exit(self, bars, P, pos, i) -> float | None        # exit price on an in-position bar i`} />
      <P>The inherited convenience method runs the strategy through <Code>run_bar_loop</Code> and returns the canonical trade DataFrame priced in R:</P>
      <CodeBlock code={`backtest(self, bars, cost: CostModel | None = None, warmup: int = 210,
         bars_per_day: float = 6.0) -> pd.DataFrame`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">bars</Code>, "pd.DataFrame", "—", "OHLC frame (tz-naive UTC DatetimeIndex, float open/high/low/close)."],
          [<Code key="b">cost</Code>, "CostModel | None", "None", "Cost model; default = the library convention (12 bps round-trip + 2 bps/day)."],
          [<Code key="c">warmup</Code>, "int", "210", "Bars to skip before trading (indicator warmup)."],
          [<Code key="d">bars_per_day</Code>, "float", "6.0", "Converts hold-in-bars to days for the swap cost (H4 = 6/day)."],
        ]}
      />
      <P>
        Returns the canonical trade frame: one row per closed trade with net R in <Code>r</Code>, exit date in{" "}
        <Code>date</Code>, plus <Code>dir</Code>, <Code>bars_held</Code>, <Code>entry</Code>, <Code>exit</Code>,{" "}
        <Code>stop_dist</Code>, <Code>tag</Code>, <Code>exit_reason</Code>.
      </P>

      <H2>ORB</H2>
      <P>Opening-range breakout — a classic intraday breakout, as a plain template.</P>
      <CodeBlock code={`ORB(or_bars: int = 30, target_r: float = 2.0)`} />
      <Table
        head={["Param", "Default", "Meaning"]}
        rows={[
          [<Code key="a">or_bars</Code>, "30", "Bars in the opening range (its width = 1R)."],
          [<Code key="b">target_r</Code>, "2.0", "Flatten at target_r × risk (or at end of session)."],
        ]}
      />
      <P>Each session&apos;s first <Code>or_bars</Code> bars define an opening range; a break of its high goes long / its low goes short, with the stop at the opposite edge (range width = 1R). One trade per day, flattened at the session end.</P>
      <CodeBlock code={`import edgekit as ek
from edgekit.strategy import ORB
rth = bars[ek.data.rth_mask(bars.index, start="09:30", end="16:00", tz="America/New_York")]
trades = ORB(or_bars=30, target_r=2.0).backtest(rth, warmup=5, bars_per_day=390)`} />
      <Callout kind="warn" title="Session-slice first">
        The session is derived from the bar index&apos;s calendar day — pre-slice / localise the frame to your trading
        session before backtesting. Being intraday, pass a small <Code>warmup</Code> and a <Code>bars_per_day</Code>{" "}
        matching your bar size. This is the raw, unfiltered breakout skeleton — a demonstration, not a tuned edge.
      </Callout>

      <H2>SmaCross</H2>
      <P>A vanilla fast/slow moving-average crossover with an ATR stop — the textbook trend-following template.</P>
      <CodeBlock code={`SmaCross(fast: int = 20, slow: int = 100, atr_n: int = 20, stop_mult: float = 2.0)`} />
      <Table
        head={["Param", "Default", "Meaning"]}
        rows={[
          [<Code key="a">fast</Code>, "20", "Fast SMA period."],
          [<Code key="b">slow</Code>, "100", "Slow SMA period."],
          [<Code key="c">atr_n</Code>, "20", "ATR period for the stop distance."],
          [<Code key="d">stop_mult</Code>, "2.0", "Hard stop distance in ATRs (the R denominator)."],
        ]}
      />
      <P>Go long when the fast SMA crosses above the slow SMA, short on the opposite cross; exit on a <Code>stop_mult×ATR</Code> stop or when the SMAs cross back. All indicators are lagged, so bar <Code>i</Code> only sees information through <Code>i-1</Code>.</P>
      <CodeBlock code={`from edgekit.strategy import SmaCross
trades = SmaCross(fast=20, slow=100).backtest(bars, warmup=210, bars_per_day=6)`} />

      <H2>Writing your own</H2>
      <P>
        Subclass <Code>BaseStrategy</Code>, precompute (and lag) your indicators in <Code>prepare</Code>, return an{" "}
        <Code>EntryIntent(direction, level, stop_dist)</Code> from <Code>entry</Code>, and an exit price from{" "}
        <Code>exit</Code>. The engine handles gap-aware fills, the R accounting, and costs. See{" "}
        <A href="/docs/guides/custom-strategy">the custom-strategy guide</A> and{" "}
        <A href="/tutorials/anatomy-of-a-strategy">the tutorial chapter</A> for a full walkthrough.
      </P>

      <H2>New templates</H2>

      <P>
        Five more textbook edges. The first two are engine-driven like <Code>ORB</Code> and{" "}
        <Code>SmaCross</Code> — subclasses of <Code>BaseStrategy</Code> with the inherited{" "}
        <Code>.backtest(bars)</Code>. The last three trade a <em>cross-section or a pair</em>, which the
        single-instrument bar loop cannot express, so each carries its own vectorised{" "}
        <Code>backtest</Code> with its own signature — read them below. All are demonstrations for the
        gauntlet, not tuned edges.
      </P>

      <H3>BollingerRevert</H3>
      <P>
        Bollinger-band mean reversion — go long when the lagged close drops below the lower band, exit
        at the lagged middle band, with a hard ATR stop. Engine-driven: the usual{" "}
        <Code>backtest(bars)</Code> applies.
      </P>
      <CodeBlock code={`BollingerRevert(n: int = 20, k: float = 2.0, atr_n: int = 20, stop_mult: float = 2.5)`} />
      <Table
        head={["Param", "Default", "Meaning"]}
        rows={[
          [<Code key="a">n</Code>, "20", "Bollinger lookback (middle band = SMA(n))."],
          [<Code key="b">k</Code>, "2.0", "Band width in standard deviations."],
          [<Code key="c">atr_n</Code>, "20", "ATR period for the stop distance."],
          [<Code key="d">stop_mult</Code>, "2.5", "Hard stop in ATRs (the R denominator)."],
        ]}
      />
      <CodeBlock code={`from edgekit.strategy import BollingerRevert
trades = BollingerRevert(n=20, k=2.0).backtest(bars)   # canonical trade frame in R`} />

      <H3>HawkesBreakout</H3>
      <P>
        A Donchian breakout gated by a Hawkes self-exciting activity process — enter a channel break{" "}
        <em>only</em> when the lagged Hawkes intensity of <Code>|log returns|</Code> sits above its
        rolling <Code>q</Code>-quantile, i.e. when volatility is actively clustering. The gate is the
        point: raw Donchian breaks mostly fail; breaks during an activity burst are the ones with
        follow-through. ATR stop, engine-driven, all inputs lagged.
      </P>
      <CodeBlock
        code={`HawkesBreakout(kappa: float = 0.1, don_n: int = 20, q: float = 0.95,
               q_win: int = 100, atr_n: int = 20, stop_mult: float = 2.0)`}
      />
      <Table
        head={["Param", "Default", "Meaning"]}
        rows={[
          [<Code key="a">kappa</Code>, "0.1", "Hawkes decay rate of the activity process."],
          [<Code key="b">don_n</Code>, "20", "Donchian channel lookback."],
          [<Code key="c">q</Code>, "0.95", "Rolling quantile the intensity must exceed to arm the breakout."],
          [<Code key="d">q_win</Code>, "100", "Window (bars) of the rolling quantile gate."],
          [<Code key="e">atr_n</Code>, "20", "ATR lookback for the stop."],
          [<Code key="f">stop_mult</Code>, "2.0", "Stop distance in ATR multiples."],
        ]}
      />
      <CodeBlock code={`from edgekit.strategy import HawkesBreakout
trades = HawkesBreakout(kappa=0.1, don_n=20, q=0.95).backtest(bars)`} />

      <H3>PairsCoint</H3>
      <P>
        A cointegration pairs trade over two bar frames — hedge ratio from{" "}
        <Code>timeseries.kalman_hedge</Code> (rolling-OLS fallback), z-score of the spread over{" "}
        <Code>lookback</Code>, enter beyond <Code>entry_z</Code>, exit inside <Code>exit_z</Code>, stop
        out at <Code>stop_z</Code>. R is defined in z-space: the z-move captured divided by{" "}
        <Code>stop_z − entry_z</Code> (the risk budget of the trade).
      </P>
      <CodeBlock code={`PairsCoint(entry_z: float = 2.0, exit_z: float = 0.5, stop_z: float = 4.0, lookback: int = 100)

.backtest(bars_a: pd.DataFrame, bars_b: pd.DataFrame, cost=None) -> pd.DataFrame`} />
      <Table
        head={["Param", "Default", "Meaning"]}
        rows={[
          [<Code key="a">entry_z</Code>, "2.0", "Enter when |z| of the spread exceeds this."],
          [<Code key="b">exit_z</Code>, "0.5", "Exit when |z| reverts inside this."],
          [<Code key="c">stop_z</Code>, "4.0", "Stop out when |z| blows past this (defines 1R)."],
          [<Code key="d">lookback</Code>, "100", "Window for the spread z-score."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> the canonical trade frame in R — same columns as the engine-driven
        templates, one row per closed spread trade.
      </P>
      <CodeBlock code={`from edgekit.strategy import PairsCoint
trades = PairsCoint(entry_z=2.0, exit_z=0.5).backtest(bars_pep, bars_ko)
trades.r.sum()   # R accounting works the same downstream (trade_stats, MCPT, sizing)`} />

      <H3>CsMomentum</H3>
      <P>
        Cross-sectional momentum over a price panel — rank assets by the <Code>lookback</Code>-bar
        return skipping the most recent <Code>skip</Code> bars (sidestepping short-term reversal), go
        long the top <Code>top_frac</Code> and short the bottom, rebalanced on the{" "}
        <Code>rebalance</Code> calendar. Weights are shifted before returns are computed, so the
        backtest is causal.
      </P>
      <CodeBlock code={`CsMomentum(lookback: int = 126, skip: int = 21, top_frac: float = 0.2, rebalance: str = "ME")

.backtest(prices: pd.DataFrame) -> dict`} />
      <Table
        head={["Param", "Default", "Meaning"]}
        rows={[
          [<Code key="a">lookback</Code>, "126", "Ranking window in bars (~6 months daily)."],
          [<Code key="b">skip</Code>, "21", "Most-recent bars excluded from the ranking (~1 month)."],
          [<Code key="c">top_frac</Code>, "0.2", "Fraction of names held long (and short)."],
          [<Code key="d">rebalance</Code>, '"ME"', "pandas offset alias for the rebalance calendar (month-end)."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>dict</Code> with keys <Code>&quot;weights&quot;</Code> (the
        T×N weight panel actually held) and <Code>&quot;returns&quot;</Code> (the causal portfolio
        return series).
      </P>
      <CodeBlock code={`from edgekit.strategy import CsMomentum
res = CsMomentum(lookback=126, skip=21).backtest(prices_panel)
res["returns"].cumsum()          # judge with ek.metrics; check ek.metrics.turnover(res["weights"])`} />

      <H3>Carry</H3>
      <P>
        A cross-sectional carry sort — each rebalance, go long the top <Code>top_frac</Code> of assets
        by carry and short the bottom, holding until the next rebalance. You supply the carry panel
        (futures roll yield, FX rate differential, funding rates …) aligned to the price panel;
        weights are applied causally (shifted) like <Code>CsMomentum</Code>.
      </P>
      <CodeBlock code={`Carry(top_frac: float = 0.3, rebalance: str = "W")

.backtest(prices: pd.DataFrame, carry: pd.DataFrame) -> dict`} />
      <Table
        head={["Param", "Default", "Meaning"]}
        rows={[
          [<Code key="a">top_frac</Code>, "0.3", "Fraction of names long (and short) by carry rank."],
          [<Code key="b">rebalance</Code>, '"W"', "pandas offset alias for the rebalance calendar (weekly)."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>dict</Code> with keys <Code>&quot;weights&quot;</Code> and{" "}
        <Code>&quot;returns&quot;</Code>, same contract as <Code>CsMomentum</Code>.
      </P>
      <CodeBlock code={`from edgekit.strategy import Carry
res = Carry(top_frac=0.3, rebalance="W").backtest(prices_panel, carry_panel)
res["returns"]   # long high carry, short low carry, causal`} />

      <H2>See also</H2>
      <Ul>
        <Li><A href="/docs/api/engine">edgekit.engine</A> — the bar loop and the <Code>Strategy</Code> protocol.</Li>
        <Li><A href="/docs/api/validation">edgekit.validation</A> — prove a strategy before you trust it.</Li>
        <Li><A href="/docs/api/portfolio">edgekit.portfolio</A> — combine several strategies into one book.</Li>
      </Ul>
    </>
  );
}
