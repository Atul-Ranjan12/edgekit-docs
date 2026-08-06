import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, A, Strong, Callout, Table, Code } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Optimal execution" };

export default function Page() {
  return (
    <>
      <H1>Optimal execution</H1>
      <Lead>
        <A href="/tutorials/execution-and-tca">Execution &amp; TCA</A> established that trading costs money and that the
        cost grows with size. This chapter asks the next question: given that you <em>must</em> trade a large order, how
        should you spread it over time? Trade fast and you pay impact; trade slow and the price can run away from you.
        Almgren and Chriss turned that dilemma into a solvable optimisation — minimise expected cost plus a risk-aversion
        penalty on its variance — and the answer is a family of trajectories with TWAP at one end, immediacy at the
        other, and an <Strong>efficient frontier of execution</Strong> in between.
      </Lead>

      <Callout kind="tip" title="Intuition — the dealer&rsquo;s dilemma">
        <P>
          You hold a position you no longer want — say a million shares to sell. Dump it in one print and you crush the
          bid: the market charges you dearly for demanding all its liquidity at once. Drip it out over a week and each
          slice is nearly free — but for five days you are exposed to every headline, and the price may be 3% lower
          before you finish. Impact is the cost of <em>certainty</em>; timing risk is the cost of <em>patience</em>.
          Neither is avoidable, and the exchange rate between them depends on how much you fear an uncertain outcome.
          That fear has a name — risk aversion — and once you write it down as a number, the best schedule stops being a
          matter of taste and becomes a calculus problem with a closed-form answer.
        </P>
      </Callout>

      <H2>Temporary vs permanent impact</H2>
      <P>
        From <A href="/tutorials/market-microstructure">microstructure</A>: your order moves the price in two ways.{" "}
        <Strong>Temporary impact</Strong> is the concession for immediacy — you walk the book, depth refills, the price
        snaps back. It depends on the <em>rate</em> you trade at: in the Almgren-Chriss model, selling at speed{" "}
        <MathInline>{"v"}</MathInline> costs an extra <MathInline>{"\\eta\\,v"}</MathInline> per share.{" "}
        <Strong>Permanent impact</Strong> is the information your flow reveals — the mid shifts and stays shifted. It
        depends on <em>total</em> quantity, not speed, which is why (in the linear model) you cannot schedule your way
        out of it: only the temporary part and the timing risk are up for optimisation.
      </P>
      <ChartFigure
        name="tut/price_impact"
        alt="Market impact plotted against order size as a fraction of daily volume, a concave square-root curve rising steeply for small sizes then flattening"
        caption="Impact vs participation, from the execution chapter. The concave shape is why slicing helps: many small slices ride the cheap, steep-discount part of the curve instead of paying the full-size price at once."
      />

      <H2>The square-root law</H2>
      <P>
        Before optimising, calibrate. The most robust empirical fact about impact — measured across equities, futures,
        FX, and crypto, across decades and venues — is that the total cost of executing a quantity{" "}
        <MathInline>{"Q"}</MathInline> against average daily volume <MathInline>{"V"}</MathInline> scales as
      </P>
      <Math>{"\\text{impact} \\approx c\\,\\sigma_{\\text{daily}}\\,\\sqrt{\\frac{Q}{V}}, \\qquad c \\approx 0.5\\text{–}1.0"}</Math>
      <P>
        with <MathInline>{"\\sigma_{\\text{daily}}"}</MathInline> the daily volatility. The remarkable part is the
        universality: the same exponent, close to <MathInline>{"1/2"}</MathInline>, shows up in markets that share
        nothing but the auction mechanism. It is <em>not</em> what naive linear reasoning predicts — doubling size less
        than doubles cost — and that concavity is precisely what makes scheduling worthwhile. The law prices the{" "}
        <em>whole</em> order; the Almgren-Chriss machinery below decides how to spend that budget through time.
      </P>
      <ChartFigure
        name="tut/impact_sqrt"
        alt="Empirical impact measurements against participation rate on log-log axes, collapsing onto a line of slope one half"
        caption="The square-root law. Measured impact against participation Q/V follows a slope-1/2 power law across instruments — one of the few empirical regularities in trading robust enough to build a cost model on."
      />

      <H2>The Almgren-Chriss problem</H2>
      <P>
        Hold <MathInline>{"x_0"}</MathInline> shares to liquidate over horizon <MathInline>{"T"}</MathInline>, split into{" "}
        <MathInline>{"n"}</MathInline> intervals. A <Strong>trajectory</Strong>{" "}
        <MathInline>{"x_0, x_1, \\dots, x_n = 0"}</MathInline> is a plan for how much remains at each step. Every
        trajectory has an expected cost <MathInline>{"\\mathbb{E}[C]"}</MathInline> (impact — higher when you trade
        fast) and a variance <MathInline>{"\\operatorname{Var}[C]"}</MathInline> (timing risk — higher when inventory
        lingers). Almgren-Chriss picks the trajectory minimising
      </P>
      <Math>{"\\min_{x_1,\\dots,x_{n-1}} \\; \\mathbb{E}[C] + \\lambda\\,\\operatorname{Var}[C]"}</Math>
      <P>
        where <MathInline>{"\\lambda \\ge 0"}</MathInline> is your risk aversion — the same mean-variance logic as{" "}
        <A href="/tutorials/portfolio-construction">portfolio construction</A>, applied to a single order.
      </P>
      <Callout kind="tip" title="Derivation — from mean-variance to the sinh trajectory">
        <P>
          With linear temporary impact <MathInline>{"\\eta"}</MathInline>, trading{" "}
          <MathInline>{"v_j = x_{j-1} - x_j"}</MathInline> shares in interval <MathInline>{"j"}</MathInline> of length{" "}
          <MathInline>{"\\tau"}</MathInline> costs <MathInline>{"\\eta v_j^2/\\tau"}</MathInline>; holding{" "}
          <MathInline>{"x_j"}</MathInline> shares through an interval contributes{" "}
          <MathInline>{"\\sigma^2 \\tau\\, x_j^2"}</MathInline> to the variance. The objective is
        </P>
        <Math>{"\\sum_j \\frac{\\eta\\,v_j^2}{\\tau} \\;+\\; \\lambda\\,\\sigma^2 \\tau \\sum_j x_j^2."}</Math>
        <P>
          In the continuous limit this is a calculus-of-variations problem; the Euler-Lagrange equation is{" "}
          <MathInline>{"\\ddot{x} = \\kappa^2 x"}</MathInline> with
        </P>
        <Math>{"\\kappa = \\sqrt{\\frac{\\lambda\\,\\sigma^2}{\\eta}}"}</Math>
        <P>
          — impatience rises with risk aversion and volatility, falls with impact cost. With boundary conditions{" "}
          <MathInline>{"x(0) = x_0"}</MathInline>, <MathInline>{"x(T) = 0"}</MathInline>, the solution is the hyperbolic
          sine trajectory:
        </P>
        <Math>{"x(t) = x_0\\,\\frac{\\sinh\\!\\big(\\kappa\\,(T - t)\\big)}{\\sinh(\\kappa T)}."}</Math>
        <P>
          <Strong>Read the limits.</Strong> As <MathInline>{"\\lambda \\to 0"}</MathInline> (indifferent to risk),{" "}
          <MathInline>{"\\kappa \\to 0"}</MathInline> and <MathInline>{"x(t) \\to x_0(1 - t/T)"}</MathInline> — a
          straight line, which is exactly <Strong>TWAP</Strong>: pure impact-minimisation ignores timing risk. As{" "}
          <MathInline>{"\\lambda \\to \\infty"}</MathInline>, <MathInline>{"\\kappa T"}</MathInline> blows up and the
          trajectory collapses toward immediate liquidation — dump everything, pay the impact, sleep at night. Every
          real schedule lives between those poles, and <MathInline>{"\\kappa T"}</MathInline> is the single
          dimensionless number that says where.
        </P>
      </Callout>

      <H2>The efficient frontier of execution</H2>
      <P>
        Sweep <MathInline>{"\\lambda"}</MathInline> from zero upward and each optimal trajectory traces one point in the
        (variance, expected cost) plane. The result is an <Strong>efficient frontier</Strong>: no schedule exists below
        it, and every schedule above it is dominated — same risk, more cost. TWAP sits at the frontier&rsquo;s
        minimum-cost, maximum-variance end; instant liquidation at the opposite corner. <Strong>VWAP</Strong> is a
        practical refinement of the TWAP end: it spends the same schedule in <em>volume time</em> rather than clock
        time, concentrating slices when the market is busy so instantaneous participation stays constant. Choosing an
        execution algo without choosing <MathInline>{"\\lambda"}</MathInline> is choosing a frontier point at random.
      </P>
      <ChartFigure
        name="tut/almgren_frontier"
        alt="The Almgren-Chriss efficient frontier: expected execution cost against cost variance, a convex curve with TWAP at the low-cost high-variance end and rapid liquidation at the high-cost low-variance end"
        caption="The efficient frontier of execution. Each point is the optimal trajectory for one risk aversion. TWAP (lower right) minimises expected impact but leaves inventory exposed longest; front-loaded schedules (upper left) buy certainty with impact."
      />

      <H2>Implementation shortfall, decomposed</H2>
      <P>
        Perold&rsquo;s <Strong>implementation shortfall</Strong> is the scorecard: the gap between the paper portfolio
        (filled at the decision price, free) and the real one. It decomposes along the timeline of the order:
      </P>
      <Math>{"\\text{IS} = \\underbrace{(P_{\\text{arrival}} - P_{\\text{decision}})}_{\\text{delay cost}} \\;+\\; \\underbrace{(\\bar{P}_{\\text{fill}} - P_{\\text{arrival}})}_{\\text{execution cost}} \\;+\\; \\text{opportunity cost}"}</Math>
      <P>
        (signs flip for a sell). <Strong>Delay</Strong> is what the price did between deciding and reaching the market —
        a process problem. <Strong>Execution</Strong> is spread plus impact against arrival — the part the AC schedule
        manages. <Strong>Opportunity</Strong> is the drift on anything you never filled. Decomposing tells you{" "}
        <em>which</em> part of your pipeline leaks; a single blended number does not.
      </P>
      <Callout kind="note" title="Which piece belongs to whom">
        The decomposition assigns blame. Persistent delay cost means your signal-to-order pipeline is slow — an
        engineering fix, not a trading one. Execution cost above the square-root-law estimate means the schedule or the
        venue is wrong. Chronic opportunity cost means you are systematically too passive on the orders that matter
        most — which, since your orders correlate with your signal, is adverse selection against yourself. Averaging
        the three into one number hides all three diagnoses; this is why <Code>implementation_shortfall</Code> returns
        the split, not just the total.
      </Callout>

      <P>
        A useful discipline: before any large order, write down the three numbers you <em>expect</em> — square-root-law
        impact for the size, the AC split of that budget for your <MathInline>{"\\lambda"}</MathInline>, and zero delay.
        After the fill, the realised decomposition against those expectations is the fastest error signal your
        execution process gets, and feeding it back is what keeps the cost model honest for the{" "}
        <A href="/tutorials/backtest-to-live">backtest-to-live</A> reconciliation later.
      </P>

      <H2>Worked scenario — selling 5% of ADV</H2>
      <Callout kind="tip" title="Scenario: 1m shares of a $40 stock, one day to do it">
        <P>
          You must sell <MathInline>{"Q = 1{,}000{,}000"}</MathInline> shares of a $40 stock with ADV{" "}
          <MathInline>{"V = 20"}</MathInline>m shares and daily volatility{" "}
          <MathInline>{"\\sigma = 2\\%"}</MathInline> — a 5%-of-ADV order. First, the budget from the square-root law
          with <MathInline>{"c = 1"}</MathInline>:
        </P>
        <Math>{"\\text{impact} \\approx 1.0 \\times 0.02 \\times \\sqrt{0.05} \\approx 0.0045 \\;\\approx\\; 45\\ \\text{bps}"}</Math>
        <P>
          — about 18 cents a share, <MathInline>{"\\$179{,}000"}</MathInline> on the $40m notional. That is the
          full-order price; the schedule decides the impact/risk split. Timing risk of holding the position all day is{" "}
          <MathInline>{"\\sigma \\times \\$40\\text{m} = \\$800{,}000"}</MathInline> of one-day standard deviation —
          more than four times the impact budget, which is why pure TWAP feels reckless here. With a moderate risk
          aversion giving <MathInline>{"\\kappa T \\approx 2"}</MathInline>, the AC schedule sells roughly half the
          order in the first third of the day: expected cost rises perhaps 20% above the TWAP minimum, but the standard
          deviation of the outcome falls by nearly half. On the frontier plot, that is the region where the curve is
          steep — cheap variance reduction. Whether you take it is exactly what <MathInline>{"\\lambda"}</MathInline>{" "}
          encodes.
        </P>
      </Callout>
      <CodeBlock
        filename="ac_schedule.py"
        code={`import numpy as np
import edgekit as ek

# --- budget: square-root law, selling 5% of ADV ---
frac = ek.execution.sqrt_impact(q=1_000_000, adv=20_000_000, sigma_daily=0.02, c=1.0)
print(f"sqrt-law impact ~ {frac*1e4:.0f} bps")            # ~45 bps

# --- Almgren-Chriss over one day, 26 x 15-minute slices ---
ac = ek.execution.almgren_chriss(
    x0=1_000_000, t=1.0, n=26,
    sigma=0.80,          # $/share/day  (2% of $40)
    eta=2.5e-6,          # temporary-impact coefficient
    lam=2e-6,            # risk aversion
)
print(f"kappa={ac.kappa:.2f}  E[cost]=\${ac.expected_cost:,.0f}  sd=\${np.sqrt(ac.cost_variance):,.0f}")
slices = -np.diff(ac.trajectory)                           # shares per interval (front-loaded)

# --- the two benchmark limits ---
twap = ek.execution.twap_schedule(qty=1_000_000, n=26)     # equal slices
vwap = ek.execution.vwap_schedule(qty=1_000_000, volume_profile=intraday_volume)  # U-shaped`}
      />
      <CodeBlock
        filename="shortfall.py"
        code={`# score the realised execution against the decision price
res = ek.execution.implementation_shortfall(
    decision_price=40.00,
    fill_prices=fills["price"],   # per-slice average fills
    fill_qtys=fills["qty"],
    side=-1,                      # selling
    arrival_price=39.96,          # mid when the order reached the market
)
print(f"total {res['total_bps']:.1f} bps = delay {res['delay_bps']:.1f} + execution {res['execution_bps']:.1f}")
print(f"avg fill {res['avg_fill']:.4f}")`}
      />

      <H2>What the model assumes</H2>
      <Table
        head={["Almgren-Chriss assumes", "Reality", "Consequence"]}
        rows={[
          ["Linear temporary impact η·v", "Impact is concave (square-root) in rate", "AC over-penalises large slices; real optima front-load less"],
          ["Known, constant σ and η", "Both spike exactly when you must trade", "Recalibrate intraday; treat κ as a dial, not a constant"],
          ["Arithmetic random-walk price", "Drift, momentum, and news mid-order", "Adverse drift argues for faster schedules than λ alone implies"],
          ["No one reacts to your flow", "Predators detect predictable schedules", "Randomise slice timing; avoid clockwork TWAP footprints"],
        ]}
      />
      <Callout kind="warn" title="The schedule is optimal only inside its model">
        The sinh trajectory is exact under linear impact and Gaussian noise — and the world is neither. Treat AC the way
        you treat <A href="/tutorials/optimization-and-portfolios">mean-variance optimisation</A>: not as truth but as a
        disciplined way to turn beliefs (<Code>sigma</Code>, <Code>eta</Code>, <Code>lam</Code>) into a defensible
        schedule, stress-tested like any other model. The empirical square-root law is the reality check the linear
        model must be calibrated against.
      </Callout>

      <P>
        Everything above assumed you <em>know</em> the spread, the impact coefficient, the toxicity of the flow around
        you. From bar data alone, those quantities are invisible — but they can be estimated.
      </P>
      <P>
        <Strong>Next:</Strong> <A href="/tutorials/microstructure-estimators">Microstructure estimators</A> — Roll,
        Corwin-Schultz, Amihud, Kyle&rsquo;s lambda, and VPIN: measuring spread, illiquidity, and flow toxicity from
        nothing but OHLCV.
      </P>
    </>
  );
}
