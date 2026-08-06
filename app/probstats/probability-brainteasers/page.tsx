import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Classic brainteasers" };

export default function Page() {
  return (
    <>
      <H1>Classic brainteasers</H1>
      <Lead>
        Every quant interview loop contains at least one problem from a canon that has been stable for decades: the
        coupon collector, the hundred prisoners, the drunk passenger, the broken stick. Interviewers use them because
        each one isolates a single powerful technique — linearity over stages, cycle structure, symmetry, an invariant,
        a geometric picture. This chapter solves the canon twice over: the thirty-second answer an interviewer wants
        first, and the rigorous argument they want when they say &ldquo;prove it.&rdquo;
      </Lead>

      <Callout kind="tip" title="Intuition — classify before you compute">
        <P>
          Almost every classic yields to one of five moves. <Strong>(1) Linearity + indicators or stages:</Strong>{" "}
          decompose the quantity into pieces whose expectations are easy (
          <A href="/probstats/random-variables">random variables &amp; moments</A>). <Strong>(2) Symmetry:</Strong> find
          an exchangeable structure that makes outcomes equally likely. <Strong>(3) Recursion / first-step
          analysis:</Strong> condition on the first move (<A href="/probstats/markov-chains">Markov chains</A>).{" "}
          <Strong>(4) Invariant:</Strong> find something the randomness cannot change. <Strong>(5) Geometry:</Strong>{" "}
          map uniform randomness to area or volume. Say which move you are making <em>out loud</em> — interviewers
          grade the classification as much as the arithmetic.
        </P>
      </Callout>

      <H2>The coupon collector</H2>
      <P>
        <Strong>Problem.</Strong> Each trial produces one of <MathInline>{"n"}</MathInline> equally likely coupon types,
        independently. How many trials <MathInline>{"T"}</MathInline> until you have collected all{" "}
        <MathInline>{"n"}</MathInline> types?
      </P>
      <P>
        <Strong>Interview speed.</Strong> Break the collection into stages. While you hold{" "}
        <MathInline>{"i-1"}</MathInline> distinct types, each trial is &ldquo;new&rdquo; with probability{" "}
        <MathInline>{"p_i = (n-i+1)/n"}</MathInline>, so the stage length is geometric with mean{" "}
        <MathInline>{"1/p_i"}</MathInline>. Linearity of expectation sums the stages — no independence between stages
        needed:
      </P>
      <Math>{"\\mathbb{E}[T] \\;=\\; \\sum_{i=1}^{n} \\frac{n}{n-i+1} \\;=\\; n\\Big(1 + \\tfrac12 + \\cdots + \\tfrac1n\\Big) \\;=\\; n H_n \\;\\approx\\; n\\ln n + 0.577\\,n."}</Math>
      <P>
        Worked number: for a die,{" "}
        <MathInline>{"\\mathbb{E}[T] = 6\\big(1+\\tfrac12+\\cdots+\\tfrac16\\big) = 14.7"}</MathInline> rolls to see
        every face.
      </P>
      <Callout kind="tip" title="Rigorous — variance and concentration">
        <P>
          The stage lengths <MathInline>{"T_i"}</MathInline> <em>are</em> independent (each stage restarts the
          Bernoulli structure), so variances add. A geometric with success probability <MathInline>{"p"}</MathInline>{" "}
          has variance <MathInline>{"(1-p)/p^2"}</MathInline>, hence
        </P>
        <Math>{"\\operatorname{Var}(T) = \\sum_{i=1}^{n} \\frac{1-p_i}{p_i^2} \\;<\\; n^2 \\sum_{k=1}^{n} \\frac{1}{k^2} \\;\\xrightarrow[n\\to\\infty]{}\\; \\frac{\\pi^2}{6}\\,n^2,"}</Math>
        <P>
          so the standard deviation is of order <MathInline>{"n"}</MathInline> — much smaller than the mean{" "}
          <MathInline>{"n \\ln n"}</MathInline>, which is why the collection time concentrates. For the tail, a union
          bound over coupons gives{" "}
          <MathInline>{"\\mathbb{P}(T > n\\ln n + cn) \\le n\\,(1 - 1/n)^{n\\ln n + cn} \\le e^{-c}"}</MathInline> — the
          classic <MathInline>{"n\\ln n + cn"}</MathInline> threshold. Compare the tail-bound machinery in{" "}
          <A href="/probstats/inequalities-and-bounds">inequalities &amp; tail bounds</A>.
        </P>
      </Callout>
      <ChartFigure
        name="ps/coupon_collector"
        alt="Histogram of simulated coupon-collector completion times for n = 50 with the mean n H_n marked, showing right skew and concentration around n log n"
        caption="Simulated coupon-collector times. The distribution sits near n ln n with standard deviation of order n — the mean n H_n (line) is a reliable summary, but the right tail is real: the last few coupons dominate the wait."
      />

      <H2>The 100 prisoners and the boxes</H2>
      <P>
        <Strong>Problem.</Strong> 100 prisoners&rsquo; names are placed in 100 boxes, one per box, uniformly at random.
        Each prisoner may open 50 boxes, looking for their own name; no communication after the search starts. All must
        succeed or all die. Random guessing gives success probability{" "}
        <MathInline>{"(1/2)^{100} \\approx 8\\times 10^{-31}"}</MathInline>. Find a strategy with success probability
        over 30%.
      </P>
      <P>
        <Strong>Interview speed.</Strong> The boxes define a permutation <MathInline>{"\\pi"}</MathInline> (box{" "}
        <MathInline>{"i"}</MathInline> contains name <MathInline>{"\\pi(i)"}</MathInline>). Strategy:{" "}
        <Strong>follow the cycle</Strong> — prisoner <MathInline>{"i"}</MathInline> opens box{" "}
        <MathInline>{"i"}</MathInline>, then the box labelled by the name found, and so on. Prisoner{" "}
        <MathInline>{"i"}</MathInline> is walking the cycle of <MathInline>{"\\pi"}</MathInline> containing{" "}
        <MathInline>{"i"}</MathInline> and finds their name in exactly (cycle length) steps. Everyone succeeds iff the
        longest cycle has length <MathInline>{"\\le 50"}</MathInline>. The failure probability is the chance of a cycle
        longer than 50, and cycles longer than <MathInline>{"n/2"}</MathInline> are unique, so their probabilities add.
      </P>
      <Callout kind="tip" title="Rigorous — the probability a cycle of length k exists">
        <P>
          Count permutations of <MathInline>{"n"}</MathInline> elements containing a cycle of length{" "}
          <MathInline>{"k > n/2"}</MathInline>: choose the cycle&rsquo;s elements{" "}
          <MathInline>{"\\binom{n}{k}"}</MathInline> ways, arrange them in a cycle <MathInline>{"(k-1)!"}</MathInline>{" "}
          ways, permute the rest <MathInline>{"(n-k)!"}</MathInline> ways:
        </P>
        <Math>{"\\mathbb{P}(\\text{a }k\\text{-cycle exists}) = \\frac{\\binom{n}{k}(k-1)!\\,(n-k)!}{n!} = \\frac{1}{k}, \\qquad k > \\tfrac{n}{2}."}</Math>
        <P>
          These events are disjoint (two cycles longer than <MathInline>{"n/2"}</MathInline> cannot coexist), so with{" "}
          <MathInline>{"n = 100"}</MathInline>:
        </P>
        <Math>{"\\mathbb{P}(\\text{fail}) = \\sum_{k=51}^{100} \\frac{1}{k} = H_{100} - H_{50} \\approx 0.6882, \\qquad \\mathbb{P}(\\text{success}) \\approx 0.3118."}</Math>
        <P>
          As <MathInline>{"n \\to \\infty"}</MathInline> the failure probability tends to{" "}
          <MathInline>{"\\ln 2 \\approx 0.693"}</MathInline>, so the success probability tends to{" "}
          <MathInline>{"1 - \\ln 2 \\approx 0.307"}</MathInline> — it does <em>not</em> decay with{" "}
          <MathInline>{"n"}</MathInline>. The strategy works by <em>correlating</em> the prisoners&rsquo; fates: they
          fail together or succeed together, converting a product of small probabilities into a single event about
          cycle structure.
        </P>
      </Callout>
      <ChartFigure
        name="ps/prisoners_cycle"
        alt="Diagram of a permutation decomposed into cycles, with the follow-the-cycle strategy path highlighted and the success probability versus longest cycle length"
        caption="The permutation's cycle decomposition decides everyone's fate at once. Following the cycle starting at your own box always finds your name in exactly cycle-length steps — so success is the single event {longest cycle <= 50}, which has probability about 31%."
      />
      <CodeBlock
        filename="prisoners_sim.py"
        code={`import numpy as np

rng = np.random.default_rng(11)

def longest_cycle(perm):
    seen = np.zeros(perm.size, dtype=bool)
    best = 0
    for i in range(perm.size):
        length, j = 0, i
        while not seen[j]:
            seen[j] = True
            j = perm[j]
            length += 1
        best = max(best, length)
    return best

trials = 20_000
wins = sum(longest_cycle(rng.permutation(100)) <= 50 for _ in range(trials))
print(f"follow-the-cycle success: {wins / trials:.4f}")            # ~0.312
print(f"theory 1 - (H_100 - H_50): {1 - np.sum(1 / np.arange(51, 101)):.4f}")
print(f"random guessing:          {0.5 ** 100:.1e}")               # 7.9e-31`}
      />

      <H2>The drunk passenger (airplane seat)</H2>
      <P>
        <Strong>Problem.</Strong> 100 passengers board a full plane in order. Passenger 1 has lost their boarding pass
        and sits in a uniformly random seat. Every later passenger takes their own seat if free, otherwise a uniformly
        random free seat. What is the probability passenger 100 gets their own seat?
      </P>
      <P>
        <Strong>Answer: <MathInline>{"1/2"}</MathInline></Strong> — and it earns three proofs, in ascending rigor.
      </P>
      <Ul>
        <Li>
          <Strong>Symmetry.</Strong> Every person who chooses randomly is choosing uniformly among free seats, and
          seats 1 and 100 are both free until one of them is taken (taking seat 1 ends all displacement; taking seat
          100 dooms the last passenger). Each random chooser treats the two symmetrically, so seat 1 is taken before
          seat 100 with probability <MathInline>{"1/2"}</MathInline> — and passenger 100 gets their seat exactly when
          seat 1 goes first.
        </Li>
        <Li>
          <Strong>Recursion.</Strong> Let <MathInline>{"p_n"}</MathInline> be the answer for{" "}
          <MathInline>{"n"}</MathInline> passengers. Passenger 1 picks seat 1 (probability{" "}
          <MathInline>{"1/n"}</MathInline>, success certain), seat <MathInline>{"n"}</MathInline> (probability{" "}
          <MathInline>{"1/n"}</MathInline>, failure certain), or seat <MathInline>{"k"}</MathInline> with{" "}
          <MathInline>{"2 \\le k \\le n-1"}</MathInline> — in which case passengers 2 through{" "}
          <MathInline>{"k-1"}</MathInline> sit normally and passenger <MathInline>{"k"}</MathInline> becomes a new
          drunk passenger in a plane of <MathInline>{"n-k+1"}</MathInline> seats. So{" "}
          <MathInline>{"p_n = \\tfrac1n + \\tfrac1n\\sum_{k=2}^{n-1} p_{n-k+1}"}</MathInline>; with{" "}
          <MathInline>{"p_2 = 1/2"}</MathInline>, induction gives <MathInline>{"p_n = 1/2"}</MathInline> for all{" "}
          <MathInline>{"n \\ge 2"}</MathInline>.
        </Li>
        <Li>
          <Strong>Invariant.</Strong> At every moment before the last boarding, at most one passenger is displaced, and
          the process ends the first time a random chooser picks seat 1 or seat 100. Whatever the history, the next
          random pick is uniform over a free set containing both terminal seats — so the stopped state is a fair
          coin no matter the path. This is a baby <A href="/probstats/martingales-and-stopping">optional-stopping</A>{" "}
          argument: the conditional probability of ending at &ldquo;seat 1 first&rdquo; is a martingale pinned at{" "}
          <MathInline>{"1/2"}</MathInline>.
        </Li>
      </Ul>
      <Callout kind="tip" title="Rigorous — the variant: which passengers get displaced?">
        <P>
          For passenger <MathInline>{"k \\ge 2"}</MathInline> of <MathInline>{"n"}</MathInline>, the relay of random
          choices made before <MathInline>{"k"}</MathInline> boards ends the first time a chooser picks a seat in{" "}
          <MathInline>{"A = \\{1\\} \\cup \\{k, k+1, \\dots, n\\}"}</MathInline>: seat 1 stops all displacement, seat{" "}
          <MathInline>{"k"}</MathInline> displaces passenger <MathInline>{"k"}</MathInline>, and any seat{" "}
          <MathInline>{"j > k"}</MathInline> pauses the relay until after <MathInline>{"k"}</MathInline> has boarded
          safely. Each random choice is uniform over free seats, so by symmetry every element of{" "}
          <MathInline>{"A"}</MathInline> is equally likely to be hit first:
        </P>
        <Math>{"\\mathbb{P}(\\text{passenger } k \\text{ displaced}) = \\frac{1}{|A|} = \\frac{1}{n-k+2}."}</Math>
        <P>
          Sanity checks: <MathInline>{"k=2"}</MathInline> gives <MathInline>{"1/n"}</MathInline> (only if passenger 1
          sat there directly), <MathInline>{"k=n"}</MathInline> gives <MathInline>{"1/2"}</MathInline> — the original
          answer falls out as a special case.
        </P>
      </Callout>

      <H2>The broken stick</H2>
      <P>
        <Strong>Problem.</Strong> Break a unit stick at two points chosen independently and uniformly. What is the
        probability the three pieces form a triangle?
      </P>
      <P>
        <Strong>Interview speed.</Strong> A triangle forms iff no piece exceeds <MathInline>{"1/2"}</MathInline>{" "}
        (triangle inequality). The three events &ldquo;piece <MathInline>{"i"}</MathInline> exceeds{" "}
        <MathInline>{"1/2"}</MathInline>&rdquo; are disjoint and each has probability <MathInline>{"1/4"}</MathInline>:
        the left piece is long iff both cuts land in the right half (<MathInline>{"\\tfrac12\\cdot\\tfrac12"}</MathInline>),
        the right piece symmetrically, and the middle piece is long iff the cuts are more than{" "}
        <MathInline>{"1/2"}</MathInline> apart — the two corner triangles of the unit square, total area{" "}
        <MathInline>{"1/4"}</MathInline>. So{" "}
        <MathInline>{"\\mathbb{P}(\\text{triangle}) = 1 - 3\\cdot\\tfrac14 = \\tfrac14"}</MathInline>.
      </P>
      <Callout kind="tip" title="Rigorous — the geometric region">
        <P>
          Let the cuts be <MathInline>{"(U, V)"}</MathInline>, uniform on the unit square. Condition on{" "}
          <MathInline>{"U < V"}</MathInline> (probability <MathInline>{"1/2"}</MathInline>, symmetric case identical).
          The pieces are <MathInline>{"U,\\; V-U,\\; 1-V"}</MathInline>, and all three are below{" "}
          <MathInline>{"1/2"}</MathInline> iff
        </P>
        <Math>{"U < \\tfrac12, \\qquad V > \\tfrac12, \\qquad V - U < \\tfrac12,"}</Math>
        <P>
          a triangle of area <MathInline>{"1/8"}</MathInline> inside the half-square of area{" "}
          <MathInline>{"1/2"}</MathInline>. Doubling over the two orderings gives total probability{" "}
          <MathInline>{"2 \\cdot \\tfrac18 = \\tfrac14"}</MathInline>. Beware the classic bait-and-switch variant:
          break the stick, then break the <em>longer</em> piece — the sampling scheme changes and the answer becomes{" "}
          <MathInline>{"2\\ln 2 - 1 \\approx 0.386"}</MathInline>. Always ask <em>how</em> the randomness is generated.
        </P>
      </Callout>

      <H2>The two envelopes</H2>
      <P>
        <Strong>Problem.</Strong> Two envelopes hold <MathInline>{"m"}</MathInline> and <MathInline>{"2m"}</MathInline>.
        You pick one, see amount <MathInline>{"X"}</MathInline>, and reason: &ldquo;the other holds{" "}
        <MathInline>{"2X"}</MathInline> or <MathInline>{"X/2"}</MathInline> with probability{" "}
        <MathInline>{"1/2"}</MathInline> each, so its expected value is{" "}
        <MathInline>{"\\tfrac12(2X) + \\tfrac12(X/2) = 1.25X"}</MathInline> — I should always swap.&rdquo; And having
        swapped, the same logic says swap back. Where is the error?
      </P>
      <P>
        <Strong>Interview speed.</Strong> Work in terms of the pair, not the observed amount: the two envelopes contain{" "}
        <MathInline>{"m"}</MathInline> and <MathInline>{"2m"}</MathInline>, you hold each with probability{" "}
        <MathInline>{"1/2"}</MathInline>, so both &ldquo;keep&rdquo; and &ldquo;swap&rdquo; have expected value{" "}
        <MathInline>{"\\tfrac32 m"}</MathInline>. Swapping gains exactly zero by symmetry.
      </P>
      <Callout kind="tip" title="Rigorous — the conditioning error">
        <P>
          The fallacy is the step{" "}
          <MathInline>{"\\mathbb{P}(\\text{smaller} \\mid X = x) = \\tfrac12 \\text{ for every } x"}</MathInline>. That
          conditional probability depends on the prior over <MathInline>{"m"}</MathInline>: by Bayes, it equals{" "}
          <MathInline>{"\\pi(x) / (\\pi(x) + \\pi(x/2))"}</MathInline> where <MathInline>{"\\pi"}</MathInline> is the
          density of the smaller amount. For it to be <MathInline>{"1/2"}</MathInline> at <em>every</em>{" "}
          <MathInline>{"x"}</MathInline> you would need <MathInline>{"\\pi(x) = \\pi(x/2)"}</MathInline> for all{" "}
          <MathInline>{"x"}</MathInline> — a &ldquo;uniform on all scales&rdquo; prior, which integrates to infinity
          and is not a probability distribution. Under any proper prior, seeing <MathInline>{"X = x"}</MathInline>{" "}
          carries information: large <MathInline>{"x"}</MathInline> makes &ldquo;you hold the bigger one&rdquo; more
          likely, and the conditional expected gain from swapping integrates to exactly zero. The paradox is a
          disguised lesson in <A href="/probstats/probability-axioms">conditioning</A>: expectations computed against
          an improper implicit prior are not expectations.
        </P>
      </Callout>

      <H2>How many uniforms to exceed 1?</H2>
      <P>
        <Strong>Problem.</Strong> Draw <MathInline>{"U_1, U_2, \\dots"}</MathInline> iid uniform on{" "}
        <MathInline>{"[0,1]"}</MathInline> and let{" "}
        <MathInline>{"N = \\min\\{n : U_1 + \\cdots + U_n > 1\\}"}</MathInline>. Find{" "}
        <MathInline>{"\\mathbb{E}[N]"}</MathInline>.
      </P>
      <P>
        <Strong>Interview speed.</Strong> Use the tail-sum formula (proved in{" "}
        <A href="/probstats/random-variables">random variables &amp; moments</A>) plus the simplex volume{" "}
        <MathInline>{"\\mathbb{P}(U_1 + \\cdots + U_n \\le 1) = 1/n!"}</MathInline>:
      </P>
      <Math>{"\\mathbb{E}[N] = \\sum_{n=0}^{\\infty} \\mathbb{P}(N > n) = \\sum_{n=0}^{\\infty} \\frac{1}{n!} = e \\approx 2.718."}</Math>
      <Callout kind="tip" title="Rigorous — the simplex volume by induction">
        <P>
          Claim: <MathInline>{"F_n(t) := \\mathbb{P}(U_1 + \\cdots + U_n \\le t) = t^n/n!"}</MathInline> for{" "}
          <MathInline>{"t \\in [0,1]"}</MathInline>. Base case <MathInline>{"F_1(t) = t"}</MathInline>. Inductive step,
          conditioning on the last draw:
        </P>
        <Math>{"F_n(t) = \\int_0^t F_{n-1}(t - u)\\,du = \\int_0^t \\frac{(t-u)^{n-1}}{(n-1)!}\\,du = \\frac{t^n}{n!}."}</Math>
        <P>
          Geometrically this is the volume of the corner simplex{" "}
          <MathInline>{"\\{u_i \\ge 0, \\sum u_i \\le t\\}"}</MathInline>. Then{" "}
          <MathInline>{"\\mathbb{P}(N > n) = F_n(1) = 1/n!"}</MathInline> and the tail sum telescopes into the series
          for <MathInline>{"e"}</MathInline>. Bonus fact for the follow-up: the expected <em>overshoot</em> and the
          full distribution <MathInline>{"\\mathbb{P}(N = n) = \\tfrac{n-1}{n!}"}</MathInline> follow from
          differencing the tails.
        </P>
      </Callout>

      <H2>Buffon&rsquo;s needle</H2>
      <P>
        <Strong>Problem.</Strong> Drop a needle of length <MathInline>{"L"}</MathInline> on a floor ruled with parallel
        lines a distance <MathInline>{"d \\ge L"}</MathInline> apart. What is the probability the needle crosses a
        line?
      </P>
      <P>
        <Strong>Interview speed.</Strong> Quote and verify the answer{" "}
        <MathInline>{"2L/(\\pi d)"}</MathInline>: for <MathInline>{"L = d"}</MathInline> it is{" "}
        <MathInline>{"2/\\pi \\approx 0.637"}</MathInline>, and it scales linearly in <MathInline>{"L"}</MathInline> —
        as it must, since for a short needle the expected number of crossings is additive over segments (linearity
        again: bend the needle into any shape of total length <MathInline>{"L"}</MathInline> and the expected crossing
        count is unchanged — &ldquo;Buffon&rsquo;s noodle&rdquo;).
      </P>
      <Callout kind="tip" title="Rigorous — integrate over position and angle">
        <P>
          Let <MathInline>{"x \\sim U[0, d/2]"}</MathInline> be the distance from the needle&rsquo;s centre to the
          nearest line and <MathInline>{"\\theta \\sim U[0, \\pi/2]"}</MathInline> its acute angle to the lines,
          independent. The needle crosses iff <MathInline>{"x \\le \\tfrac{L}{2}\\sin\\theta"}</MathInline>. Since{" "}
          <MathInline>{"L \\le d"}</MathInline>,
        </P>
        <Math>{"\\mathbb{P}(\\text{cross}) = \\mathbb{E}\\!\\left[\\frac{(L/2)\\sin\\theta}{d/2}\\right] = \\frac{L}{d}\\cdot\\frac{2}{\\pi}\\int_0^{\\pi/2} \\sin\\theta\\,d\\theta = \\frac{2L}{\\pi d}."}</Math>
        <P>
          Dropping needles and counting crossings therefore estimates <MathInline>{"\\pi"}</MathInline> — the original
          Monte-Carlo method, two centuries early. The modern toolkit for such estimators (standard errors, variance
          reduction) is in <A href="/probstats/monte-carlo-methods">simulation &amp; Monte Carlo</A>.
        </P>
      </Callout>

      <H2>Three quick classics</H2>
      <P>
        <Strong>Three ants on a triangle.</Strong> Each ant sits on a vertex and walks along a randomly chosen adjacent
        edge. <em>Fast:</em> no collision iff all three walk clockwise or all counterclockwise —{" "}
        <MathInline>{"2/2^3 = 1/4"}</MathInline>. <em>Rigorous:</em> the 8 direction-choices are equally likely; any
        mixed choice puts two ants on one edge head-on or into the same vertex — enumerate to confirm exactly 2 of 8
        outcomes are collision-free. On an <MathInline>{"n"}</MathInline>-gon the same argument gives{" "}
        <MathInline>{"2/2^n = 2^{1-n}"}</MathInline>.
      </P>
      <P>
        <Strong>Tigers and sheep.</Strong> 100 perfectly rational tigers and one sheep. A tiger that eats the sheep
        becomes a sheep itself (and can then be eaten); every tiger prefers eating to not eating, but survival above
        all. Does the sheep get eaten? <em>Fast:</em> parity. <em>Rigorous:</em> induct on the number of tigers{" "}
        <MathInline>{"T"}</MathInline>. <MathInline>{"T=1"}</MathInline>: the tiger eats — no threat remains.{" "}
        <MathInline>{"T=2"}</MathInline>: eating would leave the eater as a sheep facing one tiger, who (by the base
        case) eats — so neither moves; the sheep is safe. In general the sheep is eaten iff <MathInline>{"T"}</MathInline>{" "}
        is odd, since eating hands the next mover the <MathInline>{"T-1"}</MathInline> position. With{" "}
        <MathInline>{"T = 100"}</MathInline> (even) the sheep survives. The technique — backward induction over a
        shrinking game — is the same first-step analysis you use for{" "}
        <A href="/probstats/markov-chains">hitting-time problems</A>.
      </P>
      <P>
        <Strong>Birthday collisions.</Strong> With <MathInline>{"n"}</MathInline> people and{" "}
        <MathInline>{"M = 365"}</MathInline> days, <em>fast:</em> pairs collide, and there are{" "}
        <MathInline>{"\\binom{n}{2}"}</MathInline> pairs each colliding with probability{" "}
        <MathInline>{"1/M"}</MathInline>, so{" "}
        <MathInline>{"\\mathbb{P}(\\text{collision}) \\approx 1 - e^{-n(n-1)/2M}"}</MathInline> — about{" "}
        <MathInline>{"1/2"}</MathInline> at <MathInline>{"n = 23"}</MathInline>. <em>Rigorous:</em> the exact
        probability is <MathInline>{"1 - \\prod_{k=0}^{n-1}(1 - k/M)"}</MathInline>; taking logs and using{" "}
        <MathInline>{"\\ln(1-x) \\approx -x"}</MathInline> recovers the exponential form with error{" "}
        <MathInline>{"O(n^3/M^2)"}</MathInline>. The full derivation is in{" "}
        <A href="/probstats/counting-and-combinatorics">counting &amp; combinatorics</A>; what matters here is the
        square-root law: collisions appear once <MathInline>{"n \\approx 1.2\\sqrt{M}"}</MathInline>.
      </P>
      <Callout kind="note" title="Quant lens — birthday collisions are why strategy zoos overfit">
        <P>
          Replace people with strategy variants and days with effectively-independent ways a backtest can look good.
          Test <MathInline>{"N"}</MathInline> variants and you are running{" "}
          <MathInline>{"\\binom{N}{2} \\approx N^2/2"}</MathInline> implicit pairwise comparisons — coincidences
          (two variants sharing the same lucky trades, a variant matching the benchmark&rsquo;s best year) arrive on
          the <MathInline>{"\\sqrt{M}"}</MathInline> scale, quadratically faster than intuition expects. Meanwhile the
          best-looking of <MathInline>{"N"}</MathInline> zero-edge strategies shows a Sharpe growing like{" "}
          <MathInline>{"\\sqrt{2\\ln N}"}</MathInline> (derived in{" "}
          <A href="/probstats/multiple-testing-and-paradoxes">multiple testing &amp; paradoxes</A>). A grid search
          over 100 parameter settings is not 100 chances to find an edge — it is 4,950 chances to find a coincidence.
          This is the probabilistic core of <A href="/tutorials/why-backtests-lie">why backtests lie</A> and of{" "}
          <A href="/tutorials/overfitting-detection">overfitting detection</A>.
        </P>
      </Callout>

      <H2>The canon at a glance</H2>
      <Table
        head={["Problem", "Answer", "Key move"]}
        rows={[
          ["Coupon collector (n types)", "n H_n \u2248 n ln n + 0.577n", "Geometric stages + linearity"],
          ["100 prisoners, 50 boxes", "\u2248 31.2% (\u2192 1 \u2212 ln 2)", "Cycle structure; disjoint long-cycle events"],
          ["Drunk passenger, last seat", "1/2", "Symmetry of seats 1 and n / invariant"],
          ["Broken stick triangle", "1/4", "Geometry in the unit square"],
          ["Uniforms to exceed 1", "e", "Tail-sum + simplex volume 1/n!"],
          ["Buffon's needle (L = d)", "2/\u03c0 \u2248 0.637", "Integrate over position and angle"],
          ["Three ants, no collision", "1/4 (n-gon: 2^{1\u2212n})", "Enumerate; only unanimous directions work"],
          ["Tigers and sheep (T = 100)", "Sheep survives (even T)", "Parity + backward induction"],
        ]}
      />

      <H2>Speed round</H2>
      <Callout kind="note" title="Problem 1 — Same semicircle">
        <P>
          Three points are chosen uniformly at random on a circle. What is the probability all three lie in some
          semicircle?
        </P>
        <P>
          <Strong>Solution.</Strong> For each point <MathInline>{"i"}</MathInline>, let <MathInline>{"A_i"}</MathInline>{" "}
          be the event that the semicircle starting at point <MathInline>{"i"}</MathInline> and running clockwise
          contains the other two points. The <MathInline>{"A_i"}</MathInline> are disjoint (only the clockwise-first
          point of a containing semicircle can start it), and each has probability{" "}
          <MathInline>{"(1/2)^2 = 1/4"}</MathInline>. So the answer is <MathInline>{"3 \\cdot 1/4 = 3/4"}</MathInline>.
          For <MathInline>{"n"}</MathInline> points the same disjoint-union argument gives{" "}
          <MathInline>{"n/2^{n-1}"}</MathInline>. The slick move — turning &ldquo;some semicircle&rdquo; into a
          disjoint union indexed by which point leads — is the one the interviewer wants.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — First six wins">
        <P>
          You and an opponent alternate rolling a fair die; you roll first. The first player to roll a 6 wins. What is
          your probability of winning?
        </P>
        <P>
          <Strong>Solution.</Strong> Let <MathInline>{"p"}</MathInline> be your winning probability. You win now with
          probability <MathInline>{"1/6"}</MathInline>; otherwise (probability <MathInline>{"5/6"}</MathInline>) your
          opponent becomes the first mover, winning with probability <MathInline>{"p"}</MathInline>, so you win with{" "}
          <MathInline>{"1-p"}</MathInline>:{" "}
          <MathInline>{"p = \\tfrac16 + \\tfrac56(1-p) \\Rightarrow p = \\tfrac{6}{11}"}</MathInline>. Slicker: your
          winning rolls are attempts <MathInline>{"1, 3, 5, \\dots"}</MathInline>, giving the geometric series{" "}
          <MathInline>{"\\tfrac16\\sum_k (\\tfrac{25}{36})^k"}</MathInline> — but the fastest framing is that
          consecutive attempts&rsquo; win odds decay by a factor <MathInline>{"5/6"}</MathInline>, so the odds are{" "}
          <MathInline>{"6:5"}</MathInline> in your favour.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — Cards until the first ace">
        <P>
          Cards are dealt one at a time from a well-shuffled 52-card deck. What is the expected number of cards dealt
          up to and including the first ace?
        </P>
        <P>
          <Strong>Solution.</Strong> Symmetry: the 4 aces split the other 48 cards into 5 exchangeable gaps, so each
          gap has expected size <MathInline>{"48/5"}</MathInline>. The first ace arrives after the first gap:{" "}
          <MathInline>{"\\mathbb{E} = \\tfrac{48}{5} + 1 = 10.6"}</MathInline>. Rigorous version: each non-ace card
          precedes all four aces with probability <MathInline>{"1/5"}</MathInline> (uniform relative order of 5 cards),
          so by indicators the expected number of non-aces before the first ace is{" "}
          <MathInline>{"48 \\cdot \\tfrac15"}</MathInline> — the same exchangeability argument that powers{" "}
          <A href="/probstats/order-statistics">order statistics</A>.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — Drunk passenger, passenger 60">
        <P>
          In the 100-passenger drunk-passenger setup, what is the probability that passenger 60 gets their own seat?
        </P>
        <P>
          <Strong>Solution.</Strong> By the relay argument above, passenger <MathInline>{"k"}</MathInline> is displaced
          with probability <MathInline>{"1/(n-k+2)"}</MathInline>: the relay of random choices ends at the first pick
          from the <MathInline>{"n-k+2"}</MathInline> symmetric seats{" "}
          <MathInline>{"\\{1, k, k+1, \\dots, n\\}"}</MathInline>, and only seat <MathInline>{"k"}</MathInline> hurts
          them. With <MathInline>{"n = 100, k = 60"}</MathInline>:{" "}
          <MathInline>{"\\mathbb{P}(\\text{own seat}) = 1 - \\tfrac{1}{42} = \\tfrac{41}{42} \\approx 0.976"}</MathInline>.
          Early passengers are nearly safe; the danger concentrates on the last few seats.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> from puzzles to inference — what it means to estimate a quantity from data, and how to
        judge one estimator against another.{" "}
        <A href="/probstats/estimators-and-sampling">Estimators &amp; sampling theory</A>.
      </P>
    </>
  );
}
