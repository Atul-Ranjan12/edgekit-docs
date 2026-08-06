import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, A, Strong, Callout, Table, Code } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Microstructure estimators" };

export default function Page() {
  return (
    <>
      <H1>Microstructure estimators</H1>
      <Lead>
        The quantities that decide whether a strategy survives — the spread, the impact per share, the toxicity of the
        order flow — live inside the limit order book, and most researchers never see a book. All you have is OHLCV
        bars. Remarkably, the bars remember: the bounce between bid and ask leaves a statistical fingerprint in the
        autocovariance of price changes, the spread leaves one in the daily ranges, and impact leaves one in the
        relation between returns and volume. This chapter is the toolkit for reading those fingerprints —{" "}
        <Code>ek.microstructure</Code> — and turning them into cost models, features, and regime filters.
      </Lead>

      <Callout kind="tip" title="Intuition — measuring the invisible">
        <P>
          Imagine inferring the width of a doorway you cannot see by watching people stumble through it. Trades
          alternate between hitting the bid and lifting the ask, so the printed price hops back and forth across an
          invisible gap even when the true value never moves. That hop has a signature: an up-hop is more likely
          followed by a down-hop, so consecutive price changes are <em>negatively correlated</em> — and the strength of
          that negative correlation tells you how wide the gap is. Every estimator in this chapter is a version of this
          trick: find the statistical shadow that an unobservable microstructure quantity casts on observable bars, and
          invert it.
        </P>
      </Callout>
      <ChartFigure
        name="tut/orderbook"
        alt="A limit order book drawn as horizontal bars: green bid depth stacked below the mid price, red ask depth above, with the bid-ask spread marked at the inside"
        caption="What we are estimating: the book from the microstructure chapter. Bar data never shows you this ladder — but the spread and the depth leave recoverable traces in close-to-close changes, high-low ranges, and volume."
      />

      <H2>Roll&rsquo;s model: the spread from closes alone</H2>
      <P>
        Roll (1984) starts from the simplest possible model. The observed trade price is the true mid plus half a spread
        on one side or the other:
      </P>
      <Math>{"p_t = m_t + q_t\\,\\frac{s}{2}, \\qquad q_t \\in \\{+1, -1\\} \\text{ i.i.d.}, \\qquad m_t \\text{ a random walk}"}</Math>
      <P>
        where <MathInline>{"q_t"}</MathInline> is the trade direction (buy at the ask, sell at the bid) and{" "}
        <MathInline>{"s"}</MathInline> the effective spread. Nothing else — no drift, no information. Yet this is enough
        to identify <MathInline>{"s"}</MathInline> from closes.
      </P>
      <Callout kind="tip" title="Derivation — bid-ask bounce ⇒ negative autocovariance ⇒ s = 2√(−cov)">
        <P>
          Difference the price: <MathInline>{"\\Delta p_t = \\Delta m_t + \\tfrac{s}{2}(q_t - q_{t-1})"}</MathInline>.
          Now compute the first-order autocovariance. The mid is a random walk, so its increments contribute nothing
          across periods; only the bounce term survives:
        </P>
        <Math>{"\\operatorname{Cov}(\\Delta p_t, \\Delta p_{t-1}) = \\tfrac{s^2}{4}\\,\\mathbb{E}\\big[(q_t - q_{t-1})(q_{t-1} - q_{t-2})\\big] = -\\tfrac{s^2}{4}"}</Math>
        <P>
          since <MathInline>{"\\mathbb{E}[q_t q_{t'}] = 0"}</MathInline> for <MathInline>{"t \\ne t'"}</MathInline> and{" "}
          <MathInline>{"\\mathbb{E}[q_{t-1}^2] = 1"}</MathInline>. The bounce <em>manufactures</em> negative
          autocorrelation: a print at the ask tends to be followed by a print at the bid, so up-moves reverse. Invert:
        </P>
        <Math>{"s = 2\\sqrt{-\\operatorname{Cov}(\\Delta p_t, \\Delta p_{t-1})}"}</Math>
        <P>
          <Strong>The catch:</Strong> if genuine momentum makes the sample covariance positive, the square root is
          undefined — <Code>ek.microstructure.roll_spread</Code> returns <Code>nan</Code> rather than a fabricated
          number. That failure mode is informative: it means bounce is not the dominant effect at your sampling
          frequency.
        </P>
      </Callout>

      <H2>Corwin-Schultz: the spread from highs and lows</H2>
      <P>
        A second, independent read comes from the daily range. The insight: <Strong>highs are almost always trades at
        the ask, lows are trades at the bid</Strong> — so every observed high-low range contains the true mid&rsquo;s
        range <em>plus one full spread</em>. Variance of the true range scales with time (two-day range variance is
        twice one-day), but the spread contribution does not: it is the same constant in a one-day range as in a
        two-day range. Comparing the sum of two single-day squared log-ranges with the squared two-day log-range
        therefore isolates the spread — the time-scaling part cancels differently from the constant part. With{" "}
        <MathInline>{"\\beta"}</MathInline> the sum of the two squared single-day log-ranges and{" "}
        <MathInline>{"\\gamma"}</MathInline> the squared two-day log-range, the closed form is
      </P>
      <Math>{"\\alpha = \\frac{\\sqrt{2\\beta} - \\sqrt{\\beta}}{3 - 2\\sqrt{2}} - \\sqrt{\\frac{\\gamma}{3 - 2\\sqrt{2}}}, \\qquad s = \\frac{2\\,(e^{\\alpha} - 1)}{1 + e^{\\alpha}}"}</Math>
      <P>
        <Code>corwin_schultz</Code> implements this per overlapping two-day window and clips at zero — noisy days can
        push the raw estimate negative, and a negative spread is a statement about sampling error, not markets. The
        practical appeal over Roll: it produces a <em>time series</em> of spread estimates from just highs and lows, so
        it can track widening liquidity day by day rather than delivering one number per sample.
      </P>
      <Callout kind="note" title="Both estimators are frequency-specific">
        Roll and Corwin-Schultz measure the spread <em>at the frequency of the bars you feed them</em>. Daily bars
        estimate the cost relevant to daily-horizon trading; intraday bars estimate a tighter effective spread. Neither
        estimator can see costs finer than its sampling grid — and both degrade when true-value moves within a bar
        dwarf the spread, which is why they are most reliable exactly where you need them most: quiet, small, illiquid
        names whose books you cannot see.
      </Callout>
      <ChartFigure
        name="tut/spread_estimators"
        alt="Roll and Corwin-Schultz spread estimates plotted through time against a true spread line, both tracking its level and widening during a stress episode"
        caption="Two independent estimators, one truth. Roll (from close autocovariance) and Corwin-Schultz (from high-low ranges) both track the effective spread and both widen in stress — agreement between them is the sanity check that either is working."
      />

      <H2>Amihud illiquidity and Kyle&rsquo;s lambda</H2>
      <P>
        The spread prices <em>small</em> trades. For size, you want price impact per unit of volume. Amihud&rsquo;s
        measure is the bluntest and most durable:
      </P>
      <Math>{"\\text{ILLIQ}_t = \\frac{|r_t|}{\\text{dollar volume}_t}"}</Math>
      <P>
        — how much return one dollar of trading moves. Illiquid instruments move a lot on little volume.{" "}
        <Code>amihud</Code> reports a rolling mean scaled by <MathInline>{"10^6"}</MathInline> (return per million
        dollars traded); it is a workhorse cross-sectional liquidity factor precisely because it needs nothing but
        bars.
      </P>
      <P>
        Kyle&rsquo;s <MathInline>{"\\lambda"}</MathInline> sharpens this into a regression with a sign. In Kyle&rsquo;s
        model the market maker moves price linearly in <em>net signed</em> order flow:{" "}
        <MathInline>{"\\Delta p_t = \\lambda\\, (q_t\\,V_t) + \\varepsilon_t"}</MathInline>. Bars do not record who
        initiated each trade, so the sign is estimated with the <Strong>tick rule</Strong>: an uptick is a buy, a
        downtick a sell, no change inherits the previous sign. <Code>kyle_lambda</Code> runs the rolling OLS of price
        change on tick-signed volume; the slope is dollars of impact per unit of net flow — the empirical cousin of the{" "}
        <MathInline>{"\\eta"}</MathInline> you fed into <A href="/tutorials/optimal-execution">Almgren-Chriss</A>.
      </P>
      <ChartFigure
        name="tut/amihud_illiq"
        alt="Rolling Amihud illiquidity for a liquid and an illiquid instrument through time, the illiquid series an order of magnitude higher and spiking during market stress"
        caption="Amihud illiquidity through time. The illiquid instrument sits an order of magnitude above the liquid one, and both spike together in stress — liquidity is a regime variable, and it vanishes exactly when everyone needs it."
      />

      <H2>VPIN and flow toxicity</H2>
      <P>
        The most dangerous counterparty is an informed one. <Strong>VPIN</Strong> (volume-synchronised probability of
        informed trading) estimates how one-sided recent flow has been. Volume is cut into equal-size buckets (volume
        time, not clock time — activity speeds the clock up), each bucket&rsquo;s volume is split into buy and sell
        pressure by <Strong>bulk volume classification</Strong> — assign a fraction{" "}
        <MathInline>{"\\Phi(\\Delta p / \\sigma_{\\Delta p})"}</MathInline> of the bucket to buys, the rest to sells,
        rather than signing each trade — and toxicity is the average absolute imbalance:
      </P>
      <Math>{"\\text{VPIN} = \\frac{1}{n}\\sum_{b=1}^{n} \\frac{|V_b^{\\text{buy}} - V_b^{\\text{sell}}|}{V_b}"}</Math>
      <P>
        High VPIN means flow is persistently one-sided — someone knows something, and liquidity providers, facing
        adverse selection, widen or withdraw. VPIN rose sharply in the hours before the 2010 flash crash; whatever its
        forecasting merits, it is a defensible <em>state</em> variable for &ldquo;how hostile is this tape right
        now.&rdquo;
      </P>
      <Callout kind="note" title="VPIN is contested — use it as a thermometer, not an oracle">
        The academic fight over VPIN (did it <em>predict</em> the flash crash, or merely rise with volatility?) is
        real: much of VPIN&rsquo;s variation is explained by volatility itself, and its bucketing choices matter more
        than the theory suggests. That fight matters if you claim VPIN forecasts crashes; it matters much less for the
        defensive use here — a market maker or mean-reverter who stands down when bulk-classified imbalance is extreme
        is avoiding adverse selection whether the mechanism is information or volatility. Read it as a thermometer for
        hostile tape, and let the <A href="/tutorials/the-gauntlet">gauntlet</A> judge any bolder claim.
      </Callout>

      <H2>From estimators to strategy inputs</H2>
      <P>
        These are not just diagnostics — they are causal, bar-computable series, which makes them legal{" "}
        <A href="/tutorials/feature-engineering">features</A> and filters:
      </P>
      <Table
        head={["Estimator", "Measures", "Typical use"]}
        rows={[
          ["roll_spread", "Effective spread (level)", "Cost model input; universe screening"],
          ["corwin_schultz", "Spread (time series)", "Regime filter: stand down when spreads blow out"],
          ["amihud", "Impact per dollar traded", "Position-size cap; cross-sectional liquidity factor"],
          ["kyle_lambda", "Impact per unit signed flow", "Calibrating execution models; capacity estimates"],
          ["vpin", "Flow toxicity", "Risk-off switch for market-making / mean-reversion"],
        ]}
      />
      <P>
        The regime-filter use deserves emphasis: a mean-reversion edge that works at a 5 bps spread dies at 30 bps, so
        gating entries on <Code>corwin_schultz</Code> staying below a threshold is a structural filter, not curve
        fitting — the same logic as the <A href="/tutorials/regime-detection">regime detection</A> chapter, with
        liquidity as the regime.
      </P>
      <CodeBlock
        filename="liquidity_gate.py"
        code={`import edgekit as ek

# a causal liquidity regime filter: lag everything one bar, then gate
spread = ek.microstructure.corwin_schultz(bars["high"], bars["low"]).rolling(5).mean()
tox    = ek.microstructure.vpin(bars["close"], bars["volume"])

ok = (spread.shift(1) < 0.0015) & (tox.shift(1) < tox.shift(1).rolling(250).quantile(0.90))
signal = raw_signal.where(ok, 0.0)      # stand down when the tape is wide or toxic`}
      />

      <H2>Worked scenario — the spread from bars alone</H2>
      <Callout kind="tip" title="Scenario: a liquid ETF vs a small-cap, from daily closes">
        <P>
          Two instruments, one year of daily bars each. The liquid ETF trades near $50 and its close-to-close changes
          show first-lag autocovariance{" "}
          <MathInline>{"\\operatorname{Cov}(\\Delta p_t, \\Delta p_{t-1}) = -1.0\\times 10^{-4}\\ \\$^2"}</MathInline>.
          Roll:
        </P>
        <Math>{"s = 2\\sqrt{1.0\\times 10^{-4}} = \\$0.02 \\;\\Rightarrow\\; 0.02/50 = 4\\ \\text{bps}"}</Math>
        <P>
          The small-cap trades near $10 with autocovariance <MathInline>{"-6.25\\times 10^{-4}"}</MathInline>:{" "}
          <MathInline>{"s = 2\\sqrt{6.25\\times 10^{-4}} = \\$0.05"}</MathInline> — <Strong>50 bps</Strong>, more than
          ten times the ETF&rsquo;s relative spread. Now the sanity check that pays for the whole chapter: your backtest
          on the small-cap charged <Code>spread_rt=0.0012</Code> (12 bps round trip) in its{" "}
          <A href="/docs/api/costs">cost model</A>. The bars themselves say a single crossing costs ~50 bps. The
          backtest is under-charging by roughly 8x, and the strategy&rsquo;s 30 bps-per-trade edge is fiction. Estimate
          first, then set the cost model — never the other way around.
        </P>
      </Callout>
      <CodeBlock
        filename="estimators.py"
        code={`import edgekit as ek

# --- spread: two independent estimates ---
s_roll = ek.microstructure.roll_spread(bars["close"])          # scalar, $ per share
s_cs   = ek.microstructure.corwin_schultz(bars["high"], bars["low"])  # Series, relative
print(f"Roll: {s_roll/bars['close'].mean()*1e4:.0f} bps | CS median: {s_cs.median()*1e4:.0f} bps")

# --- impact: Amihud and Kyle's lambda (tick-rule signing inside) ---
illiq = ek.microstructure.amihud(bars["close"], bars["volume"], window=21)
lam   = ek.microstructure.kyle_lambda(bars["close"], bars["volume"], window=63)

# --- toxicity: VPIN in volume time ---
tox = ek.microstructure.vpin(bars["close"], bars["volume"], n_buckets=50, window=50)

# --- signing raw flow, if you need it directly ---
signs = ek.microstructure.tick_rule(bars["close"])             # +1 / -1 per bar`}
      />
      <Callout kind="warn" title="Estimators are estimates">
        Every number above carries sampling error and model error. Roll assumes i.i.d. trade direction (momentum breaks
        it), Corwin-Schultz assumes highs and lows are quote-driven (overnight gaps break it), the tick rule misclassifies
        a material fraction of prints. Use them in pairs — when Roll and Corwin-Schultz agree, believe the level; when
        they diverge, believe neither and go find better data. And never let an estimator that reads price into a
        feature <em>without lagging it</em> — they are built from the same bars your strategy trades on.
      </Callout>

      <P>
        <Strong>Next:</Strong> you can now measure your costs and your market. The next problem is allocating capital
        across several strategies when you do not yet know which is best — and never fully will.{" "}
        <A href="/tutorials/bandits-and-allocation">Bandits &amp; online allocation</A>.
      </P>
    </>
  );
}
