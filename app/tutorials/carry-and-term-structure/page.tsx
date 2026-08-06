import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table, Code } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Carry & term structure" };

export default function Page() {
  return (
    <>
      <H1>Carry &amp; term structure</H1>
      <Lead>
        Trend bets that prices keep moving; mean-reversion bets that they come back. <Strong>Carry</Strong> is the third
        great return source, and it needs no price forecast at all: it is what you earn if the price does{" "}
        <em>nothing</em> — the bond coupon, the interest-rate differential, the futures roll, the perp funding payment.
        This chapter derives carry from the futures term structure, tours its FX and crypto incarnations, and confronts
        the catch that defines the trade: carry pays you steadily for insuring against a crash that eventually happens.
      </Lead>

      <Callout kind="tip" title="Intuition — the return of a frozen world">
        <P>
          Take any position and ask: if every spot price in the world were frozen for a year, what would I earn? A bond
          still pays its coupon. A high-yield currency funded by a low-yield one still collects the rate gap. A futures
          contract still slides along its curve toward spot as expiry approaches. A short perpetual still receives its
          funding every eight hours. That frozen-world return is carry. It is visible <em>in advance</em> — printed in
          today&rsquo;s prices and rates, no forecasting model required — which is exactly what makes it seductive: it
          feels like arbitrage. It is not. The market pays visible carry as compensation for an invisible risk, and the
          whole craft of carry trading is pricing that risk honestly.
        </P>
      </Callout>

      <H2>The third return source</H2>
      <P>
        It helps to place carry against the two return sources the earlier chapters built. Each answers a different
        question about the same price series:
      </P>
      <Ul>
        <Li>
          <Strong>Trend</Strong> bets on continuation — that a move already underway persists. It needs the price to{" "}
          <em>keep moving</em>; it earns nothing (and bleeds costs) in a flat market.
        </Li>
        <Li>
          <Strong>Mean-reversion</Strong> bets on a stretched price snapping back toward an anchor. It needs the price
          to <em>move back</em>; a market that trends away from the anchor is its nightmare.
        </Li>
        <Li>
          <Strong>Carry</Strong> bets on nothing moving at all. Its return is contractual — a rate gap, a curve slope, a
          funding payment — realised so long as spot behaves. Its nightmare is the violent repricing that arrives
          precisely because so many others are harvesting the same payment.
        </Li>
      </Ul>
      <P>
        The three are close to orthogonal by construction — they condition on different states of the world — which is
        why serious books run all three. But orthogonal in <em>normal times</em> is the operative phrase; the crash
        state is where carry&rsquo;s correlations misbehave, and this chapter keeps returning to it.
      </P>

      <H2>The futures term structure</H2>
      <P>
        A futures curve plots, at one instant, the prices of contracts on the same underlying across delivery dates{" "}
        <MathInline>{"T"}</MathInline>. Its shape has names:
      </P>
      <Ul>
        <Li>
          <Strong>Contango</Strong> — the curve slopes <em>up</em>: deferred contracts cost more than spot. Typical when
          storage is costly and convenience yield is low (gold, calm oil markets, VIX futures most of the time).
        </Li>
        <Li>
          <Strong>Backwardation</Strong> — the curve slopes <em>down</em>: deferred contracts are <em>cheaper</em> than
          spot. Typical when holding the physical asset now is valuable (supply squeezes, high convenience yield).
        </Li>
      </Ul>
      <P>
        The shape is not a forecast of where spot is going — under no-arbitrage it is pinned by the economics of holding
        the underlying between now and delivery, the <Strong>cost of carry</Strong>:
      </P>
      <Math>{"F(T) = S\\,e^{(r + c - y)\\,T},"}</Math>
      <P>
        with financing rate <MathInline>{"r"}</MathInline>, storage cost <MathInline>{"c"}</MathInline>, and convenience
        (or dividend) yield <MathInline>{"y"}</MathInline>. When <MathInline>{"r + c > y"}</MathInline> the curve is in
        contango; when <MathInline>{"y > r + c"}</MathInline> it is backwardated.
      </P>
      <ChartFigure
        name="tut/futures_curve"
        alt="Two futures curves against time to delivery: an upward-sloping contango curve and a downward-sloping backwardated curve, converging to spot at zero"
        caption="The futures term structure. Both curves are anchored at spot (T = 0). Contango slopes up — holding the future means buying dear and rolling down to spot, negative carry. Backwardation slopes down — the future is priced below spot and pulls up toward it, positive carry. The roll yield is the local slope of the curve."
      />
      <Callout kind="tip" title="Derivation — roll yield is the slope of the curve">
        <P>
          Hold a futures contract while <em>nothing happens</em>: spot <MathInline>{"S"}</MathInline>, rates, and the
          curve&rsquo;s shape all stay frozen; only calendar time passes. Your contract&rsquo;s time-to-delivery
          shrinks, so its price slides <em>along</em> the fixed curve toward spot. From the cost-of-carry formula, take
          logs and differentiate with respect to time-to-delivery:
        </P>
        <Math>{"\\ln F(T) = \\ln S + (r + c - y)\\,T \\;\\Longrightarrow\\; \\frac{d \\ln F}{dT} = r + c - y."}</Math>
        <P>
          As the calendar advances, <MathInline>{"T"}</MathInline> <em>decreases</em>, so the log-price of your contract
          changes at the rate
        </P>
        <Math>{"\\text{roll yield} \\;=\\; -\\frac{d \\ln F}{dT} \\;=\\; y - r - c."}</Math>
        <P>
          <Strong>Read it off the picture:</Strong> the roll yield is minus the slope of the (log) futures curve. In
          backwardation the curve slopes down, so rolling <em>up</em> it toward spot earns positive carry; in contango
          you bleed the slope instead. This is the entire mechanical basis of futures carry strategies: rank markets by
          curve slope, be long the backwardated ones and short the contangoed ones — a{" "}
          <A href="/tutorials/factor-investing">cross-sectional sort</A> where the characteristic is printed on the
          curve rather than estimated from history.
        </P>
      </Callout>

      <P>
        Numbers make the slope tangible. VIX futures spend most of their life in steep contango: a front-month
        contract 5% above spot VIX with one month to delivery rolls down at roughly{" "}
        <MathInline>{"5\\%"}</MathInline>/month — a brutal <MathInline>{"\\approx 45\\%"}</MathInline>/yr headwind for
        naive long-vol ETPs, and the entire economic engine of the short-VIX products that compound it in reverse
        (until a vol spike deletes them). Crude oil in a supply squeeze can back-order to{" "}
        <MathInline>{"1\\%"}</MathInline>/month of backwardation — a <MathInline>{"12\\%"}</MathInline>/yr tailwind for
        the long. Same formula, opposite signs, and both printed on the curve before the trade is ever placed.
      </P>

      <H2>FX carry and the peso problem</H2>
      <P>
        The oldest carry trade: borrow a low-yield currency (historically JPY), lend a high-yield one (AUD, BRL, TRY),
        and pocket the rate differential. The position&rsquo;s log return decomposes into the contractual part and the
        price part:
      </P>
      <Math>{"r_{\\text{carry}} \\;=\\; \\underbrace{(i_{\\text{high}} - i_{\\text{low}})\\,\\Delta t}_{\\text{known in advance}} \\;+\\; \\underbrace{\\Delta \\ln S}_{\\text{FX move, unknown}}."}</Math>
      <P>
        Uncovered interest parity says the exchange rate should depreciate to eat exactly the differential —{" "}
        <MathInline>{"\\mathbb{E}[\\Delta \\ln S] = -(i_{\\text{high}} - i_{\\text{low}})\\Delta t"}</MathInline> —
        leaving zero expected return. Empirically it mostly does not — high-yield currencies have historically depreciated <em>less</em> than the differential
        implies, leaving positive average returns. The catch is the shape of those returns: years of small steady gains,
        then a violent unwind in which every crowded carry pair crashes at once (1998, 2008) as funding currencies spike
        and risk positions are cut simultaneously.
      </P>
      <Callout kind="warn" title="The peso problem — averages estimated without the disaster">
        A sample that hasn&rsquo;t yet contained the crash makes carry look like free money: the measured mean is
        biased up and the measured risk biased down, because the rare state that justifies the premium simply
        hasn&rsquo;t been sampled. That is the <em>peso problem</em>, and it is why carry strategies must be judged by
        their tails, not their Sharpe. The right toolkit is{" "}
        <A href="/tutorials/extreme-value-theory">extreme value theory</A>: fit the tail explicitly, and size as if the
        crash year is in the data even when it isn&rsquo;t.
      </Callout>

      <P>
        Once you see the pattern — a visible payment for holding one thing against another — carry appears in every
        asset class, always with the same trade construction and the same skew:
      </P>
      <Table
        head={["Asset class", "The carry", "Where it's printed", "The crash that pays for it"]}
        rows={[
          ["Bonds", "Yield + rolldown along the curve", "The yield curve", "Rate spikes / curve inversion"],
          ["FX", "Interest-rate differential", "Money-market rates", "Funding-currency squeeze (1998, 2008)"],
          ["Commodities", "Roll yield", "Futures curve slope", "Curve flip on a supply shock"],
          ["Equities", "Dividend yield vs financing", "Dividend futures, index basis", "Dividend cuts in recessions"],
          ["Crypto", "Perp funding / futures basis", "Funding prints every 8h", "Liquidation cascades"],
        ]}
      />

      <H2>Crypto carry: funding rates and the basis</H2>
      <P>
        Crypto rebuilt the entire carry complex from scratch. A <Strong>perpetual swap</Strong> has no expiry, so
        exchanges tether it to spot with a <Strong>funding rate</Strong>: every 8 hours, if the perp trades above spot,
        longs pay shorts a fee proportional to the gap (and vice versa). Persistent speculative long demand keeps
        funding positive most of the time — meaning a hedged position (<Strong>short perp, long spot</Strong>) collects
        funding with no directional exposure. The dated-futures version is the <Strong>basis trade</Strong>: buy spot,
        short a future trading above it, and capture the annualised basis{" "}
        <MathInline>{"(F - S)/S \\cdot 1/T"}</MathInline> as the two converge at expiry.
      </P>
      <CodeBlock
        filename="funding_carry.py"
        code={`import edgekit as ek

# realised funding on the BTC perp (Binance, 8-hourly)
fr = ek.data.fetch_funding_rates("BTCUSDT", limit=1000)
ann = fr["rate"].mean() * 3 * 365          # annualised carry
print(f"avg funding: {ann:.1%}/yr")

# cross-sectional carry portfolio: long high-carry, short low-carry
strat = ek.strategy.Carry(top_frac=0.3, rebalance="W")
out = strat.backtest(prices, carry)        # both T×N DataFrames
out["returns"]                             # weekly long-short carry P&L`}
      />
      <ChartFigure
        name="tut/carry_pnl"
        alt="Cumulative P&L of a carry strategy: a long smooth upward grind punctuated by an abrupt deep drawdown, versus the steady line naive annualisation predicts"
        caption="The signature carry equity curve: a smooth grind of collected funding, then a cliff. The strategy is short the crash — its return distribution is negatively skewed, so the mean return arrives with occasional violence. Naive annualisation of the calm stretch (dashed) is exactly the peso-problem estimate."
      />

      <Callout kind="tip" title="Scenario — 8%/yr of funding vs one crash week">
        <P>
          A desk runs the hedged BTC trade: long <MathInline>{"\\$1\\mathrm{M}"}</MathInline> spot, short{" "}
          <MathInline>{"\\$1\\mathrm{M}"}</MathInline> perp. Funding averages <MathInline>{"0.0073\\%"}</MathInline> per
          8-hour interval — about <MathInline>{"8\\%"}</MathInline>/yr — so the position drips in roughly{" "}
          <MathInline>{"\\$219"}</MathInline> a day, <MathInline>{"\\$80{,}000"}</MathInline> a year, with near-zero
          price exposure. For ten months it does exactly that. Then a crash week: BTC drops{" "}
          <MathInline>{"30\\%"}</MathInline> in days. The hedge holds — spot losses offset perp gains — but nothing else
          does: funding flips to <MathInline>{"-0.05\\%"}</MathInline> per interval (you now <em>pay</em>{" "}
          <MathInline>{"\\approx 55\\%"}</MathInline>/yr while unwinding), the exchange holding your short raises
          margin, the spot leg can&rsquo;t be sold fast enough at quoted prices, and basis gaps{" "}
          <MathInline>{"2\\%"}</MathInline> against you as everyone exits the same trade. Realistic all-in damage:{" "}
          <MathInline>{"3\\text{–}5\\%"}</MathInline> of notional — <MathInline>{"\\$30{,}000"}</MathInline> to{" "}
          <MathInline>{"\\$50{,}000"}</MathInline>, i.e. five to eight months of carry, in a week. The 8% was real. So
          was the week. The strategy&rsquo;s true annual return is the grind <em>minus</em> the crash amortised over its
          recurrence time — a number you can only estimate by modelling the tail, not by annualising the calm.
        </P>
      </Callout>

      <H2>Sizing carry with its skew in mind</H2>
      <P>
        Carry&rsquo;s return distribution is the mirror image of trend&rsquo;s: frequent small wins, rare large losses —
        negative skew, fat left tail. Every moment-based shortcut misfires on that shape:
      </P>
      <Table
        head={["Metric", "What it says about carry", "Why it misleads"]}
        rows={[
          ["Sharpe ratio", "Often > 1.5 in calm samples", "Symmetric penalty; blind to unsampled tails"],
          ["Volatility", "Low between crashes", "The risk is a jump, not a wiggle"],
          ["Max drawdown", "Small — until it isn't", "Backward-looking; the defining loss may not have happened yet"],
          ["EVT tail VaR/ES", "Prices the crash explicitly", "The honest basis for sizing (see extreme value theory)"],
        ]}
      />
      <P>
        The practical discipline: size the position off the <em>tail</em>, not the vol. Estimate the crash loss with{" "}
        <Code>ek.risk.evt_var_es</Code> on the strategy&rsquo;s own returns (or a stressed simulation if the sample is
        crash-free), then choose exposure so that loss is survivable under the rules of{" "}
        <A href="/tutorials/position-sizing">position sizing</A>. Diversify across carry <em>families</em> — FX,
        curve, funding — but respect that in a liquidation cascade their correlations converge to one; that is
        precisely when the <A href="/tutorials/copulas-and-dependence">tail dependence</A> you ignored gets priced.
        Kelly on the observed mean and variance of a carry strategy is Kelly on a lie.
      </P>
      <Callout kind="note" title="Trend, mean-reversion, carry — the portfolio logic">
        The three return sources have complementary shapes: trend is long the tails (positive skew, pays in crises),
        carry is short the tails (negative skew, bleeds in crises), mean-reversion sits in between. A book that blends
        them is not just diversifying returns — it is diversifying <em>skew</em>, using trend&rsquo;s crisis convexity
        to finance carry&rsquo;s crash. That is the real argument for holding all three, and it only works if each is
        sized against its own worst week.
      </Callout>

      <P>
        <Strong>Next:</Strong> the option market runs on its own term structure — implied volatility across strikes and
        expiries, and the trades hiding in its shape.{" "}
        <A href="/tutorials/volatility-surface">The volatility surface</A>.
      </P>
    </>
  );
}
