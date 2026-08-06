import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/CodeBlock";
import { ChartFigure } from "@/components/ChartFigure";
import { H1, H2, H3, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";

export const metadata: Metadata = { title: "edgekit.monitor" };

export default function MonitorPage() {
  return (
    <>
      <H1>edgekit.monitor</H1>
      <Lead>
        Live monitoring — the rules you set <em>before</em> you go live, so that the decision to
        stop trading is made by yesterday&rsquo;s calm self instead of tonight&rsquo;s drawn-down
        one. CUSUM change detection, an expanding probabilistic Sharpe, backtest-vs-live
        reconciliation, and a <Code>KillSwitch</Code> that composes them into one yes/no.
      </Lead>

      <P>
        <Strong>What&apos;s inside.</Strong> <Code>cusum</Code> watches the live return stream and
        alarms when its mean has credibly dropped; <Code>psr_monitor</Code> tracks the expanding
        probability that the live Sharpe is really above your benchmark;{" "}
        <Code>reconcile</Code> tests whether live returns are statistically the same animal as the
        backtest; and <Code>KillSwitch</Code> bundles drawdown, PSR and CUSUM limits into a single{" "}
        <Code>.check()</Code> you run after every session.
      </P>

      <Callout kind="warn" title="Write the rules down before the first live trade">
        <P>
          Every threshold below — <Code>h</Code>, <Code>psr_floor</Code>, <Code>max_dd</Code> — is
          a decision about when you stop, and the only time you can make it honestly is before you
          have a P&amp;L to rationalise. Mid-drawdown, every trader discovers a reason the rule
          does not apply this time. Freeze a <Code>KillSwitch</Code> config alongside the strategy,
          and treat &ldquo;kill&rdquo; as an action, not the opening bid of a negotiation.
        </P>
      </Callout>

      <H2>Change detection</H2>

      <H3>cusum</H3>
      <P>
        A one-sided lower CUSUM on standardised returns — the sequential test for &ldquo;has the
        mean dropped?&rdquo;. Returns are z-scored, and the statistic accumulates evidence of
        underperformance: <Code>S_t = max(0, S_(t-1) + (-z_t - k))</Code>. The drift{" "}
        <Code>k</Code> is the dead-band (deviations smaller than <Code>k</Code> sigmas are
        ignored), and an alarm fires when <Code>S_t &gt; h</Code>. Because the statistic resets at
        zero while the edge is intact, it reacts to a genuine break in a way a rolling Sharpe —
        which drags a window of stale history — cannot.
      </P>
      <CodeBlock code={`cusum(r, k: float = 0.5, h: float = 4.0) -> dict`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">r</Code>, "Series or array", "—", "Live per-period returns (or trade R's)."],
          [<Code key="b">k</Code>, "float", "0.5", "Drift allowance in sigmas — the slack before evidence accrues."],
          [<Code key="c">h</Code>, "float", "4.0", "Alarm threshold; higher = fewer, later, surer alarms."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>dict</Code> with <Code>&quot;stat&quot;</Code> (the CUSUM
        statistic as a <Code>pd.Series</Code>) and <Code>&quot;alarms&quot;</Code> (the list of
        index labels where it crossed <Code>h</Code>).
      </P>
      <CodeBlock code={`import edgekit as ek
out = ek.monitor.cusum(live_r, k=0.5, h=4.0)
if out["alarms"]:
    print("mean shift detected at", out["alarms"][0])`} />
      <ChartFigure
        name="tut/cusum_alarm"
        alt="CUSUM alarm chart"
        caption="The CUSUM statistic idling near zero while the edge lives, then ramping to the alarm line after the break."
      />

      <H2>Performance tracking</H2>

      <H3>psr_monitor</H3>
      <P>
        The expanding probabilistic Sharpe ratio: after each new observation, the probability that
        the true Sharpe exceeds <Code>sr_benchmark</Code>, with the skew/kurtosis correction of
        Bailey &amp; López de Prado. Early values are noisy by nature (hence{" "}
        <Code>min_obs</Code>); what matters is the trend. A healthy strategy&rsquo;s PSR grinds
        upward as evidence accumulates; a dead one&rsquo;s decays toward zero — smoothly, and
        usually earlier than the equity curve makes it obvious.
      </P>
      <CodeBlock code={`psr_monitor(r, sr_benchmark: float = 0.0, min_obs: int = 20) -> pd.Series`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">r</Code>, "Series or array", "—", "Live per-period returns."],
          [<Code key="b">sr_benchmark</Code>, "float", "0.0", "The Sharpe you must beat (0 = “any edge at all”)."],
          [<Code key="c">min_obs</Code>, "int", "20", "Observations before the first value (earlier is NaN)."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>pd.Series</Code> in <Code>[0, 1]</Code> — the expanding
        P(true Sharpe &gt; benchmark), indexed like the input.
      </P>
      <CodeBlock code={`psr = ek.monitor.psr_monitor(live_r, sr_benchmark=0.0)
psr.iloc[-1]          # today's confidence the edge is real
psr.diff().tail(21)   # a month of steady decay is a warning before any threshold`} />
      <ChartFigure
        name="tut/psr_monitor"
        alt="PSR monitor chart"
        caption="Expanding PSR for a living edge vs a dead one — the divergence shows up before the drawdown does."
      />

      <H3>reconcile</H3>
      <P>
        The backtest-vs-live gap, tested properly: a Welch two-sample t-test (unequal variances)
        on the mean return of the backtest stream against the live stream. Live trading always
        underperforms the backtest a little — slippage, latency, the odd missed fill. This tells
        you whether the gap is that, or something structural: a p-value below 0.05 with a negative{" "}
        <Code>mean_gap</Code> means live is <em>not</em> the strategy you simulated, and the
        difference is bigger than costs explain.
      </P>
      <CodeBlock code={`reconcile(backtest_r, live_r) -> dict`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">backtest_r</Code>, "Series or array", "—", "Backtest per-period returns (or R's)."],
          [<Code key="b">live_r</Code>, "Series or array", "—", "Live per-period returns, same units."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>dict</Code> with <Code>&quot;mean_gap&quot;</Code> (live
        mean minus backtest mean), <Code>&quot;t_stat&quot;</Code> and{" "}
        <Code>&quot;p_value&quot;</Code>.
      </P>
      <CodeBlock code={`rec = ek.monitor.reconcile(bt_daily_r, live_daily_r)
print(f"gap {rec['mean_gap']:+.4f}/day  t {rec['t_stat']:+.2f}  p {rec['p_value']:.3f}")
# p < 0.05 with a negative gap: stop and find the leak (costs? fills? regime?)`} />

      <H2>The kill switch</H2>

      <H3>KillSwitch</H3>
      <P>
        The three monitors composed into one pre-committed decision rule. Configure it once, run{" "}
        <Code>.check(live_r)</Code> after every session, and act on <Code>kill</Code>. It trips on
        any of: drawdown beyond <Code>max_dd</Code>, expanding PSR below <Code>psr_floor</Code>,
        or a CUSUM alarm at (<Code>cusum_k</Code>, <Code>cusum_h</Code>). The reasons list tells
        you <em>which</em> tripwire fired — a drawdown breach with healthy PSR reads very
        differently from all three at once.
      </P>
      <CodeBlock code={`@dataclass
class KillSwitch:
    max_dd: float = 0.10      # maximum tolerated drawdown (fraction)
    psr_floor: float = 0.05   # minimum expanding PSR
    cusum_h: float = 5.0      # CUSUM alarm threshold
    cusum_k: float = 0.5      # CUSUM drift allowance

    def check(self, live_r) -> dict`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">max_dd</Code>, "float", "0.10", "Kill if the live equity drawdown exceeds this fraction."],
          [<Code key="b">psr_floor</Code>, "float", "0.05", "Kill if expanding PSR drops below this."],
          [<Code key="c">cusum_h</Code>, "float", "5.0", "Kill on a CUSUM alarm at this threshold."],
          [<Code key="d">cusum_k</Code>, "float", "0.5", "Drift allowance passed to the CUSUM."],
        ]}
      />
      <P>
        <Strong>Returns (from <Code>.check</Code>):</Strong> a <Code>dict</Code> with{" "}
        <Code>&quot;kill&quot;</Code> (bool), <Code>&quot;reasons&quot;</Code> (which limits
        tripped), and the current <Code>&quot;dd&quot;</Code> and <Code>&quot;psr&quot;</Code>{" "}
        readings.
      </P>
      <CodeBlock code={`ks = ek.monitor.KillSwitch(max_dd=0.10, psr_floor=0.05)   # frozen BEFORE go-live

# end of every session:
verdict = ks.check(live_r)
if verdict["kill"]:
    flatten_all_positions()
    print("KILLED:", verdict["reasons"], f"dd={verdict['dd']:.1%} psr={verdict['psr']:.2f}")`} />

      <Callout kind="note" title="A kill is a pause, not a funeral">
        <P>
          Tripping the switch means the strategy stops trading — it does not mean the idea is
          disproven. Take the stream back offline, <Code>reconcile</Code> live against backtest,
          re-run the <A href="/docs/concepts/gauntlet">gauntlet</A> on data that now includes the
          bad stretch, and only relaunch if it still passes. Restarting because the last week
          looked better is how kill switches become decoration.
        </P>
      </Callout>

      <H2>See also</H2>
      <Ul>
        <Li><A href="/tutorials/live-monitoring">Live monitoring</A> — the chapter behind this module.</Li>
        <Li><A href="/tutorials/backtest-to-live">Backtest to live</A> — the transition these tools police.</Li>
        <Li><A href="/docs/api/metrics">edgekit.metrics</A> — <Code>probabilistic_sharpe</Code>, the single-shot version of the PSR.</Li>
        <Li><A href="/docs/api/validation">edgekit.validation</A> — the pre-live counterpart: prove it before you monitor it.</Li>
      </Ul>
    </>
  );
}
