import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table, Code } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Bandits & online allocation" };

export default function Page() {
  return (
    <>
      <H1>Bandits &amp; online allocation</H1>
      <Lead>
        You run a book of three strategies. One of them is better than the others — but you do not know which, and every
        day of data is too noisy to settle it. Give capital to the wrong one and you bleed opportunity; split evenly
        forever and you never harvest what you learn. This is the <Strong>multi-armed bandit</Strong> problem, and it
        has a beautiful theory: optimism-under-uncertainty (UCB), posterior sampling (Thompson), and regret bounds that
        say how little you must lose while learning. This chapter builds that theory, then confronts it with the fact
        that makes markets special — the arms do not sit still.
      </Lead>

      <Callout kind="tip" title="Intuition — the explore/exploit dilemma">
        <P>
          A casino has three slot machines with different, unknown payout rates. Every pull spent on a worse machine is
          money lost to learning; every pull spent on the current favourite risks never discovering it was not the best.
          Pure exploitation locks in early noise — the machine that got lucky in its first ten pulls keeps all your
          coins. Pure exploration pays full tuition forever. The entire field of bandit algorithms is the mathematics of
          the middle path: allocate <em>more</em> to what looks good, but never let an arm&rsquo;s trial count get so
          low that you could be wrong about it cheaply. Swap &ldquo;machines&rdquo; for &ldquo;strategies&rdquo; and
          &ldquo;pulls&rdquo; for &ldquo;capital-days&rdquo; and you have the daily job of running a book.
        </P>
      </Callout>

      <H2>The bandit problem and regret</H2>
      <P>
        Formally: <MathInline>{"K"}</MathInline> arms, arm <MathInline>{"i"}</MathInline> paying i.i.d. rewards with
        unknown mean <MathInline>{"\\mu_i"}</MathInline>; each round you choose an arm (or a weighting over arms) and
        observe the outcome. The scorecard is <Strong>regret</Strong> — what the best arm in hindsight earned, minus
        what you earned:
      </P>
      <Math>{"\\mathcal{R}_T = T\\,\\mu^* - \\sum_{t=1}^{T} \\mu_{a_t}, \\qquad \\mu^* = \\max_i \\mu_i"}</Math>
      <P>
        A strategy that learns has regret growing <em>sublinearly</em> — the per-round cost of not knowing shrinks to
        zero. The landmark result (Lai-Robbins): no algorithm can beat <MathInline>{"\\mathcal{O}(\\ln T)"}</MathInline>{" "}
        regret on hard instances, and good algorithms achieve it. Logarithmic regret means the tuition for learning
        which strategy is best is a <em>bounded fraction</em> of your P&amp;L that vanishes as time passes — a
        remarkably cheap education, if the world holds still.
      </P>

      <H2>UCB: optimism under uncertainty</H2>
      <P>
        Upper Confidence Bound picks, each round, the arm with the highest <em>optimistic</em> estimate: sample mean
        plus a bonus that grows with uncertainty:
      </P>
      <Math>{"a_t = \\arg\\max_i \\; \\hat{\\mu}_i + \\sqrt{\\frac{2 \\ln t}{n_i}}"}</Math>
      <P>
        where <MathInline>{"n_i"}</MathInline> is how often arm <MathInline>{"i"}</MathInline> has been tried. Arms you
        have barely sampled carry big bonuses and get tried; arms sampled often must earn their keep on the mean alone.
      </P>
      <Callout kind="tip" title="Derivation — Hoeffding&rsquo;s inequality ⇒ the optimism bonus">
        <P>
          Hoeffding: for <MathInline>{"n"}</MathInline> i.i.d. bounded rewards, the sample mean concentrates as
        </P>
        <Math>{"\\Pr\\big(\\mu_i > \\hat{\\mu}_i + \\varepsilon\\big) \\;\\le\\; e^{-2 n_i \\varepsilon^2}."}</Math>
        <P>
          Demand that the true mean exceeds our optimistic bound with probability at most{" "}
          <MathInline>{"\\delta = t^{-4}"}</MathInline> (shrinking fast enough that mistakes are summable over all
          rounds and arms). Solve <MathInline>{"e^{-2 n_i \\varepsilon^2} = t^{-4}"}</MathInline> for{" "}
          <MathInline>{"\\varepsilon"}</MathInline>:
        </P>
        <Math>{"\\varepsilon = \\sqrt{\\frac{2 \\ln t}{n_i}}"}</Math>
        <P>
          — exactly the UCB bonus. The logic: with high probability, <em>every</em> arm&rsquo;s true mean lies below its
          optimistic index; so if you keep pulling the highest index, a suboptimal arm can only be pulled while its
          bonus still covers its gap <MathInline>{"\\Delta_i = \\mu^* - \\mu_i"}</MathInline>, which happens at most
          about <MathInline>{"8 \\ln T / \\Delta_i^2"}</MathInline> times. Total regret:{" "}
          <MathInline>{"\\sum_i \\Delta_i \\cdot \\mathcal{O}(\\ln T / \\Delta_i^2) = \\mathcal{O}(\\ln T)"}</MathInline>.
          Optimism is not a heuristic — it is a concentration inequality worn as a decision rule.
        </P>
      </Callout>

      <H2>Thompson sampling: allocate by belief</H2>
      <P>
        Thompson sampling is the Bayesian sibling, and older than all of it (1933). Maintain a posterior over each
        arm&rsquo;s mean; each round, <em>draw one sample from each posterior</em> and play the arm whose draw is
        highest. Arms are chosen with exactly the probability that they are the best, given everything seen so far —
        exploration emerges from posterior width, no bonus term needed. This is the{" "}
        <A href="/tutorials/bayesian-methods">Bayesian updating</A> machinery doing allocation: wide posteriors (little
        data) produce occasional optimistic draws and get explored; as evidence accumulates, posteriors sharpen and the
        best arm&rsquo;s draws dominate. For a book of strategies the translation is direct:{" "}
        <Strong>capital share = posterior probability of being the best strategy</Strong>, which is what{" "}
        <Code>ek.allocate.thompson</Code> computes from a returns frame.
      </P>
      <Callout kind="tip" title="Derivation — the posterior a returns column carries">
        <P>
          For strategy returns, the natural conjugate model is Normal with (approximately) known variance: after{" "}
          <MathInline>{"n_i"}</MathInline> observations with sample mean <MathInline>{"\\hat{\\mu}_i"}</MathInline> and
          volatility <MathInline>{"\\sigma_i"}</MathInline>, a flat prior gives the posterior over the true mean
        </P>
        <Math>{"\\mu_i \\,\\big|\\, \\text{data} \\;\\sim\\; \\mathcal{N}\\!\\Big(\\hat{\\mu}_i,\\; \\frac{\\sigma_i^2}{n_i}\\Big)"}</Math>
        <P>
          — the same standard error that runs through the whole{" "}
          <A href="/tutorials/statistics-for-traders">statistics</A> course, now read as a belief. Thompson allocation
          draws <MathInline>{"\\tilde{\\mu}_i \\sim \\mathcal{N}(\\hat{\\mu}_i, \\sigma_i^2/n_i)"}</MathInline> for each
          column, awards the round to the largest draw, and repeats a few thousand times; the win frequencies are the
          weights. Note what the formula implies: with equal track-record lengths, exploration is driven entirely by
          the ratio of mean gaps to standard errors — the bandit is automatically humble exactly when the t-statistics
          say it should be.
        </P>
      </Callout>
      <ChartFigure
        name="tut/beta_binomial"
        alt="Beta posterior distributions sharpening as evidence accumulates over successive updates"
        caption="From the Bayesian chapter: posteriors sharpen with evidence. Thompson sampling turns this straight into allocation — each strategy's capital share is the probability mass on 'this one is best'."
      />
      <ChartFigure
        name="tut/thompson_posteriors"
        alt="Three posterior distributions over strategy mean returns at an early and a late date, overlapping heavily at first and separating later as the best strategy's posterior pulls right"
        caption="Three strategies' posteriors over mean daily R, early (heavy overlap — allocation near equal) and late (the best arm's posterior has pulled away — it now wins most draws and most capital). Thompson's allocation is just this picture, integrated."
      />

      <H2>Why markets are not stationary bandits</H2>
      <P>
        Every guarantee above leans on one assumption: <MathInline>{"\\mu_i"}</MathInline> is <em>constant</em>. Markets
        violate it structurally. Edges decay — crowding, regime change, the very act of trading them.{" "}
        A bandit algorithm that has &ldquo;solved&rdquo; the book keeps allocating to the historical winner long after
        its edge is gone; the theory calls these <Strong>restless bandits</Strong>, and their clean guarantees mostly
        evaporate. Two practical consequences:
      </P>
      <Ul>
        <Li>
          <Strong>Never let exploration die.</Strong> Stationary algorithms sample losing arms at a rate{" "}
          <MathInline>{"\\to 0"}</MathInline>. Against drifting means you must keep a floor on every arm&rsquo;s
          allocation, or you cannot detect a revival — or a death.
        </Li>
        <Li>
          <Strong>Discount old evidence.</Strong> A return from three years ago says little about an edge today.{" "}
          <Code>ek.allocate.ewma_weights</Code> is the pragmatic middle ground: exponentially-weighted mean over
          exponentially-weighted vol, half-life ~a quarter — a bandit that deliberately forgets. Monitor each
          sleeve&rsquo;s decay explicitly with <Code>ek.metrics.edge_decay</Code>, which fits a trend to rolling
          expectancy and reports its t-statistic.
        </Li>
      </Ul>

      <H2>Worked scenario — three strategies, one secretly better</H2>
      <Callout kind="tip" title="Scenario: 0.02R, 0.02R, and a hidden 0.05R per day">
        <P>
          Three strategies with daily R-multiples of standard deviation <MathInline>{"\\approx 1"}</MathInline>R. Two
          have true expectancy <MathInline>{"0.02"}</MathInline>R/day, one has <MathInline>{"0.05"}</MathInline>R/day —
          but with noise 20-50x the daily signal, a year of data gives each mean a standard error of{" "}
          <MathInline>{"1/\\sqrt{252} \\approx 0.063"}</MathInline>R: <em>twice</em> the gap you are trying to detect. No
          t-test will settle this in a year. Run the allocators for 500 trading days:
        </P>
        <Ul>
          <Li>
            <Strong>Equal weight</Strong> earns the average, <MathInline>{"0.03"}</MathInline>R/day — regret grows
            linearly at <MathInline>{"0.02"}</MathInline>R/day, ~10R over the run. The price of never learning.
          </Li>
          <Li>
            <Strong>Thompson</Strong> starts near equal (posteriors overlap almost completely), and by day ~300 the good
            arm&rsquo;s share drifts to ~60%; realised expectancy ~<MathInline>{"0.038"}</MathInline>R/day and the
            regret curve is visibly bending. It never hits 100% — with this signal-to-noise it <em>shouldn&rsquo;t</em>,
            because the posterior genuinely is not sure.
          </Li>
          <Li>
            <Strong>UCB</Strong> tracks a similar path, more mechanical: the laggards keep earning trial allocations
            whenever their confidence bonus (shrinking like <MathInline>{"\\sqrt{\\ln t / n_i}"}</MathInline>) covers
            the observed gap.
          </Li>
        </Ul>
        <P>
          The honest summary: bandits do not find the winner fast — nothing can, at this noise level. They lose{" "}
          <em>less while not knowing</em>, and they concentrate exactly as fast as the evidence justifies. That is the
          entire, and sufficient, sales pitch.
        </P>
      </Callout>
      <ChartFigure
        name="tut/bandit_regret"
        alt="Cumulative regret curves for equal-weight, UCB, and Thompson allocation: equal weight rising linearly, UCB and Thompson bending toward logarithmic growth"
        caption="Regret over 500 days on the three-strategy book. Equal weight pays a constant per-day tuition (linear). UCB and Thompson bend — the hallmark of learning — approaching the log t shape the theory promises for stationary arms."
      />
      <CodeBlock
        filename="allocate.py"
        code={`import edgekit as ek

# rets: DataFrame of daily R per strategy, columns = ["mom", "revert", "carry"]
w_ts  = ek.allocate.thompson(rets, n_draws=2000)    # P(each col is best) as weights
w_ucb = ek.allocate.ucb(rets, c=2.0)                # mean + c*se, floored at 0, normalised
w_ew  = ek.allocate.ewma_weights(rets, halflife=63) # forgetting allocator (non-stationary world)

# tuition paid so far: best-in-hindsight minus realised
reg = ek.allocate.regret(rets)                      # equal-weight benchmark
print(f"cumulative regret: {reg.iloc[-1]:.1f}R")

# is any sleeve dying? trend in rolling expectancy, with CI
decay = ek.metrics.edge_decay(rets["mom"], window=50)
print(f"decay slope t-stat: {decay.attrs['slope_t']:.2f}")   # deeply negative = retire it`}
      />

      <Table
        head={["Allocator", "Assumes", "Strength", "Weakness"]}
        rows={[
          ["Equal weight", "Nothing", "Unbeatable when arms are truly indistinguishable", "Pays linear regret when they are not"],
          ["UCB", "Stationary means, bounded noise", "Distribution-free log-regret guarantee", "Bonus mis-scaled for heavy-tailed R streams"],
          ["Thompson", "A posterior you believe", "Allocates by belief; integrates priors naturally", "Same stationarity blind spot, dressed in Bayes"],
          ["EWMA weights", "Recent past predicts near future", "Tracks drifting and dying edges", "No optimality guarantee; halflife is a judgment call"],
        ]}
      />
      <P>
        The bandit view also reframes a familiar object: a <A href="/tutorials/walk-forward">parameter sweep</A> is a
        bandit where each configuration is an arm — and running the full sweep, picking the best, and betting it all is
        the maximal-exploitation corner solution whose regret properties are exactly why{" "}
        <A href="/tutorials/overfitting-detection">PBO and deflated Sharpe</A> exist. Online allocation across
        configurations, with a floor and a forgetting factor, is the sequential version of the same multiple-testing
        discipline.
      </P>
      <Callout kind="warn" title="A bandit is not a risk manager">
        Allocation weights answer &ldquo;who gets the capital?&rdquo; — not &ldquo;how much risk in total?&rdquo; Run the
        bandit on <em>relative</em> shares inside a book whose total risk is set by the{" "}
        <A href="/tutorials/position-sizing">sizing</A> and <A href="/tutorials/risk-management">risk</A> framework, and
        let correlation between sleeves into the decision the way{" "}
        <A href="/tutorials/portfolio-construction">portfolio construction</A> taught — three momentum strategies are
        not three independent arms, whatever the bandit thinks. And a strategy whose <Code>edge_decay</Code> slope has
        gone significantly negative should be retired by policy, not merely starved by posterior.
      </Callout>

      <P>
        Thompson and UCB decide how to divide capital while you learn — a graded, continuous response to accumulating
        evidence. But there is a sharper, binary version of the same question that every live trader faces: is the
        strategy I am <em>currently running</em> still the one I backtested — or has it quietly died? A bandit starves
        a dying arm slowly, at the rate its posterior sours; a monitor&rsquo;s job is to <em>call it</em>, with a
        controlled error rate, so that policy — not drift — retires the strategy.
      </P>
      <P>
        <Strong>Next:</Strong> <A href="/tutorials/live-monitoring">Monitoring a live strategy</A> — sequential tests,
        CUSUM alarms, probabilistic Sharpe, and kill-switch design: deciding noise-or-death with data you collect one
        day at a time.
      </P>
    </>
  );
}
