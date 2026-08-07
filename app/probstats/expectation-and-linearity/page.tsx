import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Expectation & the linearity trick" };

export default function Page() {
  return (
    <>
      <H1>Expectation &amp; the linearity trick</H1>
      <Lead>
        <A href="/probstats/random-variables">Random variables &amp; moments</A> defined expectation and stated its
        one superpower: linearity, with no independence required. This chapter is the deep dive on that superpower —
        the single most productive computational idea in probability. The method is three steps long: decompose a
        count into indicators, take expectations, add. It computes in one line what distributions take pages to
        describe — hat-check matches, birthday collisions, records, runs, coupon collections — and it extends to
        second moments and to a tail-sum formula that reads means off survival curves. By the end you should reach
        for indicators <em>reflexively</em> whenever a question begins &ldquo;what is the expected number
        of&hellip;&rdquo;.
      </Lead>

      <Callout kind="tip" title="Intuition — averages commute with everything; distributions commute with nothing">
        <P>
          Most operations in probability fight you: the distribution of a sum is a convolution, the maximum of two
          variables has a new CDF, dependence tangles every joint computation. Expectation is the exception — it
          slides through sums untouched, <em>whatever</em> the dependence between the pieces. So the winning move is
          to rewrite your quantity as a sum of the simplest possible pieces — indicators, which are events wearing
          a 0/1 costume. A complicated random count is a pile of tiny yes/no questions, and the expected count is
          the sum of their yes-probabilities. You never need to know how the answers correlate — until you ask
          about spread or tails, when the correlations come storming back (the closing warning below).
        </P>
      </Callout>

      <H2>Centre of mass, fair price</H2>
      <P>
        Two pictures of <MathInline>{"\\mathbb{E}[X]"}</MathInline> are worth keeping, beyond the defining formula
        in <A href="/probstats/random-variables">random variables &amp; moments</A>. First,{" "}
        <Strong>centre of mass</Strong>: place weight <MathInline>{"p(x)"}</MathInline> at each point{" "}
        <MathInline>{"x"}</MathInline>, and <MathInline>{"\\mathbb{E}[X]"}</MathInline> is where the line balances.
        Balance points respond linearly to shifting and scaling the masses — why linearity <em>should</em> feel
        inevitable — and they chase outliers: a tiny mass placed far out moves the balance point a long way, the
        geometric seed of every fat-tail pathology in <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>.
      </P>
      <P>
        Second, <Strong>fair price</Strong>: <MathInline>{"\\mathbb{E}[X]"}</MathInline> is the unique price at
        which a ticket paying the random amount <MathInline>{"X"}</MathInline> is a break-even trade in the long
        run — charge more and the seller wins on average, less and the buyer does. This is the sense in which
        expectation <em>prices a gamble with a single number</em>, and it is the licence behind every expectancy
        computation on a trading desk: a strategy&rsquo;s worth per trade is{" "}
        <MathInline>{"\\mathbb{E}[\\text{PnL}]"}</MathInline>, full stop (
        <A href="/tutorials/the-math-of-edge">the math of edge</A>). The caveats — infinite means, and the fact
        that a fair price says nothing about the <em>ride</em> — are refinements; the fair-price reading is the
        anchor.
      </P>

      <H2>Linearity: the theorem that asks for nothing</H2>
      <P>
        For any random variables <MathInline>{"X_1, \\dots, X_n"}</MathInline> with finite means and any constants{" "}
        <MathInline>{"a_1, \\dots, a_n"}</MathInline>:
      </P>
      <Math>{"\\mathbb{E}\\big[a_1 X_1 + \\cdots + a_n X_n\\big] = a_1\\,\\mathbb{E}[X_1] + \\cdots + a_n\\,\\mathbb{E}[X_n]."}</Math>
      <P>
        No independence. No identical distributions. No assumptions about the joint behaviour <em>at all</em>. The
        proof (given in full in <A href="/probstats/random-variables">random variables &amp; moments</A>) is one
        rearrangement: write the expectation of the sum against the joint distribution, split the sum, and observe
        that each term only ever consults its own <em>marginal</em> — the joint distribution, where all the
        dependence lives, gets summed out before it can matter.
      </P>
      <Callout kind="tip" title="Why this is genuinely shocking">
        <P>
          Every other summary of a sum depends on the dependence:{" "}
          <MathInline>{"\\operatorname{Var}(X + Y)"}</MathInline> needs the covariance, the distribution of{" "}
          <MathInline>{"X + Y"}</MathInline> needs the entire joint law,{" "}
          <MathInline>{"\\mathbb{E}[\\max(X, Y)]"}</MathInline> and <MathInline>{"\\mathbb{E}[XY]"}</MathInline>{" "}
          both move when correlation moves. The mean of a sum alone is immune, and that immunity makes the
          indicator method a <em>method</em>: carve a count into overlapping, entangled, perfectly correlated
          pieces — however the problem makes convenient — and the expected total still adds up. When a computation
          feels blocked because &ldquo;the events aren&rsquo;t independent,&rdquo; that instinct is the bug: for
          expectations, dependence is never an obstruction.
        </P>
      </Callout>

      <H2>The indicator method, as a recipe</H2>
      <P>
        An indicator <MathInline>{"\\mathbf{1}_{A}"}</MathInline> equals 1 when <MathInline>{"A"}</MathInline>{" "}
        occurs and 0 otherwise, so{" "}
        <MathInline>{"\\mathbb{E}[\\mathbf{1}_A] = 1 \\cdot P(A) + 0 \\cdot P(A^c) = P(A)"}</MathInline> —
        expectations of indicators <em>are</em> probabilities. The recipe:
      </P>
      <Ul>
        <Li>
          <Strong>Step 1 — decompose.</Strong> Recognise your quantity as a count and write{" "}
          <MathInline>{"X = \\sum_{i=1}^{n} \\mathbf{1}_{A_i}"}</MathInline>, where{" "}
          <MathInline>{"A_i"}</MathInline> = &ldquo;the <MathInline>{"i"}</MathInline>-th potential contributor
          actually contributes.&rdquo;
        </Li>
        <Li>
          <Strong>Step 2 — take expectations.</Strong> Linearity:{" "}
          <MathInline>{"\\mathbb{E}[X] = \\sum_i P(A_i)"}</MathInline> — each a <em>one-event</em> probability,
          usually easy, often by symmetry.
        </Li>
        <Li>
          <Strong>Step 3 — sum.</Strong> Frequently all <MathInline>{"P(A_i)"}</MathInline> are equal and the
          answer is <MathInline>{"n \\cdot P(A_1)"}</MathInline>.
        </Li>
      </Ul>
      <P>
        The craft is entirely in Step 1: choosing <em>what to index</em> — items (fixed points), pairs (collisions,
        inversions), positions (records, runs, patterns), boxes (empty cells), or stages of a process (coupon
        collector). Everything after that choice is arithmetic.
      </P>

      <H2>Five classics, fully worked</H2>
      <Callout kind="tip" title="Worked example — the hat-check problem">
        <P>
          <MathInline>{"n"}</MathInline> people leave hats at a party; the hats come back in uniformly random
          order. Expected number of correct returns? Index the people:{" "}
          <MathInline>{"A_i"}</MathInline> = &ldquo;person <MathInline>{"i"}</MathInline> gets hat{" "}
          <MathInline>{"i"}</MathInline>.&rdquo; Hat <MathInline>{"i"}</MathInline> is equally likely to land on
          any of the <MathInline>{"n"}</MathInline> heads, so <MathInline>{"P(A_i) = 1/n"}</MathInline> and
        </P>
        <Math>{"\\mathbb{E}[X] = \\sum_{i=1}^{n} \\frac{1}{n} = 1 \\qquad \\text{for every } n."}</Math>
        <P>
          One expected match whether <MathInline>{"n = 3"}</MathInline> or a million — a surprising invariance,
          delivered without touching the ferociously dependent joint structure (person 1 matching changes everyone
          else&rsquo;s chances). Contrast the <em>distributional</em> question &ldquo;what is{" "}
          <MathInline>{"P(X = 0)"}</MathInline>?&rdquo; — the derangement problem, which needs full
          inclusion–exclusion (<A href="/probstats/counting-and-combinatorics">counting &amp; combinatorics</A>) to
          reach <MathInline>{"\\approx 1/e"}</MathInline>.
        </P>
      </Callout>
      <Callout kind="tip" title="Worked example — birthday collisions">
        <P>
          <MathInline>{"n"}</MathInline> people, 365 equally likely birthdays. Expected number of{" "}
          <em>pairs</em> sharing a birthday? Index the pairs:{" "}
          <MathInline>{"\\binom{n}{2}"}</MathInline> of them, each sharing with probability{" "}
          <MathInline>{"1/365"}</MathInline> (whatever the first person&rsquo;s birthday, the second matches it with
          probability <MathInline>{"1/365"}</MathInline>):
        </P>
        <Math>{"\\mathbb{E}[\\text{collisions}] = \\binom{n}{2}\\frac{1}{365} = \\frac{n(n-1)}{730}."}</Math>
        <P>
          At <MathInline>{"n = 23"}</MathInline>: <MathInline>{"\\tfrac{23 \\cdot 22}{730} = \\tfrac{506}{730} \\approx 0.693"}</MathInline>{" "}
          — crossing <MathInline>{"\\ln 2"}</MathInline> exactly where the birthday <em>probability</em> crosses{" "}
          <MathInline>{"1/2"}</MathInline>. No coincidence: for rare, roughly independent events,{" "}
          <MathInline>{"P(\\text{none}) \\approx e^{-\\mathbb{E}[\\text{count}]}"}</MathInline> — the heuristic
          developed in <A href="/probstats/balls-bins-and-birthdays">balls, bins &amp; birthdays</A>.
        </P>
      </Callout>
      <Callout kind="tip" title="Worked example — records in a random sequence">
        <P>
          Observe <MathInline>{"n"}</MathInline> i.i.d. continuous values (no ties); position{" "}
          <MathInline>{"i"}</MathInline> sets a <Strong>record</Strong> if it exceeds everything before it. By
          symmetry each of the first <MathInline>{"i"}</MathInline> values is equally likely to be their largest,
          so <MathInline>{"P(\\text{record at } i) = 1/i"}</MathInline> and
        </P>
        <Math>{"\\mathbb{E}[\\text{records}] = 1 + \\frac{1}{2} + \\frac{1}{3} + \\cdots + \\frac{1}{n} = H_n \\approx \\ln n + 0.5772."}</Math>
        <P>
          A century of daily data (<MathInline>{"n \\approx 25{,}000"}</MathInline>) should produce only{" "}
          <MathInline>{"H_{25000} \\approx 10.7"}</MathInline> record highs under the i.i.d. null — records are{" "}
          <em>logarithmically</em> rare. The indicators are dependent and non-identically distributed; linearity
          does not blink.
        </P>
      </Callout>
      <Callout kind="tip" title="Worked example — runs in coin flips">
        <P>
          Flip a fair coin <MathInline>{"n"}</MathInline> times; a <Strong>run</Strong> is a maximal block of equal
          outcomes (HHTHH has runs HH, T, HH). Index the <em>boundaries</em>: a new run starts at flip 1, and at
          flip <MathInline>{"i \\ge 2"}</MathInline> exactly when it differs from flip{" "}
          <MathInline>{"i-1"}</MathInline> — probability <MathInline>{"1/2"}</MathInline>:
        </P>
        <Math>{"\\mathbb{E}[\\text{runs}] = 1 + (n-1)\\cdot\\tfrac{1}{2} = \\tfrac{n+1}{2}."}</Math>
        <P>
          100 flips: 50.5 runs expected. Eyeballed randomness looks streaky — a &ldquo;hot regime&rdquo; narrative
          fits almost any fair sequence — and comparing observed runs to <MathInline>{"(n+1)/2"}</MathInline> is
          precisely the runs test for serial dependence.
        </P>
      </Callout>
      <P>
        And a preview: throw <MathInline>{"n"}</MathInline> balls into <MathInline>{"n"}</MathInline> boxes
        uniformly. Indexing the boxes, each is empty with probability{" "}
        <MathInline>{"(1 - \\tfrac{1}{n})^n"}</MathInline>, so the expected number of empty boxes is{" "}
        <MathInline>{"n(1 - \\tfrac{1}{n})^n \\to n/e \\approx 0.368\\,n"}</MathInline> — the opening move of the
        occupancy theory in <A href="/probstats/balls-bins-and-birthdays">balls, bins &amp; birthdays</A>.
      </P>
      <Callout kind="note" title="Quant lens — expected counts run the shop">
        <P>
          Operational questions on a desk are expected-count questions, and linearity answers them without a
          correlation model: expected positions hitting stops today = sum of per-position stop probabilities;
          expected strategies in a 200-strategy scan clearing a Sharpe threshold by luck = 200 × (false positive
          rate) — the arithmetic of{" "}
          <A href="/probstats/multiple-testing-and-paradoxes">multiple testing &amp; paradoxes</A>. All exact under
          arbitrary dependence. What dependence changes is the <em>distribution around</em> the count: correlated
          stops fire together, so a mean of 5 stop-outs can mean &ldquo;5 most days&rdquo; or &ldquo;0 most days,
          50 in a crash.&rdquo; Means for free, tails at a price.
        </P>
      </Callout>

      <H2>Coupon collector, by stage decomposition</H2>
      <P>
        Indicators decompose counts; the same linearity decomposes <em>durations</em>. How many uniform draws from{" "}
        <MathInline>{"n"}</MathInline> coupon types until you own all <MathInline>{"n"}</MathInline>? Stage{" "}
        <MathInline>{"k"}</MathInline> begins when you hold <MathInline>{"k-1"}</MathInline> distinct types and ends
        when a new one arrives; during it each draw is new with probability{" "}
        <MathInline>{"p_k = \\tfrac{n-k+1}{n}"}</MathInline>, so the stage length is geometric with mean{" "}
        <MathInline>{"n/(n-k+1)"}</MathInline>, and linearity glues the stages:
      </P>
      <Math>{"\\mathbb{E}[T] = \\sum_{k=1}^{n} \\frac{n}{n-k+1} = n\\Big(\\frac{1}{n} + \\cdots + \\frac{1}{2} + 1\\Big) = n\\,H_n \\approx n \\ln n."}</Math>
      <P>
        For <MathInline>{"n = 52"}</MathInline>:{" "}
        <MathInline>{"52\\,H_{52} \\approx 52 \\times 4.538 \\approx 236"}</MathInline> draws to see every card. The
        stage lengths happen to be independent, but the proof never used that — only that the total is a sum of
        stages with known means. The harder cousins (unequal coupon probabilities, collect two of each) live in{" "}
        <A href="/probstats/probability-brainteasers">probability brainteasers</A>; stage decomposition is the move
        that opens all of them.
      </P>

      <H2>The tail-sum formula</H2>
      <P>
        For a non-negative integer-valued <MathInline>{"X"}</MathInline>, the mean can be read off the survival
        function — no PMF required:
      </P>
      <Math>{"\\mathbb{E}[X] = \\sum_{k=1}^{\\infty} P(X \\ge k), \\qquad \\text{and continuously,} \\qquad \\mathbb{E}[X] = \\int_0^{\\infty} P(X > t)\\,dt \\;\\; (X \\ge 0)."}</Math>
      <Callout kind="tip" title="Proof — double counting, i.e. indicators again">
        <P>
          The formula <em>is</em> the indicator method applied to thresholds: <MathInline>{"X"}</MathInline> clears
          exactly <MathInline>{"X"}</MathInline> of the thresholds <MathInline>{"1, 2, 3, \\dots"}</MathInline>, so{" "}
          <MathInline>{"X = \\sum_{k \\ge 1} \\mathbf{1}\\{X \\ge k\\}"}</MathInline>. Take expectations — linearity
          is safe for non-negative terms — and each indicator surrenders its probability:
        </P>
        <Math>{"\\mathbb{E}[X] = \\sum_{k \\ge 1} \\mathbb{E}\\big[\\mathbf{1}\\{X \\ge k\\}\\big] = \\sum_{k \\ge 1} P(X \\ge k). \\quad \\blacksquare"}</Math>
        <P>
          The picture is a double count: stack a bar of height <MathInline>{"n"}</MathInline> with mass{" "}
          <MathInline>{"P(X = n)"}</MathInline>; summing bar by bar gives{" "}
          <MathInline>{"\\sum n\\,P(X = n)"}</MathInline>, summing <em>layer by layer</em> gives{" "}
          <MathInline>{"\\sum_k P(X \\ge k)"}</MathInline> — same area, two slicings. The continuous version is the
          same swap with Fubini: the mean is the area under the survival curve.
        </P>
      </Callout>
      <P>
        Two showcase uses. The <Strong>geometric</Strong>:{" "}
        <MathInline>{"P(X \\ge k) = (1-p)^{k-1}"}</MathInline>, so{" "}
        <MathInline>{"\\mathbb{E}[X] = \\sum_{k\\ge1}(1-p)^{k-1} = 1/p"}</MathInline> — two lines, no power-series
        differentiation. Better still, the <Strong>expected maximum</Strong> <MathInline>{"M"}</MathInline> of{" "}
        <MathInline>{"n"}</MathInline> fair dice, where the survival form is natural because maxima have easy CDFs:{" "}
        <MathInline>{"P(M \\ge k) = 1 - P(\\text{all} < k) = 1 - \\big(\\tfrac{k-1}{6}\\big)^n"}</MathInline>, so
      </P>
      <Math>{"\\mathbb{E}[M] = \\sum_{k=1}^{6} \\Big[1 - \\Big(\\tfrac{k-1}{6}\\Big)^{\\!n}\\Big] = 6 - \\frac{1^n + 2^n + \\cdots + 5^n}{6^n}."}</Math>
      <P>
        For <MathInline>{"n = 2"}</MathInline>:{" "}
        <MathInline>{"6 - \\tfrac{1+4+9+16+25}{36} = 6 - \\tfrac{55}{36} = \\tfrac{161}{36} \\approx 4.47"}</MathInline>;
        for <MathInline>{"n = 10"}</MathInline>, <MathInline>{"\\approx 5.86"}</MathInline>. Whenever{" "}
        <MathInline>{"P(X \\ge k)"}</MathInline> is easier than <MathInline>{"P(X = k)"}</MathInline> — maxima,
        waiting times, survival processes — the tail-sum route wins; it is also the identity that finishes
        Wald&rsquo;s theorem in <A href="/probstats/martingales-and-stopping">martingales &amp; optional stopping</A>.
      </P>

      <H2>Second moments: the method extends to pairs</H2>
      <P>
        Squaring a sum of indicators produces indicator pairs, and{" "}
        <MathInline>{"\\mathbf{1}_{A_i}\\mathbf{1}_{A_j} = \\mathbf{1}_{A_i \\cap A_j}"}</MathInline> — linearity
        reaches second moments too:
      </P>
      <Math>{"\\mathbb{E}[X^2] = \\mathbb{E}\\Big[\\sum_i \\sum_j \\mathbf{1}_{A_i}\\mathbf{1}_{A_j}\\Big] = \\sum_i P(A_i) + \\sum_{i \\ne j} P(A_i \\cap A_j)."}</Math>
      <P>
        The diagonal terms reproduce <MathInline>{"\\mathbb{E}[X]"}</MathInline> (indicators square to themselves);
        the off-diagonal terms need <em>pairwise</em> joint probabilities — dependence&rsquo;s first, limited,
        appearance, and still far less than the full joint law.
      </P>
      <Callout kind="tip" title="Worked example — the hat-check count has variance 1">
        <P>
          For the hat-check <MathInline>{"X"}</MathInline>: <MathInline>{"P(A_i) = 1/n"}</MathInline>, and for{" "}
          <MathInline>{"i \\ne j"}</MathInline>,{" "}
          <MathInline>{"P(A_i \\cap A_j) = \\tfrac{1}{n} \\cdot \\tfrac{1}{n-1}"}</MathInline> (hat{" "}
          <MathInline>{"i"}</MathInline> home, then hat <MathInline>{"j"}</MathInline> home among the remaining{" "}
          <MathInline>{"n-1"}</MathInline>). With <MathInline>{"n"}</MathInline> diagonal and{" "}
          <MathInline>{"n(n-1)"}</MathInline> off-diagonal terms:
        </P>
        <Math>{"\\mathbb{E}[X^2] = n \\cdot \\frac{1}{n} + n(n-1) \\cdot \\frac{1}{n(n-1)} = 1 + 1 = 2, \\qquad \\operatorname{Var}(X) = 2 - 1^2 = 1."}</Math>
        <P>
          Mean 1, variance 1, for <em>every</em> <MathInline>{"n \\ge 2"}</MathInline> — and in the limit the count
          converges to <Strong>Poisson(1)</Strong>:{" "}
          <MathInline>{"P(X = k) \\to e^{-1}/k!"}</MathInline>, about 36.8% chance of no match, 36.8% of exactly
          one, 18.4% of two (<A href="/probstats/poisson-processes">Poisson processes</A>).
        </P>
      </Callout>
      <ChartFigure
        name="ps/linearity_indicators"
        alt="Histogram of the number of fixed points of a random permutation of 52 items matching the Poisson(1) probabilities, with the mean marked at exactly 1"
        caption="The hat-check count for n = 52: simulated matches (bars) against Poisson(1) (markers), mean pinned at exactly 1 — as it is for every n. Linearity delivered that mean in one line; pinning down the full distribution took inclusion–exclusion, factorial moments, and a Poisson limit theorem. Means are cheap, distributions are expensive."
      />

      <H2>Symmetry × linearity: expected positions</H2>
      <P>
        The most elegant applications pair linearity with a symmetry argument that makes every{" "}
        <MathInline>{"P(A_i)"}</MathInline> obvious. The canonical example: in a shuffled 52-card deck, how many
        cards come before the first ace, on average?
      </P>
      <Callout kind="tip" title="Worked example — 48/5 cards before the first ace">
        <P>
          Index the 48 non-aces: <MathInline>{"A_i"}</MathInline> = &ldquo;non-ace <MathInline>{"i"}</MathInline>{" "}
          lies before all four aces.&rdquo; The relative order of five specific cards — non-ace{" "}
          <MathInline>{"i"}</MathInline> and the four aces — is uniform over the <MathInline>{"5!"}</MathInline>{" "}
          arrangements, so non-ace <MathInline>{"i"}</MathInline> comes first with probability{" "}
          <MathInline>{"1/5"}</MathInline>. Hence
        </P>
        <Math>{"\\mathbb{E}[\\text{cards before first ace}] = 48 \\cdot \\tfrac{1}{5} = \\tfrac{48}{5} = 9.6,"}</Math>
        <P>
          and the first ace sits at expected position <MathInline>{"9.6 + 1 = 10.6 = 53/5"}</MathInline>. The
          equivalent picture: the four aces split the other 48 cards into 5 exchangeable gaps, each holding{" "}
          <MathInline>{"48/5"}</MathInline> cards on average. Spacing arguments of this kind are developed properly
          in <A href="/probstats/symmetry-and-exchangeability">symmetry &amp; exchangeability</A> and{" "}
          <A href="/probstats/order-statistics">order statistics</A>.
        </P>
      </Callout>
      <H2>Simulation check</H2>
      <P>
        Two headline results — hat-check mean and variance both exactly 1, and records growing like{" "}
        <MathInline>{"H_n"}</MathInline> — verified against theory. Simulation is the honest referee for indicator
        arguments: if your decomposition double-counts or your symmetry claim is wrong, ten lines of numpy say so
        immediately.
      </P>
      <CodeBlock
        filename="linearity_checks.py"
        code={`import numpy as np

rng = np.random.default_rng(7)
trials = 200_000
n = 52

# 1) Hat-check: fixed points of a random permutation of 52 items
perms = np.argsort(rng.random((trials, n)), axis=1)
matches = (perms == np.arange(n)).sum(axis=1)
print(f"E[matches]   = {matches.mean():.4f}   (theory 1, for every n)")
print(f"Var[matches] = {matches.var():.4f}   (theory 1)")

# distribution vs Poisson(1): the mean was one line, this took a limit theorem
from math import e, factorial
for k in range(4):
    emp, thy = (matches == k).mean(), e**-1 / factorial(k)
    print(f"  P(X = {k}) = {emp:.4f}   (Poisson(1): {thy:.4f})")

# 2) Records in an i.i.d. sequence of length 52: E = H_52
x = rng.random((trials, n))
records = (x == np.maximum.accumulate(x, axis=1)).sum(axis=1)
H_n = (1 / np.arange(1, n + 1)).sum()
print(f"E[records]   = {records.mean():.4f}   (theory H_52 = {H_n:.4f})")`}
      />

      <Callout kind="warn" title="Linearity gives means — never distributions">
        <P>
          Two random variables with mean 1 can behave arbitrarily differently: the hat-check count is
          Poisson(1)-like and essentially never exceeds 5; a variable equal to 1000 with probability{" "}
          <MathInline>{"1/1000"}</MathInline> and 0 otherwise also has mean 1 and is a lottery ticket. Linearity
          cannot tell them apart. An indicator computation licenses sentences about <em>averages</em> (&ldquo;one
          match expected&rdquo;), never about <em>probabilities</em> (&ldquo;a match is likely&rdquo;) — converting
          means and second moments into tail control is exactly the job of Markov, Chebyshev, and Chernoff in{" "}
          <A href="/probstats/inequalities-and-bounds">inequalities &amp; tail bounds</A>. In markets the
          distinction is the whole job: two books with identical expectancy can carry utterly different ruin
          probabilities, and confusing the mean for the distribution is how positive-expectancy traders go broke —
          see <A href="/tutorials/position-sizing">position sizing</A>.
        </P>
      </Callout>

      <H2>Practice problems</H2>
      <P>
        Five problems that test the method — attempt each before reading the solution; choosing what to index is
        the whole exercise.
      </P>
      <Callout kind="note" title="Problem 1 — adjacent same-colour pairs in a shuffled deck">
        <P>
          A standard 52-card deck (26 red, 26 black) is shuffled. What is the expected number of adjacent pairs of
          the same colour?
        </P>
        <P>
          <Strong>Solution.</Strong> Index the 51 adjacent positions:{" "}
          <MathInline>{"A_i"}</MathInline> = &ldquo;cards <MathInline>{"i"}</MathInline> and{" "}
          <MathInline>{"i+1"}</MathInline> share a colour.&rdquo; Whatever card sits at position{" "}
          <MathInline>{"i"}</MathInline>, 25 of the remaining 51 match its colour, so{" "}
          <MathInline>{"P(A_i) = 25/51"}</MathInline> by exchangeability. Hence{" "}
          <MathInline>{"\\mathbb{E}[X] = 51 \\cdot \\tfrac{25}{51} = 25"}</MathInline> exactly. The events overlap
          and are negatively dependent through the colour counts — all irrelevant. Lesson: when symmetry makes the
          per-event probability uniform, the answer is (number of slots) × (one probability), and the messy
          dependence never enters.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — distinct values in n die rolls">
        <P>
          Roll a fair die <MathInline>{"n"}</MathInline> times. What is the expected number of distinct faces seen?
        </P>
        <P>
          <Strong>Solution.</Strong> Index the six faces:{" "}
          <MathInline>{"A_j"}</MathInline> = &ldquo;face <MathInline>{"j"}</MathInline> appears at least
          once.&rdquo; The complement is clean:{" "}
          <MathInline>{"P(A_j) = 1 - (5/6)^n"}</MathInline>, so{" "}
          <MathInline>{"\\mathbb{E}[D] = 6\\big(1 - (5/6)^n\\big)"}</MathInline>. Check the extremes:{" "}
          <MathInline>{"n = 1"}</MathInline> gives 1; <MathInline>{"n = 6"}</MathInline> gives{" "}
          <MathInline>{"6(1 - (5/6)^6) \\approx 3.99"}</MathInline> — six rolls see barely four faces on average.
          The same identity with <MathInline>{"n"}</MathInline> boxes and <MathInline>{"n"}</MathInline> balls is
          the bootstrap&rsquo;s &ldquo;63.2% of observations appear in a resample&rdquo; (
          <A href="/probstats/resampling-and-bootstrap">resampling &amp; bootstrap</A>). Lesson: for &ldquo;at
          least once&rdquo; indicators, always pass through the complement.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — local maxima in a random permutation">
        <P>
          In a uniformly random permutation of <MathInline>{"1, \\dots, n"}</MathInline> (<MathInline>{"n \\ge 3"}</MathInline>),
          a position is a local maximum if its value exceeds its neighbours&rsquo; (one neighbour at the ends). Find
          the expected number of local maxima.
        </P>
        <P>
          <Strong>Solution.</Strong> Index the positions. At an interior <MathInline>{"i"}</MathInline>, each of
          the three values at <MathInline>{"i-1, i, i+1"}</MathInline> is equally likely to be the largest:{" "}
          <MathInline>{"P = 1/3"}</MathInline>. At an endpoint, largest of two:{" "}
          <MathInline>{"P = 1/2"}</MathInline>. Therefore
        </P>
        <Math>{"\\mathbb{E}[L] = (n-2)\\cdot\\tfrac{1}{3} + 2\\cdot\\tfrac{1}{2} = \\frac{n-2}{3} + 1 = \\frac{n+1}{3}."}</Math>
        <P>
          For <MathInline>{"n = 10"}</MathInline>: <MathInline>{"11/3 \\approx 3.67"}</MathInline>. Roughly a third
          of any random sequence is a local peak — worth remembering when a chart&rsquo;s &ldquo;resistance
          levels&rdquo; look plentiful. Adjacent indicators are strongly dependent (neighbouring peaks are
          impossible); the answer never noticed. Lesson: local questions need only local symmetry.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — occurrences of HT in n flips">
        <P>
          Flip a fair coin <MathInline>{"n"}</MathInline> times. What is the expected number of times the pattern
          HT appears (in consecutive flips)? And how does HH compare?
        </P>
        <P>
          <Strong>Solution.</Strong> Index the <MathInline>{"n-1"}</MathInline> starting positions:{" "}
          <MathInline>{"P(\\text{HT at } i) = \\tfrac{1}{4}"}</MathInline>, so{" "}
          <MathInline>{"\\mathbb{E} = \\tfrac{n-1}{4}"}</MathInline>. The same computation gives{" "}
          <MathInline>{"\\tfrac{n-1}{4}"}</MathInline> for HH — <em>equal expected counts</em>, even though the
          expected <em>waiting time</em> to the first HH is 6 flips versus 4 for HT (the overlap argument in{" "}
          <A href="/probstats/martingales-and-stopping">martingales &amp; optional stopping</A>). No contradiction:
          HH occurrences arrive in clumps (HHH contains two), rarer to start but bunched when they come. Lesson:
          expected counts are insensitive to clustering; waiting times are made of it — the mean-versus-distribution
          warning in miniature.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — inversions of a random permutation">
        <P>
          An inversion is a pair <MathInline>{"i < j"}</MathInline> whose values appear in decreasing order. Find
          the expected number of inversions of a uniformly random permutation of <MathInline>{"n"}</MathInline>{" "}
          items.
        </P>
        <P>
          <Strong>Solution.</Strong> Index the <MathInline>{"\\binom{n}{2}"}</MathInline> pairs. Each is inverted
          with probability exactly <MathInline>{"1/2"}</MathInline> (swapping the two values is a bijection between
          inverted and non-inverted arrangements), so
        </P>
        <Math>{"\\mathbb{E}[\\text{inversions}] = \\binom{n}{2}\\cdot\\frac{1}{2} = \\frac{n(n-1)}{4}."}</Math>
        <P>
          A shuffled 52-card deck carries <MathInline>{"\\tfrac{52 \\cdot 51}{4} = 663"}</MathInline> expected
          inversions — also the expected number of swaps bubble sort performs, and the centring constant of
          Kendall&rsquo;s tau in <A href="/probstats/regression-inference">regression &amp; inference</A>. Lesson:
          &ldquo;count the pairs, halve by symmetry&rdquo; is a complete proof — the two-element swap is the entire
          argument.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> with the machinery for means in hand, meet the named distributions it computes
        against: <A href="/probstats/common-distributions">The distribution zoo</A>.
      </P>
    </>
  );
}
