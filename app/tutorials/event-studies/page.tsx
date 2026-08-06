import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, H3, P, Lead, Ul, Li, A, Strong, Callout, Table, Code } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Event studies & seasonality" };

export default function Page() {
  return (
    <>
      <H1>Event studies &amp; seasonality</H1>
      <Lead>
        Does the market rally after big down days? Do earnings surprises drift? Is there really a Monday effect? Each is
        a claim that returns behave differently <em>around a defined event</em> — and the event study is the classical
        design for testing it: align every occurrence on a common clock, average out the noise, and ask whether what
        remains is distinguishable from zero. It is a beautiful machine, and — because you can define infinitely many
        events — one of the easiest to fool yourself with.
      </Lead>

      <Callout kind="tip" title="Intuition — stacking the days on top of each other">
        <P>
          Any single post-event window is dominated by noise: the market fell 2% on Tuesday and rose Wednesday — so
          what? The event study&rsquo;s move is to collect <em>every</em> 2%-down day in the sample, cut out the window
          of days around each one, stack the windows on a shared axis (day 0 = the event), and average across the stack.
          Idiosyncratic noise cancels at rate <MathInline>{"\\sqrt{N}"}</MathInline>; any systematic reaction survives
          the averaging. The design turns one unanswerable anecdote into <MathInline>{"N"}</MathInline> repeated
          experiments. Everything else in this chapter — abnormal returns, CAR, its variance, the bootstrap null — is
          bookkeeping to make the averaging honest.
        </P>
      </Callout>

      <H2>The design: estimation window vs event window</H2>
      <P>
        For each event at date <MathInline>{"\\tau"}</MathInline>, define two disjoint windows on the event clock:
      </P>
      <Ul>
        <Li>
          <Strong>Estimation window</Strong> — for example the 60 days <em>ending before</em> the window of interest,
          used only to estimate what &ldquo;normal&rdquo; looks like: the benchmark mean return{" "}
          <MathInline>{"\\hat\\mu"}</MathInline> and variance <MathInline>{"\\hat\\sigma^2"}</MathInline>.
        </Li>
        <Li>
          <Strong>Event window</Strong> — relative days <MathInline>{"t \\in [t_1, t_2]"}</MathInline> around the event
          (say <MathInline>{"-5"}</MathInline> to <MathInline>{"+10"}</MathInline>), where the hypothesised reaction
          lives. It must never overlap the estimation window, or the event contaminates its own benchmark.
        </Li>
      </Ul>
      <P>
        The <Strong>abnormal return</Strong> is the raw return minus the benchmark. The simplest benchmark is the
        estimation-window mean (<Strong>mean-adjustment</Strong>,{" "}
        <MathInline>{"AR_{i,t} = r_{i,t} - \\hat\\mu_i"}</MathInline>); the next step up is{" "}
        <Strong>market-adjustment</Strong>, subtracting <MathInline>{"\\hat\\alpha_i + \\hat\\beta_i r_{m,t}"}</MathInline>{" "}
        from a CAPM fit on the estimation window, so a market-wide move on the event day is not mistaken for a
        reaction. Either way the logic is identical: normal behaviour is estimated <em>out of</em> the event window and
        subtracted <em>in</em> it.
      </P>
      <H3>Defining the event without peeking</H3>
      <P>
        The event definition itself must be <Strong>causal</Strong>: computable at the moment it fires, from
        information available then. &ldquo;Daily return below <MathInline>{"-2\\%"}</MathInline>&rdquo; qualifies.
        &ldquo;Days in the worst 5% of the sample&rdquo; does not — the threshold uses the whole sample, so early
        events are defined by data from their own future, the same look-ahead leak that poisons backtests. A clean
        mechanical option is the CUSUM filter, <Code>ek.timeseries.cusum_breaks</Code>: it accumulates standardised
        surprises and fires an event when the running sum crosses a threshold, using only past data — and it
        naturally spaces events out, which limits the window-overlap problem below.
      </P>

      <H2>AAR and CAR</H2>
      <P>
        Average the abnormal returns across the <MathInline>{"N"}</MathInline> events at each relative day, then
        accumulate through the window:
      </P>
      <Math>{"AAR_t = \\frac{1}{N}\\sum_{i=1}^{N} AR_{i,t}, \\qquad CAR_{(t_1, t_2)} = \\sum_{t = t_1}^{t_2} AAR_t."}</Math>
      <P>
        The <Strong>average abnormal return</Strong> (AAR) shows the shape of the reaction day by day; the{" "}
        <Strong>cumulative abnormal return</Strong> (CAR) is the total drift over the window — the number a trading rule
        could actually have captured. A real effect shows up as a CAR path that departs from zero after day 0 and{" "}
        <em>stays</em> departed; a CAR that wanders back is noise doing what noise does.
      </P>
      <Callout kind="note" title="CAR is a backtest in miniature">
        A rule that buys at the close of day <MathInline>{"t_1 - 1"}</MathInline> after each event and exits at day{" "}
        <MathInline>{"t_2"}</MathInline> earns, on average, exactly <MathInline>{"CAR_{(t_1, t_2)}"}</MathInline> per
        event — before costs. That translation is worth doing early: a &ldquo;highly significant&rdquo; 15bp CAR on
        events that fire monthly is under 2% a year of gross edge, gone after one spread crossing. Statistical and
        economic significance are separate hurdles, and an event effect must clear both.
      </Callout>
      <Callout kind="tip" title="Derivation — the variance of CAR, and the t-test on it">
        <P>
          Under the null there is no event effect: each <MathInline>{"AR_{i,t}"}</MathInline> is just noise with
          variance <MathInline>{"\\sigma^2"}</MathInline> (estimated from the estimation window). If events are
          independent of each other, averaging across <MathInline>{"N"}</MathInline> events divides the variance by{" "}
          <MathInline>{"N"}</MathInline>:
        </P>
        <Math>{"\\operatorname{Var}(AAR_t) = \\frac{\\sigma^2}{N}."}</Math>
        <P>
          If daily abnormal returns are also serially uncorrelated <em>within</em> the window, the variance of a sum is
          the sum of variances, so over a window of <MathInline>{"L = t_2 - t_1 + 1"}</MathInline> days:
        </P>
        <Math>{"\\operatorname{Var}\\big(CAR_{(t_1,t_2)}\\big) = \\sum_{t=t_1}^{t_2} \\operatorname{Var}(AAR_t) = \\frac{L\\,\\sigma^2}{N},"}</Math>
        <Math>{"t_{CAR} = \\frac{CAR_{(t_1,t_2)}}{\\sqrt{L\\,\\sigma^2 / N}}."}</Math>
        <P>
          <Strong>Read the denominator.</Strong> Detectability improves with <MathInline>{"\\sqrt{N}"}</MathInline>{" "}
          (more events) but <em>degrades</em> with <MathInline>{"\\sqrt{L}"}</MathInline> (longer windows accumulate
          noise as fast as they accumulate effect). A 30bp drift over 3 days is far easier to detect than the same 30bp
          smeared over 30 days. And both independence assumptions are load-bearing: overlapping event windows
          (clustered events) correlate the <MathInline>{"AR_{i,t}"}</MathInline> across{" "}
          <MathInline>{"i"}</MathInline> and shrink the effective <MathInline>{"N"}</MathInline> — the same
          effective-sample-size trap as in <A href="/tutorials/factor-investing">cross-sectional inference</A>.
        </P>
      </Callout>
      <ChartFigure
        name="tut/event_study_car"
        alt="Average cumulative abnormal return plotted against event-relative day, flat before day zero then drifting upward after the event with a confidence band"
        caption="The event study in one picture. Day 0 is the event; the line is the cumulative abnormal return averaged over all events; the band is ± 2 standard errors from the CAR variance formula. A real effect departs from zero at day 0 and holds outside the band — a line that wobbles inside the band is the null doing its work."
      />

      <H2>The bootstrap null band</H2>
      <P>
        The analytic t-test leans on Gaussian, independent noise — both dubious for daily returns. The nonparametric
        alternative asks the question directly: <em>what CAR paths do randomly chosen non-event dates produce?</em> Draw{" "}
        <MathInline>{"N"}</MathInline> fake event dates at random, compute the CAR exactly as for the real events,
        repeat a few thousand times, and read the 2.5% and 97.5% quantiles at each relative day. That is a{" "}
        <Strong>null band</Strong> built from the actual return distribution — fat tails, clustering and all. A real
        CAR that exits the band is significant on the data&rsquo;s own terms; this is the same placebo logic as the
        permutation tests in <A href="/tutorials/the-gauntlet">the gauntlet</A>.
      </P>
      <ChartFigure
        name="tut/car_null"
        alt="The observed CAR path compared against a funnel of bootstrap CAR paths from random placebo event dates, with the observed path escaping the funnel"
        caption="Bootstrap null band. Grey paths are CARs computed on randomly drawn placebo event dates — what 'no effect' genuinely looks like on this data, with its real fat tails and clustering. The observed CAR (dark line) is only interesting where it escapes the funnel. Note how wide the funnel is: daily noise makes impressive-looking drifts routinely by chance."
      />
      <CodeBlock
        filename="event_study.py"
        code={`import edgekit as ek

# 1. define events mechanically — here, CUSUM breaks on the return series
events = ek.timeseries.cusum_breaks(close_returns, threshold=5.0)

# 2. run the study: market-adjusted ARs, AAR/CAR, analytic t-stat
es = ek.factors.event_study(returns, events,
                            window=(-5, 10), estimation=60)
es["aar"]        # Series indexed by relative day
es["car"]        # cumulative abnormal return path
es["t_car"]      # t-stat on the full-window CAR
es["n_events"]   # how many events actually had clean windows

# 3. bootstrap the null: same study on random placebo dates
rng = ek.core.bootstrap_rng(seed=11)
null_cars = []
for _ in range(2000):
    fake = list(rng.choice(len(returns) - 20, size=es["n_events"]))
    null_cars.append(ek.factors.event_study(
        returns, fake, window=(-5, 10), estimation=60)["car"])`}
      />

      <Callout kind="tip" title="Scenario — does the market rally after 2%-down days?">
        <P>
          Define the event as &ldquo;daily return below <MathInline>{"-2\\%"}</MathInline>&rdquo; and suppose a 10-year
          daily sample contains <MathInline>{"N = 48"}</MathInline> such days. To see what a detectable effect looks
          like, <em>inject</em> one: add a <MathInline>{"+30"}</MathInline>bp drift spread over the 3 days after each
          event in a simulated series with daily <MathInline>{"\\sigma = 1\\%"}</MathInline>. The study should recover{" "}
          <MathInline>{"CAR_{(1,3)} \\approx 0.30\\%"}</MathInline>, and the t-stat follows from the variance formula:
        </P>
        <Math>{"t_{CAR} = \\frac{0.0030}{\\sqrt{3 \\times (0.01)^2 / 48}} = \\frac{0.0030}{0.00250} \\approx 1.2."}</Math>
        <P>
          A genuinely injected 30bp bounce and the design <em>cannot see it</em> with 48 events — the noise floor{" "}
          <MathInline>{"\\sqrt{L\\sigma^2/N} = 25"}</MathInline>bp is nearly the size of the effect. You would need
          roughly <MathInline>{"N \\approx 130"}</MathInline> events (or a tighter window) before{" "}
          <MathInline>{"t > 2"}</MathInline>. Now run it in reverse: on <em>real</em> data, a reported{" "}
          <MathInline>{"CAR = 0.5\\%"}</MathInline> after down days, with <MathInline>{"t = 2.0"}</MathInline>, is
          exactly the size of finding the bootstrap band routinely produces — and 2%-down days cluster in crashes, so
          the windows overlap and the effective <MathInline>{"N"}</MathInline> is well below 48. The honest summary:
          with rare events, daily noise, and clustering, most tradable-sized effects are statistically invisible — and
          most &ldquo;statistically visible&rdquo; ones are artifacts.
        </P>
      </Callout>

      <H2>Seasonality is a repeated event study</H2>
      <P>
        Every calendar effect — Monday effect, turn-of-month, December rally, options-expiry week — is an event study
        where the &ldquo;event&rdquo; is a date pattern rather than a market condition. The same machinery applies
        verbatim: the events are all Mondays, the window is the day itself, AAR is the average Monday return, and the
        null band comes from bootstrapping random weekdays. What changes is the multiplicity: the calendar offers an
        enormous menu of patterns to test, which is precisely the problem.
      </P>
      <Callout kind="note" title="The Monday effect, run through the machinery">
        <P>
          Ten years of daily data holds about <MathInline>{"N \\approx 500"}</MathInline> Mondays. Suppose Mondays
          averaged <MathInline>{"-3"}</MathInline>bp against <MathInline>{"+5"}</MathInline>bp for other weekdays — an
          8bp gap, the classic finding. With daily <MathInline>{"\\sigma = 1\\%"}</MathInline>, the standard error of
          the Monday mean is <MathInline>{"\\sigma/\\sqrt{N} = 1\\%/\\sqrt{500} \\approx 4.5"}</MathInline>bp, so the
          gap prints <MathInline>{"t \\approx 1.3"}</MathInline> — unremarkable. The original studies reached
          significance with much longer samples; on post-publication data the effect flipped sign. Five hundred
          repetitions of a tiny effect against 1% daily noise is still a weak experiment — seasonality claims need
          either decades of data or effect sizes that would be visible to the naked eye.
        </P>
      </Callout>

      <H2>The honesty section: infinite events, one dataset</H2>
      <P>
        The event-study design has a silent free parameter: <em>the definition of the event</em>. Down 2% or down 3%?
        Close-to-close or intraday? Rally over 1 day, 3 days, or 10? Each choice is a new hypothesis, and the
        combinatorics explode:
      </P>
      <Table
        head={["Menu", "Choices", "Cumulative tests"]}
        rows={[
          ["Event threshold", "-1%, -2%, -3%, -5%", "4"],
          ["Response window", "(0,1), (1,3), (1,5), (1,10)", "16"],
          ["Adjustment", "mean, market, none", "48"],
          ["Calendar variants", "Mondays, month-end, expiry, pre-holiday…", "300+"],
        ]}
      />
      <P>
        At 300 implicit tests, the 5% false-positive rate guarantees a shelf of &ldquo;significant&rdquo; effects in
        pure noise — the same arithmetic as the <A href="/tutorials/multiple-testing">multiple-testing</A> chapter, now
        wearing a calendar. This is how the finance literature accumulated dozens of seasonal anomalies that evaporated
        on fresh data.
      </P>
      <ChartFigure
        name="tut/multiple_testing"
        alt="The probability of at least one false positive rising rapidly with the number of hypotheses tested at the 5% level"
        caption="The multiple-testing curve, revisited for calendars. Each event definition, window, and adjustment is one more draw at the 5% false-positive slot machine; by a few dozen implicit tests, finding 'significant' seasonality in pure noise is close to guaranteed. The bar must rise with the size of the menu you searched."
      />
      <Callout kind="warn" title="Pre-register the event, then look">
        The defence is procedural, not statistical: write down the event definition, window, and adjustment{" "}
        <em>before</em> touching the data — a pre-registration mindset. One hypothesis, stated in advance, tested once,
        with the bootstrap band as the referee. If instead you searched the menu, say so and deflate accordingly
        (Bonferroni across the menu size is the crude-but-honest correction). An effect that only appears for
        &ldquo;down 2.5% days, 4-day response, mean-adjusted&rdquo; is not a discovery; it is a coordinate in search
        space. Put every survivor through <A href="/tutorials/why-backtests-lie">why backtests lie</A> and{" "}
        <A href="/tutorials/the-gauntlet">the gauntlet</A> before it touches capital.
      </Callout>

      <P>
        <Strong>Next:</Strong> from reactions around events to a return source that needs no event at all — the yield
        an asset pays you just for holding it. <A href="/tutorials/carry-and-term-structure">Carry &amp; term
        structure</A>.
      </P>
    </>
  );
}
