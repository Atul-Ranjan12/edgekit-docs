import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table, Code } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Monitoring a live strategy" };

export default function Page() {
  return (
    <>
      <H1>Monitoring a live strategy</H1>
      <Lead>
        The moment a strategy goes live, every daily P&amp;L print poses the same question: <Strong>is this drawdown
        noise, or death?</Strong> Noise is the tuition every real edge charges; death is an edge that has decayed to
        zero while you keep paying to trade it. The two look identical for months, and the human default — stare at the
        equity curve until you <em>feel</em> sure — is the worst possible detector. This chapter builds the statistical
        machinery for the decision: sequential tests that are valid when checked every day, CUSUM alarms with
        calibrated false-alarm rates, the probabilistic Sharpe as a running health metric, and kill switches designed
        as policy, not panic.
      </Lead>

      <Callout kind="tip" title="Intuition — why this is hard">
        <P>
          A strategy with true expectancy <MathInline>{"+0.1"}</MathInline>R/day and daily noise of 1R spends roughly a
          third of all days losing, has losing <em>months</em> regularly, and will hand you a 5R drawdown somewhere in
          most years — while perfectly healthy. Meanwhile a strategy whose edge has died looks exactly like that,
          slightly worse, for a long time: the daily signal-to-noise is 0.1, so distinguishing{" "}
          <MathInline>{"+0.1"}</MathInline> from <MathInline>{"-0.05"}</MathInline> takes hundreds of observations. You
          cannot wait for certainty — the dead strategy burns money the whole time — and you cannot react to every
          drawdown, or you will kill healthy strategies at exactly their cheapest moments. Monitoring is the discipline
          of pre-committing to the best achievable trade-off between those two errors.
        </P>
      </Callout>

      <H2>Why you can&rsquo;t just re-run the t-test every day</H2>
      <P>
        The tempting procedure — each evening, t-test the live mean against zero, act when{" "}
        <MathInline>{"p < 0.05"}</MathInline> — is statistically broken. The 5% false-alarm guarantee holds for{" "}
        <em>one</em> look at the data. Look every day and you take hundreds of shots at a 5% target; by the law of the
        iterated logarithm a random walk is <em>guaranteed</em> to cross any fixed significance boundary eventually, so
        the daily-peek procedure kills every healthy strategy with probability one — it is the{" "}
        <A href="/tutorials/overfitting-detection">multiple-testing problem</A> smeared across time. The fix is a
        genuinely <Strong>sequential</Strong> test: a statistic designed to be monitored continuously, whose false-alarm
        rate is controlled over the whole monitoring horizon. That theory exists — Wald&rsquo;s SPRT and its
        process-control descendant, the CUSUM.
      </P>

      <H2>CUSUM: the sequential change detector</H2>
      <P>
        Standardise each day&rsquo;s return against the backtest&rsquo;s claim:{" "}
        <MathInline>{"z_t = (r_t - \\mu_{\\text{bt}})/\\sigma_{\\text{bt}}"}</MathInline>. The one-sided (lower) CUSUM
        accumulates evidence of deterioration:
      </P>
      <Math>{"S_t = \\max\\!\\big(0,\\; S_{t-1} + (-z_t) - k\\big), \\qquad \\text{alarm when } S_t > h."}</Math>
      <P>
        Good days push <MathInline>{"S_t"}</MathInline> down (never below zero — the reset is the point); bad days push
        it up by more than the <Strong>allowance</Strong> <MathInline>{"k"}</MathInline>. A healthy strategy&rsquo;s
        statistic keeps draining back to zero; a dead one&rsquo;s climbs at a steady rate until it crosses{" "}
        <MathInline>{"h"}</MathInline>.
      </P>
      <Callout kind="tip" title="Derivation — SPRT intuition, and calibrating k and h">
        <P>
          Wald&rsquo;s sequential probability ratio test tracks the log-likelihood ratio between two hypotheses. For
          Gaussian returns, testing &ldquo;mean shifted down by <MathInline>{"\\delta"}</MathInline>&rdquo; against
          &ldquo;mean as claimed,&rdquo; each day&rsquo;s log-likelihood increment is proportional to{" "}
          <MathInline>{"-z_t - \\delta/2"}</MathInline>. The CUSUM is exactly this running SPRT, restarted at zero
          whenever the evidence favours health (Page, 1954) — which is why it is optimal (Moustakides) for detecting a
          shift of size <MathInline>{"\\delta"}</MathInline> as fast as possible at a given false-alarm rate. The
          recipe:
        </P>
        <Ul>
          <Li>
            <Strong>Set <MathInline>{"k = \\delta/2"}</MathInline></Strong> — half the shift you care to detect, in
            sigma units. Detecting a fall from <MathInline>{"+0.1"}</MathInline>R to <MathInline>{"-0.05"}</MathInline>R
            with 1R daily noise means <MathInline>{"\\delta = 0.15"}</MathInline>, so{" "}
            <MathInline>{"k = 0.075"}</MathInline>.
          </Li>
          <Li>
            <Strong>Set <MathInline>{"h"}</MathInline> from the ARL</Strong> — the average run length to a false alarm
            while healthy. Raising <MathInline>{"h"}</MathInline> buys a longer healthy ARL at the price of slower
            detection: once dead, the statistic drifts up at <MathInline>{"\\delta - k = \\delta/2"}</MathInline> per
            day, so detection delay <MathInline>{"\\approx h/(\\delta - k)"}</MathInline>. Choose the false alarm you
            can live with (one per several years), read off <MathInline>{"h"}</MathInline>, and accept the delay that
            implies. There is no setting with fast detection and no false alarms — only the frontier.
          </Li>
        </Ul>
      </Callout>
      <ChartFigure
        name="tut/cusum_alarm"
        alt="A live equity curve above and its CUSUM statistic below: the statistic rises and drains during a transient drawdown, then climbs steadily through the threshold h after the true edge dies, with the alarm marked"
        caption="CUSUM on a live R stream. A transient (lucky-noise) drawdown lifts the statistic, then recoveries drain it back toward zero. After the true edge dies, there are no recoveries to drain it — the statistic grinds upward at ~delta/2 per day and crosses h. The alarm fires on accumulated evidence, not on a scary week."
      />
      <Callout kind="note" title="Monitor the upside too">
        The same machinery run on <MathInline>{"+z_t"}</MathInline> detects a strategy performing <em>too well</em> —
        which sounds like a nice problem until you remember what it usually means: a risk mis-scaling, a leaked
        position doubling, or a regime handing you beta you did not sign up for. Symmetric surprise deserves symmetric
        investigation; the upper CUSUM is the cheapest bug detector you will ever run.
      </Callout>

      <H2>The probabilistic Sharpe as a monitor</H2>
      <P>
        The CUSUM answers &ldquo;has something changed?&rdquo; The <Strong>probabilistic Sharpe ratio</Strong> answers
        the complementary question: given everything live so far, what is the probability the true Sharpe exceeds a
        benchmark? PSR takes the observed Sharpe and its sampling error — inflated by the skew and fat tails your{" "}
        <A href="/tutorials/performance-metrics">return distribution</A> actually has — and returns{" "}
        <MathInline>{"\\Pr(\\text{SR} > \\text{SR}_{\\text{bench}})"}</MathInline>. Tracked on an expanding window
        (<Code>ek.monitor.psr_monitor</Code>), it is the honest confidence gauge: early on it hovers near 0.5 (you know
        nothing), and it should <em>grind upward</em> as a real edge accumulates evidence. A PSR that stalls below 0.5
        for months is a strategy failing to prove it is better than nothing — softer evidence than a CUSUM alarm, and
        earlier.
      </P>
      <ChartFigure
        name="tut/psr_monitor"
        alt="Expanding-window probabilistic Sharpe ratio through time for a healthy strategy grinding up toward one, and a dying strategy stalling and sliding below one half"
        caption="Expanding PSR as a health gauge. The healthy strategy's probability of a positive true Sharpe grinds upward with evidence; the dying one stalls near a coin-flip and slides. Crossing a pre-set floor is a kill-switch input, not a suggestion."
      />

      <H2>Backtest-vs-live reconciliation</H2>
      <P>
        Alarms detect that live returns are worse than claimed; reconciliation asks <em>where the gap comes from</em>.
        Two complementary audits, run monthly:
      </P>
      <Ul>
        <Li>
          <Strong>Distribution test.</Strong> <Code>ek.monitor.reconcile</Code> runs a Welch t-test between the
          backtest&rsquo;s daily R distribution and the live one. A significant mean gap with similar shapes points at
          costs; a changed shape (fatter left tail, missing right tail) points at fills, regime, or a bug.
        </Li>
        <Li>
          <Strong>Slippage audit.</Strong> Per trade, compare modelled cost against realised implementation shortfall
          from the <A href="/tutorials/optimal-execution">execution chapter</A>. If live slippage runs 2x the model,
          the backtest&rsquo;s edge was measured with the wrong ruler — fix the cost model before blaming the signal.
        </Li>
      </Ul>
      <P>
        This is the live continuation of the paper-trading reconciliation in{" "}
        <A href="/tutorials/backtest-to-live">from backtest to live</A>: divergence is a bug report first and a verdict
        on the edge second. Keep the expectation honest, though — with 60 live days against 1,000 backtest days, the
        Welch test only has power to detect gaps of ~0.35R/day or more; a &ldquo;non-significant&rdquo; result is
        absence of evidence, not evidence the distributions match. The reconciliation earns its keep on the{" "}
        <em>direction and structure</em> of the gap long before the p-value clears.
      </P>

      <H2>Kill switches: policy, not panic</H2>
      <P>
        The final layer is the pre-committed decision rule — written down <em>before</em> going live, when you are
        calm, so that the worst week executes a checklist instead of an argument.{" "}
        <Code>ek.monitor.KillSwitch</Code> bundles the triggers: a maximum drawdown, a PSR floor, and CUSUM parameters;{" "}
        <Code>check(live_r)</Code> returns a verdict and its reasons. The drawdown line belongs to{" "}
        <A href="/tutorials/risk-management">risk management</A> (ruin protection — see also the hard daily-loss rails
        in <A href="/tutorials/prop-firm-capital">prop-firm capital</A>); the PSR and CUSUM lines belong to inference
        (edge-death detection). Both matter, and they fire on different timescales.
      </P>
      <ChartFigure
        name="tut/risk_of_ruin"
        alt="Probability of ruin as a function of risk per trade, rising steeply past a threshold"
        caption="From the risk chapter: ruin probability vs risk. The kill switch's drawdown line is the ruin guard; the CUSUM and PSR lines guard against the slower death of paying costs to trade an edge that no longer exists."
      />

      <H2>Worked scenario — alarm timing when the edge dies</H2>
      <Callout kind="tip" title="Scenario: +0.1R/day backtested; live truth drops to −0.05R/day">
        <P>
          You deploy a strategy whose gauntlet-surviving backtest claims <MathInline>{"\\mu = +0.1"}</MathInline>R/day,{" "}
          <MathInline>{"\\sigma = 1"}</MathInline>R. You care about the shift to{" "}
          <MathInline>{"-0.05"}</MathInline>R/day — a dead edge still paying costs — so{" "}
          <MathInline>{"\\delta = 0.15"}</MathInline>, <MathInline>{"k = 0.075"}</MathInline>, and you pick{" "}
          <MathInline>{"h = 6"}</MathInline> for a healthy ARL in the thousands of days (a false alarm perhaps once a
          decade). Two futures:
        </P>
        <Ul>
          <Li>
            <Strong>The edge is dead from day one.</Strong> The statistic climbs at{" "}
            <MathInline>{"\\delta - k = 0.075"}</MathInline>/day on average and crosses{" "}
            <MathInline>{"h = 6"}</MathInline> after roughly <MathInline>{"6/0.075 \\approx 80"}</MathInline> trading
            days — about four months. Painful, but compare the alternative: a fixed-sample t-test would need{" "}
            <MathInline>{"n \\approx (2.8/0.15)^2 \\approx 350"}</MathInline> days for comparable error rates, and the
            daily-peek version would have destroyed its own error control entirely.
          </Li>
          <Li>
            <Strong>Healthy, but a lucky-noise drawdown.</Strong> The strategy hits a 5R drawdown over six weeks —
            frightening, but its bad days are interleaved with recoveries, and each good day drains{" "}
            <MathInline>{"S_t"}</MathInline>. The statistic peaks around 3-4 and subsides without crossing 6. The CUSUM
            held your hand through exactly the episode where an unaided human pulls the plug at the bottom.
          </Li>
        </Ul>
        <P>
          The 80-day delay is not a flaw — it is the price, set by signal-to-noise, of not being fooled by six-week
          drawdowns. The only dials that shorten it honestly are a bigger <MathInline>{"\\delta"}</MathInline> you are
          willing to tolerate, or more independent bets per day.
        </P>
      </Callout>
      <CodeBlock
        filename="monitor.py"
        code={`import edgekit as ek

# live_r: Series of live daily R; bt_r: the backtest's daily R stream
# 1. sequential change detection (standardised internally against the stream's claim)
cu = ek.monitor.cusum(live_r, k=0.075, h=6.0)
print(f"S_t = {cu['stat'].iloc[-1]:.2f}, alarms at: {cu['alarms']}")

# 2. expanding probabilistic Sharpe — the confidence gauge
psr = ek.monitor.psr_monitor(live_r, sr_benchmark=0.0, min_obs=20)

# 3. monthly reconciliation: is live drawn from the backtest's distribution?
rec = ek.monitor.reconcile(bt_r, live_r)
print(f"mean gap {rec['mean_gap']:+.3f}R/day (t={rec['t_stat']:.2f}, p={rec['p_value']:.3f})")

# 4. the pre-committed policy, checked daily
ks = ek.monitor.KillSwitch(max_dd=0.10, psr_floor=0.05, cusum_h=6.0, cusum_k=0.075)
verdict = ks.check(live_r)
if verdict["kill"]:
    print("FLATTEN:", ", ".join(verdict["reasons"]))`}
      />
      <Table
        head={["Monitor", "Detects", "Timescale", "On trigger"]}
        rows={[
          ["Daily-loss / max-DD rail", "Ruin risk, fat-tail day", "Immediate", "Flatten now, review later"],
          ["CUSUM alarm", "Sustained mean shift (edge death)", "Weeks-months", "Halve size, start review"],
          ["PSR floor", "Failure to accumulate evidence", "Months", "Probation: no size increases"],
          ["Reconciliation gap", "Cost model / fill / bug divergence", "Monthly audit", "Fix pipeline before judging edge"],
        ]}
      />
      <Callout kind="warn" title="Write the rules before you need them">
        Every threshold above must be chosen before the first live trade, while you have no position and no P&amp;L to
        rationalise. A kill switch designed mid-drawdown is not a policy — it is panic with parameters. And the
        symmetric failure is real too: overriding a fired alarm (&ldquo;it&rsquo;s about to turn&rdquo;) converts a
        bounded loss into an unbounded one. The rule you will not follow is worse than no rule, because it spends your
        discipline budget pretending.
      </Callout>

      <P>
        <Strong>Next:</Strong> monitoring is the last feedback loop in the deployment pipeline — revisit{" "}
        <A href="/tutorials/backtest-to-live">from backtest to live</A> to see where these monitors slot into the full
        haircut-paper-deploy sequence, then take the whole course end-to-end in the{" "}
        <A href="/tutorials/capstone">capstone</A>.
      </P>
    </>
  );
}
