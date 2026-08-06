import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";

export const metadata: Metadata = { title: "An honest event study" };

export default function EventStudyGuidePage() {
  return (
    <>
      <H1>An honest event study</H1>
      <Lead>
        &ldquo;The stock rallies after X&rdquo; is the easiest claim in finance to manufacture and
        the hardest to make stick. This guide builds an event study that could survive a referee:
        events defined by a mechanical rule, abnormal returns via{" "}
        <Code>ek.factors.event_study</Code>, a bootstrap null band from pseudo-events, and a
        multiple-testing correction for every definition you tried along the way.
      </Lead>

      <Callout kind="note" title="The two ways event studies lie">
        First: <Strong>event selection</Strong>. If a human picked the event dates — or picked the
        rule after eyeballing the chart — the study is measuring hindsight. Second:{" "}
        <Strong>a missing null</Strong>. Any average of returns over any set of dates produces a
        wiggly CAR curve; without knowing what <em>random</em> dates produce on the same series,
        the wiggle means nothing. This guide closes both holes, in that order.
      </Callout>

      <H2>Step 1 — define events mechanically</H2>
      <P>
        The rule must be writable <em>before</em> looking at outcomes, and computable from data
        available at the event time. Here: volatility shocks in a single name, detected by the{" "}
        <A href="/docs/api/timeseries">CUSUM filter</A> on standardised return moves — a
        symmetric, parameter-light way to say &ldquo;something happened&rdquo; without a human in
        the loop. (Scheduled events — earnings dates, index rebalances — are even better, because
        the calendar defines them for you.)
      </P>
      <CodeBlock
        filename="event_study.py"
        code={`import numpy as np
import pandas as pd
import edgekit as ek
from edgekit.core import bootstrap_rng

bars = ek.data.fetch("stooq", "aapl.us", interval="d", start="2012-01-01")
r = bars["close"].pct_change().dropna()

events = ek.timeseries.cusum_breaks(r, threshold=5.0)   # 5-sigma cumulative moves
print(f"{len(events)} events over {len(r)} bars")
# 23 events -> roughly two per year: rare enough to mean something`}
      />
      <P>
        <Code>threshold</Code> is your one honest degree of freedom, and it is spent <em>now</em>.
        Decide it here, write it down, and if you later try other values, that is a fact the
        correction in step 4 must know about.
      </P>

      <Callout kind="warn" title="Causality: the event date must not know the outcome">
        Whatever the rule, check it only reads data up to the event bar. A detector that uses the
        full sample to standardise (a global mean or vol) leaks the future into every event date —
        and post-event returns measured from leaked dates are the subtlest form of look-ahead. If
        you will trade the effect, the estimation window must also end <em>before</em> day 0, which
        is exactly how <Code>event_study</Code> positions it.
      </Callout>

      <H2>Step 2 — the event study itself</H2>
      <P>
        <A href="/docs/api/factors">event_study</A> aligns a window of returns around every event,
        subtracts each event&rsquo;s own estimation-window mean (the &ldquo;normal&rdquo; return —
        so a stock that drifts up 10 bps a day does not fake an event effect), and averages across
        events into the AAR and its cumulative sum, the CAR.
      </P>
      <CodeBlock
        code={`res = ek.factors.event_study(r, events, window=(-5, 10), estimation=60)

print(f"n_events {res['n_events']}   CAR({res['car'].index[-1]:+d}) "
      f"{res['car'].iloc[-1]:+.2%}   t_car {res['t_car']:+.2f}")
# n_events 23   CAR(+10) +1.84%   t_car +2.31
res["aar"]   # average abnormal return by relative day (-5..+10)
res["car"]   # its cumulative sum — the headline curve`}
      />
      <Table
        head={["Output", "Meaning"]}
        rows={[
          [<Code key="a">aar</Code>, "Average abnormal return at each relative day, market-adjusted by the estimation window."],
          [<Code key="b">car</Code>, "Cumulative AAR across the window — the curve everyone plots."],
          [<Code key="c">t_car</Code>, "t-statistic of the final CAR across events — assumes independent, well-behaved events."],
          [<Code key="d">n_events</Code>, "Events actually used (those with full windows). Below ~15, stop here."],
        ]}
      />
      <P>
        A CAR of +1.8% with <Code>t_car = 2.3</Code> <em>looks</em> done. It is not. The t-stat
        leans on assumptions your data laughs at — independent events, homogeneous variance — and
        it knows nothing about how many rules you tried. Two more gates.
      </P>

      <H2>Step 3 — the bootstrap null band</H2>
      <P>
        The cleanest null for &ldquo;do these dates matter?&rdquo; is <em>other dates</em>: draw
        the same number of pseudo-event dates at random from the same eligible range, run the
        identical <Code>event_study</Code>, and repeat until you have the distribution of CAR
        curves that pure chance produces on this series — same fat tails, same vol clustering,
        same drift. The real CAR earns belief only where it exits that band.
      </P>
      <CodeBlock
        code={`rng = bootstrap_rng()
eligible = r.index[60:-10]                     # room for estimation + window
n_boot = 1000

null_cars = np.empty((n_boot, len(res["car"])))
for b in range(n_boot):
    pseudo = list(rng.choice(eligible, size=res["n_events"], replace=False))
    null_cars[b] = ek.factors.event_study(
        r, pseudo, window=(-5, 10), estimation=60)["car"].to_numpy()

lo, hi = np.percentile(null_cars, [2.5, 97.5], axis=0)   # pointwise 95% band
outside = res["car"].to_numpy() > hi                      # one-sided: rally claim
print(f"days outside band: {outside.sum()} of {len(outside)}")
print(f"final CAR {res['car'].iloc[-1]:+.2%} vs null 97.5% {hi[-1]:+.2%}")`}
      />
      <P>
        And extract a proper p-value for the final CAR — the fraction of pseudo-studies that beat
        it, with the +1 correction so p can never be exactly zero:
      </P>
      <CodeBlock
        code={`p_boot = (np.sum(null_cars[:, -1] >= res["car"].iloc[-1]) + 1) / (n_boot + 1)
print(f"bootstrap p = {p_boot:.4f}")   # e.g. 0.021`}
      />
      <Callout kind="warn" title="Read the band before the p-value">
        Two curves with the same final CAR are not the same evidence. A CAR that steps up on days
        0–2 and holds outside the band is an event effect; one that drifts out on day +9 after
        hugging the null the whole way is the tail of the band doing the work. And if the CAR is
        already outside the band on days -5 to -1, your &ldquo;events&rdquo; are detected{" "}
        <em>after</em> the move they claim to predict — a look-ahead in the event definition, and
        with CUSUM-detected events the default suspicion.
      </Callout>

      <H2>Step 4 — pay the multiple-testing bill</H2>
      <P>
        The quiet killer. You tried <Code>threshold=4</Code> before 5; you looked at{" "}
        <Code>(-5, 5)</Code> before <Code>(-5, 10)</Code>; you ran three tickers and are showing
        the good one. Each variant was a lottery ticket against the null, and the p-value must be
        charged for <em>all</em> of them — including the ones you abandoned. Count every
        combination you evaluated and Bonferroni-correct:
      </P>
      <CodeBlock
        code={`n_tried = 6          # 2 thresholds x 3 windows actually evaluated — count honestly
p_adj = min(1.0, p_boot * n_tried)
print(f"adjusted p = {p_adj:.3f}")
# 0.021 * 6 = 0.126  ->  NOT significant. This is the honest answer.`}
      />
      <P>
        This is the step that reclassifies most event studies from &ldquo;finding&rdquo; to
        &ldquo;noise&rdquo; — and it is not pedantry. A p of 0.02 from one pre-registered test and
        a p of 0.02 from the best of six are different objects; the second is expected under the
        null about one run in eight. If the correction kills it, the fix is not a smaller{" "}
        <Code>n_tried</Code> — it is <Strong>fresh data</Strong>: freeze the exact rule, run it on
        a holdout period or sibling tickers it has never seen, and let a single confirmatory test
        carry the claim (see <A href="/tutorials/why-backtests-lie">why backtests lie</A>).
      </P>

      <H2>The verdict checklist</H2>
      <P>Believe the effect only when all four hold:</P>
      <Ul>
        <Li><Strong>Mechanical events</Strong> — a rule (or a calendar), written before outcomes were seen, causal at event time.</Li>
        <Li><Strong>Clears the band</Strong> — the CAR exits the bootstrap null envelope, promptly after day 0, not before it.</Li>
        <Li><Strong>Survives the correction</Strong> — <Code>p_boot * n_tried</Code> stays under your alpha, with <Code>n_tried</Code> counted against yourself.</Li>
        <Li><Strong>Replicates</Strong> — the frozen rule works on data that had no vote in choosing it.</Li>
      </Ul>
      <P>
        Our worked example passed three gates and failed the fourth-to-last: mechanically defined,
        outside the band, dead on the correction. That is not a failed study — that is the method
        working: an honest &ldquo;not proven, here is exactly what confirmatory data would settle
        it&rdquo; beats a publishable artifact every time you intend to trade the result.
      </P>

      <H2>Next</H2>
      <Ul>
        <Li><A href="/tutorials/event-studies">Event studies</A> — AAR/CAR theory, estimation windows, and the classic designs.</Li>
        <Li><A href="/tutorials/why-backtests-lie">Why backtests lie</A> — selection bias and multiple testing, the deep dives.</Li>
        <Li><A href="/docs/api/factors">API · factors</A> — <Code>event_study</Code> alongside <Code>fama_macbeth</Code> and <Code>newey_west</Code>.</Li>
        <Li><A href="/docs/api/timeseries">API · timeseries</A> — <Code>cusum_breaks</Code> and the rest of the event-detection toolkit.</Li>
      </Ul>
    </>
  );
}
