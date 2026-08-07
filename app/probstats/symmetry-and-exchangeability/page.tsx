import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Symmetry & exchangeability" };

export default function Page() {
  return (
    <>
      <H1>Symmetry &amp; exchangeability</H1>
      <Lead>
        The deepest skill in probability is getting the answer without computing anything. This chapter builds the
        two tools that make it possible: the symmetry principle — a measure-preserving relabelling of outcomes
        forces two events to have equal probability — and exchangeability, the statement that a random sequence
        does not care about order. Together they answer questions that look like they need conditional-probability
        marathons (&ldquo;what is the chance the 17th card is an ace?&rdquo;) in one line, and they are the exact
        hypothesis behind permutation tests. The principle is proved once, then used relentlessly: card positions,
        relative orders, gaps, random permutations, rotations around a circle, and sampling without replacement.
      </Lead>

      <Callout kind="tip" title="Intuition — if the mechanism can't tell two events apart, neither can the probability">
        <P>
          Probability is assigned by a <em>mechanism</em> — a shuffle, a sequence of flips, a uniform draw. If you
          can exhibit a relabelling of outcomes that the mechanism is blind to (swapping two cards before a uniform
          shuffle changes nothing) and that relabelling carries event <MathInline>{"A"}</MathInline> onto event{" "}
          <MathInline>{"B"}</MathInline>, then <MathInline>{"P(A) = P(B)"}</MathInline> — no counting required. The
          entire art is choosing <em>what to ignore</em>: to compare two cards, ignore the other fifty; to locate
          the first ace, ignore the identities of the non-aces; to test a trading signal, ignore the labels the
          null hypothesis says are arbitrary. Every result below is one application of this move, and the
          discipline that keeps it honest is always the same — name the map, check it preserves the measure.
        </P>
      </Callout>

      <H2>The symmetry principle</H2>
      <P>
        Let <MathInline>{"\\varphi : \\Omega \\to \\Omega"}</MathInline> be a bijection of outcomes that{" "}
        <Strong>preserves probabilities</Strong>:{" "}
        <MathInline>{"P(\\varphi(E)) = P(E)"}</MathInline> for every event <MathInline>{"E"}</MathInline>. If{" "}
        <MathInline>{"\\varphi"}</MathInline> maps <MathInline>{"A"}</MathInline> onto{" "}
        <MathInline>{"B"}</MathInline>, then
      </P>
      <Math>{"P(A) \\;=\\; P(\\varphi(A)) \\;=\\; P(B)."}</Math>
      <P>
        That is the whole theorem — one line, directly from the definition. For a finite space with equally likely
        outcomes <em>every</em> bijection preserves probabilities, which is why shuffled decks are such fertile
        ground: any relabelling of the 52 cards, applied before a uniform shuffle, leaves the distribution over
        orderings untouched. The principle also delivers equalities of <em>distributions</em>, not just of single
        probabilities: if <MathInline>{"X \\circ \\varphi = Y"}</MathInline> for a measure-preserving{" "}
        <MathInline>{"\\varphi"}</MathInline>, then <MathInline>{"X"}</MathInline> and{" "}
        <MathInline>{"Y"}</MathInline> have the same distribution, hence the same mean, variance, everything.
      </P>
      <Callout kind="tip" title="Worked example — a first taste: heads before tails">
        <P>
          Flip a fair coin 100 times. What is the probability that flips 1&ndash;50 contain more heads than flips
          51&ndash;100 contain tails? Apply the map that flips every coin in the second half only — fair
          independent flips make it measure-preserving, and it turns second-half tails into second-half heads. So
          the question equals <MathInline>{"P(H_{1:50} > H_{51:100})"}</MathInline>, and the further symmetry that
          exchanges the two halves makes that{" "}
          <MathInline>{"\\tfrac{1}{2}\\big(1 - P(\\text{tie})\\big)"}</MathInline>. No binomial sums — two
          relabellings peeled the problem down to its genuinely asymmetric core, a tie probability.
        </P>
      </Callout>

      <H2>Exchangeability: order-blindness made precise</H2>
      <P>
        A finite or infinite sequence <MathInline>{"X_1, X_2, \\dots"}</MathInline> is{" "}
        <Strong>exchangeable</Strong> if every reordering has the same joint distribution: for each{" "}
        <MathInline>{"n"}</MathInline> and every permutation <MathInline>{"\\pi"}</MathInline> of{" "}
        <MathInline>{"\\{1, \\dots, n\\}"}</MathInline>,
      </P>
      <Math>{"(X_{\\pi(1)}, \\dots, X_{\\pi(n)}) \\;\\overset{d}{=}\\; (X_1, \\dots, X_n)."}</Math>
      <P>
        Two consequences do most of the work in practice: all <em>marginals</em> agree (each{" "}
        <MathInline>{"X_i"}</MathInline> has the distribution of <MathInline>{"X_1"}</MathInline>), and all pairs
        agree (<MathInline>{"(X_i, X_j) \\overset{d}{=} (X_1, X_2)"}</MathInline> for{" "}
        <MathInline>{"i \\ne j"}</MathInline>, so every pair shares one covariance). Exchangeable variables need{" "}
        <em>not</em> be independent — that is the entire point:
      </P>
      <Ul>
        <Li>
          <Strong>i.i.d. ⟹ exchangeable.</Strong> The joint law of an i.i.d. vector is a product of identical
          factors, and products do not care about the order of their factors.
        </Li>
        <Li>
          <Strong>Exchangeable ⟹̸ i.i.d.</Strong> Deal cards from a shuffled deck <em>without replacement</em>.
          Every ordering of the 52 cards is equally likely, so any relabelling of positions is measure-preserving:
          the sequence of dealt cards is exchangeable. But it is glaringly dependent — if the first card is the
          ace of spades, the second cannot be.
        </Li>
      </Ul>
      <Callout kind="tip" title="Proof — dealing without replacement is exchangeable">
        <P>
          A uniform shuffle assigns probability <MathInline>{"1/52!"}</MathInline> to every ordering. Fix a
          permutation <MathInline>{"\\pi"}</MathInline> of positions and consider the map{" "}
          <MathInline>{"\\varphi"}</MathInline> sending the ordering <MathInline>{"\\omega"}</MathInline> to the
          ordering whose <MathInline>{"i"}</MathInline>-th card is <MathInline>{"\\omega_{\\pi(i)}"}</MathInline> —
          a bijection of the <MathInline>{"52!"}</MathInline> equally likely outcomes, hence measure-preserving,
          with{" "}
          <MathInline>{"(X_{\\pi(1)}, \\dots, X_{\\pi(52)})(\\omega) = (X_1, \\dots, X_{52})(\\varphi(\\omega))"}</MathInline>{" "}
          by construction. Equal distributions follow from the symmetry principle. <span>&#9632;</span> Nothing
          about card values, suits, or how many cards you deal was used: any function of a uniformly random
          permutation inherits this order-blindness.
        </P>
      </Callout>

      <H2>Every position of a shuffled deck is a uniform draw</H2>
      <P>
        The marginal-equality consequence, spelled out for cards: in a shuffled deck,{" "}
        <Strong>the card at position <MathInline>{"k"}</MathInline> is a uniform draw from the 52 cards</Strong>,
        for every <MathInline>{"k"}</MathInline>. So
      </P>
      <Math>{"P(\\text{17th card is an ace}) \\;=\\; P(\\text{1st card is an ace}) \\;=\\; \\frac{4}{52} \\;=\\; \\frac{1}{13} \\;\\approx\\; 7.69\\%."}</Math>
      <P>
        The instinct that resists this — &ldquo;surely it depends on what the first sixteen cards were&rdquo; —
        confuses a conditional probability with a marginal one. Had you <em>seen</em> cards 1&ndash;16, the
        probability would update (to <MathInline>{"(4 - a)/36"}</MathInline> after observing{" "}
        <MathInline>{"a"}</MathInline> aces). But unseen cards reveal nothing: no information has arrived, so
        there is nothing to condition on, and position 17 is exactly as ignorant as position 1. The formal
        one-liner: the transposition swapping positions 1 and 17 before a uniform shuffle is measure-preserving
        and maps &ldquo;ace at 17&rdquo; onto &ldquo;ace at 1.&rdquo; The same argument makes the <em>last</em>{" "}
        card a uniform draw — hard enough to believe that it is worth simulating.
      </P>
      <ChartFigure
        name="ps/exchangeable_positions"
        alt="Simulated probability that each position 1 through 52 of a shuffled deck holds an ace, flat at 4/52 across all positions with the theoretical line overlaid"
        caption="The deck has no memory of position: the simulated probability that position k holds an ace sits at 4/52 ≈ 7.69% for every k from 1 to 52, within Monte Carlo noise of the theory line. Exchangeability makes every position marginally identical — as true for position 52 as for position 1, however counterintuitive that feels before you name the swap map."
      />

      <H2>Relative order: condition on the subset, use uniformity</H2>
      <P>
        Question: in a shuffled deck, what is <MathInline>{"P(\\text{card } i \\text{ comes before card } j)"}</MathInline>?
        Answer: <MathInline>{"1/2"}</MathInline>, by the transposition that swaps the two cards before shuffling —
        it is measure-preserving and exchanges the events &ldquo;<MathInline>{"i"}</MathInline> first&rdquo; and
        &ldquo;<MathInline>{"j"}</MathInline> first,&rdquo; which are complementary. The general and far more
        powerful statement:
      </P>
      <Callout kind="tip" title="Proof sketch — the relative order of any subset is uniform">
        <P>
          Fix any subset <MathInline>{"S"}</MathInline> of <MathInline>{"m"}</MathInline> cards. Condition on{" "}
          <em>which positions</em> the cards of <MathInline>{"S"}</MathInline> occupy. Given those positions,
          every assignment of the <MathInline>{"m"}</MathInline> cards to them is equally likely — any of the{" "}
          <MathInline>{"m!"}</MathInline> permutations of <MathInline>{"S"}</MathInline> is a measure-preserving
          relabelling that fixes the positions and permutes the assignment. So the relative order of{" "}
          <MathInline>{"S"}</MathInline> is uniform over <MathInline>{"m!"}</MathInline> orderings,{" "}
          <em>independently of where the rest of the deck put them</em>. <span>&#9632;</span>
        </P>
      </Callout>
      <P>
        This is the tool that makes irrelevant clutter vanish. Is the ace of spades more likely than the ace of
        hearts to appear first in a deck that also contains two jokers, or a hundred? Irrelevant — restrict to
        the two-card subset: uniform over its <MathInline>{"2!"}</MathInline> orderings, so{" "}
        <MathInline>{"1/2"}</MathInline> whatever else is in the deck. Probability the ace of spades precedes{" "}
        <em>both</em> red aces: uniform over <MathInline>{"3! = 6"}</MathInline> orderings of those three cards,
        first in 2 of them: <MathInline>{"1/3"}</MathInline>. All four aces before all four kings:{" "}
        <MathInline>{"4! \\times 4!"}</MathInline> of <MathInline>{"8!"}</MathInline> orderings, i.e.{" "}
        <MathInline>{"1/\\binom{8}{4} = 1/70"}</MathInline> (Problem 5 works this in full). The counting techniques
        of <A href="/probstats/counting-and-combinatorics">counting &amp; combinatorics</A> still matter — but only{" "}
        <em>after</em> symmetry has shrunk the problem to the subset that actually varies.
      </P>

      <H2>Gaps: where is the first ace?</H2>
      <P>
        The 4 aces cut the other 48 cards into <Strong>5 gaps</Strong>: before the first ace, three gaps between
        consecutive aces, and after the last. How large is the first gap on average? Symmetry again — this time on
        each non-ace separately. Fix a particular non-ace card and restrict to the 5-card subset consisting of it
        and the four aces: its relative order among them is uniform over 5 slots, so it lands{" "}
        <em>before all four aces</em> with probability exactly <MathInline>{"1/5"}</MathInline>. By linearity of
        expectation over indicator variables (
        <A href="/probstats/expectation-and-linearity">expectation &amp; linearity</A>),
      </P>
      <Math>{"\\mathbb{E}[\\text{cards before the first ace}] \\;=\\; 48 \\times \\frac{1}{5} \\;=\\; \\frac{48}{5} \\;=\\; 9.6,"}</Math>
      <P>
        so the expected <em>position</em> of the first ace is{" "}
        <MathInline>{"\\tfrac{48}{5} + 1 = \\tfrac{53}{5} = 10.6"}</MathInline>. The same argument gives each of
        the five gaps expected size <MathInline>{"48/5"}</MathInline> — the gaps are exchangeable, another
        distribution shared by relabelling. The general result, for <MathInline>{"k"}</MathInline> special cards
        among <MathInline>{"n"}</MathInline>:
      </P>
      <Math>{"\\mathbb{E}[\\text{position of first special card}] \\;=\\; \\frac{n - k}{k + 1} + 1 \\;=\\; \\frac{n + 1}{k + 1}."}</Math>
      <P>
        Sanity checks: <MathInline>{"k = n"}</MathInline> gives position 1;{" "}
        <MathInline>{"k = 1"}</MathInline> gives <MathInline>{"(n+1)/2"}</MathInline>, the centre — a single
        special card is uniform over positions, as it must be. For the deck: 10.6 for the first ace,{" "}
        <MathInline>{"53/14 \\approx 3.79"}</MathInline> for the first heart. The continuous twin —{" "}
        <MathInline>{"k"}</MathInline> uniform points cutting <MathInline>{"[0,1]"}</MathInline> into{" "}
        <MathInline>{"k+1"}</MathInline> exchangeable spacings of mean <MathInline>{"1/(k+1)"}</MathInline> — is
        developed in <A href="/probstats/order-statistics">order statistics</A>.
      </P>
      <CodeBlock
        filename="deck_symmetry_checks.py"
        code={`import numpy as np

rng = np.random.default_rng(17)
trials = 200_000

# Only the ace / non-ace pattern matters: cards 0-3 are the aces.
ranks = np.argsort(rng.random((trials, 52)), axis=1)  # each row: a uniform shuffle
is_ace = ranks < 4

# Expected position of the first ace (1-indexed): theory (n+1)/(k+1) = 53/5
first_ace = is_ace.argmax(axis=1) + 1
print(f"E[position of first ace] = {first_ace.mean():.3f}   (theory 53/5 = 10.600)")

# P(17th card is an ace): theory 4/52 = 1/13
p17 = is_ace[:, 16].mean()
print(f"P(17th card is an ace)   = {p17:.4f}   (theory 1/13 = 0.0769)")

# Exchangeability across ALL positions: the per-position ace frequency is flat
freq = is_ace.mean(axis=0)  # the deck has no memory: flat across positions
print(f"per-position ace freq: min={freq.min():.4f}  max={freq.max():.4f}  "
      f"(all approx 0.0769)")`}
      />

      <H2>Random permutations: positions, cycles, and H&#8345;</H2>
      <P>
        A uniformly random permutation <MathInline>{"\\pi"}</MathInline> of <MathInline>{"\\{1, \\dots, n\\}"}</MathInline>{" "}
        is the shuffled deck in abstract clothing, and symmetry reads off its structure:
      </P>
      <Ul>
        <Li>
          <Strong>Each element is uniform over positions:</Strong>{" "}
          <MathInline>{"P(\\pi(i) = j) = 1/n"}</MathInline> for all <MathInline>{"i, j"}</MathInline> — compose
          with a transposition of targets, exactly the ace-at-position-17 argument.
        </Li>
        <Li>
          <Strong>Cycle lengths are uniform too:</Strong> the cycle containing any fixed element has length{" "}
          <MathInline>{"L"}</MathInline> with <MathInline>{"P(L = \\ell) = 1/n"}</MathInline> for{" "}
          <em>every</em> <MathInline>{"\\ell = 1, \\dots, n"}</MathInline> — a flat distribution, which few people
          guess.
        </Li>
      </Ul>
      <Callout kind="tip" title="Proof sketch — the cycle containing element 1 has uniform length">
        <P>
          Follow the cycle: <MathInline>{"1 \\to \\pi(1) \\to \\pi(\\pi(1)) \\to \\cdots"}</MathInline>. At the
          first step, <MathInline>{"\\pi(1)"}</MathInline> is uniform over <MathInline>{"n"}</MathInline> values,
          so the cycle closes immediately with probability <MathInline>{"1/n"}</MathInline>. Given it did not,
          the next value is uniform over the <MathInline>{"n-1"}</MathInline> remaining, closing with probability{" "}
          <MathInline>{"1/(n-1)"}</MathInline>. Multiplying survival and closing probabilities telescopes:
        </P>
        <Math>{"P(L = \\ell) \\;=\\; \\frac{n-1}{n} \\cdot \\frac{n-2}{n-1} \\cdots \\frac{n-\\ell+1}{n-\\ell+2} \\cdot \\frac{1}{n-\\ell+1} \\;=\\; \\frac{1}{n}. \\quad \\blacksquare"}</Math>
        <P>
          The same telescoping pattern — survival probabilities cancelling against the next denominator — appears
          in the birthday-problem and hat-check calculations of{" "}
          <A href="/probstats/counting-and-combinatorics">counting &amp; combinatorics</A>.
        </P>
      </Callout>
      <P>
        The uniform cycle length buys the expected <em>number</em> of cycles for free. Each element{" "}
        <MathInline>{"i"}</MathInline> sits in a cycle of length <MathInline>{"L_i"}</MathInline>, and a cycle of
        length <MathInline>{"\\ell"}</MathInline> is counted once by each of its <MathInline>{"\\ell"}</MathInline>{" "}
        members if we weight each member by <MathInline>{"1/L_i"}</MathInline>. So the cycle count is{" "}
        <MathInline>{"\\sum_i 1/L_i"}</MathInline>, and by linearity plus the flat law of{" "}
        <MathInline>{"L_i"}</MathInline>:
      </P>
      <Math>{"\\mathbb{E}[\\#\\text{cycles}] \\;=\\; \\sum_{i=1}^{n} \\mathbb{E}\\!\\left[\\frac{1}{L_i}\\right] \\;=\\; n \\sum_{\\ell=1}^{n} \\frac{1}{\\ell} \\cdot \\frac{1}{n} \\;=\\; H_n \\;=\\; 1 + \\tfrac{1}{2} + \\cdots + \\tfrac{1}{n} \\;\\approx\\; \\ln n."}</Math>
      <P>
        For <MathInline>{"n = 52"}</MathInline>: <MathInline>{"H_{52} \\approx 4.54"}</MathInline> cycles on
        average. Decompositions of this flavour are the subject of{" "}
        <A href="/probstats/expectation-and-linearity">expectation &amp; linearity</A>; here symmetry supplied the
        marginal law that linearity then summed.
      </P>

      <H2>Rotations: the cycle lemma and round tables</H2>
      <P>
        Transpositions are not the only useful symmetry. <Strong>Rotations</Strong> power the slickest proof of
        the ballot theorem. Candidate A gets <MathInline>{"a"}</MathInline> votes, B gets{" "}
        <MathInline>{"b < a"}</MathInline>, counted in uniformly random order; the claim is
      </P>
      <Math>{"P(\\text{A strictly leads throughout the count}) \\;=\\; \\frac{a - b}{a + b}."}</Math>
      <Callout kind="tip" title="Proof sketch — the cycle lemma">
        <P>
          Encode votes as <MathInline>{"+1"}</MathInline> (A) and <MathInline>{"-1"}</MathInline> (B) and bend the
          sequence of <MathInline>{"n = a + b"}</MathInline> votes into a circle. The <Strong>cycle lemma</Strong>{" "}
          (Dvoretzky&ndash;Motzkin): for any circular arrangement with total sum{" "}
          <MathInline>{"k = a - b > 0"}</MathInline>, <em>exactly</em> <MathInline>{"k"}</MathInline> of the{" "}
          <MathInline>{"n"}</MathInline> starting points give all partial sums strictly positive — they are the
          steps just after each of the <MathInline>{"k"}</MathInline> distinct record minima of the running sum.
          Now the symmetry: a uniformly random ordering makes all <MathInline>{"n"}</MathInline> rotations of any
          circular arrangement equally likely — rotation is a measure-preserving bijection — so the probability
          of an always-positive count is <MathInline>{"k/n = (a-b)/(a+b)"}</MathInline>, whichever circular
          arrangement you were dealt. <span>&#9632;</span> With <MathInline>{"a = 60, b = 40"}</MathInline>: only{" "}
          <MathInline>{"20\\%"}</MathInline> — even a landslide winner usually gets caught at least once. The
          reflection-principle proof of the same fact lives in{" "}
          <A href="/probstats/random-walks-and-brownian-motion">random walks &amp; Brownian motion</A>.
        </P>
      </Callout>
      <P>
        The everyday version of rotation symmetry is the <Strong>round table</Strong>. Seat{" "}
        <MathInline>{"n"}</MathInline> people uniformly at random around a circle; what is the probability two
        particular friends sit together? Rotate so that friend one&rsquo;s seat is fixed — rotations are
        measure-preserving, so this loses nothing. The other <MathInline>{"n - 1"}</MathInline> seats are now
        exchangeable for friend two, and 2 of them are adjacent:{" "}
        <MathInline>{"P = 2/(n-1)"}</MathInline>, i.e. <MathInline>{"2/9 \\approx 22.2\\%"}</MathInline> at a
        table of 10. The &ldquo;fix one person by rotation&rdquo; move dissolves nearly every
        circular-arrangement problem — the line version appears as Problem 4.
      </P>

      <H2>Sampling without replacement: exchangeability at work in statistics</H2>
      <P>
        Draw <MathInline>{"n"}</MathInline> values <MathInline>{"X_1, \\dots, X_n"}</MathInline> without
        replacement from a population of <MathInline>{"N"}</MathInline> numbers with mean{" "}
        <MathInline>{"\\mu"}</MathInline> and variance <MathInline>{"\\sigma^2"}</MathInline>. The draws are
        dependent — but exchangeable, by the dealing argument above. Exchangeability alone gives:
      </P>
      <Ul>
        <Li>
          <Strong>Unbiasedness for free:</Strong> each <MathInline>{"X_i"}</MathInline> is marginally a uniform
          draw from the population, so <MathInline>{"\\mathbb{E}[X_i] = \\mu"}</MathInline> and{" "}
          <MathInline>{"\\mathbb{E}[\\bar{X}] = \\mu"}</MathInline>. The sample mean is unbiased{" "}
          <em>regardless of the dependence</em>.
        </Li>
        <Li>
          <Strong>Negative correlation:</Strong> drawing a large value removes it from the pool, tilting later
          draws small. Quantitatively, <MathInline>{"\\operatorname{Cov}(X_i, X_j) = -\\sigma^2/(N-1)"}</MathInline>{" "}
          for <MathInline>{"i \\ne j"}</MathInline>.
        </Li>
      </Ul>
      <Callout kind="tip" title="Proof — the covariance, pinned by a degenerate case">
        <P>
          By exchangeability all pairs <MathInline>{"(X_i, X_j)"}</MathInline>, <MathInline>{"i \\ne j"}</MathInline>,
          share one covariance <MathInline>{"c"}</MathInline> — so a single clever case determines it. Take{" "}
          <MathInline>{"n = N"}</MathInline>: the sample is the whole population, so{" "}
          <MathInline>{"\\sum_{i=1}^{N} X_i"}</MathInline> is a constant with variance zero. Expanding,
        </P>
        <Math>{"0 \\;=\\; \\operatorname{Var}\\!\\Big(\\sum_{i=1}^{N} X_i\\Big) \\;=\\; N\\sigma^2 + N(N-1)\\,c \\quad\\Longrightarrow\\quad c \\;=\\; -\\frac{\\sigma^2}{N-1}. \\quad \\blacksquare"}</Math>
        <P>
          Feeding <MathInline>{"c"}</MathInline> into the variance of a mean of <MathInline>{"n"}</MathInline>{" "}
          exchangeable draws gives
        </P>
        <Math>{"\\operatorname{Var}(\\bar{X}) \\;=\\; \\frac{\\sigma^2}{n}\\,\\frac{N - n}{N - 1},"}</Math>
        <P>
          the <Strong>finite population correction</Strong>: sampling without replacement is <em>more</em>{" "}
          accurate than i.i.d. sampling, because each draw genuinely retires part of the uncertainty — at{" "}
          <MathInline>{"n = N"}</MathInline> the variance hits zero, a census. The estimator-level consequences
          are developed in <A href="/probstats/estimators-and-sampling">estimators &amp; sampling</A>.
        </P>
      </Callout>
      <Callout kind="note" title="Quant lens — exchangeability is the permutation-test licence">
        <P>
          A permutation test asks: shuffle the labels (long/short days, strategy A/B trades, regime tags) and
          recompute the statistic — is the observed value extreme among the shuffles? The logic is precisely this
          chapter&rsquo;s: <em>under the null hypothesis the labelled sequence is exchangeable</em>, so every
          relabelling is measure-preserving and the observed arrangement is a uniform draw from the shuffled
          ensemble — making the permutation p-value exact, with no normality and no asymptotics. The licence is
          also the limitation: autocorrelated or volatility-clustered returns are <em>not</em> exchangeable, so
          naive shuffling destroys real structure and overstates significance — the reason block permutations
          exist. The machinery is built in{" "}
          <A href="/probstats/resampling-and-bootstrap">resampling &amp; the bootstrap</A>: when you shuffle a
          backtest&rsquo;s trade labels, you are asserting exchangeability — make sure the null you care about
          actually implies it (<A href="/tutorials/why-backtests-lie">why backtests lie</A>).
        </P>
      </Callout>
      <Callout kind="warn" title="&ldquo;It feels symmetric&rdquo; is not an argument">
        <P>
          Every result above named an explicit measure-preserving map: a transposition, a rotation, a
          relabelling. That discipline is the difference between a proof and a trap.{" "}
          <Strong>Bertrand&rsquo;s paradox</Strong> is the canonical failure: &ldquo;choose a random chord of a
          circle; what is the probability it is longer than the side of the inscribed equilateral
          triangle?&rdquo; Three natural symmetries — random endpoints, random midpoint, random distance from the
          centre — give <MathInline>{"1/3"}</MathInline>, <MathInline>{"1/4"}</MathInline>, and{" "}
          <MathInline>{"1/2"}</MathInline>. All three feel symmetric; they are symmetric under{" "}
          <em>different groups</em>, and &ldquo;random chord&rdquo; never specified the generating mechanism. The
          paradox dissolves the moment the mechanism is named — the full dissection lives in{" "}
          <A href="/probstats/geometric-probability">geometric probability</A>. The working rule: a symmetry
          argument is complete only when you state the bijection, check it preserves the measure of the{" "}
          <em>actual</em> mechanism, and exhibit it mapping one event onto the other.
        </P>
      </Callout>

      <H2>Practice problems</H2>
      <P>
        Five problems that test whether the reflex is installed — each collapses under a single well-chosen
        symmetry, and each solution names its map.
      </P>
      <Callout kind="note" title="Problem 1 — the last card">
        <P>
          A standard deck is shuffled. What is the probability that the <em>last</em> card is a spade?
        </P>
        <P>
          <Strong>Solution.</Strong> The transposition swapping positions 1 and 52 before the shuffle is
          measure-preserving and maps &ldquo;spade at 52&rdquo; onto &ldquo;spade at 1,&rdquo; so the answer is
          the first-card answer: <MathInline>{"13/52 = 1/4"}</MathInline>. No conditioning on the first 51 cards,
          because none were observed — unseen cards carry no information. The one-line insight:{" "}
          <em>every unobserved position of a shuffled deck is marginally a uniform draw; position 52 is not
          special.</em>
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — waiting for the first heart">
        <P>
          Turn cards over one at a time from a shuffled deck. What is the expected number of cards you turn over
          until the first heart appears (counting the heart itself)?
        </P>
        <P>
          <Strong>Solution.</Strong> The 13 hearts cut the 39 non-hearts into 14 exchangeable gaps. For each
          non-heart, restrict to the 14-card subset of it plus the 13 hearts: its relative order is uniform, so
          it precedes all 13 hearts with probability <MathInline>{"1/14"}</MathInline>. Linearity:{" "}
          <MathInline>{"\\mathbb{E}[\\text{non-hearts before first heart}] = 39/14"}</MathInline>, so the expected
          count including the heart is{" "}
          <MathInline>{"39/14 + 1 = 53/14 \\approx 3.79"}</MathInline> — the general{" "}
          <MathInline>{"(n+1)/(k+1)"}</MathInline> with <MathInline>{"n = 52, k = 13"}</MathInline>. The one-line
          insight: <em>don&rsquo;t track the deck card by card — drop each irrelevant card into the gaps and let
          uniform relative order price it.</em>
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — cutting for high card">
        <P>
          You and an opponent each reveal one card from the same shuffled deck; higher rank wins, and equal ranks
          are a tie. What is the probability you win outright — and given the cut is not a tie, what is the
          probability it was broken in your favour?
        </P>
        <P>
          <Strong>Solution.</Strong> The map that swaps the two revealed cards is measure-preserving and
          exchanges &ldquo;you higher&rdquo; with &ldquo;opponent higher,&rdquo; so those probabilities are
          equal, and given no tie your win probability is exactly <MathInline>{"1/2"}</MathInline> — symmetry
          settles the conditional before any counting. Only the tie needs arithmetic: given your card, 3 of the
          remaining 51 cards match its rank, so{" "}
          <MathInline>{"P(\\text{tie}) = 3/51 = 1/17"}</MathInline> and{" "}
          <MathInline>{"P(\\text{win outright}) = \\tfrac{1}{2}(1 - \\tfrac{1}{17}) = 8/17 \\approx 47.1\\%"}</MathInline>.
          The one-line insight: <em>symmetry splits the non-tie mass exactly in half; computation is only ever
          needed for the part the symmetry doesn&rsquo;t reach.</em>
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — your two friends adjacent in line">
        <P>
          <MathInline>{"n"}</MathInline> people, including your two friends, line up in uniformly random order.
          What is the probability your friends end up adjacent?
        </P>
        <P>
          <Strong>Solution.</Strong> The pair of positions occupied by the two friends is uniform over all{" "}
          <MathInline>{"\\binom{n}{2}"}</MathInline> unordered pairs — permuting the other people is
          measure-preserving and washes them out. Adjacent pairs number <MathInline>{"n - 1"}</MathInline>{" "}
          (positions <MathInline>{"\\{1,2\\}, \\{2,3\\}, \\dots, \\{n-1, n\\}"}</MathInline>), so
        </P>
        <Math>{"P(\\text{adjacent}) \\;=\\; \\frac{n-1}{\\binom{n}{2}} \\;=\\; \\frac{2}{n}."}</Math>
        <P>
          For <MathInline>{"n = 10"}</MathInline>: <MathInline>{"1/5"}</MathInline>, slightly below the round
          table&rsquo;s <MathInline>{"2/(n-1)"}</MathInline> — a circle has one extra adjacency. The one-line
          insight: <em>reduce to the joint law of the positions you care about — everyone else is exchangeable
          scenery.</em>
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — all aces before all kings">
        <P>
          In a shuffled deck, what is the probability that all four aces appear before all four kings?
        </P>
        <P>
          <Strong>Solution.</Strong> Restrict to the eight-card subset of aces and kings: its relative order is
          uniform over <MathInline>{"8!"}</MathInline> orderings, wherever the other 44 cards fall. The event
          demands the first four of those eight be the aces (in any internal order):{" "}
          <MathInline>{"4! \\times 4!"}</MathInline> favourable orderings, so
        </P>
        <Math>{"P \\;=\\; \\frac{4!\\,4!}{8!} \\;=\\; \\frac{1}{\\binom{8}{4}} \\;=\\; \\frac{1}{70} \\;\\approx\\; 1.43\\%."}</Math>
        <P>
          Equivalently: which four of the eight relative slots the aces occupy is uniform over{" "}
          <MathInline>{"\\binom{8}{4} = 70"}</MathInline> choices, and exactly one — the first four slots — wins.
          The one-line insight: <em>the other 44 cards are noise; condition on the subset and the answer is a
          count over its uniform orderings.</em>
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> from relabelling outcomes to reshaping distributions — how densities transform
        under functions of a random variable, the Jacobian formula, and the universality of the uniform.{" "}
        <A href="/probstats/transformations-of-random-variables">Transformations of random variables</A>.
      </P>
    </>
  );
}
