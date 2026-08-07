import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Counting & combinatorics" };

export default function Page() {
  return (
    <>
      <H1>Counting &amp; combinatorics</H1>
      <Lead>
        Almost every discrete probability question reduces to counting: favourable outcomes over total outcomes, when
        outcomes are equally likely. This chapter builds the counting toolkit — the multiplication rule, permutations
        and combinations, the binomial theorem, stars and bars, inclusion&ndash;exclusion, derangements, and the
        symmetry arguments that turn pages of algebra into one-line answers. It closes with the birthday problem, the
        first of many places where a quiet exponential sneaks up on your intuition.
      </Lead>

      <Callout kind="tip" title="Intuition — why counting comes first">
        <P>
          The classical definition of probability — <MathInline>{"P(A) = |A|/|\\Omega|"}</MathInline> for equally
          likely outcomes — makes probability <em>literally</em> a counting problem. Classic problems cluster in this territory
          because it has no formulas to hide behind: either you can decompose the outcome space cleanly or you
          cannot. The entire skill is choosing the right decomposition — ordered or unordered, with or without
          replacement, direct count or complement count — and the tools below are exactly that menu.
        </P>
      </Callout>

      <H2>The multiplication rule and ordered selection</H2>
      <P>
        The <Strong>multiplication rule</Strong> is the atom of counting: if a procedure has{" "}
        <MathInline>{"k"}</MathInline> stages and stage <MathInline>{"i"}</MathInline> can be completed in{" "}
        <MathInline>{"n_i"}</MathInline> ways <em>regardless of the earlier choices</em>, the whole procedure has{" "}
        <MathInline>{"n_1 n_2 \\cdots n_k"}</MathInline> outcomes. Everything else in this chapter is this rule plus
        bookkeeping.
      </P>
      <P>
        An <Strong>ordered selection</Strong> of <MathInline>{"k"}</MathInline> distinct items from{" "}
        <MathInline>{"n"}</MathInline> is a <Strong>permutation</Strong>. The first slot has{" "}
        <MathInline>{"n"}</MathInline> choices, the second <MathInline>{"n-1"}</MathInline>, and so on:
      </P>
      <Math>{"P(n,k) = n(n-1)\\cdots(n-k+1) = \\frac{n!}{(n-k)!}, \\qquad P(n,n) = n!"}</Math>
      <Callout kind="tip" title="Worked example — arranging a watchlist">
        <P>
          Display 3 of 8 instruments in ranked dashboard slots:{" "}
          <MathInline>{"P(8,3) = 8 \\cdot 7 \\cdot 6 = 336"}</MathInline> arrangements. Rank all 8 and it is{" "}
          <MathInline>{"8! = 40{,}320"}</MathInline> — factorials explode, which is why brute-force enumeration dies
          fast and clever counting matters.
        </P>
      </Callout>

      <H2>Combinations and the binomial theorem</H2>
      <P>
        When order does not matter, we are counting <Strong>combinations</Strong> — subsets of size{" "}
        <MathInline>{"k"}</MathInline>. The derivation is a deliberate <em>overcount-then-divide</em>: each unordered
        subset of size <MathInline>{"k"}</MathInline> appears exactly <MathInline>{"k!"}</MathInline> times among the
        ordered selections (once per internal ordering), so
      </P>
      <Math>{"\\binom{n}{k} = \\frac{P(n,k)}{k!} = \\frac{n!}{k!\\,(n-k)!}."}</Math>
      <P>
        Two identities do most of the work in practice. <Strong>Symmetry</Strong>,{" "}
        <MathInline>{"\\binom{n}{k} = \\binom{n}{n-k}"}</MathInline>, because choosing which{" "}
        <MathInline>{"k"}</MathInline> to include is the same as choosing which <MathInline>{"n-k"}</MathInline> to
        exclude. And <Strong>Pascal&rsquo;s identity</Strong>:
      </P>
      <Math>{"\\binom{n}{k} = \\binom{n-1}{k-1} + \\binom{n-1}{k}."}</Math>
      <Callout kind="tip" title="Proof — Pascal's identity by conditioning on one element">
        <P>
          Fix a particular element, say item <MathInline>{"n"}</MathInline>. Every size-
          <MathInline>{"k"}</MathInline> subset either contains it or not. Subsets that contain it are completed by
          choosing <MathInline>{"k-1"}</MathInline> of the remaining <MathInline>{"n-1"}</MathInline>:{" "}
          <MathInline>{"\\binom{n-1}{k-1}"}</MathInline> ways. Subsets that avoid it choose all{" "}
          <MathInline>{"k"}</MathInline> from the other <MathInline>{"n-1"}</MathInline>:{" "}
          <MathInline>{"\\binom{n-1}{k}"}</MathInline> ways. The two cases are disjoint and exhaustive, so they add.{" "}
          <span>&#9632;</span> This &ldquo;condition on one element&rdquo; move is a template — the same trick proves
          many binomial identities without algebra.
        </P>
      </Callout>
      <ChartFigure
        name="ps/pascals_triangle"
        alt="Pascal's triangle with binomial coefficients, highlighting how each entry is the sum of the two above it"
        caption="Pascal's triangle: row n lists C(n,0) … C(n,n), and each entry is the sum of the two above it — Pascal's identity made visual. The rows also sum to 2^n (every subset is in or out) and, normalised, converge to the binomial distribution's bell shape."
      />
      <P>
        The <Strong>binomial theorem</Strong> is the algebraic face of the same count:
      </P>
      <Math>{"(x+y)^n = \\sum_{k=0}^{n} \\binom{n}{k} x^k y^{n-k}."}</Math>
      <Callout kind="tip" title="Proof sketch — binomial theorem by choosing factors">
        <P>
          Expand <MathInline>{"(x+y)^n"}</MathInline> as a product of <MathInline>{"n"}</MathInline> brackets. Each
          term in the expansion picks either <MathInline>{"x"}</MathInline> or <MathInline>{"y"}</MathInline> from
          every bracket, so a term equal to <MathInline>{"x^k y^{n-k}"}</MathInline> arises once for every choice of{" "}
          <em>which</em> <MathInline>{"k"}</MathInline> brackets contribute the <MathInline>{"x"}</MathInline> — and
          there are exactly <MathInline>{"\\binom{n}{k}"}</MathInline> such choices. <span>&#9632;</span> Setting{" "}
          <MathInline>{"x = y = 1"}</MathInline> gives <MathInline>{"\\sum_k \\binom{n}{k} = 2^n"}</MathInline> (every
          element in or out), and <MathInline>{"x = p,\\ y = 1-p"}</MathInline> shows binomial probabilities sum to 1
          — the distribution you will meet properly in{" "}
          <A href="/probstats/common-distributions">the distribution zoo</A>.
        </P>
      </Callout>
      <Callout kind="tip" title="Worked example — committee counts by hand">
        <P>
          From 12 analysts, how many ways to form a research pod of 4?{" "}
          <MathInline>{"\\binom{12}{4} = \\frac{12 \\cdot 11 \\cdot 10 \\cdot 9}{4!} = \\frac{11{,}880}{24} = 495"}</MathInline>.
          If the pod must contain exactly 2 of the 5 seniors (and so 2 of the 7 juniors), count each group
          independently and multiply: <MathInline>{"\\binom{5}{2}\\binom{7}{2} = 10 \\cdot 21 = 210"}</MathInline>.
          The multiplication rule glues independent sub-counts together.
        </P>
      </Callout>

      <H2>Stars and bars</H2>
      <P>
        How many ways can you place <MathInline>{"n"}</MathInline> identical items into{" "}
        <MathInline>{"k"}</MathInline> labelled boxes — equivalently, how many non-negative integer solutions has{" "}
        <MathInline>{"x_1 + x_2 + \\cdots + x_k = n"}</MathInline>? The answer:
      </P>
      <Math>{"\\binom{n+k-1}{k-1}."}</Math>
      <Callout kind="tip" title="Proof — the stars-and-bars bijection">
        <P>
          Write the <MathInline>{"n"}</MathInline> items as stars and insert <MathInline>{"k-1"}</MathInline> bars to
          cut the row into <MathInline>{"k"}</MathInline> segments; segment <MathInline>{"i"}</MathInline>&rsquo;s
          star-count is <MathInline>{"x_i"}</MathInline>. For example{" "}
          <MathInline>{"\\star\\star\\,|\\,\\star\\,|\\,{}\\,|\\,\\star"}</MathInline> encodes{" "}
          <MathInline>{"(2,1,0,1)"}</MathInline>. Every arrangement of <MathInline>{"n"}</MathInline> stars and{" "}
          <MathInline>{"k-1"}</MathInline> bars corresponds to exactly one solution and vice versa, and arranging
          them means choosing which <MathInline>{"k-1"}</MathInline> of the <MathInline>{"n+k-1"}</MathInline>{" "}
          positions hold bars: <MathInline>{"\\binom{n+k-1}{k-1}"}</MathInline>. <span>&#9632;</span> For strictly
          positive solutions (<MathInline>{"x_i \\ge 1"}</MathInline>), first give each box one star, leaving{" "}
          <MathInline>{"n-k"}</MathInline> free: <MathInline>{"\\binom{n-1}{k-1}"}</MathInline>.
        </P>
      </Callout>
      <Callout kind="tip" title="Worked example — allocating risk units">
        <P>
          You have 10 identical 1R risk units to spread across 4 strategies (a strategy may get zero). Solutions of{" "}
          <MathInline>{"x_1+x_2+x_3+x_4 = 10"}</MathInline>:{" "}
          <MathInline>{"\\binom{13}{3} = 286"}</MathInline> allocations. Require every strategy to get at least one
          unit and it drops to <MathInline>{"\\binom{9}{3} = 84"}</MathInline>. Which allocation is <em>best</em> is
          a sizing question (<A href="/tutorials/the-math-of-edge">the math of edge</A>); sizing the search space is
          where any grid search starts.
        </P>
      </Callout>

      <H2>Inclusion&ndash;exclusion</H2>
      <P>
        Unions are awkward because events overlap; inclusion&ndash;exclusion corrects the double counting. For two
        and three events:
      </P>
      <Math>{"P(A \\cup B) = P(A) + P(B) - P(A \\cap B),"}</Math>
      <Math>{"P(A \\cup B \\cup C) = P(A)+P(B)+P(C) - P(AB) - P(AC) - P(BC) + P(ABC),"}</Math>
      <P>and in general, for events <MathInline>{"A_1,\\dots,A_n"}</MathInline>:</P>
      <Math>{"P\\Big(\\bigcup_{i=1}^n A_i\\Big) = \\sum_i P(A_i) - \\sum_{i<j} P(A_i A_j) + \\sum_{i<j<k} P(A_i A_j A_k) - \\cdots + (-1)^{n+1} P(A_1 \\cdots A_n)."}</Math>
      <Callout kind="tip" title="Proof — two sets exactly, general case by counting an element">
        <P>
          <Strong>Two sets.</Strong> Decompose the union into disjoint pieces:{" "}
          <MathInline>{"A \\cup B = (A \\setminus B) \\cup (B \\setminus A) \\cup (A \\cap B)"}</MathInline>.
          Additivity over disjoint events gives{" "}
          <MathInline>{"P(A\\cup B) = P(A\\setminus B) + P(B\\setminus A) + P(AB)"}</MathInline>. Since{" "}
          <MathInline>{"P(A) = P(A\\setminus B) + P(AB)"}</MathInline> and similarly for{" "}
          <MathInline>{"B"}</MathInline>, substituting yields{" "}
          <MathInline>{"P(A)+P(B)-P(AB)"}</MathInline>. <span>&#9632;</span>
        </P>
        <P>
          <Strong>General case (sketch).</Strong> Take an outcome belonging to exactly{" "}
          <MathInline>{"m \\ge 1"}</MathInline> of the events. On the left it is counted once. On the right it is
          counted <MathInline>{"\\binom{m}{1} - \\binom{m}{2} + \\binom{m}{3} - \\cdots"}</MathInline> times, and by
          the binomial theorem applied to <MathInline>{"0 = (1-1)^m"}</MathInline> this alternating sum equals
          exactly 1. Every outcome is counted once on both sides, so the identity holds. <span>&#9632;</span>
        </P>
      </Callout>
      <Callout kind="tip" title="Worked example — divisible by 2 or 3">
        <P>
          How many integers in <MathInline>{"\\{1,\\dots,100\\}"}</MathInline> are divisible by 2 or 3? Multiples of
          2: 50. Multiples of 3: 33. Multiples of 6 (counted twice): 16. Total:{" "}
          <MathInline>{"50 + 33 - 16 = 67"}</MathInline>. Note the rhythm — add the singles, subtract the pairs —
          which scales mechanically to any number of conditions.
        </P>
      </Callout>
      <P>
        Truncating the alternating sum after the first term gives the <Strong>union bound</Strong>{" "}
        <MathInline>{"P(\\cup_i A_i) \\le \\sum_i P(A_i)"}</MathInline> — proved properly in{" "}
        <A href="/probstats/probability-axioms">the axioms chapter</A> and the engine behind Bonferroni corrections in{" "}
        <A href="/probstats/multiple-testing-and-paradoxes">multiple testing</A>.
      </P>

      <H2>Derangements and the 1/e law</H2>
      <P>
        A <Strong>derangement</Strong> is a permutation with no fixed point — <MathInline>{"n"}</MathInline> people
        toss their hats in a pile, each takes one back at random, and <em>nobody</em> gets their own. Let{" "}
        <MathInline>{"D_n"}</MathInline> count them. Inclusion&ndash;exclusion cracks this in three lines.
      </P>
      <Callout kind="tip" title="Proof — counting derangements, and the limit 1/e">
        <P>
          Let <MathInline>{"A_i"}</MathInline> be the event that person <MathInline>{"i"}</MathInline> gets their own
          hat. We want the complement of <MathInline>{"\\cup_i A_i"}</MathInline>. Any intersection of{" "}
          <MathInline>{"k"}</MathInline> specific <MathInline>{"A_i"}</MathInline>&rsquo;s fixes those{" "}
          <MathInline>{"k"}</MathInline> hats and permutes the rest freely:{" "}
          <MathInline>{"(n-k)!"}</MathInline> permutations, and there are{" "}
          <MathInline>{"\\binom{n}{k}"}</MathInline> ways to pick which <MathInline>{"k"}</MathInline>. So by
          inclusion&ndash;exclusion,
        </P>
        <Math>{"D_n = \\sum_{k=0}^{n} (-1)^k \\binom{n}{k} (n-k)! = n! \\sum_{k=0}^{n} \\frac{(-1)^k}{k!}."}</Math>
        <P>
          The sum is the partial Taylor series of <MathInline>{"e^{-1}"}</MathInline>, so
        </P>
        <Math>{"\\frac{D_n}{n!} = \\sum_{k=0}^{n} \\frac{(-1)^k}{k!} \\;\\longrightarrow\\; \\frac{1}{e} \\approx 0.3679. \\quad \\blacksquare"}</Math>
        <P>
          Convergence is astonishingly fast — the error is below <MathInline>{"1/(n+1)!"}</MathInline>. The chance
          that <em>at least one</em> person gets their own hat is{" "}
          <MathInline>{"1 - 1/e \\approx 0.632"}</MathInline> — a constant worth memorising; it reappears as the
          chance an observation enters a bootstrap resample in{" "}
          <A href="/probstats/resampling-and-bootstrap">resampling</A>.
        </P>
      </Callout>
      <Table
        head={["n", "D_n", "D_n / n!"]}
        rows={[
          ["3", "2", "0.3333"],
          ["4", "9", "0.3750"],
          ["6", "265", "0.3681"],
          ["10", "1,334,961", "0.36788 (1/e to 5 dp)"],
        ]}
      />

      <H2>Symmetry arguments</H2>
      <P>
        The fastest counting is the counting you avoid. A <Strong>symmetry argument</Strong> notes that the random
        mechanism treats certain outcomes identically, so their probabilities must be equal — no enumeration needed.
      </P>
      <Ul>
        <Li>
          <Strong>Any position is as good as the first.</Strong> Shuffle a deck: the probability the <em>17th</em>{" "}
          card is an ace is <MathInline>{"4/52"}</MathInline>, same as the first — the shuffle is exchangeable, so
          every position sees the same marginal distribution.
        </Li>
        <Li>
          <Strong>Relative order is uniform.</Strong> Among <MathInline>{"k"}</MathInline> distinct exchangeable
          draws, all <MathInline>{"k!"}</MathInline> orderings are equally likely — the germ of{" "}
          <A href="/probstats/order-statistics">order statistics</A> and of the fact that a record at time{" "}
          <MathInline>{"n"}</MathInline> has probability <MathInline>{"1/n"}</MathInline>.
        </Li>
        <Li>
          <Strong>Pair up outcomes.</Strong> A random walk&rsquo;s paths reflect into equally likely mirror paths —
          the reflection principle of{" "}
          <A href="/probstats/random-walks-and-brownian-motion">random walks &amp; Brownian motion</A> is a symmetry
          argument in disguise.
        </Li>
      </Ul>
      <Callout kind="tip" title="Worked example — second ace, by symmetry">
        <P>
          Deal two cards. What is <MathInline>{"P(\\text{second card is an ace})"}</MathInline>? The brute-force way
          conditions on the first card:{" "}
          <MathInline>{"\\frac{4}{52}\\cdot\\frac{3}{51} + \\frac{48}{52}\\cdot\\frac{4}{51} = \\frac{12 + 192}{2652} = \\frac{204}{2652} = \\frac{1}{13}"}</MathInline>.
          The symmetry way: the second card is a uniformly random card, so <MathInline>{"4/52 = 1/13"}</MathInline>.
          Same answer, zero algebra. The best practice questions are deliberately set up so the conditional route is a slog
          and the symmetry route is one sentence.
        </P>
      </Callout>

      <H2>The birthday problem</H2>
      <P>
        Among <MathInline>{"n"}</MathInline> people with uniformly random birthdays over 365 days, what is the chance
        two share a birthday? Count the complement — all birthdays distinct — with the multiplication rule:
      </P>
      <Math>{"P(\\text{no match}) = \\prod_{i=0}^{n-1} \\frac{365 - i}{365} = \\prod_{i=1}^{n-1} \\Big(1 - \\frac{i}{365}\\Big)."}</Math>
      <Callout kind="tip" title="Derivation — the exponential approximation">
        <P>
          Take logs and use <MathInline>{"\\ln(1-x) \\approx -x"}</MathInline> for small{" "}
          <MathInline>{"x"}</MathInline>:
        </P>
        <Math>{"\\ln P(\\text{no match}) = \\sum_{i=1}^{n-1} \\ln\\Big(1 - \\frac{i}{365}\\Big) \\approx -\\sum_{i=1}^{n-1} \\frac{i}{365} = -\\frac{n(n-1)}{2 \\cdot 365}."}</Math>
        <P>So the collision probability is approximately</P>
        <Math>{"P(\\text{match}) \\approx 1 - \\exp\\!\\Big(-\\frac{n(n-1)}{730}\\Big) \\approx 1 - e^{-n^2/730}."}</Math>
        <P>
          Setting this to <MathInline>{"1/2"}</MathInline> gives{" "}
          <MathInline>{"n \\approx \\sqrt{730 \\ln 2} \\approx 22.5"}</MathInline> — hence the famous answer{" "}
          <Strong>23</Strong>. The mechanism: the number of <em>pairs</em> grows like{" "}
          <MathInline>{"n^2/2"}</MathInline> — with 23 people there are already{" "}
          <MathInline>{"\\binom{23}{2} = 253"}</MathInline> chances to collide. Intuition tracks{" "}
          <MathInline>{"n"}</MathInline>; probability tracks <MathInline>{"n^2"}</MathInline>. Exact values:{" "}
          <MathInline>{"0.5073"}</MathInline> at <MathInline>{"n = 23"}</MathInline>,{" "}
          <MathInline>{"0.9704"}</MathInline> by <MathInline>{"n = 50"}</MathInline>.
        </P>
      </Callout>
      <ChartFigure
        name="ps/birthday_paradox"
        alt="Probability of at least one shared birthday versus group size, crossing 50 percent near 23 people, with the exponential approximation overlaid"
        caption="The birthday problem: exact collision probability (solid) against group size, with the 1 − exp(−n(n−1)/730) approximation (dashed) nearly on top of it. The curve crosses 1/2 at n = 23 and is nearly certain by 60 — pair counts grow quadratically, so collisions arrive far earlier than linear intuition expects."
      />
      <Callout kind="note" title="Quant lens — backtest collisions and the combinatorics of overfitting">
        <P>
          The birthday effect is the statistical heart of data snooping: test many strategy variants and the implicit
          comparisons grow combinatorially, so &ldquo;surprising&rdquo; coincidences become near-certain by chance. A
          grid of 5 entry rules &times; 6 exit rules &times; 10 lookbacks is already{" "}
          <MathInline>{"300"}</MathInline> strategies by the multiplication rule; the expected maximum Sharpe among
          them grows like <MathInline>{"\\sqrt{2 \\ln N}"}</MathInline> even when every strategy is pure noise. The
          counting above is how you <em>size the search space you actually explored</em> — the first number an honest{" "}
          <A href="/tutorials/why-backtests-lie">backtest audit</A> asks for, and the input to the corrections in{" "}
          <A href="/probstats/multiple-testing-and-paradoxes">multiple testing &amp; paradoxes</A>.
        </P>
      </Callout>
      <P>
        Simulation confirms both headline constants — the <MathInline>{"50.7\\%"}</MathInline> birthday collision at{" "}
        <MathInline>{"n=23"}</MathInline> and the <MathInline>{"1/e"}</MathInline> derangement law:
      </P>
      <CodeBlock
        filename="counting_checks.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
trials = 200_000

# --- Birthday problem: P(shared birthday) among n = 23 people ---
n = 23
bdays = rng.integers(0, 365, size=(trials, n))
s = np.sort(bdays, axis=1)
collide = (np.diff(s, axis=1) == 0).any(axis=1)
print(f"P(match), n=23:  {collide.mean():.4f}   (exact 0.5073)")

# --- Derangements: P(no fixed point) for a random permutation, n = 10 ---
m = 10
perms = np.argsort(rng.random((trials, m)), axis=1)   # uniform random permutations
no_fixed = ~(perms == np.arange(m)).any(axis=1)
print(f"P(derangement):  {no_fixed.mean():.4f}   (1/e = {1/np.e:.4f})")`}
      />

      <H2>Sampling with and without replacement</H2>
      <P>
        The last distinction the toolkit needs: does a draw change the pool? Draw <MathInline>{"n"}</MathInline>{" "}
        items from a population of <MathInline>{"N"}</MathInline> containing <MathInline>{"K"}</MathInline>{" "}
        &ldquo;successes.&rdquo;
      </P>
      <Ul>
        <Li>
          <Strong>With replacement</Strong> — draws are independent, each a success with probability{" "}
          <MathInline>{"p = K/N"}</MathInline>. The success count is <Strong>binomial</Strong>:{" "}
          <MathInline>{"P(X = k) = \\binom{n}{k} p^k (1-p)^{n-k}"}</MathInline>.
        </Li>
        <Li>
          <Strong>Without replacement</Strong> — draws deplete the pool and are dependent. The count is{" "}
          <Strong>hypergeometric</Strong>, a pure ratio of combination counts:{" "}
          <MathInline>{"P(X = k) = \\binom{K}{k}\\binom{N-K}{n-k} \\big/ \\binom{N}{n}"}</MathInline> — choose which
          successes, choose which failures, over all ways to choose the sample.
        </Li>
      </Ul>
      <P>
        Both have mean <MathInline>{"np"}</MathInline>, but the hypergeometric variance carries the{" "}
        <Strong>finite-population correction</Strong> <MathInline>{"\\tfrac{N-n}{N-1}"}</MathInline> — sampling
        without replacement is <em>less</em> variable, because each draw removes what you drew. When{" "}
        <MathInline>{"N \\gg n"}</MathInline> the correction vanishes and the two coincide. Both distributions get
        full treatment in <A href="/probstats/common-distributions">the distribution zoo</A>.
      </P>
      <Callout kind="tip" title="Worked example — at least one ace in a 5-card hand">
        <P>
          Complement count:{" "}
          <MathInline>{"P(\\text{no ace}) = \\binom{48}{5}/\\binom{52}{5} = \\frac{1{,}712{,}304}{2{,}598{,}960} \\approx 0.6588"}</MathInline>,
          so <MathInline>{"P(\\text{at least one ace}) \\approx 0.3412"}</MathInline>. The pattern —{" "}
          <em>&ldquo;at least one&rdquo; means complement of &ldquo;none&rdquo;</em> — is the single most-used move
          in counting problems.
        </P>
      </Callout>

      <H2>Practice problems</H2>
      <P>
        Six classics — note how often the slick answer is a complement, a symmetry, or a division by an overcount.
      </P>
      <Callout kind="note" title="Problem 1 — Handshakes">
        <P>
          At a meeting of <MathInline>{"n"}</MathInline> people, everyone shakes hands with everyone else exactly
          once. How many handshakes? If there were 66 handshakes, how many people attended?
        </P>
        <P>
          <Strong>Solution.</Strong> A handshake is an unordered pair of people:{" "}
          <MathInline>{"\\binom{n}{2} = \\frac{n(n-1)}{2}"}</MathInline>. (Slick double-count: each of{" "}
          <MathInline>{"n"}</MathInline> people shakes <MathInline>{"n-1"}</MathInline> hands, and each shake is
          counted twice — divide by 2.) For 66:{" "}
          <MathInline>{"n(n-1) = 132 = 12 \\cdot 11"}</MathInline>, so <MathInline>{"n = 12"}</MathInline>. Notice
          this is the same <MathInline>{"\\binom{n}{2}"}</MathInline> that counts pairwise correlations in an{" "}
          <MathInline>{"n"}</MathInline>-asset portfolio and pairwise collisions in the birthday problem.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — Splitting into two teams">
        <P>How many ways can 10 people be split into two teams of 5?</P>
        <P>
          <Strong>Solution.</Strong> The trap is <MathInline>{"\\binom{10}{5} = 252"}</MathInline>. That counts{" "}
          <em>labelled</em> teams (&ldquo;team A gets these five&rdquo;) — but choosing five people for team A and
          choosing their five complements produce the same <em>split</em>. Each unlabelled split is counted twice, so
          the answer is <MathInline>{"252/2 = 126"}</MathInline>. Generalisation worth stating aloud:{" "}
          <MathInline>{"m"}</MathInline> unlabelled groups of <MathInline>{"k"}</MathInline> give{" "}
          <MathInline>{"(mk)!/\\big((k!)^m m!\\big)"}</MathInline>. Overcount-then-divide, again.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — De Méré's bet: at least one six">
        <P>
          Which is more likely: at least one 6 in 4 rolls of a die, or at least one double-6 in 24 rolls of two dice?
        </P>
        <P>
          <Strong>Solution.</Strong> Complements.{" "}
          <MathInline>{"P_1 = 1 - (5/6)^4 = 1 - 0.4823 = 0.5177"}</MathInline>, while{" "}
          <MathInline>{"P_2 = 1 - (35/36)^{24} = 1 - 0.5086 = 0.4914"}</MathInline>. The first bet wins in the long
          run; the second loses — the discrepancy that sent de M&eacute;r&eacute; to Pascal and Fermat. The naive
          intuition <MathInline>{"4 \\cdot \\tfrac16 = 24 \\cdot \\tfrac1{36}"}</MathInline> fails because
          probabilities of unions are not sums — inclusion&ndash;exclusion is exactly the ignored correction.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — The hat-check (derangement) problem">
        <P>
          100 traders leave badges at reception; the receptionist hands them back uniformly at random. What is the
          probability nobody receives their own badge? What is the expected number who do?
        </P>
        <P>
          <Strong>Solution.</Strong> From the derangement derivation above,{" "}
          <MathInline>{"P(\\text{nobody matches}) = D_{100}/100! = \\sum_{k=0}^{100} (-1)^k/k! \\approx 1/e \\approx 0.3679"}</MathInline>{" "}
          — effectively exact at <MathInline>{"n = 100"}</MathInline>. For the expected number of matches, use
          indicators: <MathInline>{"X = \\sum_i \\mathbf{1}_i"}</MathInline> with{" "}
          <MathInline>{"P(\\mathbf{1}_i = 1) = 1/100"}</MathInline>, so{" "}
          <MathInline>{"\\mathbb{E}[X] = 100 \\cdot \\tfrac{1}{100} = 1"}</MathInline> — exactly one match on
          average, for <em>any</em> <MathInline>{"n"}</MathInline>, despite the dependence between indicators. That
          trick gets a full section in <A href="/probstats/random-variables">random variables &amp; moments</A>.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — Count the full houses">
        <P>How many 5-card poker hands are a full house (three of one rank, two of another), and what is the probability?</P>
        <P>
          <Strong>Solution.</Strong> Build the hand by stages with the multiplication rule: choose the trip rank
          (13), its three suits (<MathInline>{"\\binom{4}{3} = 4"}</MathInline>), the pair rank (12 — order matters
          here because trip-rank and pair-rank play different roles), its two suits (<MathInline>{"\\binom{4}{2} = 6"}</MathInline>):{" "}
          <MathInline>{"13 \\cdot 4 \\cdot 12 \\cdot 6 = 3744"}</MathInline> hands. Probability:{" "}
          <MathInline>{"3744 / \\binom{52}{5} = 3744/2{,}598{,}960 \\approx 0.00144"}</MathInline>, about 1 in 694.
          The classic error is using <MathInline>{"\\binom{13}{2}"}</MathInline> for the ranks — that treats
          trip-rank and pair-rank as interchangeable, and they are not: KKK-QQ and QQQ-KK are different hands.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 6 — Birthday variants">
        <P>
          (a) How many people are needed for a 50% chance someone shares <em>your</em> birthday? (b) Roughly how many
          for a 50% chance of a three-way birthday collision?
        </P>
        <P>
          <Strong>Solution.</Strong> (a) This is <em>not</em> 23 — matching a fixed day kills the quadratic pair
          effect. <MathInline>{"P(\\text{no match to you}) = (364/365)^n"}</MathInline>; setting it to{" "}
          <MathInline>{"1/2"}</MathInline> gives{" "}
          <MathInline>{"n = \\ln 2 / \\ln(365/364) \\approx 253"}</MathInline>. Ten times more people, because only{" "}
          <MathInline>{"n"}</MathInline> comparisons are available rather than{" "}
          <MathInline>{"\\binom{n}{2}"}</MathInline>. (b) Triples scale as{" "}
          <MathInline>{"\\binom{n}{3} \\sim n^3/6"}</MathInline>, each hitting with probability{" "}
          <MathInline>{"1/365^2"}</MathInline>; the count reaches coin-flip territory around{" "}
          <MathInline>{"n \\approx 88"}</MathInline> (the exact answer). Say the takeaway out loud: <em>what</em>{" "}
          counts as a coincidence sets the exponent, and the exponent determines everything.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> counting handles equally likely outcomes; axioms, conditioning, and Bayes handle
        everything else. <A href="/probstats/probability-axioms">Axioms, conditioning &amp; Bayes</A>.
      </P>
    </>
  );
}
