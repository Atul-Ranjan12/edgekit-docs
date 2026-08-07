import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Problem-solving drills" };

export default function Page() {
  return (
    <>
      <H1>Problem-solving drills</H1>
      <Lead>
        You have the theory — twenty-two chapters of it. This closing chapter puts it under load: a general playbook for
        attacking <em>any</em> probability problem — classify the type, name the experiment and its sample space, reach
        for the right tool, sanity-check against limiting cases, simulate when in doubt — plus a twelve-problem gauntlet
        drawn from every part of the series, meant to be attempted cold. Each problem is solved the fast way <em>and</em>{" "}
        the systematic way that survives a change of parameters, with the common wrong answers called out.
      </Lead>

      <Callout kind="tip" title="Intuition — solve by method, not by memory">
        <P>
          Every classic problem in this subject is really a <em>family</em>: one seed question plus an escalation
          ladder. Change a parameter — &ldquo;and if the coin is biased?&rdquo;, &ldquo;and with three players?&rdquo;,
          &ldquo;and what if you can reroll?&rdquo; — and a memorised answer collapses while a method carries over. That
          is why every drill below carries two solutions: the slick one is what taste looks like, the systematic one
          (first-step analysis, indicators, explicit conditioning) is the machine that still works when the parameters
          move. The real test of understanding is not reaching the answer once — it is being able to show a second route
          to it. So after solving each drill, escalate it yourself: move a parameter and check whether your method
          survives.
        </P>
      </Callout>

      <H2>The playbook: classify, assume, sanity-check</H2>
      <P>
        Almost every problem in this subject is an instance of six patterns. The first move — before any algebra — is
        to name the experiment and its sample space (what, exactly, is random, and what is being asked of it), then
        name the pattern, because naming the pattern converts a riddle into a procedure:
      </P>
      <Ul>
        <Li>
          <Strong>Counting.</Strong> Finite, symmetric outcomes: build numerator and denominator, or complement
          (&ldquo;at least one&rdquo; almost always means <MathInline>{"1 - \\mathbb{P}(\\text{none})"}</MathInline>).
          Tools: <A href="/probstats/counting-and-combinatorics">combinatorics</A>, inclusion&ndash;exclusion.
        </Li>
        <Li>
          <Strong>Conditioning.</Strong> Information revealed, sequential structure, &ldquo;given that&rdquo;: write
          Bayes in odds form, or the law of total probability. Tools:{" "}
          <A href="/probstats/probability-axioms">axioms &amp; Bayes</A>.
        </Li>
        <Li>
          <Strong>Indicators.</Strong> &ldquo;Expected number of&rdquo; anything: write the count as a sum of indicator
          variables and use linearity — no independence needed. Tools:{" "}
          <A href="/probstats/random-variables">random variables &amp; moments</A>.
        </Li>
        <Li>
          <Strong>Martingale / optional stopping.</Strong> Fair games, ruin, stopping rules, patterns in coin flips:
          find the martingale, stop it, read off the answer. Tools:{" "}
          <A href="/probstats/martingales-and-stopping">martingales</A>,{" "}
          <A href="/probstats/random-walks-and-brownian-motion">random walks</A>.
        </Li>
        <Li>
          <Strong>Symmetry.</Strong> Exchangeable positions, uniform rotations, &ldquo;by symmetry the answer
          can&rsquo;t depend on&hellip;&rdquo;: often collapses a page of algebra to one line — records, order
          statistics, the airplane seat. Tools: <A href="/probstats/order-statistics">order statistics</A>.
        </Li>
        <Li>
          <Strong>Recursion / first-step analysis.</Strong> Condition on the first move and let the structure repeat:
          expected hitting times, pattern waiting, games with options. Tools:{" "}
          <A href="/probstats/markov-chains">Markov chains</A>.
        </Li>
      </Ul>
      <P>
        Then two habits that cost nothing and rescue stuck attempts. <Strong>State assumptions explicitly</Strong> —
        fair die, independent flips, uniform seating — because half the classic &ldquo;paradoxes&rdquo; (two children,
        envelope games) are ambiguity about the sampling mechanism, and naming the assumption converts a trap into a
        mere clarification. <Strong>Sanity-check with small cases and extremes</Strong>: does the formula
        give the obvious answer at <MathInline>{"n = 1"}</MathInline>? At <MathInline>{"p = 0"}</MathInline> or{" "}
        <MathInline>{"p = 1"}</MathInline>? Is a probability in <MathInline>{"[0, 1]"}</MathInline>, is an expected time
        positive and larger than the trivial lower bound? A ten-second check that catches sign errors is worth more than
        speed.
      </P>
      <P>
        Finally, know the <Strong>canonical constants</Strong>. They are fingerprints — recognising{" "}
        <MathInline>{"1/e"}</MathInline> in a numeric answer tells you a derangement is hiding in the structure, and a
        numeric sanity check needs numbers:
      </P>
      <Table
        head={["Constant", "Value", "Where it appears"]}
        rows={[
          ["1/e", "0.3679", "Derangements; P(Poisson(1) = 0); limit of (1 − 1/n)^n; secretary-rule threshold"],
          ["1 − 1/e", "0.6321", "P(at least one success) in n trials at p = 1/n; P(Exp < its mean)"],
          ["e", "2.7183", "Expected number of uniforms to exceed 1; growth base everywhere"],
          ["ln 2", "0.6931", "Median of the exponential (half-life); 100-prisoners sums"],
          ["π²/6", "1.6449", "Σ 1/n²; variance constant in coupon-collector asymptotics"],
          ["√(2/π)", "0.7979", "E|Z| for a standard normal; mean absolute deviation vs sigma"],
          ["≈ 31%", "0.3118", "100 prisoners with the cycle strategy: 1 − (1/51 + ⋯ + 1/100)"],
          ["Φ(1), Φ(2)", "0.8413, 0.9772", "z-scores by heart; 68–95–99.7; 1.96 for two-sided 95%"],
          ["√(2 ln n)", "grows slowly", "Expected max of n standard normals; best-of-N Sharpe inflation"],
          ["n H_n", "≈ n ln n", "Coupon collector; 6 H₆ = 14.7 rolls to see all die faces"],
        ]}
      />
      <Callout kind="note" title="Quant lens — these games are the desk in miniature">
        These games are not idle puzzles; they are the desk in miniature. Pricing a die game with a reroll option is
        pricing an American option (value of optionality, exercise threshold). Answering a probability question and
        then asking yourself &ldquo;how confident am I?&rdquo; is quoting a market: your answer is a mid, your stated
        uncertainty is the spread, and a desk widens spreads when uncertain exactly as you should hedge your estimate.
        Escalating variants mimic how a trade idea survives contact with changed conditions — the whole culture of{" "}
        <A href="/tutorials/the-math-of-edge">edge thinking</A> compressed into a page of dice and coins.
      </Callout>

      <H2>The gauntlet: twelve problems, two ways each</H2>
      <Callout kind="note" title="Drill 1 — At least one six (de Méré)">
        <P>What is the probability of at least one six in four rolls of a fair die? Classify: counting, complement.</P>
        <P>
          <Strong>Fast.</Strong>{" "}
          <MathInline>{"1 - (5/6)^4 = 1 - 625/1296 = 671/1296 \\approx 0.518"}</MathInline> — just over a half.
        </P>
        <P>
          <Strong>Systematic.</Strong> Inclusion&ndash;exclusion over the four events &ldquo;six on roll{" "}
          <MathInline>{"i"}</MathInline>&rdquo; gives{" "}
          <MathInline>{"4 \\cdot \\tfrac16 - \\binom{4}{2}\\tfrac{1}{36} + \\binom{4}{3}\\tfrac{1}{216} - \\tfrac{1}{1296} = 671/1296"}</MathInline>{" "}
          — same answer, and it shows <em>why</em> the naive sum overcounts.{" "}
          <Strong>Common wrong answer:</Strong> <MathInline>{"4 \\times \\tfrac16 = \\tfrac23"}</MathInline>.
          Probabilities of non-disjoint events do not add; the union bound (
          <A href="/probstats/inequalities-and-bounds">chapter 6</A>) makes 2/3 an upper bound, not an answer. The
          classic escalation — &ldquo;is a double-six in 24 rolls of two dice more likely?&rdquo; — gets{" "}
          <MathInline>{"1 - (35/36)^{24} \\approx 0.491"}</MathInline>: less likely, de Méré&rsquo;s original puzzle.
        </P>
      </Callout>
      <Callout kind="note" title="Drill 2 — The double-headed coin">
        <P>
          A jar holds 1{",\u200a"}000 coins: 999 fair, one double-headed. You pick one at random, flip it ten times, and
          see ten heads. What is the probability you hold the double-headed coin? Classify: conditioning, Bayes.
        </P>
        <P>
          <Strong>Fast (odds form).</Strong> Prior odds <MathInline>{"1 : 999"}</MathInline>; likelihood ratio{" "}
          <MathInline>{"1 / (1/2)^{10} = 1024"}</MathInline>; posterior odds{" "}
          <MathInline>{"1024 : 999"}</MathInline>, so
        </P>
        <Math>{"\\mathbb{P}(\\text{two-headed} \\mid 10\\text{H}) = \\frac{1024}{1024 + 999} \\approx 0.506."}</Math>
        <P>
          <Strong>Systematic.</Strong> Bayes with the law of total probability:{" "}
          <MathInline>{"\\frac{(1/1000) \\cdot 1}{(1/1000) \\cdot 1 + (999/1000)(1/2)^{10}}"}</MathInline> — identical
          arithmetic, more writing. <Strong>Common wrong answers:</Strong> &ldquo;certain, fair coins don&rsquo;t do
          that&rdquo; (ignores that 999 fair coins buy a lot of chances) and{" "}
          <MathInline>{"1 - (1/2)^{10}"}</MathInline> (a likelihood, not a posterior — the base-rate fallacy from{" "}
          <A href="/probstats/probability-axioms">chapter 2</A>, the same error as trusting a lucky backtest without
          asking how many strategies were tried).
        </P>
      </Callout>
      <Callout kind="note" title="Drill 3 — Fixed points of a random permutation">
        <P>
          <MathInline>{"n"}</MathInline> people throw their hats in a pile and each takes one back at random. Expected
          number who get their own hat? Classify: indicators, symmetry.
        </P>
        <P>
          <Strong>Fast.</Strong> Let <MathInline>{"X_i"}</MathInline> indicate person <MathInline>{"i"}</MathInline>{" "}
          matches; <MathInline>{"\\mathbb{P}(X_i = 1) = 1/n"}</MathInline> by symmetry, so by linearity{" "}
          <MathInline>{"\\mathbb{E}[\\sum X_i] = n \\cdot 1/n = 1"}</MathInline> — for every{" "}
          <MathInline>{"n"}</MathInline>, no independence needed.
        </P>
        <P>
          <Strong>Systematic.</Strong> The distribution of matches converges to Poisson(1) (via derangement counts,{" "}
          <MathInline>{"D_n/n! \\to 1/e"}</MathInline>, <A href="/probstats/counting-and-combinatorics">chapter 1</A>),
          so mean <em>and variance</em> are both 1 and{" "}
          <MathInline>{"\\mathbb{P}(\\text{no match}) \\to 1/e \\approx 0.368"}</MathInline> — the escalation answers
          come free. <Strong>Common wrong answer:</Strong> &ldquo;it must shrink as <MathInline>{"n"}</MathInline>{" "}
          grows.&rdquo; Each chance shrinks like <MathInline>{"1/n"}</MathInline> but there are{" "}
          <MathInline>{"n"}</MathInline> of them — the cancellation is exact.
        </P>
      </Callout>
      <Callout kind="note" title="Drill 4 — First six, with a twist">
        <P>
          Expected rolls of a fair die until the first six? And the twist: given that <em>every roll in the sequence was
          even</em>, what is the expected length now? Classify: geometric, then conditioning done honestly.
        </P>
        <P>
          <Strong>Fast.</Strong> Geometric with <MathInline>{"p = 1/6"}</MathInline>: mean{" "}
          <MathInline>{"1/p = 6"}</MathInline> (memorylessness, <A href="/probstats/common-distributions">chapter 4</A>).
          The twist: <Strong>1.5, not 3.</Strong>
        </P>
        <P>
          <Strong>Systematic (the twist).</Strong> The event &ldquo;all rolls even&rdquo; means every pre-six roll was 2
          or 4. Jointly,{" "}
          <MathInline>{"\\mathbb{P}(N = n, \\text{all even}) = (2/6)^{n-1}(1/6)"}</MathInline>, so{" "}
          <MathInline>{"\\mathbb{P}(\\text{all even}) = \\tfrac{1/6}{1 - 1/3} = \\tfrac14"}</MathInline> and{" "}
          <MathInline>{"N \\mid \\text{all even}"}</MathInline> is geometric with{" "}
          <MathInline>{"p = 2/3"}</MathInline>: mean <MathInline>{"3/2"}</MathInline>.{" "}
          <Strong>Common wrong answer:</Strong> 3, from &ldquo;we&rsquo;re rolling a three-sided die{" "}
          <MathInline>{"\\{2,4,6\\}"}</MathInline>.&rdquo; That mis-states the conditioning: long sequences have more
          chances to show an odd number, so conditioning on &ldquo;all even&rdquo; <em>penalises</em> long sequences —
          survivorship bias in miniature, the same force that makes surviving funds look skilled (
          <A href="/probstats/multiple-testing-and-paradoxes">chapter 19</A>).
        </P>
      </Callout>
      <Callout kind="note" title="Drill 5 — All six faces (coupon collector)">
        <P>Expected rolls of a fair die to see every face at least once? Classify: indicators / stage decomposition.</P>
        <P>
          <Strong>Fast.</Strong>{" "}
          <MathInline>{"6 H_6 = 6\\left(1 + \\tfrac12 + \\tfrac13 + \\tfrac14 + \\tfrac15 + \\tfrac16\\right) = 14.7"}</MathInline>.
        </P>
        <P>
          <Strong>Systematic.</Strong> With <MathInline>{"k"}</MathInline> faces already seen, the wait for a new face
          is geometric with <MathInline>{"p = (6-k)/6"}</MathInline>, mean <MathInline>{"6/(6-k)"}</MathInline>; the
          stages are the sum{" "}
          <MathInline>{"\\tfrac66 + \\tfrac65 + \\tfrac64 + \\tfrac63 + \\tfrac62 + \\tfrac61"}</MathInline>{" "}
          <MathInline>{"= 1 + 1.2 + 1.5 + 2 + 3 + 6 = 14.7"}</MathInline>. Note the shape: the first faces are cheap,
          the last face costs 6 on its own (full treatment:{" "}
          <A href="/probstats/probability-brainteasers">brainteasers</A>).{" "}
          <Strong>Common wrong answer:</Strong> 36 (&ldquo;six sixes&rdquo;) or 6 — both ignore that early rolls
          collect multiple faces. Sanity check: it must exceed 6 (need at least six rolls) and be far below 36.
        </P>
      </Callout>
      <Callout kind="note" title="Drill 6 — HH versus HT">
        <P>
          Flipping a fair coin, which takes longer on average to appear: HH or HT? Classify: recursion / martingale.
        </P>
        <P>
          <Strong>Fast (the gambler crowd).</Strong> The ABRACADABRA martingale (
          <A href="/probstats/martingales-and-stopping">chapter 9</A>): the expected time equals the sum of{" "}
          <MathInline>{"2^k"}</MathInline> over every suffix of the pattern that is also a prefix. HH overlaps itself
          (suffix H = prefix H): <MathInline>{"2^2 + 2^1 = 6"}</MathInline>. HT has no self-overlap:{" "}
          <MathInline>{"2^2 = 4"}</MathInline>.
        </P>
        <P>
          <Strong>Systematic (first-step analysis).</Strong> For HH, let{" "}
          <MathInline>{"e_0, e_1"}</MathInline> be expected remaining flips from &ldquo;no progress&rdquo; and
          &ldquo;just flipped H&rdquo;:
        </P>
        <Math>{"e_0 = 1 + \\tfrac12 e_1 + \\tfrac12 e_0, \\qquad e_1 = 1 + \\tfrac12 \\cdot 0 + \\tfrac12 e_0 \\;\\Longrightarrow\\; e_0 = 6."}</Math>
        <P>
          For HT the failure state after H is <em>still H</em> (progress kept), which is exactly why it is faster:{" "}
          <MathInline>{"e_1 = 1 + \\tfrac12 \\cdot 0 + \\tfrac12 e_1 \\Rightarrow e_1 = 2"}</MathInline>,{" "}
          <MathInline>{"e_0 = 4"}</MathInline>. <Strong>Common wrong answer:</Strong> &ldquo;both 4&rdquo; or
          &ldquo;both 6, by symmetry.&rdquo; Both patterns are equally likely in any two given flips — but waiting times
          are about how failures recycle progress, and HH&rsquo;s failure throws you back to zero.
        </P>
      </Callout>
      <Callout kind="note" title="Drill 7 — Gambler&rsquo;s ruin, both numbers">
        <P>
          You start with 20 chips, bet 1 on a fair coin each round, and stop at 0 or 100. Probability you reach 100, and
          expected number of rounds? Classify: martingale / first-step.
        </P>
        <P>
          <Strong>Fast (optional stopping).</Strong> Wealth <MathInline>{"S_n"}</MathInline> is a martingale, so{" "}
          <MathInline>{"20 = \\mathbb{E}[S_\\tau] = 100\\,p_{\\text{win}}"}</MathInline>:{" "}
          <MathInline>{"p_{\\text{win}} = 1/5"}</MathInline>. And <MathInline>{"S_n^2 - n"}</MathInline> is a
          martingale, so{" "}
          <MathInline>{"400 = \\mathbb{E}[S_\\tau^2] - \\mathbb{E}[\\tau] = 10000 \\cdot \\tfrac15 - \\mathbb{E}[\\tau]"}</MathInline>,
          giving <MathInline>{"\\mathbb{E}[\\tau] = 1600 = 20 \\times 80"}</MathInline> — start times distance to the
          far barrier.
        </P>
        <P>
          <Strong>Systematic.</Strong> Solve the linear recursions{" "}
          <MathInline>{"p_k = \\tfrac12 p_{k-1} + \\tfrac12 p_{k+1}"}</MathInline> (linear in{" "}
          <MathInline>{"k"}</MathInline>) and{" "}
          <MathInline>{"t_k = 1 + \\tfrac12 t_{k-1} + \\tfrac12 t_{k+1}"}</MathInline> (quadratic:{" "}
          <MathInline>{"t_k = k(100-k)"}</MathInline>) with boundary zeros — the general machine that also handles the
          biased coin, where the answer becomes the ratio of <MathInline>{"(q/p)^k"}</MathInline> terms (
          <A href="/probstats/martingales-and-stopping">chapter 9</A>).{" "}
          <Strong>Common wrong answer:</Strong> for the duration, guessing something of order 100. Sixteen hundred
          rounds is the point: fair-game escapes are <em>slow</em>, diffusive, scale like distance&sup2; — the{" "}
          <MathInline>{"\\sqrt{t}"}</MathInline> law of <A href="/probstats/random-walks-and-brownian-motion">random
          walks</A> read backwards.
        </P>
      </Callout>
      <Callout kind="note" title="Drill 8 — The broken stick">
        <P>
          A stick is broken at two uniform random points. Probability the three pieces form a triangle? Classify:
          symmetry / geometry.
        </P>
        <P>
          <Strong>Fast.</Strong> A triangle fails iff some piece exceeds <MathInline>{"\\tfrac12"}</MathInline>. By
          symmetry each of the three pieces is the offender with equal probability, and{" "}
          <MathInline>{"\\mathbb{P}(\\text{piece 1} > \\tfrac12)"}</MathInline> — both cuts in the right half —{" "}
          is <MathInline>{"\\tfrac14"}</MathInline>. The events are disjoint (only one piece can exceed half), so{" "}
          <MathInline>{"\\mathbb{P}(\\text{fail}) = 3 \\times \\tfrac14 = \\tfrac34"}</MathInline> and{" "}
          <MathInline>{"\\mathbb{P}(\\text{triangle}) = \\tfrac14"}</MathInline>.
        </P>
        <P>
          <Strong>Systematic.</Strong> With cuts <MathInline>{"U_1, U_2"}</MathInline>, draw the unit square of{" "}
          <MathInline>{"(u_1, u_2)"}</MathInline>: the triangle conditions carve out two triangles of total area{" "}
          <MathInline>{"\\tfrac14"}</MathInline> — the geometric-probability picture from{" "}
          <A href="/probstats/probability-brainteasers">brainteasers</A>.{" "}
          <Strong>Common wrong answer:</Strong> <MathInline>{"\\tfrac12"}</MathInline>, usually from accidentally
          solving the <em>other</em> problem — breaking the stick, then breaking the longer piece — which has a
          different mechanism and answer. Say which breaking procedure you are assuming; that sentence is the trap
          disarmed.
        </P>
      </Callout>
      <Callout kind="note" title="Drill 9 — The airplane seat">
        <P>
          100 passengers board in order; the first lost his boarding pass and sits uniformly at random. Everyone else
          takes their own seat if free, otherwise a uniformly random free seat. Probability the last passenger gets her
          own seat? Classify: symmetry (or recursion).
        </P>
        <P>
          <Strong>Fast (symmetry).</Strong> Follow the &ldquo;displaced&rdquo; chain of seat choices. Every displaced
          chooser picks uniformly among free seats, and the process ends the moment someone picks seat 1 or seat 100.
          Both fatal seats stay available until the end and every random choice treats them identically — so the process
          is equally likely to be killed by either: <MathInline>{"\\mathbb{P} = \\tfrac12"}</MathInline>, for any number
          of passengers.
        </P>
        <P>
          <Strong>Systematic (recursion).</Strong> Let <MathInline>{"p_n"}</MathInline> be the answer for{" "}
          <MathInline>{"n"}</MathInline> passengers. Conditioning on the first choice: own seat (prob{" "}
          <MathInline>{"1/n"}</MathInline>, last passenger safe), last passenger&rsquo;s seat (prob{" "}
          <MathInline>{"1/n"}</MathInline>, doomed), or seat <MathInline>{"k"}</MathInline> — which restarts the same
          problem with <MathInline>{"n - k + 1"}</MathInline> seats. Check{" "}
          <MathInline>{"p_2 = \\tfrac12"}</MathInline> and induct: <MathInline>{"p_n = \\tfrac12"}</MathInline>{" "}
          satisfies the recursion. <Strong>Common wrong answer:</Strong>{" "}
          <MathInline>{"1/100"}</MathInline> (&ldquo;her seat is one of a hundred&rdquo;) — ignores that most of the
          time the chain resolves harmlessly before reaching her; the small-case check{" "}
          <MathInline>{"n = 2"}</MathInline> kills it instantly.
        </P>
      </Callout>
      <Callout kind="note" title="Drill 10 — 5,100 heads in 10,000 flips">
        <P>
          A coin flipped 10{",\u200a"}000 times shows 5{",\u200a"}100 heads. Is it fair? Classify: CLT / hypothesis
          test.
        </P>
        <P>
          <Strong>Fast.</Strong> Under fairness, heads{" "}
          <MathInline>{"\\approx \\mathcal{N}(5000, 50^2)"}</MathInline> since{" "}
          <MathInline>{"\\sqrt{10000 \\cdot \\tfrac12 \\cdot \\tfrac12} = 50"}</MathInline>. Observed z-score{" "}
          <MathInline>{"= 100/50 = 2"}</MathInline>: one-sided p&nbsp;&asymp;&nbsp;0.023, two-sided &asymp; 0.046.
          Suspicious — around the conventional threshold — but 1-in-20 coincidences happen constantly.
        </P>
        <P>
          <Strong>Systematic.</Strong> State the test: <MathInline>{"H_0: p = \\tfrac12"}</MathInline>, binomial exact
          or normal approximation with continuity correction ({" "}
          <MathInline>{"z = 99.5/50 = 1.99"}</MathInline>, immaterial at this <MathInline>{"n"}</MathInline>); and — the
          step that separates a calculation from an analysis — ask <em>how the coin came to be tested</em>. If it was the most extreme of many
          coins examined, the p-value is vacuous until corrected for selection (
          <A href="/probstats/hypothesis-testing">chapter 16</A>,{" "}
          <A href="/probstats/multiple-testing-and-paradoxes">chapter 19</A>) — the exact reason the best-looking of N
          backtests is biased. <Strong>Common wrong answers:</Strong> using{" "}
          <MathInline>{"n p = 5000"}</MathInline> instead of <MathInline>{"\\sqrt{npq} = 50"}</MathInline> for the
          scale, and declaring &ldquo;unfair, definitely&rdquo; from z = 2 — a 2-sigma result is evidence, not proof.
        </P>
      </Callout>
      <Callout kind="note" title="Drill 11 — Uniforms summing past one">
        <P>
          Draw iid Uniform(0,1) variables until their sum exceeds 1. Expected number of draws? Classify: tail-sum +
          a geometric-probability fact.
        </P>
        <P>
          <Strong>Fast.</Strong> <MathInline>{"e \\approx 2.718"}</MathInline> — one of the constants worth owning.
        </P>
        <P>
          <Strong>Systematic.</Strong> The event <MathInline>{"\\{N > n\\}"}</MathInline> is{" "}
          <MathInline>{"\\{U_1 + \\cdots + U_n \\le 1\\}"}</MathInline>, the simplex of volume{" "}
          <MathInline>{"1/n!"}</MathInline> (prove by induction or the ordering argument:{" "}
          <A href="/probstats/probability-brainteasers">brainteasers</A>). The tail-sum formula (
          <A href="/probstats/random-variables">chapter 3</A>) then gives
        </P>
        <Math>{"\\mathbb{E}[N] = \\sum_{n \\ge 0} \\mathbb{P}(N > n) = \\sum_{n \\ge 0} \\frac{1}{n!} = e."}</Math>
        <P>
          <Strong>Common wrong answer:</Strong> 2, from &ldquo;each draw averages <MathInline>{"\\tfrac12"}</MathInline>,
          so two draws average 1.&rdquo; That reasoning computes when the <em>expected sum</em> hits 1, not the expected
          hitting time — and Jensen-style intuition should warn you the stopping rule is biased toward needing the
          overshoot (Wald&rsquo;s identity actually confirms{" "}
          <MathInline>{"\\mathbb{E}[S_N] = e/2 \\approx 1.36 > 1"}</MathInline>: you overshoot on average).
        </P>
      </Callout>
      <Callout kind="note" title="Drill 12 — Price the die game (with reroll options)">
        <P>
          Market-making finale. You roll a fair die and are paid its face value in dollars. (a) What is the fair price
          of the game? (b) Now you may reroll once, keeping only the final roll. (c) Two rerolls. What do you pay, and
          how do you quote it? Classify: expectation, then recursion (value of optionality).
        </P>
        <P>
          <Strong>Fast.</Strong> (a) <MathInline>{"\\mathbb{E}[X] = 3.5"}</MathInline>. (b) Reroll iff the first roll is
          below the continuation value 3.5 — keep 4, 5, 6:
        </P>
        <Math>{"V_1 = \\tfrac12\\,\\mathbb{E}[X \\mid X \\ge 4] + \\tfrac12 \\cdot 3.5 = \\tfrac12(5) + \\tfrac12(3.5) = 4.25."}</Math>
        <P>
          (c) Now the continuation value is <MathInline>{"V_1 = 4.25"}</MathInline>, so keep only 5 or 6:{" "}
          <MathInline>{"V_2 = \\tfrac13(5.5) + \\tfrac23(4.25) = \\tfrac{14}{3} \\approx 4.67"}</MathInline>.
        </P>
        <P>
          <Strong>Systematic.</Strong> The recursion{" "}
          <MathInline>{"V_{k} = \\mathbb{E}[\\max(X, V_{k-1})]"}</MathInline> with{" "}
          <MathInline>{"V_0 = 3.5"}</MathInline> — dynamic programming backwards from the last roll. Each option is worth
          less than the last (4.25, then +0.42) and{" "}
          <MathInline>{"V_k \\uparrow 6"}</MathInline> slowly: optionality has diminishing returns. This <em>is</em> the
          American-option exercise decision in miniature — compare intrinsic value with continuation value (
          <A href="/tutorials/options-and-greeks">options &amp; Greeks</A>).{" "}
          <Strong>Common wrong answers:</Strong> using threshold &ldquo;keep <MathInline>{"\\ge 4"}</MathInline>&rdquo;
          for the two-reroll game too (the threshold must rise with the option count — keep-if-<MathInline>{"\\ge 5"}</MathInline>{" "}
          when continuation is 4.25), and answering (b) with{" "}
          <MathInline>{"\\mathbb{E}[\\max(X_1, X_2)] = 4.47"}</MathInline> — that is the <em>different</em> game where
          you keep the better of two rolls, with no decision in between. As a market maker you would quote around fair
          value with a spread — say <MathInline>{"4.15 / 4.35"}</MathInline> bid-ask for game (b) — wider if the rules
          are ambiguous: your uncertainty is your spread.
        </P>
      </Callout>
      <P>
        The betting escalation of Drill 12 — &ldquo;you can play the game repeatedly with an edge; how much of your
        bankroll per play?&rdquo; — is Kelly&rsquo;s question: maximise{" "}
        <MathInline>{"\\mathbb{E}[\\ln(\\text{wealth})]"}</MathInline>, giving{" "}
        <MathInline>{"f^* = 2p - 1"}</MathInline> for a <MathInline>{"p"}</MathInline>-biased even-money coin (20% of
        bankroll at <MathInline>{"p = 0.6"}</MathInline>). The curve below is the entire risk-management argument in one
        picture: overbetting past <MathInline>{"f^*"}</MathInline> lowers growth and eventually destroys it, which is
        why practitioners bet fractional Kelly — parameter uncertainty (
        <A href="/probstats/bayesian-inference">chapter 17</A>) makes the true <MathInline>{"f^*"}</MathInline> lower
        than the estimated one.
      </P>
      <ChartFigure
        name="tut/kelly_curve"
        alt="Growth rate of wealth as a function of the fraction of bankroll bet, rising to a maximum at the Kelly fraction and then falling steeply through zero into negative growth"
        caption="Long-run growth rate versus fraction of bankroll bet on a favourable game. Growth peaks at the Kelly fraction f*, is roughly flat just below it, and collapses past it — betting double-Kelly gives zero growth and beyond that ruin. The asymmetry is the answer to 'why bet less than Kelly': the penalty for overbetting is far worse than for underbetting."
      />

      <H2>Working the gauntlet: honest self-study</H2>
      <P>
        A problem list only builds skill if it is used honestly. Four habits turn these twelve drills — and any problem
        set — into durable understanding:
      </P>
      <Ul>
        <Li>
          <Strong>Attempt cold before reading anything.</Strong> Cover the solutions, give each problem a real attempt,
          and write down at least the classification even when stuck. Stuck is where the playbook earns its keep: name
          the experiment and sample space, try <MathInline>{"n = 1"}</MathInline> and{" "}
          <MathInline>{"n = 2"}</MathInline> by hand, condition on the first step, hunt for a symmetry, a martingale, a
          generating function. Reading a solution you have not fought for produces recognition, not ability.
        </Li>
        <Li>
          <Strong>Articulate the reasoning — out loud or in writing.</Strong> &ldquo;About 0.51 — exactly{" "}
          <MathInline>{"671/1296"}</MathInline> — assuming a fair die and independent rolls.&rdquo; Forcing the full
          argument into sentences exposes the gaps that silently &ldquo;seeing it&rdquo; hides, and separates what you{" "}
          <em>derived</em> from what you merely recalled. A recalled constant (&ldquo;the answer is{" "}
          <MathInline>{"e"}</MathInline>&rdquo;) should be flagged as recall and backed by the{" "}
          <MathInline>{"1/n!"}</MathInline> derivation — recall without a derivation route is exactly what fails when a
          parameter moves.
        </Li>
        <Li>
          <Strong>Simulate when — and only when — it earns its keep.</Strong> Simulation is the right move to{" "}
          <em>check</em> a derived answer, to explore a variant too gnarly for closed form (three rerolls with a fee;
          pattern races between three players), or to settle an assumption dispute. It is the wrong move as a substitute
          for the two-line argument a problem is really asking for. The strongest finish: state the exact answer, then
          verify it — and know that the verification takes five lines:
        </Li>
      </Ul>
      <CodeBlock
        filename="verify_drills.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
trials = 200_000

# Drill 6: waiting times for HH vs HT (expect 6.0 and 4.0)
def wait(pattern):
    total = 0
    for _ in range(trials // 10):
        window, n = "", 0
        while window != pattern:
            window = (window + "HT"[rng.integers(2)])[-2:]
            n += 1
        total += n
    return total / (trials // 10)

# Drill 12: die game with k reroll options (expect 3.5, 4.25, 4.667)
def die_game(k):
    v = 3.5
    for _ in range(k):                      # V_k = E[max(X, V_{k-1})]
        rolls = rng.integers(1, 7, trials)
        v = np.maximum(rolls, v).mean()
    return v

print("HH:", wait("HH"), " HT:", wait("HT"))
print("die:", [round(die_game(k), 3) for k in (0, 1, 2)])
# HH: ~6.0  HT: ~4.0
# die: [3.5, ~4.25, ~4.67] -- matching the optionality recursion`}
      />
      <P>
        <Strong>And the fourth habit: drill for retention, not exposure.</Strong> Schedule returns to the list — a week
        later, then a month later — and <em>re-derive</em> each answer from scratch rather than recalling it. Spaced
        repetition of derivations, not answers, is what moves these methods from &ldquo;seen it&rdquo; to &ldquo;own
        it.&rdquo; If you can still recall that HH takes 6 flips but can no longer produce the first-step equations or
        the ABRACADABRA argument, the drill is not done.
      </P>
      <Callout kind="warn" title="The wrong answers were not random">
        Look back at the twelve &ldquo;common wrong answers.&rdquo; They are five errors wearing different costumes:
        adding probabilities of non-disjoint events (Drill 1), ignoring base rates and selection (Drills 2, 10),
        confusing the question asked with a nearby easier one (Drills 8, 11, 12), mishandling conditioning (Drill 4),
        and letting symmetry intuition answer an asymmetric question (Drills 6, 9). Problem setters reuse these five
        traps endlessly — and so do markets: every one of them has a P&amp;L-losing twin in{" "}
        <A href="/tutorials/why-backtests-lie">backtest evaluation</A>.
      </Callout>

      <P>
        <Strong>Next:</Strong> the series is complete. The natural continuation is the applied course, where this
        mathematics prices risk, sizes positions, and evaluates strategies on real data —{" "}
        <A href="/tutorials">the edgekit tutorials</A> — or return to the{" "}
        <A href="/probstats">series home</A> to revisit any chapter.
      </P>
    </>
  );
}
