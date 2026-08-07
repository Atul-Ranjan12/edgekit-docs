import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Balls, bins & birthdays" };

export default function Page() {
  return (
    <>
      <H1>Balls, bins &amp; birthdays</H1>
      <Lead>
        Throw <MathInline>{"m"}</MathInline> balls independently and uniformly into{" "}
        <MathInline>{"n"}</MathInline> bins. That single experiment — the <em>occupancy model</em> — contains the
        birthday paradox, hash collisions, the coupon collector, load balancing, and the statistics of empty slots,
        all as different questions asked of the same picture. This chapter develops the model&rsquo;s four classic
        questions — when do collisions appear, how many bins stay empty, how loaded is the fullest bin, and how long
        until no bin is empty — and extracts the scaling laws (<MathInline>{"\\sqrt{n}"}</MathInline>,{" "}
        <MathInline>{"e^{-m/n}"}</MathInline>, <MathInline>{"\\log n / \\log\\log n"}</MathInline>,{" "}
        <MathInline>{"n \\ln n"}</MathInline>) that every one of those applications runs on.
      </Lead>

      <Callout kind="tip" title="Intuition — one experiment, four questions">
        <P>
          Almost every &ldquo;random allocation&rdquo; problem is the same experiment wearing a costume. People into
          days of the year: birthdays. Keys into hash slots: collisions. Die rolls into faces: coupon collecting.
          Trades into time buckets, jobs into servers, strategies into regimes — all{" "}
          <MathInline>{"m"}</MathInline> balls into <MathInline>{"n"}</MathInline> bins. What changes is the{" "}
          <em>question</em>: the birthday problem asks for the first collision (answer: around{" "}
          <MathInline>{"\\sqrt{n}"}</MathInline> balls), the empty-bins problem asks what fraction of bins stay
          untouched (answer: <MathInline>{"e^{-m/n}"}</MathInline>), the load-balancing problem asks how bad the
          worst bin is (answer: <MathInline>{"\\Theta(\\log n/\\log\\log n)"}</MathInline> at{" "}
          <MathInline>{"m = n"}</MathInline>), and the coupon collector asks when the last bin fills (answer:{" "}
          <MathInline>{"n \\ln n"}</MathInline>). Learn the picture once and the four answers become one mental
          model — plus a single computational trick, indicators and linearity, that derives most of them in a line.
        </P>
      </Callout>

      <H2>The occupancy model</H2>
      <P>
        Formally: balls <MathInline>{"1, \\dots, m"}</MathInline> land in bins chosen independently and uniformly
        from <MathInline>{"\\{1, \\dots, n\\}"}</MathInline>. Write <MathInline>{"L_i"}</MathInline> for the{" "}
        <Strong>load</Strong> of bin <MathInline>{"i"}</MathInline> — the number of balls it receives. Each{" "}
        <MathInline>{"L_i \\sim \\text{Binomial}(m, 1/n)"}</MathInline> (
        <A href="/probstats/common-distributions">common distributions</A>), the loads sum to{" "}
        <MathInline>{"m"}</MathInline> exactly, and they are <em>not</em> independent — a ball in bin 1 is a ball
        denied to bin 2. The whole subject is the interplay between the marginal (binomial, easy) and the joint
        (constrained, subtle), and the recurring strategy is to dodge the joint entirely — with{" "}
        <Strong>linearity of expectation</Strong> (<A href="/probstats/expectation-and-linearity">expectation &amp;
        linearity</A>) for &ldquo;how many bins/pairs/days&rdquo; questions, the <Strong>union bound</Strong> (
        <A href="/probstats/inequalities-and-bounds">inequalities &amp; bounds</A>) for &ldquo;does any bin
        misbehave&rdquo; questions, and <Strong>Poissonisation</Strong> (below) when a genuine joint statement is
        unavoidable.
      </P>
      <P>
        The regime that matters is set by the ratio <MathInline>{"m/n"}</MathInline> and by{" "}
        <MathInline>{"m^2/n"}</MathInline>: collisions are governed by <em>pairs</em> of balls (there are{" "}
        <MathInline>{"\\binom{m}{2}"}</MathInline> of them, each colliding with probability{" "}
        <MathInline>{"1/n"}</MathInline>), while occupancy is governed by balls per bin. Keep those two dials
        separate and the scaling laws below stop being surprising.
      </P>

      <H2>Birthdays revisited: the &radic;n law</H2>
      <P>
        The basic computation — 23 people suffice for a 50% chance of a shared birthday — is worked in{" "}
        <A href="/probstats/counting-and-combinatorics">counting &amp; combinatorics</A>. Here we explain the{" "}
        <em>scaling</em>, because the exact number 23 is a consequence of a law worth far more than it. With{" "}
        <MathInline>{"m"}</MathInline> balls and <MathInline>{"n"}</MathInline> bins,
      </P>
      <Math>{"P(\\text{no collision}) \\;=\\; \\prod_{k=1}^{m-1}\\Big(1 - \\frac{k}{n}\\Big) \\;\\approx\\; \\exp\\Big(-\\sum_{k=1}^{m-1} \\frac{k}{n}\\Big) \\;=\\; \\exp\\Big(-\\frac{m(m-1)}{2n}\\Big),"}</Math>
      <P>
        using <MathInline>{"1 - x \\approx e^{-x}"}</MathInline> for small <MathInline>{"x"}</MathInline>. The
        exponent is the <Strong>expected number of colliding pairs</Strong>, and that is no coincidence:
      </P>
      <Callout kind="tip" title="Proof — expected colliding pairs, by indicators">
        <P>
          For each of the <MathInline>{"\\binom{m}{2}"}</MathInline> pairs of balls, let{" "}
          <MathInline>{"X_{ij} = \\mathbf{1}\\{\\text{balls } i, j \\text{ share a bin}\\}"}</MathInline>. Whatever
          bin ball <MathInline>{"i"}</MathInline> chose, ball <MathInline>{"j"}</MathInline> matches it with
          probability <MathInline>{"1/n"}</MathInline>, so{" "}
          <MathInline>{"\\mathbb{E}[X_{ij}] = 1/n"}</MathInline>. Linearity — dependence between pairs be damned —
          gives
        </P>
        <Math>{"\\mathbb{E}[\\#\\text{colliding pairs}] \\;=\\; \\binom{m}{2}\\frac{1}{n} \\;=\\; \\frac{m(m-1)}{2n}. \\quad \\blacksquare"}</Math>
        <P>
          Collisions become likely precisely when this expectation reaches order 1 — i.e. when{" "}
          <MathInline>{"m \\approx \\sqrt{2n \\ln 2} \\approx 1.18\\sqrt{n}"}</MathInline>, the solution of{" "}
          <MathInline>{"e^{-m^2/2n} = \\tfrac12"}</MathInline>. For <MathInline>{"n = 365"}</MathInline>:{" "}
          <MathInline>{"\\sqrt{2 \\cdot 365 \\ln 2} \\approx 22.5"}</MathInline>, and indeed 23 people give
          collision probability <MathInline>{"0.507"}</MathInline>. Check the exponent: at{" "}
          <MathInline>{"m = 23"}</MathInline> the expected pair count is{" "}
          <MathInline>{"\\tfrac{23 \\cdot 22}{730} = 0.693 \\approx \\ln 2"}</MathInline> — the 50% threshold is
          exactly where the expected number of collisions hits <MathInline>{"\\ln 2"}</MathInline>.
        </P>
      </Callout>
      <P>
        The moral: collisions appear at <MathInline>{"\\sqrt{n}"}</MathInline>, not{" "}
        <MathInline>{"n"}</MathInline>, because pairs grow quadratically in <MathInline>{"m"}</MathInline>. Nobody
        needs to hit <em>your</em> birthday (that takes <MathInline>{"\\approx 253"}</MathInline> people for a 50%
        chance); someone only needs to hit <em>someone&rsquo;s</em>, and there are{" "}
        <MathInline>{"\\binom{23}{2} = 253"}</MathInline> chances among 23 people. The same quadratic is the{" "}
        <Strong>birthday attack</Strong> in cryptography: finding <em>some</em> pair of inputs with the same hash —
        enough to forge a signature — takes only <MathInline>{"\\approx 2^{b/2}"}</MathInline> attempts against a{" "}
        <MathInline>{"b"}</MathInline>-bit hash, not <MathInline>{"2^b"}</MathInline>. A 64-bit hash resists a
        preimage hunt at <MathInline>{"2^{64}"}</MathInline> but folds to a collision hunt at{" "}
        <MathInline>{"2^{32} \\approx 4 \\times 10^9"}</MathInline> — an afternoon of computation. This is why
        cryptographic hashes are 256 bits: the security level is <em>half</em> the width.
      </P>
      <ChartFigure
        name="ps/birthday_paradox"
        alt="Probability that at least two people in a group share a birthday as group size grows, crossing 50 percent at 23 people"
        caption="The birthday curve: collision probability against group size, crossing 1/2 at m = 23 ≈ √(2·365·ln 2). The rise is one minus a Gaussian in m — glacial at first, then decisive — because the exponent m(m−1)/730 is the expected number of colliding pairs and grows quadratically."
      />

      <H2>Empty bins and the 37% law</H2>
      <P>
        Now ask the opposite question: which bins receive <em>nothing</em>? Let{" "}
        <MathInline>{"E_i = \\mathbf{1}\\{\\text{bin } i \\text{ empty}\\}"}</MathInline>. Each ball misses bin{" "}
        <MathInline>{"i"}</MathInline> with probability <MathInline>{"1 - 1/n"}</MathInline>, independently, so{" "}
        <MathInline>{"\\mathbb{E}[E_i] = (1 - 1/n)^m"}</MathInline>, and linearity gives
      </P>
      <Math>{"\\mathbb{E}[\\#\\text{empty bins}] \\;=\\; n\\Big(1 - \\frac{1}{n}\\Big)^{m} \\;\\longrightarrow\\; n\\,e^{-m/n}."}</Math>
      <P>
        At <MathInline>{"m = n"}</MathInline> — as many balls as bins — the empty fraction is{" "}
        <MathInline>{"(1 - 1/n)^n \\to e^{-1} \\approx 36.8\\%"}</MathInline>. Uniform randomness is far lumpier
        than intuition expects: throw 365 balls at 365 days and about 134 days receive no ball, which forces other
        days to double and triple up — the empty-bin law and the birthday paradox are two faces of the same
        clumping. (This <MathInline>{"1 - e^{-1} \\approx 63.2\\%"}</MathInline> coverage number is the same one
        that says a bootstrap resample touches about 63% of the original data points —{" "}
        <A href="/probstats/resampling-and-bootstrap">resampling &amp; bootstrap</A>.)
      </P>
      <Callout kind="tip" title="Proof sketch — the empty count concentrates">
        <P>
          Is the <em>fraction</em> actually close to <MathInline>{"e^{-m/n}"}</MathInline>, or only on average? Compute
          the variance. With <MathInline>{"Z = \\sum_i E_i"}</MathInline>,
        </P>
        <Math>{"\\operatorname{Var}(Z) = n\\Big(1-\\tfrac1n\\Big)^{m} + n(n-1)\\Big(1-\\tfrac2n\\Big)^{m} - n^2\\Big(1-\\tfrac1n\\Big)^{2m},"}</Math>
        <P>
          since two bins are both empty iff every ball avoids both:{" "}
          <MathInline>{"\\mathbb{E}[E_iE_j] = (1-2/n)^m"}</MathInline>. Because{" "}
          <MathInline>{"(1-2/n)^m < (1-1/n)^{2m}"}</MathInline>, the covariances are <em>negative</em> — one bin
          being empty leaves more balls to fill the others — and a short expansion shows{" "}
          <MathInline>{"\\operatorname{Var}(Z) = O(n)"}</MathInline> while{" "}
          <MathInline>{"\\mathbb{E}[Z] = \\Theta(n)"}</MathInline>. Chebyshev then pins the empty fraction within{" "}
          <MathInline>{"O(n^{-1/2})"}</MathInline> of <MathInline>{"e^{-m/n}"}</MathInline> with high probability.{" "}
          <span>&#9632;</span> The simulation below finds the fraction within a third of a percent of{" "}
          <MathInline>{"1/e"}</MathInline> already at <MathInline>{"n = 10^5"}</MathInline>.
        </P>
      </Callout>
      <ChartFigure
        name="ps/occupancy_max_load"
        alt="Simulated fraction of empty bins as the ball-to-bin ratio m over n grows, lying on top of the exponential curve e to the minus m over n"
        caption="The empty-bin law: simulated fraction of empty bins against the load ratio m/n, sitting on the curve e^{−m/n}. At m = n a full 37% of bins are untouched; doubling the balls to m = 2n still leaves 13.5% empty. Uniform allocation does not spread evenly — it clumps, and this curve prices the clumping."
      />

      <H2>Poissonisation: pretending the bins are independent</H2>
      <P>
        Bin loads are dependent, but barely. The marginal is{" "}
        <MathInline>{"\\text{Binomial}(m, 1/n)"}</MathInline>, and by the law of rare events (
        <A href="/probstats/common-distributions">common distributions</A>) — many trials, tiny success probability —
        this converges to <MathInline>{"\\text{Poisson}(\\lambda)"}</MathInline> with{" "}
        <MathInline>{"\\lambda = m/n"}</MathInline>:
      </P>
      <Math>{"P(L_i = k) = \\binom{m}{k}\\Big(\\frac1n\\Big)^k\\Big(1-\\frac1n\\Big)^{m-k} \\;\\longrightarrow\\; e^{-\\lambda}\\frac{\\lambda^k}{k!}."}</Math>
      <P>
        The stronger — and more useful — statement is the <Strong>Poissonisation heuristic</Strong>: the joint
        vector of loads behaves like <MathInline>{"n"}</MathInline> <em>independent</em>{" "}
        <MathInline>{"\\text{Poisson}(m/n)"}</MathInline> variables. Why is that legitimate? If you throw a{" "}
        <MathInline>{"\\text{Poisson}(m)"}</MathInline> number of balls instead of exactly{" "}
        <MathInline>{"m"}</MathInline>, the thinning property of Poisson processes (
        <A href="/probstats/poisson-processes">Poisson processes</A>) makes the loads <em>exactly</em> independent{" "}
        <MathInline>{"\\text{Poisson}(m/n)"}</MathInline> — and a Poisson(<MathInline>{"m"}</MathInline>) count is{" "}
        <MathInline>{"m \\pm O(\\sqrt{m})"}</MathInline>, a vanishing relative difference — a standard transfer
        lemma makes the comparison precise at the cost of an <MathInline>{"O(\\sqrt{m})"}</MathInline> factor on
        probabilities. Sanity checks it passes instantly:
        expected empty bins <MathInline>{"= n\\,P(\\text{Poisson}(\\lambda) = 0) = n e^{-\\lambda}"}</MathInline>{" "}
        (matches), expected singleton bins <MathInline>{"= n \\lambda e^{-\\lambda}"}</MathInline>, expected
        doubly-occupied days <MathInline>{"= n \\tfrac{\\lambda^2}{2}e^{-\\lambda}"}</MathInline> (Problem 2 tests
        this against the exact count).
      </P>
      <Callout kind="warn" title="When Poissonisation lies">
        <P>
          The heuristic is trustworthy for <em>bulk</em> statistics — counts of bins with a given load, fractions,
          maxima — up to the <MathInline>{"O(\\sqrt{m})"}</MathInline> transfer cost. It fails for statements that
          feel the <em>exact</em> total: the true loads sum to <MathInline>{"m"}</MathInline> always, Poisson loads
          only on average, so &ldquo;the sum of all loads&rdquo; has variance 0 in reality and{" "}
          <MathInline>{"m"}</MathInline> under Poissonisation. Never use it on a quantity pinned by the constraint.
        </P>
      </Callout>

      <H2>Maximum load, and the power of two choices</H2>
      <P>
        Throw <MathInline>{"n"}</MathInline> balls into <MathInline>{"n"}</MathInline> bins — average load exactly
        1. How bad is the worst bin? The answer is one of the most quoted results in randomised algorithms:
      </P>
      <Math>{"\\max_i L_i \\;=\\; \\Theta\\!\\Big(\\frac{\\log n}{\\log\\log n}\\Big) \\quad \\text{with high probability.}"}</Math>
      <Callout kind="tip" title="Proof sketch — union bound on overloaded bins">
        <P>
          Fix a bin and a level <MathInline>{"k"}</MathInline>. The chance the bin receives at least{" "}
          <MathInline>{"k"}</MathInline> named balls is at most{" "}
          <MathInline>{"\\binom{n}{k}(1/n)^k \\le \\big(\\tfrac{en}{k}\\big)^k n^{-k} = (e/k)^k"}</MathInline>{" "}
          (choose which <MathInline>{"k"}</MathInline> balls, demand each land there, ignore the rest — an
          over-count, hence an upper bound). Union over all <MathInline>{"n"}</MathInline> bins (
          <A href="/probstats/inequalities-and-bounds">inequalities &amp; bounds</A>):
        </P>
        <Math>{"P\\big(\\max_i L_i \\ge k\\big) \\;\\le\\; n\\Big(\\frac{e}{k}\\Big)^{k}."}</Math>
        <P>
          Take <MathInline>{"k = 3\\ln n/\\ln\\ln n"}</MathInline>: then{" "}
          <MathInline>{"(e/k)^k = e^{-k(\\ln k - 1)} \\approx e^{-3\\ln n} = n^{-3}"}</MathInline>, since{" "}
          <MathInline>{"\\ln k \\approx \\ln\\ln n"}</MathInline>. The bound becomes{" "}
          <MathInline>{"n^{-2} \\to 0"}</MathInline>. A matching lower bound (via Poissonisation: the chance{" "}
          <em>no</em> bin among <MathInline>{"n"}</MathInline> near-independent Poisson(1) loads reaches{" "}
          <MathInline>{"k"}</MathInline> dies once <MathInline>{"n \\cdot \\tfrac{e^{-1}}{k!} \\gg 1"}</MathInline>)
          shows the order is exact. <span>&#9632;</span> The rate comes from{" "}
          <MathInline>{"k! \\approx n"}</MathInline>: factorials beat exponentials, so the max load grows{" "}
          <em>slower</em> than <MathInline>{"\\log n"}</MathInline> — about 4&ndash;5 for{" "}
          <MathInline>{"n = 10^4"}</MathInline>, only 8 or so for <MathInline>{"n = 10^5"}</MathInline>, as the
          simulation confirms.
        </P>
      </Callout>
      <P>
        Now the miracle. Change the protocol: for each ball, pick <em>two</em> bins uniformly at random and place
        the ball in the emptier of the two. The maximum load collapses to
      </P>
      <Math>{"\\frac{\\ln\\ln n}{\\ln 2} + O(1) \\;\\approx\\; 3.5 \\text{ at } n = 10^5 \\text{ — doubly exponentially better.}"}</Math>
      <P>
        <Strong>Why one extra glance is worth so much.</Strong> For a bin to climb to height{" "}
        <MathInline>{"k+1"}</MathInline> under two choices, a ball must draw <em>two</em> bins that are both already
        at height <MathInline>{"\\ge k"}</MathInline>. If a fraction <MathInline>{"\\beta_k"}</MathInline> of bins
        reach height <MathInline>{"k"}</MathInline>, the chance of that double-draw is{" "}
        <MathInline>{"\\beta_k^2"}</MathInline> — so the fractions <em>square</em> at every level:{" "}
        <MathInline>{"\\beta_{k+1} \\approx \\beta_k^2"}</MathInline>, giving{" "}
        <MathInline>{"\\beta_k \\approx 2^{-2^{k}}"}</MathInline> — doubly exponential decay, hence a maximum at{" "}
        <MathInline>{"\\log_2\\log n"}</MathInline>; with one choice the decay is only factorial. This is why real
        load balancers sample two servers and route to the shorter queue — nearly all the benefit of full
        information, at the price of two random probes.
      </P>

      <H2>The coupon collector as occupancy</H2>
      <P>
        Final question: how many balls until <em>no</em> bin is empty? That is the coupon collector — each cereal
        box a ball, each coupon type a bin, collection complete when every bin is hit. The stage decomposition (
        <A href="/probstats/expectation-and-linearity">expectation &amp; linearity</A>,{" "}
        <A href="/probstats/probability-brainteasers">brainteasers</A>) does expectation in three lines: when{" "}
        <MathInline>{"i - 1"}</MathInline> bins are occupied, each throw hits a new bin with probability{" "}
        <MathInline>{"(n - i + 1)/n"}</MathInline>, so the wait for the <MathInline>{"i"}</MathInline>-th new bin is
        geometric with mean <MathInline>{"n/(n - i + 1)"}</MathInline>, and
      </P>
      <Math>{"\\mathbb{E}[T] \\;=\\; \\sum_{i=1}^{n} \\frac{n}{n-i+1} \\;=\\; n\\Big(\\frac11 + \\frac12 + \\cdots + \\frac1n\\Big) \\;=\\; n H_n \\;\\approx\\; n\\ln n + 0.577\\,n."}</Math>
      <P>
        The occupancy view explains the <MathInline>{"n \\ln n"}</MathInline>: after{" "}
        <MathInline>{"m"}</MathInline> throws the expected number of still-empty bins is{" "}
        <MathInline>{"n e^{-m/n}"}</MathInline>, which passes through 1 exactly at{" "}
        <MathInline>{"m = n \\ln n"}</MathInline>. The last few coupons cost almost everything — the first half of
        the bins fill in <MathInline>{"n \\ln 2 \\approx 0.69n"}</MathInline> throws, while the final lone bin alone
        costs <MathInline>{"n"}</MathInline> throws on average.
      </P>
      <P>
        Around <MathInline>{"n \\ln n"}</MathInline> the transition is <em>sharp</em>. Writing{" "}
        <MathInline>{"m = n\\ln n + cn"}</MathInline>, the expected empty count is{" "}
        <MathInline>{"n e^{-m/n} = e^{-c}"}</MathInline>, and by Poissonisation the number of empty bins is
        approximately Poisson with that mean, so
      </P>
      <Math>{"P\\big(T \\le n\\ln n + cn\\big) \\;\\longrightarrow\\; \\exp\\big(-e^{-c}\\big),"}</Math>
      <P>
        the <Strong>Gumbel distribution</Strong> — the same double-exponential law that governs the maximum of
        i.i.d. exponentials in <A href="/probstats/order-statistics">order statistics</A>, and no accident:{" "}
        <MathInline>{"T"}</MathInline> is the <em>maximum</em> over bins of each bin&rsquo;s first-hit time, and
        maxima of light-tailed waiting times are Gumbel territory. The fluctuations of{" "}
        <MathInline>{"T"}</MathInline> around <MathInline>{"n \\ln n"}</MathInline> are only{" "}
        <MathInline>{"O(n)"}</MathInline> — relatively tiny — which is why &ldquo;have I sampled every
        state?&rdquo; questions flip from almost-certainly-no to almost-certainly-yes over a narrow window.
      </P>

      <H2>Non-uniform bins only make collisions worse</H2>
      <P>
        Real birthdays are not uniform — September peaks, holidays dip. Does that break the 23-person answer? It
        strengthens it. Let bin <MathInline>{"i"}</MathInline> receive each ball with probability{" "}
        <MathInline>{"p_i"}</MathInline>. Two independent balls collide with probability
      </P>
      <Math>{"P(\\text{pair collides}) \\;=\\; \\sum_{i=1}^{n} p_i^2 \\;\\ge\\; \\frac{1}{n}, \\qquad \\text{with equality iff } p_i \\equiv 1/n."}</Math>
      <Callout kind="tip" title="Proof — Jensen in one line, and the general statement">
        <P>
          <MathInline>{"\\sum_i p_i^2 = n \\cdot \\tfrac1n \\sum_i p_i^2 \\ge n \\big(\\tfrac1n \\sum_i p_i\\big)^2 = n \\cdot \\tfrac{1}{n^2} = \\tfrac1n"}</MathInline>{" "}
          by Jensen&rsquo;s inequality (<A href="/probstats/inequalities-and-bounds">inequalities &amp; bounds</A>)
          applied to the convex function <MathInline>{"x \\mapsto x^2"}</MathInline>: the average of squares beats
          the square of the average, strictly unless all <MathInline>{"p_i"}</MathInline> are equal.{" "}
          <span>&#9632;</span> The per-pair statement lifts to the full event: for every group size{" "}
          <MathInline>{"m"}</MathInline>, the no-collision probability{" "}
          <MathInline>{"m!\\sum_{i_1 < \\cdots < i_m} p_{i_1}\\cdots p_{i_m}"}</MathInline> is a Schur-concave
          function of <MathInline>{"(p_1, \\dots, p_n)"}</MathInline> — maximised at the uniform distribution, so
          any non-uniformity can only raise the collision probability. Intuitively: skew concentrates balls in the
          popular bins, and collisions live where the mass piles up.
        </P>
      </Callout>
      <P>
        So the textbook 23 is <em>conservative</em>: with real birthday frequencies the 50% point arrives at 23 or
        earlier, never later. The same convexity works against you in hashing — a hash function with a biased
        output distribution collides faster than the uniform analysis promises, by exactly the factor{" "}
        <MathInline>{"n\\sum_i p_i^2"}</MathInline> — and in any bucketing scheme where the traffic is skewed:
        collision risk is priced by <MathInline>{"\\sum p_i^2"}</MathInline> (the &ldquo;collision
        entropy&rdquo;), not by the bin count <MathInline>{"n"}</MathInline>.
      </P>

      <Callout kind="note" title="Quant lens — occupancy is market plumbing">
        <P>
          Bucketing trades into time bins is the occupancy model verbatim: <MathInline>{"m"}</MathInline> fills
          spread over <MathInline>{"n"}</MathInline> one-minute bars leaves{" "}
          <MathInline>{"\\approx e^{-m/n}"}</MathInline> of bars empty <em>even if arrivals are perfectly
          uniform</em> — so sparse bars are not evidence of regime change, and any per-bar statistic must budget for
          the 37% law before reading meaning into gaps (
          <A href="/probstats/poisson-processes">Poisson processes</A> is the continuous-time version). Hash-based
          deduplication of market data feeds is a birthday problem: dedupe <MathInline>{"10^6"}</MathInline>{" "}
          messages through a 32-bit fingerprint and the expected number of false merges is{" "}
          <MathInline>{"\\binom{10^6}{2}/2^{32} \\approx 116"}</MathInline> — silently dropped ticks; Problem 5
          sizes the table properly. And when a desk runs 30 strategies that each fire in a handful of regime-bins,
          the birthday arithmetic says some pair will &ldquo;collide&rdquo; — crowd onto the same trade in the same
          hour — far sooner than intuition expects, with the rate inflated by{" "}
          <MathInline>{"n\\sum p_i^2"}</MathInline> because everyone&rsquo;s signal fires in the same high-vol
          bins. Correlated books built from &ldquo;independent&rdquo; strategies are a non-uniform birthday problem
          you are on the wrong side of.
        </P>
      </Callout>

      <H2>Simulation: all four laws at once</H2>
      <P>
        One experiment checks everything: throw <MathInline>{"n"}</MathInline> balls into{" "}
        <MathInline>{"n"}</MathInline> bins, then read off the empty fraction, the colliding pairs, and the maximum
        load — plus the two-choice variant to watch the max load collapse.
      </P>
      <CodeBlock
        filename="occupancy_laws.py"
        code={`import numpy as np

rng = np.random.default_rng(21)

print(f"{'n':>7} | empty frac (1/e=0.3679) | coll. pairs (theory) | max load")
for n in [100, 1_000, 10_000, 100_000]:
    counts = np.bincount(rng.integers(0, n, n), minlength=n)  # m = n balls
    empty = (counts == 0).mean()
    pairs = (counts * (counts - 1) // 2).sum()   # sum of C(load, 2)
    print(f"{n:>7} | {empty:.4f}                  | "
          f"{pairs:>6} ({(n - 1) / 2:>8.1f})    | {counts.max()}")

# Power of two choices: place each ball in the emptier of two random bins.
n = 100_000
counts = np.zeros(n, dtype=int)
a, b = rng.integers(0, n, n), rng.integers(0, n, n)
for i in range(n):
    j = a[i] if counts[a[i]] <= counts[b[i]] else b[i]
    counts[j] += 1
print(f"two-choice max load at n={n}: {counts.max()} "
      f"(theory ~ lnln n/ln 2 = {np.log(np.log(n)) / np.log(2):.1f}; "
      f"one-choice gave 8)")`}
      />
      <P>
        Representative output: empty fractions 0.3600, 0.3660, 0.3652, 0.3678 marching to{" "}
        <MathInline>{"1/e = 0.3679"}</MathInline>; colliding pairs within a few percent of{" "}
        <MathInline>{"(n-1)/2"}</MathInline>; one-choice max loads 4, 5, 6, 8 against a two-choice max load of 4
        even at <MathInline>{"n = 10^5"}</MathInline>.
      </P>

      <H2>Practice problems</H2>
      <P>
        Five problems that test whether the occupancy picture is actually installed — each is a balls-into-bins
        question in disguise, and each yields to indicators, the exponential approximation, or Poissonisation.
      </P>
      <Callout kind="note" title="Problem 1 — sharing a birth week">
        <P>
          How many people are needed for a 50% chance that two share a birth <em>week</em> (52 equally likely
          weeks)?
        </P>
        <P>
          <Strong>Solution.</Strong> The scaling law answers first:{" "}
          <MathInline>{"m \\approx \\sqrt{2 \\cdot 52 \\ln 2} = \\sqrt{72.1} \\approx 8.5"}</MathInline>, so guess
          9. Exactly:{" "}
          <MathInline>{"P(\\text{all distinct}) = \\prod_{k=1}^{m-1}(1 - k/52)"}</MathInline>, which is{" "}
          <MathInline>{"0.568"}</MathInline> at <MathInline>{"m = 8"}</MathInline> (collision 43.2%) and{" "}
          <MathInline>{"0.480"}</MathInline> at <MathInline>{"m = 9"}</MathInline> (collision 52.0%). Answer:{" "}
          <Strong>9 people</Strong>. Note the ratio to the day version:{" "}
          <MathInline>{"23/9 \\approx 2.6 \\approx \\sqrt{365/52} = \\sqrt{7}"}</MathInline> — shrinking the bins
          sevenfold shrinks the threshold by <MathInline>{"\\sqrt{7}"}</MathInline>, exactly the{" "}
          <MathInline>{"\\sqrt{n}"}</MathInline> law. If you remember one thing, remember that collisions scale with
          the square root of the bin count.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — days that are exactly two people's birthday">
        <P>
          In a group of 50 people (365 uniform days), what is the expected number of calendar days that are the
          birthday of <em>exactly two</em> people?
        </P>
        <P>
          <Strong>Solution.</Strong> Indicator per bin: day <MathInline>{"i"}</MathInline> has exactly two birthdays
          with probability{" "}
          <MathInline>{"\\binom{50}{2}(1/365)^2(364/365)^{48}"}</MathInline>, so the expectation is{" "}
          <MathInline>{"365\\binom{50}{2}\\tfrac{1}{365^2}(364/365)^{48} = \\tfrac{1225}{365}(0.8766) \\approx 2.94"}</MathInline>{" "}
          days. Poissonisation gets the same number faster: each day&rsquo;s count is approximately{" "}
          <MathInline>{"\\text{Poisson}(\\lambda)"}</MathInline> with{" "}
          <MathInline>{"\\lambda = 50/365 = 0.137"}</MathInline>, so the answer is{" "}
          <MathInline>{"365 \\cdot e^{-\\lambda}\\lambda^2/2 \\approx 2.99"}</MathInline> — within 1.5% of exact.
          Meanwhile the same group has <MathInline>{"365\\lambda e^{-\\lambda} \\approx 43.7"}</MathInline>{" "}
          singleton days and <MathInline>{"365 e^{-\\lambda} \\approx 318"}</MathInline> empty days. Lesson: for
          &ldquo;how many bins have load <MathInline>{"k"}</MathInline>&rdquo; questions, linearity plus the Poisson
          profile <MathInline>{"n e^{-\\lambda}\\lambda^k/k!"}</MathInline> is the whole method.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — rolling a die until every face appears">
        <P>
          Roll a fair die until every face has appeared at least once. Compute the expected number of rolls{" "}
          <em>exactly</em>.
        </P>
        <P>
          <Strong>Solution.</Strong> Coupon collector with <MathInline>{"n = 6"}</MathInline> bins. Stage
          decomposition: with <MathInline>{"i-1"}</MathInline> faces seen, the wait for a new face is geometric with
          success probability <MathInline>{"(7-i)/6"}</MathInline>, mean <MathInline>{"6/(7-i)"}</MathInline>. Sum:
        </P>
        <Math>{"\\mathbb{E}[T] = 6\\Big(\\tfrac11 + \\tfrac12 + \\tfrac13 + \\tfrac14 + \\tfrac15 + \\tfrac16\\Big) = 6 \\cdot \\tfrac{49}{20} = \\tfrac{147}{10} = 14.7."}</Math>
        <P>
          The stage breakdown is the insight: the first three new faces cost{" "}
          <MathInline>{"1 + 1.2 + 1.5 = 3.7"}</MathInline> rolls, the last face alone costs 6. Against the
          continuous approximation <MathInline>{"n\\ln n + 0.577n = 14.2"}</MathInline> — close even at{" "}
          <MathInline>{"n = 6"}</MathInline>. Lesson: expectations decompose over <em>stages</em> even though the
          stages are dependent in every other respect; linearity does not care.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — one empty bin, and the independence illusion">
        <P>
          Throw <MathInline>{"m"}</MathInline> balls into <MathInline>{"n"}</MathInline> bins. What is the
          probability that bin 1 stays empty? Are the events &ldquo;bin 1 empty&rdquo; and &ldquo;bin 2 empty&rdquo;
          independent?
        </P>
        <P>
          <Strong>Solution.</Strong> Each ball misses bin 1 with probability{" "}
          <MathInline>{"1 - 1/n"}</MathInline> independently, so{" "}
          <MathInline>{"P(\\text{bin 1 empty}) = (1-1/n)^m \\approx e^{-m/n}"}</MathInline>. For the pair:{" "}
          <MathInline>{"P(\\text{both empty}) = (1-2/n)^m"}</MathInline>, while independence would demand{" "}
          <MathInline>{"(1-1/n)^{2m}"}</MathInline>. Since{" "}
          <MathInline>{"1 - \\tfrac2n < \\big(1-\\tfrac1n\\big)^2 = 1 - \\tfrac2n + \\tfrac1{n^2}"}</MathInline>,
          the joint probability is <em>strictly smaller</em>: the events are negatively correlated — balls that
          spare bin 1 are recycled toward bin 2. But the gap is <MathInline>{"O(m/n^2)"}</MathInline> in the
          exponent, vanishing for large <MathInline>{"n"}</MathInline>: asymptotically the bins decouple — the
          Poissonisation heuristic seen from below. Lesson: bins are never independent, only <em>almost</em>{" "}
          independent, and knowing the size of &ldquo;almost&rdquo; is what separates using the heuristic from
          being used by it.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — sizing a hash table for a million keys">
        <P>
          You must hash <MathInline>{"10^6"}</MathInline> keys with probability less than 1% that <em>any</em> two
          collide. How large must the hash space <MathInline>{"n"}</MathInline> be? Does a 64-bit hash suffice?
        </P>
        <P>
          <Strong>Solution.</Strong> Collision probability{" "}
          <MathInline>{"\\approx 1 - e^{-m^2/2n} < 0.01"}</MathInline> requires{" "}
          <MathInline>{"\\tfrac{m^2}{2n} < -\\ln 0.99 \\approx 0.01005"}</MathInline>, i.e.{" "}
          <MathInline>{"n > \\tfrac{10^{12}}{0.0201} \\approx 5.0 \\times 10^{13} \\approx 2^{45.5}"}</MathInline>.
          So 46 bits of hash are needed for a million keys at the 1% level — the quadratic pair count means the
          hash space must scale with the <em>square</em> of the key count. A 64-bit hash gives{" "}
          <MathInline>{"P(\\text{collision}) \\approx \\tfrac{m^2}{2 \\cdot 2^{64}} = \\tfrac{10^{12}}{3.7 \\times 10^{19}} \\approx 2.7 \\times 10^{-8}"}</MathInline>{" "}
          — comfortable; a 32-bit hash gives expected{" "}
          <MathInline>{"\\tfrac{m(m-1)}{2 \\cdot 2^{32}} \\approx 116"}</MathInline> collisions — a certainty of
          silent data corruption. Lesson: for collision safety, budget bits at{" "}
          <MathInline>{"2\\log_2 m"}</MathInline> plus a safety margin, never <MathInline>{"\\log_2 m"}</MathInline>{" "}
          — the birthday attack arithmetic, now working for you.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> the occupancy model rewards careful conditioning — and the next chapter is a gallery
        of problems where careless conditioning produces confident, wrong answers: Simpson reversals, the two
        envelopes, and friends.{" "}
        <A href="/probstats/probability-paradoxes">Probability paradoxes</A>.
      </P>
    </>
  );
}
