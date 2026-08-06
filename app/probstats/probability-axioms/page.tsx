import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Axioms, conditioning & Bayes" };

export default function Page() {
  return (
    <>
      <H1>Axioms, conditioning &amp; Bayes</H1>
      <Lead>
        Three axioms generate all of probability theory. This chapter states them, derives their immediate
        consequences — complements, monotonicity, the union bound, continuity — and then builds the machinery of
        conditioning: the chain rule, the law of total probability, and Bayes&rsquo; theorem. Along the way it
        dissects Monty Hall properly, quantifies the base-rate fallacy with real numbers, and names the fallacies
        that cost traders money.
      </Lead>

      <Callout kind="tip" title="Intuition — why axioms, and why conditioning is the whole game">
        <P>
          The axioms are bookkeeping: they guarantee probabilities behave like consistent proportions of belief, so
          you can compute without contradiction. The <em>action</em> is in conditioning. Every practical question —
          what is the chance of an edge <em>given</em> this backtest, of a fill <em>given</em> this book, of a crash{" "}
          <em>given</em> this vol regime — is a conditional probability. Interview problems in this area are rarely
          hard mathematically; they are hard because it is easy to condition on the wrong event, or to silently
          swap <MathInline>{"P(A \\mid B)"}</MathInline> for <MathInline>{"P(B \\mid A)"}</MathInline>. The cure is
          mechanical: write the sample space, write what you learned, cut down, renormalise.
        </P>
      </Callout>

      <H2>Sample spaces, events, and &sigma;-algebras</H2>
      <P>
        A probability model has three parts. The <Strong>sample space</Strong> <MathInline>{"\\Omega"}</MathInline>{" "}
        lists every possible outcome of the experiment — for two coin flips,{" "}
        <MathInline>{"\\Omega = \\{HH, HT, TH, TT\\}"}</MathInline>. An <Strong>event</Strong> is a subset of{" "}
        <MathInline>{"\\Omega"}</MathInline> — &ldquo;at least one head&rdquo; is{" "}
        <MathInline>{"\\{HH, HT, TH\\}"}</MathInline>. The collection <MathInline>{"\\mathcal{F}"}</MathInline> of
        events we assign probabilities to must be a <Strong>&sigma;-algebra</Strong>: it contains{" "}
        <MathInline>{"\\Omega"}</MathInline>, is closed under complement, and is closed under countable unions.
      </P>
      <P>
        For finite spaces you can take all subsets and forget the issue. The concept earns its keep in continuous
        settings, where not every subset of <MathInline>{"\\mathbb{R}"}</MathInline> can consistently be assigned a
        probability, and in stochastic processes, where a <em>filtration</em> — a growing family of &sigma;-algebras{" "}
        <MathInline>{"\\mathcal{F}_t"}</MathInline> — formalises &ldquo;the information available by time{" "}
        <MathInline>{"t"}</MathInline>&rdquo;. That idea carries the whole of{" "}
        <A href="/probstats/martingales-and-stopping">martingales &amp; optional stopping</A>; here we only need the
        vocabulary.
      </P>

      <H2>The Kolmogorov axioms and their consequences</H2>
      <P>
        A <Strong>probability measure</Strong> <MathInline>{"P"}</MathInline> on{" "}
        <MathInline>{"(\\Omega, \\mathcal{F})"}</MathInline> satisfies exactly three axioms:
      </P>
      <Ul>
        <Li>
          <Strong>Non-negativity:</Strong> <MathInline>{"P(A) \\ge 0"}</MathInline> for every event{" "}
          <MathInline>{"A"}</MathInline>.
        </Li>
        <Li>
          <Strong>Normalisation:</Strong> <MathInline>{"P(\\Omega) = 1"}</MathInline>.
        </Li>
        <Li>
          <Strong>Countable additivity:</Strong> for pairwise disjoint events{" "}
          <MathInline>{"A_1, A_2, \\dots"}</MathInline>,{" "}
          <MathInline>{"P(\\cup_i A_i) = \\sum_i P(A_i)"}</MathInline>.
        </Li>
      </Ul>
      <P>Everything else is a theorem. The ones used daily:</P>
      <Math>{"P(A^c) = 1 - P(A), \\qquad A \\subseteq B \\Rightarrow P(A) \\le P(B), \\qquad P(A \\cup B) = P(A) + P(B) - P(A \\cap B)."}</Math>
      <Callout kind="tip" title="Proof — complement rule, monotonicity, and the union bound">
        <P>
          <Strong>Complement.</Strong> <MathInline>{"A"}</MathInline> and <MathInline>{"A^c"}</MathInline> are
          disjoint with union <MathInline>{"\\Omega"}</MathInline>, so additivity and normalisation give{" "}
          <MathInline>{"P(A) + P(A^c) = 1"}</MathInline>. <span>&#9632;</span>
        </P>
        <P>
          <Strong>Monotonicity.</Strong> If <MathInline>{"A \\subseteq B"}</MathInline>, write{" "}
          <MathInline>{"B = A \\cup (B \\setminus A)"}</MathInline>, disjoint. Then{" "}
          <MathInline>{"P(B) = P(A) + P(B \\setminus A) \\ge P(A)"}</MathInline> by non-negativity.{" "}
          <span>&#9632;</span>
        </P>
        <P>
          <Strong>Union bound (Boole&rsquo;s inequality).</Strong> Disjointify: let{" "}
          <MathInline>{"B_1 = A_1"}</MathInline> and{" "}
          <MathInline>{"B_i = A_i \\setminus (A_1 \\cup \\cdots \\cup A_{i-1})"}</MathInline>. The{" "}
          <MathInline>{"B_i"}</MathInline> are pairwise disjoint, have the same union as the{" "}
          <MathInline>{"A_i"}</MathInline>, and each <MathInline>{"B_i \\subseteq A_i"}</MathInline>. Then
        </P>
        <Math>{"P\\Big(\\bigcup_i A_i\\Big) = P\\Big(\\bigcup_i B_i\\Big) = \\sum_i P(B_i) \\le \\sum_i P(A_i). \\quad \\blacksquare"}</Math>
        <P>
          Crude but unconditional — it needs <em>no</em> independence, which is why it powers the Bonferroni
          correction in <A href="/probstats/multiple-testing-and-paradoxes">multiple testing</A>: the chance that{" "}
          <em>any</em> of 20 null strategies clears <MathInline>{"p < 0.0025"}</MathInline> is at most{" "}
          <MathInline>{"20 \\times 0.0025 = 5\\%"}</MathInline>, however correlated the strategies are.
        </P>
      </Callout>
      <Callout kind="tip" title="Proof sketch — continuity of probability">
        <P>
          If events increase, <MathInline>{"A_1 \\subseteq A_2 \\subseteq \\cdots"}</MathInline>, then{" "}
          <MathInline>{"P(\\cup_n A_n) = \\lim_n P(A_n)"}</MathInline>. Sketch: write the union as the disjoint union
          of rings <MathInline>{"A_1, A_2 \\setminus A_1, A_3 \\setminus A_2, \\dots"}</MathInline>; countable
          additivity turns <MathInline>{"P(\\cup_n A_n)"}</MathInline> into a telescoping series whose partial sums
          are exactly <MathInline>{"P(A_n)"}</MathInline>. The decreasing case follows by complements.{" "}
          <span>&#9632;</span> This is the axiom-level fact behind statements like &ldquo;a random walk hits every
          level eventually with probability 1&rdquo; — you approximate the infinite-horizon event by finite-horizon
          ones and pass to the limit.
        </P>
      </Callout>
      <Callout kind="tip" title="Worked example — axioms on a loaded die">
        <P>
          A die is loaded so that <MathInline>{"P(6) = 1/4"}</MathInline> and the other five faces are equally
          likely: each gets <MathInline>{"(1 - 1/4)/5 = 3/20"}</MathInline>. Then{" "}
          <MathInline>{"P(\\text{even}) = P(2) + P(4) + P(6) = \\tfrac{3}{20} + \\tfrac{3}{20} + \\tfrac{5}{20} = \\tfrac{11}{20}"}</MathInline>{" "}
          by additivity, and{" "}
          <MathInline>{"P(\\text{at most 5}) = 1 - P(6) = 3/4"}</MathInline> by the complement rule. Mechanical — and
          that is the point: the axioms make every downstream computation an exercise in decomposition.
        </P>
      </Callout>

      <H2>Conditional probability and the chain rule</H2>
      <P>
        Learning that <MathInline>{"B"}</MathInline> occurred shrinks the sample space to{" "}
        <MathInline>{"B"}</MathInline> and renormalises:
      </P>
      <Math>{"P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}, \\qquad P(B) > 0."}</Math>
      <P>
        For fixed <MathInline>{"B"}</MathInline>, the map <MathInline>{"A \\mapsto P(A \\mid B)"}</MathInline> is
        itself a probability measure — it satisfies all three axioms — so every theorem above applies verbatim after
        conditioning. Rearranging the definition and iterating gives the <Strong>chain rule</Strong>:
      </P>
      <Math>{"P(A_1 A_2 \\cdots A_n) = P(A_1)\\,P(A_2 \\mid A_1)\\,P(A_3 \\mid A_1 A_2) \\cdots P(A_n \\mid A_1 \\cdots A_{n-1})."}</Math>
      <Callout kind="tip" title="Worked example — two aces, by the chain rule">
        <P>
          Draw two cards without replacement.{" "}
          <MathInline>{"P(\\text{both aces}) = P(A_1)\\,P(A_2 \\mid A_1) = \\tfrac{4}{52} \\cdot \\tfrac{3}{51} = \\tfrac{1}{221} \\approx 0.45\\%"}</MathInline>.
          The chain rule is the formal version of &ldquo;multiply along the tree,&rdquo; and it is how the
          without-replacement dependence of <A href="/probstats/counting-and-combinatorics">the counting chapter</A>{" "}
          gets priced in draw by draw.
        </P>
      </Callout>

      <H2>The law of total probability</H2>
      <P>
        Let <MathInline>{"B_1, \\dots, B_n"}</MathInline> <Strong>partition</Strong>{" "}
        <MathInline>{"\\Omega"}</MathInline> — disjoint, with union <MathInline>{"\\Omega"}</MathInline>, each with
        positive probability. Then for any event <MathInline>{"A"}</MathInline>:
      </P>
      <Math>{"P(A) = \\sum_{i=1}^{n} P(A \\mid B_i)\\,P(B_i)."}</Math>
      <Callout kind="tip" title="Proof — decompose and apply additivity">
        <P>
          The sets <MathInline>{"A \\cap B_i"}</MathInline> are pairwise disjoint (the{" "}
          <MathInline>{"B_i"}</MathInline> are) and their union is{" "}
          <MathInline>{"A \\cap \\Omega = A"}</MathInline>. Countable additivity gives{" "}
          <MathInline>{"P(A) = \\sum_i P(A \\cap B_i)"}</MathInline>, and the definition of conditional probability
          rewrites each term as <MathInline>{"P(A \\mid B_i)\\,P(B_i)"}</MathInline>. <span>&#9632;</span> In words:
          average the conditional probabilities, weighted by how likely each condition is. It is the
          probability-level version of the tower rule for expectations proved in{" "}
          <A href="/probstats/joint-distributions">joint distributions</A>.
        </P>
      </Callout>
      <Callout kind="tip" title="Worked example — a regime-mixture win rate">
        <P>
          A breakout strategy wins 55% of trades in trending regimes and 35% in choppy ones; the market trends 40% of
          the time. Unconditional win rate:{" "}
          <MathInline>{"P(W) = 0.55 \\cdot 0.40 + 0.35 \\cdot 0.60 = 0.22 + 0.21 = 0.43"}</MathInline>. Note what
          the law quietly enforces: the blended rate must lie <em>between</em> the conditional rates, weighted
          toward the more common regime. If your backtest shows 55% overall, you have implicitly assumed the market
          always trends — see <A href="/tutorials/regime-detection">regime detection</A> for the applied version.
        </P>
      </Callout>

      <H2>Bayes&rsquo; theorem</H2>
      <P>
        Conditioning is asymmetric — <MathInline>{"P(A \\mid B) \\ne P(B \\mid A)"}</MathInline> in general — and
        Bayes&rsquo; theorem is the exact exchange rate between the two directions:
      </P>
      <Math>{"P(B_i \\mid A) = \\frac{P(A \\mid B_i)\\,P(B_i)}{P(A)} = \\frac{P(A \\mid B_i)\\,P(B_i)}{\\sum_j P(A \\mid B_j)\\,P(B_j)}."}</Math>
      <Callout kind="tip" title="Proof — two definitions and one substitution">
        <P>
          Write the definition of conditional probability in both directions for the same joint event:{" "}
          <MathInline>{"P(B_i \\mid A)\\,P(A) = P(A \\cap B_i) = P(A \\mid B_i)\\,P(B_i)"}</MathInline>. Divide by{" "}
          <MathInline>{"P(A)"}</MathInline>, then expand the denominator with the law of total probability over the
          partition <MathInline>{"\\{B_j\\}"}</MathInline>. <span>&#9632;</span>
        </P>
      </Callout>
      <P>
        The <Strong>odds form</Strong> is the version to compute with under pressure. For hypothesis{" "}
        <MathInline>{"H"}</MathInline> and evidence <MathInline>{"E"}</MathInline>:
      </P>
      <Math>{"\\underbrace{\\frac{P(H \\mid E)}{P(H^c \\mid E)}}_{\\text{posterior odds}} = \\underbrace{\\frac{P(H)}{P(H^c)}}_{\\text{prior odds}} \\times \\underbrace{\\frac{P(E \\mid H)}{P(E \\mid H^c)}}_{\\text{likelihood ratio}}."}</Math>
      <P>
        Multiply your prior odds by the likelihood ratio; done. Evidence with likelihood ratio 10 turns 1:99 odds
        into 10:99 — still an underdog. Sequential evidence just multiplies more ratios on, which is the engine of{" "}
        <A href="/probstats/bayesian-inference">Bayesian inference</A> and of the belief-updating chart below.
      </P>
      <ChartFigure
        name="tut/bayes_updating"
        alt="Posterior probability updating step by step as evidence accumulates, starting from a low prior"
        caption="Bayesian updating in action: each piece of evidence multiplies the odds by its likelihood ratio, dragging the posterior from the prior toward certainty. Weak priors move fast; strong priors demand strong evidence — exactly how conviction in an edge should behave as live results accumulate."
      />

      <H2>The base-rate fallacy, with numbers</H2>
      <P>
        The classic: a disease affects 1% of the population. A test detects it 99% of the time when present
        (sensitivity) and gives a false positive 5% of the time when absent. You test positive. The tempting answer
        — &ldquo;99% likely sick&rdquo; — confuses <MathInline>{"P(+ \\mid \\text{sick})"}</MathInline> with{" "}
        <MathInline>{"P(\\text{sick} \\mid +)"}</MathInline>. Bayes with a population of 10,000:
      </P>
      <Math>{"P(\\text{sick} \\mid +) = \\frac{0.99 \\times 0.01}{0.99 \\times 0.01 + 0.05 \\times 0.99} = \\frac{0.0099}{0.0099 + 0.0495} = \\frac{99}{99 + 495} = \\frac{1}{6}."}</Math>
      <P>
        Of 10,000 people, 100 are sick and ~99 test positive; of the 9,900 healthy, ~495 <em>also</em> test
        positive. A positive result is five times more likely to come from the huge healthy pool than from the tiny
        sick one. The posterior is 16.7%, not 99% — the base rate dominates the test.
      </P>
      <ChartFigure
        name="ps/base_rate"
        alt="Population flow diagram showing that among all positive tests, false positives from the large healthy group outnumber true positives from the small sick group"
        caption="The base-rate fallacy visualised on 10,000 people: the sick sliver (1%) yields 99 true positives, while the healthy mass yields 495 false positives. Among positives, only 99/594 ≈ 1 in 6 are actually sick. Rare condition + imperfect test = most alarms are false."
      />
      <Callout kind="note" title="Quant lens — your backtest is the medical test">
        <P>
          Replace &ldquo;sick&rdquo; with &ldquo;strategy has a real edge&rdquo; and &ldquo;positive test&rdquo;
          with &ldquo;great backtest.&rdquo; True edges are rare (a low base rate), and flukes pass backtests at a
          non-trivial false-positive rate — so <em>most impressive backtests are false positives</em>, exactly as
          most positive tests above were healthy people. The arithmetic is worked as Problem 5 below, and the cure —
          demanding stronger evidence via permutation tests, walk-forward, out-of-sample —is the entire agenda of{" "}
          <A href="/tutorials/why-backtests-lie">why backtests lie</A> and{" "}
          <A href="/tutorials/the-gauntlet">the gauntlet</A>. Bayes is not a topic in quant research; it{" "}
          <em>is</em> quant research.
        </P>
      </Callout>

      <H2>Independence and conditional independence</H2>
      <P>
        Events <MathInline>{"A"}</MathInline> and <MathInline>{"B"}</MathInline> are{" "}
        <Strong>independent</Strong> when{" "}
        <MathInline>{"P(A \\cap B) = P(A)\\,P(B)"}</MathInline> — equivalently{" "}
        <MathInline>{"P(A \\mid B) = P(A)"}</MathInline>: learning <MathInline>{"B"}</MathInline> moves nothing.
        They are <Strong>conditionally independent given</Strong> <MathInline>{"C"}</MathInline> when{" "}
        <MathInline>{"P(A \\cap B \\mid C) = P(A \\mid C)\\,P(B \\mid C)"}</MathInline>. Neither notion implies the
        other, and both directions of failure matter:
      </P>
      <Ul>
        <Li>
          <Strong>Dependent, but conditionally independent.</Strong> Pick a coin at random — one fair, one
          two-headed — and flip it twice. The flips are dependent (a first head raises the chance the coin is
          two-headed, hence the chance of a second head:{" "}
          <MathInline>{"P(H_2 \\mid H_1) = \\tfrac{0.25 + 1}{0.5 + 1} = \\tfrac{5}{6} > \\tfrac{3}{4} = P(H_2)"}</MathInline>),
          yet <em>given the coin</em> they are independent. Shared hidden causes create dependence — the reason
          &ldquo;uncorrelated&rdquo; strategies all drawing on the same regime crash together.
        </Li>
        <Li>
          <Strong>Independent, but conditionally dependent.</Strong> Flip two fair coins; let{" "}
          <MathInline>{"C"}</MathInline> be &ldquo;at least one tail.&rdquo; Unconditionally the flips are
          independent, but given <MathInline>{"C"}</MathInline>,{" "}
          <MathInline>{"P(H_1 \\mid C) = 1/3"}</MathInline> while{" "}
          <MathInline>{"P(H_1 \\mid H_2, C) = 0"}</MathInline>. Conditioning on a common <em>effect</em> induces
          dependence — Berkson&rsquo;s paradox, formalised in{" "}
          <A href="/probstats/multiple-testing-and-paradoxes">multiple testing &amp; paradoxes</A>: select funds on
          (skill or luck) and, within the selected, skill and luck turn negatively related.
        </Li>
      </Ul>

      <H2>Monty Hall, in full</H2>
      <P>
        Three doors: one car, two goats. You pick door 1. The host — who <em>knows</em> where the car is and{" "}
        <em>always</em> opens a goat door you did not pick — opens door 3. Switch to door 2 or stay?
      </P>
      <P>
        Condition properly on the host&rsquo;s <em>action</em>, not just &ldquo;the car is not behind 3.&rdquo; Let
        the car be at 1, 2, or 3 with prior <MathInline>{"1/3"}</MathInline> each, and let{" "}
        <MathInline>{"E"}</MathInline> = &ldquo;host opens door 3&rdquo;:
      </P>
      <Ul>
        <Li>
          Car at 1 (you were right): host may open 2 or 3, so{" "}
          <MathInline>{"P(E \\mid \\text{car 1}) = 1/2"}</MathInline>.
        </Li>
        <Li>
          Car at 2: host is <em>forced</em> to open 3, so <MathInline>{"P(E \\mid \\text{car 2}) = 1"}</MathInline>.
        </Li>
        <Li>
          Car at 3: host never reveals the car, so <MathInline>{"P(E \\mid \\text{car 3}) = 0"}</MathInline>.
        </Li>
      </Ul>
      <Math>{"P(\\text{car 2} \\mid E) = \\frac{1 \\cdot \\tfrac13}{\\tfrac12 \\cdot \\tfrac13 + 1 \\cdot \\tfrac13 + 0} = \\frac{1/3}{1/2} = \\frac{2}{3}."}</Math>
      <P>
        Switching wins with probability <MathInline>{"2/3"}</MathInline>. The slick argument: your door wins iff
        your <em>original</em> pick was right — probability <MathInline>{"1/3"}</MathInline>, untouched by the
        host&rsquo;s show — so the remaining door carries the other <MathInline>{"2/3"}</MathInline>. The
        information came from the host&rsquo;s <em>constraint</em>: he was twice as likely to open door 3 when the
        car was at 2 (forced) as when it was at 1 (a coin toss), a likelihood ratio of 2 that turns prior odds 1:1
        (door 1 vs door 2) into posterior odds 1:2.
      </P>
      <ChartFigure
        name="ps/monty_hall"
        alt="Simulated win rates for the stay and switch strategies in Monty Hall converging to one third and two thirds"
        caption="Monty Hall simulated: cumulative win rate of stay converges to 1/3 and switch to 2/3. The host's forced reveal is real information — conditioning on his action, not merely on 'door 3 has a goat', is what the naive 50/50 answer misses."
      />
      <CodeBlock
        filename="monty_hall_sim.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
trials = 100_000

car = rng.integers(0, 3, trials)          # where the car is
pick = rng.integers(0, 3, trials)         # your initial pick

# Host opens a goat door you didn't pick (forced when pick != car,
# random among the two goats when pick == car).
stay_wins = (pick == car)
# Switching wins exactly when your first pick was wrong:
switch_wins = ~stay_wins

print(f"stay   wins: {stay_wins.mean():.4f}   (theory 1/3 = 0.3333)")
print(f"switch wins: {switch_wins.mean():.4f}   (theory 2/3 = 0.6667)")
# Variant to try: a host who opens a random unpicked door (restart if it's
# the car) gives 50/50 — the forced-reveal mechanism is the whole answer.`}
      />
      <Callout kind="warn" title="The assumptions are the answer">
        <P>
          Change the host&rsquo;s protocol and the answer changes. If the host opens a random unpicked door and it{" "}
          <em>happens</em> to show a goat, the likelihood ratio is 1 and switching is worth exactly{" "}
          <MathInline>{"1/2"}</MathInline> — the &ldquo;Monty Fall&rdquo; variant. If the host only offers switches
          when you picked the car, switching always loses. Interviewers probe precisely this: the answer{" "}
          <MathInline>{"2/3"}</MathInline> is a consequence of the <em>information-generating mechanism</em>, not of
          the doors. Stating the protocol before computing is the mark of someone who actually understands
          conditioning.
        </P>
      </Callout>

      <H2>Fallacies: gambler&rsquo;s fallacy and Simpson preview</H2>
      <P>
        The <Strong>gambler&rsquo;s fallacy</Strong> expects independent trials to self-correct: after five losses,
        a win is &ldquo;due.&rdquo; Independence says exactly the opposite —{" "}
        <MathInline>{"P(W_6 \\mid L_1 \\cdots L_5) = P(W_6)"}</MathInline>. What <em>is</em> true is that long-run
        frequencies converge (the LLN, in <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>) — by <em>dilution</em>{" "}
        of early outcomes, not compensation. Either trades are independent (a streak means nothing) or they are not
        (then model the dependence — <A href="/probstats/markov-chains">Markov chains</A> — rather than vibe it).
      </P>
      <P>
        A second preview: aggregated and disaggregated conditional probabilities can point in{" "}
        <em>opposite directions</em> — a strategy can win within every regime yet lose overall if it concentrates
        exposure in the bad regime. That is <Strong>Simpson&rsquo;s paradox</Strong>, dissected with numbers in{" "}
        <A href="/probstats/multiple-testing-and-paradoxes">multiple testing &amp; paradoxes</A>; the law of total
        probability above is the tool that resolves it.
      </P>

      <H2>Interview problems</H2>
      <P>
        Five classics of conditioning — in each, the entire difficulty is identifying what you are conditioning on.
      </P>
      <Callout kind="note" title="Problem 1 — Two children, two ambiguities">
        <P>
          A family has two children. (a) Given that at least one is a boy, what is the probability both are boys?
          (b) Given that at least one is a boy <em>born on a Tuesday</em>, what is the probability both are boys?
        </P>
        <P>
          <Strong>Solution.</Strong> (a) Sample space of equally likely sex orders:{" "}
          <MathInline>{"\\{BB, BG, GB, GG\\}"}</MathInline>. Conditioning removes{" "}
          <MathInline>{"GG"}</MathInline>, leaving <MathInline>{"BB"}</MathInline> among three:{" "}
          <MathInline>{"1/3"}</MathInline> — not <MathInline>{"1/2"}</MathInline>, because &ldquo;at least one
          boy&rdquo; is not &ldquo;the first is a boy&rdquo; (that conditioning gives{" "}
          <MathInline>{"1/2"}</MathInline>). (b) Count outcomes over sex&nbsp;&times;&nbsp;weekday (14 types per
          child). Families with a Tuesday boy: <MathInline>{"14^2 - 13^2 = 27"}</MathInline> (complement count); of
          those, both-boys cases: <MathInline>{"7^2 - 6^2 = 13"}</MathInline>. Answer:{" "}
          <MathInline>{"13/27 \\approx 0.481"}</MathInline>. The extra detail <em>almost</em> restores{" "}
          <MathInline>{"1/2"}</MathInline>: the more specific the reported feature, the closer &ldquo;at least one
          such child&rdquo; comes to pointing at a particular child. The meta-lesson —{" "}
          <em>how you learned a fact changes what it tells you</em> — is Monty Hall&rsquo;s lesson too.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — Monty Hall with 100 doors">
        <P>
          100 doors, one car. You pick one; the host, knowing the layout, opens 98 goat doors from the rest. Switch?
        </P>
        <P>
          <Strong>Solution.</Strong> Your door retains its prior <MathInline>{"1/100"}</MathInline>; the host&rsquo;s
          reveals are a deterministic show that squeezes the remaining <MathInline>{"99/100"}</MathInline> onto the
          single unopened door. Switching wins with probability <MathInline>{"99/100"}</MathInline>. This
          exaggerated version is the standard cure for 50/50 intuition — with the formal Bayes computation identical
          to the 3-door case:{" "}
          <MathInline>{"P(E \\mid \\text{your door}) = 1/99"}</MathInline> (host chose which door to leave shut at
          random) versus <MathInline>{"P(E \\mid \\text{that door}) = 1"}</MathInline> (forced), likelihood ratio
          99.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — A fair coin from a biased one (von Neumann)">
        <P>
          You have a coin with unknown bias <MathInline>{"p \\in (0,1)"}</MathInline>. Produce a fair 50/50 bit.
        </P>
        <P>
          <Strong>Solution.</Strong> Flip twice. Output heads on <MathInline>{"HT"}</MathInline>, tails on{" "}
          <MathInline>{"TH"}</MathInline>, and discard-and-repeat on <MathInline>{"HH"}</MathInline> or{" "}
          <MathInline>{"TT"}</MathInline>. By independence,{" "}
          <MathInline>{"P(HT) = p(1-p) = P(TH)"}</MathInline> — the two accepted outcomes are exactly symmetric, so
          conditioned on acceptance each has probability <MathInline>{"1/2"}</MathInline> regardless of{" "}
          <MathInline>{"p"}</MathInline>. Expected flips: acceptance probability per round is{" "}
          <MathInline>{"2p(1-p)"}</MathInline>, so{" "}
          <MathInline>{"\\mathbb{E}[\\text{flips}] = 2/\\big(2p(1-p)\\big) = 1/\\big(p(1-p)\\big)"}</MathInline> — 4
          flips for a fair coin, worse as bias grows. The design pattern — <em>manufacture symmetry, then condition
          on the symmetric subset</em> — recurs across interview problems.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — Die with no sixes: the all-even trap">
        <P>
          Roll a fair die repeatedly until the first 6. Given that every roll in the sequence was even, what is the
          expected number of rolls?
        </P>
        <P>
          <Strong>Solution.</Strong> The famous wrong answer is 3 — &ldquo;given even rolls, it is a fair 3-sided
          die on <MathInline>{"\\{2,4,6\\}"}</MathInline>, so geometric with <MathInline>{"p = 1/3"}</MathInline>.&rdquo; But
          conditioning on &ldquo;<em>all</em> rolls even&rdquo; is a statement about the whole sequence, and long
          sequences are <em>less</em> likely to stay even — the conditioning punishes length. Compute:{" "}
          <MathInline>{"P(N = n, \\text{all even}) = (2/6)^{n-1}(1/6)"}</MathInline> (each pre-6 roll must be 2 or
          4), so{" "}
          <MathInline>{"P(\\text{all even}) = \\tfrac{1/6}{1 - 1/3} = \\tfrac{1}{4}"}</MathInline>, and
        </P>
        <Math>{"\\mathbb{E}[N \\mid \\text{all even}] = \\frac{1}{P(\\text{all even})} \\sum_{n \\ge 1} n \\Big(\\frac{1}{3}\\Big)^{n-1} \\frac{1}{6} = 4 \\cdot \\frac{1}{6} \\cdot \\frac{1}{(1 - 1/3)^2} = \\frac{3}{2}."}</Math>
        <P>
          Expected <em>1.5</em> rolls — shorter than the unconditional 6, and shorter even than the fake
          three-sided-die answer. Conditioning on a survival-type event reshapes the whole distribution; the same
          subtlety underlies survivorship bias in fund databases.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — The false-positive trading signal">
        <P>
          One strategy in fifty has a genuine edge. Your validation pipeline passes 90% of genuine edges and 10% of
          duds. A candidate passes. What is the probability it is genuine — and what after passing a second,
          independent validation?
        </P>
        <P>
          <Strong>Solution.</Strong> Odds form. Prior odds:{" "}
          <MathInline>{"1{:}49"}</MathInline>. Likelihood ratio of a pass:{" "}
          <MathInline>{"0.90/0.10 = 9"}</MathInline>. Posterior odds{" "}
          <MathInline>{"9{:}49"}</MathInline>, i.e.{" "}
          <MathInline>{"P = 9/58 \\approx 15.5\\%"}</MathInline> — a passing grade still means{" "}
          <em>probably a dud</em>. A second independent pass multiplies another 9:{" "}
          <MathInline>{"81{:}49"}</MathInline>, giving{" "}
          <MathInline>{"81/130 \\approx 62\\%"}</MathInline>. Two lessons an interviewer listens for: base rates make
          single confirmations weak, and independent evidence compounds <em>multiplicatively</em> in odds — why{" "}
          <A href="/tutorials/the-gauntlet">the gauntlet</A> stacks tests, and why &ldquo;independent&rdquo; matters:
          re-running a backtest on the same data multiplies by a likelihood ratio of 1.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> events and their probabilities become numbers and their distributions — expectation,
        variance, moment generating functions, and the indicator trick.{" "}
        <A href="/probstats/random-variables">Random variables &amp; moments</A>.
      </P>
    </>
  );
}
