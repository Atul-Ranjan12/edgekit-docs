import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Generating functions" };

export default function Page() {
  return (
    <>
      <H1>Generating functions</H1>
      <Lead>
        A generating function packs an entire distribution into one function:{" "}
        <MathInline>{"G(s) = \\mathbb{E}[s^X]"}</MathInline> hangs every probability{" "}
        <MathInline>{"P(X = k)"}</MathInline> on the coefficient of <MathInline>{"s^k"}</MathInline>, like laundry
        on a clothesline, and hard operations on distributions become easy operations on functions: convolution
        becomes multiplication, random sums become composition, recursions become algebra. This chapter builds the
        PGF toolkit, factorises dice, finds branching-process extinction as a fixed point, situates MGFs and
        characteristic functions, and closes by solving a Fibonacci-flavoured coin-flip recursion in three lines.
      </Lead>

      <Callout kind="tip" title="Intuition — one function, whole distribution; algebra instead of convolution">
        <P>
          A discrete distribution is an infinite list of numbers, and lists are clumsy: adding two independent
          random variables forces you to convolve them —{" "}
          <MathInline>{"P(X + Y = k) = \\sum_j P(X = j)P(Y = k - j)"}</MathInline>, a fresh sum for every{" "}
          <MathInline>{"k"}</MathInline>. The generating function trades the list for the single object{" "}
          <MathInline>{"G(s) = \\sum_k p_k s^k"}</MathInline>, and the dummy variable <MathInline>{"s"}</MathInline>{" "}
          does the bookkeeping: multiplying power series <em>automatically</em> convolves coefficients, because{" "}
          <MathInline>{"s^j \\cdot s^{k-j} = s^k"}</MathInline>. Everything here is that idea worn four ways:
          encode the distribution so that summing, mixing, compounding, or recursing becomes algebra on{" "}
          <MathInline>{"G"}</MathInline>.
        </P>
      </Callout>

      <H2>The clothesline: definition and first properties</H2>
      <P>
        For a random variable <MathInline>{"X"}</MathInline> taking values in{" "}
        <MathInline>{"\\{0, 1, 2, \\dots\\}"}</MathInline>, the <Strong>probability generating function</Strong> is
      </P>
      <Math>{"G_X(s) \\;=\\; \\mathbb{E}\\big[s^X\\big] \\;=\\; \\sum_{k \\ge 0} P(X = k)\\, s^k, \\qquad |s| \\le 1,"}</Math>
      <P>
        convergent there since the coefficients are probabilities. Three facts fall out immediately:
      </P>
      <Ul>
        <Li>
          <Strong>Normalisation:</Strong> <MathInline>{"G(1) = \\sum_k p_k = 1"}</MathInline> — every PGF passes
          through <MathInline>{"(1, 1)"}</MathInline>.
        </Li>
        <Li>
          <Strong>Recovery:</Strong> <MathInline>{"P(X = k) = G^{(k)}(0)/k!"}</MathInline> — Taylor&rsquo;s theorem
          reads probabilities back off the clothesline; in particular{" "}
          <MathInline>{"P(X = 0) = G(0)"}</MathInline>, which the branching-process section leans on hard.
        </Li>
        <Li>
          <Strong>Uniqueness:</Strong> a power series determines its coefficients, so{" "}
          <MathInline>{"G_X = G_Y"}</MathInline> forces <MathInline>{"X \\stackrel{d}{=} Y"}</MathInline> — to
          prove two distributions equal, match their PGFs.
        </Li>
      </Ul>
      <P>
        Moments come from derivatives at <MathInline>{"s = 1"}</MathInline> — the second derivative delivers the{" "}
        <em>factorial</em> moment, since differentiating <MathInline>{"s^k"}</MathInline> twice produces{" "}
        <MathInline>{"k(k-1)"}</MathInline>, and the variance formula repairs the difference:
      </P>
      <Math>{"\\mathbb{E}[X] = G'(1), \\qquad \\mathbb{E}[X(X-1)] = G''(1), \\qquad \\operatorname{Var}(X) = G''(1) + G'(1) - G'(1)^2."}</Math>
      <Callout kind="tip" title="Worked example — the four standard PGFs, derived">
        <P>
          <Strong>Bernoulli(<MathInline>{"p"}</MathInline>):</Strong>{" "}
          <MathInline>{"G(s) = q + ps"}</MathInline> with <MathInline>{"q = 1 - p"}</MathInline> — a one-rung
          clothesline. <Strong>Binomial(<MathInline>{"n, p"}</MathInline>):</Strong>{" "}
          <MathInline>{"\\sum_k \\binom{n}{k} p^k q^{n-k} s^k = (q + ps)^n"}</MathInline> by the binomial theorem —
          or wait one section and get it for free from independence.{" "}
          <Strong>Geometric(<MathInline>{"p"}</MathInline>) on <MathInline>{"\\{1, 2, \\dots\\}"}</MathInline>{" "}
          (trials to first success):</Strong>{" "}
          <MathInline>{"G(s) = \\sum_{n \\ge 1} q^{n-1} p\\, s^n = ps \\sum_{n \\ge 1} (qs)^{n-1} = \\dfrac{ps}{1 - qs}"}</MathInline>;
          check <MathInline>{"G'(1) = 1/p"}</MathInline>, the familiar mean from{" "}
          <A href="/probstats/common-distributions">common distributions</A>.{" "}
          <Strong>Poisson(<MathInline>{"\\lambda"}</MathInline>):</Strong>{" "}
          <MathInline>{"G(s) = \\sum_{k \\ge 0} e^{-\\lambda} \\dfrac{\\lambda^k}{k!} s^k = e^{-\\lambda} e^{\\lambda s} = e^{\\lambda(s - 1)}"}</MathInline>;
          then <MathInline>{"G'(1) = \\lambda"}</MathInline> and{" "}
          <MathInline>{"G''(1) = \\lambda^2"}</MathInline> give{" "}
          <MathInline>{"\\operatorname{Var} = \\lambda^2 + \\lambda - \\lambda^2 = \\lambda"}</MathInline> — index
          gymnastics replaced by a one-line differentiation.
        </P>
      </Callout>

      <H2>Independence means multiply</H2>
      <P>
        The theorem that earns the whole machine: for <Strong>independent</Strong>{" "}
        <MathInline>{"X"}</MathInline> and <MathInline>{"Y"}</MathInline>,
      </P>
      <Math>{"G_{X+Y}(s) \\;=\\; \\mathbb{E}\\big[s^{X+Y}\\big] \\;=\\; \\mathbb{E}\\big[s^X\\big]\\,\\mathbb{E}\\big[s^Y\\big] \\;=\\; G_X(s)\\,G_Y(s),"}</Math>
      <P>
        because independence factorises the expectation of{" "}
        <MathInline>{"s^X \\cdot s^Y"}</MathInline>. Compare the convolution slog of{" "}
        <A href="/probstats/transformations-of-random-variables">transformations of random variables</A>: there, a
        sum cost a fresh summation for every value; here, one multiplication for all values at once. Two
        showpieces:
      </P>
      <Ul>
        <Li>
          <Strong>Binomial = product of Bernoullis.</Strong> A Binomial(<MathInline>{"n, p"}</MathInline>) count is
          a sum of <MathInline>{"n"}</MathInline> independent Bernoullis, so its PGF is{" "}
          <MathInline>{"(q + ps)^n"}</MathInline> — no binomial theorem needed.
        </Li>
        <Li>
          <Strong>Sum of independent Poissons is Poisson.</Strong>{" "}
          <MathInline>{"e^{\\lambda(s-1)} \\cdot e^{\\mu(s-1)} = e^{(\\lambda + \\mu)(s-1)}"}</MathInline>, the
          Poisson(<MathInline>{"\\lambda + \\mu"}</MathInline>) PGF — uniqueness finishes the proof. The direct
          convolution route needs a Vandermonde-style binomial sum; the PGF route adds two exponents. This
          additivity is why two independent order-flow streams merge into one Poisson stream at the summed rate.
        </Li>
      </Ul>
      <Callout kind="warn" title="Multiplication needs independence">
        <P>
          The implication runs from independence to factorisation, not back — and the PGF of a sum records the
          sum&rsquo;s <em>distribution</em> only, forgetting joint structure. Two portfolios can have identical
          P&amp;L distributions with wildly different co-movement; keep{" "}
          <A href="/probstats/joint-distributions">joint distributions</A> in the toolkit.
        </P>
      </Callout>

      <H2>The dice factorisation showpiece</H2>
      <P>
        Generating functions turn dice questions into polynomial questions — and polynomial <em>factorisation</em>{" "}
        is a solved subject. Two classics, worked fully.
      </P>
      <Callout kind="tip" title="Proof — you cannot weight two dice to make all sums equally likely">
        <P>
          Can you load two six-sided dice (any face probabilities) so that the sum is uniform on{" "}
          <MathInline>{"\\{2, \\dots, 12\\}"}</MathInline>, each sum with probability{" "}
          <MathInline>{"1/11"}</MathInline>? Writing the dice PGFs{" "}
          <MathInline>{"A(s) = \\sum_i a_i s^i"}</MathInline>, <MathInline>{"B(s) = \\sum_i b_i s^i"}</MathInline>, uniformity demands
        </P>
        <Math>{"A(s)\\,B(s) \\;=\\; \\frac{1}{11}\\big(s^2 + s^3 + \\cdots + s^{12}\\big) \\;=\\; \\frac{s^2}{11}\\,\\frac{s^{11} - 1}{s - 1}."}</Math>
        <P>
          Reaching sums 2 and 12 forces <MathInline>{"a_1, b_1, a_6, b_6 > 0"}</MathInline>, so{" "}
          <MathInline>{"A(s) = s\\,A_1(s)"}</MathInline>, <MathInline>{"B(s) = s\\,B_1(s)"}</MathInline> with{" "}
          <MathInline>{"A_1, B_1"}</MathInline> real polynomials of degree exactly 5, and{" "}
          <MathInline>{"A_1(s) B_1(s) = \\tfrac{1}{11}(1 + s + \\cdots + s^{10})"}</MathInline>. The killer
          observation: <MathInline>{"A_1"}</MathInline> has odd degree, and every real polynomial of odd degree has
          a real root. But the roots of <MathInline>{"1 + s + \\cdots + s^{10} = \\tfrac{s^{11}-1}{s-1}"}</MathInline>{" "}
          are the eleventh roots of unity other than 1 — <em>none of them real</em>. Contradiction.{" "}
          <MathInline>{"\\blacksquare"}</MathInline> A fact about all possible dice, proved by looking at eleven
          complex numbers on a circle.
        </P>
      </Callout>
      <Callout kind="tip" title="Worked example — Sicherman dice: refactorising the standard sum">
        <P>
          The standard die has face polynomial <MathInline>{"d(s) = s + s^2 + \\cdots + s^6"}</MathInline> (PGF
          times 6), which factorises over the integers as
        </P>
        <Math>{"d(s) \\;=\\; s\\,(1 + s)\\,(1 + s + s^2)\\,(1 - s + s^2)."}</Math>
        <P>
          Two standard dice give the sum polynomial <MathInline>{"d(s)^2"}</MathInline> — each factor twice. Any
          pair with the same sum distribution must split these eight factors into two polynomials with
          non-negative coefficients, value 6 at <MathInline>{"s = 1"}</MathInline> (six faces), and no constant
          term (positive faces). At <MathInline>{"s = 1"}</MathInline> the factors evaluate to{" "}
          <MathInline>{"1, 2, 3, 1"}</MathInline>, so each die takes one <MathInline>{"s"}</MathInline>, one{" "}
          <MathInline>{"(1+s)"}</MathInline>, one <MathInline>{"(1+s+s^2)"}</MathInline>; the only freedom is where
          the two <MathInline>{"(1 - s + s^2)"}</MathInline> factors go. One each recovers the standard dice; both
          on one die gives
        </P>
        <Math>{"A(s) = s(1+s)(1+s+s^2) = s + 2s^2 + 2s^3 + s^4, \\qquad B(s) = \\frac{d(s)^2}{A(s)} = s + s^3 + s^4 + s^5 + s^6 + s^8."}</Math>
        <P>
          Faces <MathInline>{"\\{1, 2, 2, 3, 3, 4\\}"}</MathInline> and{" "}
          <MathInline>{"\\{1, 3, 4, 5, 6, 8\\}"}</MathInline> — the <Strong>Sicherman dice</Strong>, the unique
          non-standard pair of positive-integer-faced dice whose sum matches two ordinary dice. Sum-7 check: six
          of 36 pairs, <MathInline>{"6/36 = 1/6 \\approx 0.1667"}</MathInline>, exactly the standard count.
          Distribution problems became factor bookkeeping.
        </P>
      </Callout>

      <H2>Random sums: composition</H2>
      <P>
        Sum a <em>random</em> number of terms: <MathInline>{"S_N = X_1 + \\cdots + X_N"}</MathInline>, the{" "}
        <MathInline>{"X_i"}</MathInline> i.i.d. with PGF <MathInline>{"G_X"}</MathInline>,{" "}
        <MathInline>{"N"}</MathInline> an independent count with PGF <MathInline>{"G_N"}</MathInline> — losses over
        a random number of claims, fills over a random number of child orders:
      </P>
      <Math>{"G_{S_N}(s) \\;=\\; G_N\\big(G_X(s)\\big)."}</Math>
      <Callout kind="tip" title="Proof — condition on N and use the tower rule">
        <P>
          Condition on <MathInline>{"N"}</MathInline> and apply the tower property from{" "}
          <A href="/probstats/conditional-expectation">conditional expectation</A>:
        </P>
        <Math>{"\\mathbb{E}\\big[s^{S_N}\\big] = \\mathbb{E}\\Big[\\,\\mathbb{E}\\big[s^{X_1 + \\cdots + X_N} \\mid N\\big]\\Big] = \\mathbb{E}\\Big[\\big(G_X(s)\\big)^{N}\\Big] = G_N\\big(G_X(s)\\big),"}</Math>
        <P>
          where the middle equality uses independence — given <MathInline>{"N = n"}</MathInline>, the inner
          expectation is <MathInline>{"G_X(s)^n"}</MathInline> — and the last is the definition of{" "}
          <MathInline>{"G_N"}</MathInline> evaluated at the number <MathInline>{"G_X(s)"}</MathInline>.{" "}
          <MathInline>{"\\blacksquare"}</MathInline> Differentiate at <MathInline>{"s = 1"}</MathInline> with the
          chain rule, using <MathInline>{"G_X(1) = 1"}</MathInline>:{" "}
          <MathInline>{"G_{S_N}'(1) = G_N'(1)\\, G_X'(1)"}</MathInline> — <Strong>Wald&rsquo;s identity</Strong>{" "}
          <MathInline>{"\\mathbb{E}[S_N] = \\mathbb{E}[N]\\,\\mathbb{E}[X]"}</MathInline> in one stroke. Compare
          the stopping-time proof in <A href="/probstats/martingales-and-stopping">martingales &amp; optional
          stopping</A>, which allows <MathInline>{"N"}</MathInline> to depend on the summands. A second
          differentiation gives{" "}
          <MathInline>{"\\operatorname{Var}(S_N) = \\mathbb{E}[N]\\operatorname{Var}(X) + \\operatorname{Var}(N)\\,\\mathbb{E}[X]^2"}</MathInline>.
        </P>
      </Callout>

      <H2>Branching processes and extinction</H2>
      <P>
        The deepest application of composition. A <Strong>branching process</Strong> starts with one individual (
        <MathInline>{"Z_0 = 1"}</MathInline>); each independently produces offspring with PGF{" "}
        <MathInline>{"G"}</MathInline> and mean <MathInline>{"m = G'(1)"}</MathInline>. Generation sizes obey{" "}
        <MathInline>{"Z_{n+1} = \\sum_{i=1}^{Z_n} X_i"}</MathInline> — a random sum — so the PGF of{" "}
        <MathInline>{"Z_n"}</MathInline> is the <MathInline>{"n"}</MathInline>-fold composition{" "}
        <MathInline>{"G_n = G \\circ \\cdots \\circ G"}</MathInline>. Does the line die out? Since{" "}
        <MathInline>{"P(Z_n = 0) = G_n(0)"}</MathInline>, extinction by generation <MathInline>{"n"}</MathInline>{" "}
        is literally <em>iterating</em> <MathInline>{"G"}</MathInline> from 0.
      </P>
      <Callout kind="tip" title="Proof sketch — extinction probability is the smallest fixed point of s = G(s)">
        <P>
          The events <MathInline>{"\\{Z_n = 0\\}"}</MathInline> increase (an extinct line stays extinct), so{" "}
          <MathInline>{"q_n = G_n(0) \\uparrow q"}</MathInline>, the extinction probability, by continuity of
          probability; and since <MathInline>{"q_{n+1} = G(q_n)"}</MathInline> with <MathInline>{"G"}</MathInline>{" "}
          continuous, <MathInline>{"q = G(q)"}</MathInline>. It is the <em>smallest</em> fixed point in{" "}
          <MathInline>{"[0, 1]"}</MathInline>: for any <MathInline>{"r = G(r)"}</MathInline>, induction with the
          monotonicity of <MathInline>{"G"}</MathInline> (non-negative coefficients) gives{" "}
          <MathInline>{"q_{n+1} = G(q_n) \\le G(r) = r"}</MathInline>, so <MathInline>{"q \\le r"}</MathInline>.{" "}
          <MathInline>{"\\blacksquare"}</MathInline>
        </P>
        <P>
          The trichotomy comes from convexity: <MathInline>{"G'' \\ge 0"}</MathInline>, so the curve crosses the
          diagonal at most twice, always passing through <MathInline>{"(1, 1)"}</MathInline> with slope{" "}
          <MathInline>{"m"}</MathInline>. If <MathInline>{"m \\le 1"}</MathInline> (subcritical or critical) the
          curve stays above the diagonal on <MathInline>{"[0, 1)"}</MathInline> and{" "}
          <MathInline>{"q = 1"}</MathInline>: extinction is certain — <em>even at</em>{" "}
          <MathInline>{"m = 1"}</MathInline>, where the population is a martingale yet still dies (excluding the
          degenerate one-child-always case). If <MathInline>{"m > 1"}</MathInline> (supercritical), the curve dips
          below the diagonal near 1 and picks up a second crossing at some <MathInline>{"q < 1"}</MathInline>:
          survival has positive probability <MathInline>{"1 - q"}</MathInline>.
        </P>
      </Callout>
      <P>
        For Poisson(<MathInline>{"1.5"}</MathInline>) offspring, <MathInline>{"G(s) = e^{1.5(s-1)}"}</MathInline>{" "}
        and <MathInline>{"m = 1.5 > 1"}</MathInline>: supercritical. The fixed-point equation{" "}
        <MathInline>{"q = e^{1.5(q - 1)}"}</MathInline> has no closed form, but iterating from 0 converges fast:{" "}
        <MathInline>{"q_1 = e^{-1.5} \\approx 0.223"}</MathInline>, <MathInline>{"q_2 \\approx 0.312"}</MathInline>,
        &hellip; <MathInline>{"\\to q \\approx 0.417"}</MathInline>. Each iterate <em>is</em> a probability —
        extinct by generation <MathInline>{"n"}</MathInline> — so the staircase below is the population&rsquo;s
        life history, one generation per step.
      </P>
      <ChartFigure
        name="ps/branching_extinction"
        alt="Cobweb diagram iterating s to G(s) for Poisson(1.5) offspring: the convex PGF curve crosses the diagonal at the extinction probability q below one, and the iteration staircase from zero climbs to q"
        caption="The cobweb of extinction: iterating s ↦ G(s) from s = 0 for Poisson(1.5) offspring. Each iterate G_n(0) equals P(extinct by generation n), so the staircase climbing between curve and diagonal traces the extinction probabilities generation by generation, converging monotonically to the smallest fixed point q ≈ 0.417 — not to the other fixed point at 1, which the supercritical slope G′(1) = 1.5 > 1 makes repelling."
      />
      <Callout kind="note" title="Quant lens — cascades, contagion, and the life of an edge">
        <P>
          Branching arithmetic runs anything that spreads by replication. An order-book message cascade — one
          aggressive order triggers algos whose reactions trigger more — has offspring mean{" "}
          <MathInline>{"m"}</MathInline> = average follow-on messages per message: at <MathInline>{"m < 1"}</MathInline>{" "}
          bursts die fast; near 1 cascade sizes grow heavy tails; past 1 you get flash-crash dynamics that need
          not damp. Default contagion reads the same way, and — a lighter analogy — a trading edge spawning
          copycats each &ldquo;generation&rdquo; dies out with certainty when <MathInline>{"m \\le 1"}</MathInline>{" "}
          but crowds permanently with probability <MathInline>{"1 - q"}</MathInline> when{" "}
          <MathInline>{"m > 1"}</MathInline>. The moral is the trichotomy itself: the qualitative fate of the
          whole system is decided by a first derivative crossing 1.
        </P>
      </Callout>
      <CodeBlock
        filename="branching_extinction.py"
        code={`import numpy as np

rng = np.random.default_rng(42)
lam = 1.5  # Poisson offspring mean (supercritical: m = 1.5 > 1)

# Fixed point of s = exp(lam*(s-1)): iterate G from 0.
q = 0.0
for _ in range(200):
    q = np.exp(lam * (q - 1.0))

def goes_extinct(max_gen=100, cap=10_000):
    z = 1
    for _ in range(max_gen):
        z = rng.poisson(lam, size=z).sum()
        if z == 0:
            return True
        if z > cap:  # this large essentially never dies
            return False
    return False

freq = np.mean([goes_extinct() for _ in range(20_000)])
print(f"simulated extinction frequency : {freq:.4f}")
print(f"fixed point of s = e^(lam(s-1)) : {q:.4f}")
# Expected: both extinction numbers near 0.4172.`}
      />

      <H2>MGFs, Chernoff, and characteristic functions</H2>
      <P>
        The <Strong>moment generating function</Strong>{" "}
        <MathInline>{"M(t) = \\mathbb{E}[e^{tX}]"}</MathInline> is the PGF in different clothes — substitute{" "}
        <MathInline>{"s = e^t"}</MathInline> — but works for continuous and negative-valued variables too.
        Expanding the exponential, <MathInline>{"M(t) = \\sum_{n \\ge 0} \\mathbb{E}[X^n]\\, t^n / n!"}</MathInline>:
        the clothesline now hangs <em>moments</em>,{" "}
        <MathInline>{"\\mathbb{E}[X^n] = M^{(n)}(0)"}</MathInline>, and independence still multiplies:{" "}
        <MathInline>{"M_{X+Y} = M_X M_Y"}</MathInline>.
      </P>
      <Callout kind="tip" title="Worked example — the normal MGF, by completing the square">
        <P>
          For <MathInline>{"X \\sim N(\\mu, \\sigma^2)"}</MathInline>, write{" "}
          <MathInline>{"X = \\mu + \\sigma Z"}</MathInline> and compute for standard <MathInline>{"Z"}</MathInline>:
        </P>
        <Math>{"\\mathbb{E}\\big[e^{tZ}\\big] = \\int \\frac{e^{tz - z^2/2}}{\\sqrt{2\\pi}}\\,dz = e^{t^2/2} \\int \\frac{e^{-(z - t)^2/2}}{\\sqrt{2\\pi}}\\,dz = e^{t^2/2},"}</Math>
        <P>
          since <MathInline>{"tz - z^2/2 = -\\tfrac12 (z - t)^2 + \\tfrac12 t^2"}</MathInline> and the shifted
          Gaussian still integrates to 1. Hence{" "}
          <MathInline>{"M_X(t) = e^{\\mu t + \\sigma^2 t^2 / 2}"}</MathInline>: sums of independent normals are
          normal (exponents add), and every normal moment is a coefficient — the{" "}
          <MathInline>{"t^4"}</MathInline> coefficient <MathInline>{"1/8 = \\mathbb{E}[Z^4]/4!"}</MathInline> gives{" "}
          <MathInline>{"\\mathbb{E}[Z^4] = 3"}</MathInline>.
        </P>
      </Callout>
      <P>
        The MGF is also the <Strong>Chernoff engine</Strong>: Markov&rsquo;s inequality applied to{" "}
        <MathInline>{"e^{tX}"}</MathInline> gives <MathInline>{"P(X \\ge a) \\le e^{-ta} M(t)"}</MathInline> for
        any <MathInline>{"t > 0"}</MathInline>, and optimising over <MathInline>{"t"}</MathInline> produces
        exponentially decaying tail bounds — worked in full in{" "}
        <A href="/probstats/inequalities-and-bounds">inequalities &amp; tail bounds</A>. One caveat: MGFs can fail
        to exist — <MathInline>{"\\mathbb{E}[e^{tX}]"}</MathInline> is infinite for every{" "}
        <MathInline>{"t > 0"}</MathInline> when <MathInline>{"X"}</MathInline> is lognormal (see{" "}
        <A href="/probstats/common-distributions">common distributions</A>): tails heavier than exponential kill
        the integral. One repair: the <Strong>characteristic function</Strong>{" "}
        <MathInline>{"\\varphi(t) = \\mathbb{E}[e^{itX}]"}</MathInline> always exists (
        <MathInline>{"|e^{itX}| = 1"}</MathInline> is bounded) and keeps every virtue — uniqueness, multiplication
        under independence, moments from derivatives. It is how the CLT is actually proved: the sketch in{" "}
        <A href="/probstats/lln-and-clt">LLN &amp; CLT</A> is a second-order Taylor expansion of{" "}
        <MathInline>{"\\varphi"}</MathInline> raised to the <MathInline>{"n"}</MathInline>-th power.
      </P>

      <H2>Solving recursions: no two heads in a row</H2>
      <P>
        The last hat generating functions wear: solving recursions. How many length-
        <MathInline>{"n"}</MathInline> H/T sequences contain <Strong>no two consecutive heads</Strong>? Condition
        the count <MathInline>{"a_n"}</MathInline> on the last flip: ending in T leaves any valid string of length{" "}
        <MathInline>{"n-1"}</MathInline>; ending in H forces a preceding T, leaving length{" "}
        <MathInline>{"n-2"}</MathInline>. So <MathInline>{"a_n = a_{n-1} + a_{n-2}"}</MathInline> with{" "}
        <MathInline>{"a_1 = 2, a_2 = 3"}</MathInline> (set <MathInline>{"a_0 = 1"}</MathInline>): Fibonacci in
        disguise, <MathInline>{"a_n = F_{n+2}"}</MathInline>. Multiply by <MathInline>{"x^n"}</MathInline>, sum
        over <MathInline>{"n \\ge 2"}</MathInline>, and solve for <MathInline>{"A(x) = \\sum_n a_n x^n"}</MathInline>:
      </P>
      <Math>{"A(x) - 1 - 2x = x\\big(A(x) - 1\\big) + x^2 A(x) \\quad\\Longrightarrow\\quad A(x) = \\frac{1 + x}{1 - x - x^2}."}</Math>
      <P>
        Partial fractions over the roots of <MathInline>{"1 - x - x^2"}</MathInline> give{" "}
        <MathInline>{"a_n \\sim c\\,\\varphi^n"}</MathInline> with{" "}
        <MathInline>{"\\varphi = (1 + \\sqrt 5)/2 \\approx 1.618"}</MathInline> — surviving{" "}
        <MathInline>{"n"}</MathInline> fair flips without HH decays like{" "}
        <MathInline>{"(\\varphi/2)^n \\approx 0.809^n"}</MathInline>. Now the pivot to{" "}
        <Strong>waiting times</Strong>: if <MathInline>{"N"}</MathInline> is the flip on which HH first completes,{" "}
        <MathInline>{"\\{N > n\\}"}</MathInline> is exactly &ldquo;no HH in the first{" "}
        <MathInline>{"n"}</MathInline> flips,&rdquo; so <MathInline>{"P(N > n) = a_n / 2^n"}</MathInline>, and the
        tail-sum formula from <A href="/probstats/random-variables">random variables &amp; moments</A> evaluates
        the expectation as the generating function at a point:
      </P>
      <Math>{"\\mathbb{E}[N] = \\sum_{n \\ge 0} P(N > n) = \\sum_{n \\ge 0} \\frac{a_n}{2^n} = A\\big(\\tfrac12\\big) = \\frac{1 + \\tfrac12}{1 - \\tfrac12 - \\tfrac14} = \\frac{3/2}{1/4} = 6."}</Math>
      <P>
        Six flips on average to see HH — agreeing, by a completely different route, with the overlap formula{" "}
        <MathInline>{"2^2 + 2 = 6"}</MathInline> from the ABRACADABRA argument in{" "}
        <A href="/probstats/martingales-and-stopping">martingales &amp; optional stopping</A>. The full
        distribution comes too:{" "}
        <MathInline>{"\\sum_{n \\ge 0} P(N > n) s^n = \\tfrac{1 - G_N(s)}{1 - s}"}</MathInline> inverts to{" "}
        <MathInline>{"G_N(s) = 1 - (1 - s)A(s/2) = \\tfrac{s^2}{4 - 2s - s^2}"}</MathInline> — check{" "}
        <MathInline>{"G_N(1) = 1"}</MathInline>, <MathInline>{"P(N = 2) = 1/4"}</MathInline> — the clothesline,
        fully loaded.
      </P>

      <H2>Practice problems</H2>
      <P>
        Five problems to test understanding — each turns into algebra once you write the right generating function.
      </P>
      <Callout kind="note" title="Problem 1 — a specific probability for the sum of three dice">
        <P>
          Write the PGF of one fair die and of the sum of <MathInline>{"k"}</MathInline> dice; compute <MathInline>{"P(\\text{sum of 3 dice} = 10)"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> One die:{" "}
          <MathInline>{"D(s) = \\tfrac16 (s + \\cdots + s^6) = \\tfrac{s}{6} \\cdot \\tfrac{1 - s^6}{1 - s}"}</MathInline>;{" "}
          <MathInline>{"k"}</MathInline> dice: <MathInline>{"D(s)^k"}</MathInline> by independence. For{" "}
          <MathInline>{"k = 3"}</MathInline> we need the <MathInline>{"s^7"}</MathInline> coefficient of{" "}
          <MathInline>{"(1 - 3s^6 + \\cdots)\\sum_m \\binom{m+2}{2} s^m"}</MathInline>, over 216:{" "}
          <MathInline>{"m = 7"}</MathInline> gives <MathInline>{"\\binom 92 = 36"}</MathInline>, the{" "}
          <MathInline>{"-3s^6"}</MathInline> term with <MathInline>{"m = 1"}</MathInline> gives{" "}
          <MathInline>{"-9"}</MathInline>, so{" "}
          <MathInline>{"P = 27/216 = 1/8 = 0.125"}</MathInline>. The machinery replaced enumerating 27 ordered
          triples — and scales to 10 dice, where enumeration does not.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — geometrics sum to negative binomial">
        <P>
          Show via PGFs that the sum of <MathInline>{"r"}</MathInline> independent Geometric(
          <MathInline>{"p"}</MathInline>) variables is negative binomial, and read off its pmf.
        </P>
        <P>
          <Strong>Solution.</Strong> Multiply PGFs:{" "}
          <MathInline>{"G_S(s) = \\big(\\tfrac{ps}{1 - qs}\\big)^r"}</MathInline>. Expand with the generalised
          binomial series <MathInline>{"(1 - qs)^{-r} = \\sum_{j \\ge 0} \\binom{r + j - 1}{j} (qs)^j"}</MathInline>:
          the coefficient of <MathInline>{"s^n"}</MathInline> (with <MathInline>{"n = r + j"}</MathInline>) is{" "}
          <MathInline>{"\\binom{n - 1}{r - 1} p^r q^{n - r}"}</MathInline> — the negative binomial pmf: the first{" "}
          <MathInline>{"n - 1"}</MathInline> trials hold <MathInline>{"r - 1"}</MathInline> successes, and trial{" "}
          <MathInline>{"n"}</MathInline> is the <MathInline>{"r"}</MathInline>-th. The PGF proves in two lines what
          convolution proves in a page — the combinatorial reading falls out of the algebra.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — a compound Poisson claim total">
        <P>
          Claims arrive as <MathInline>{"N \\sim \\text{Poisson}(2)"}</MathInline>; each claim size is
          independently Geometric(<MathInline>{"\\tfrac12"}</MathInline>) on{" "}
          <MathInline>{"\\{1, 2, \\dots\\}"}</MathInline>. Find the PGF of the total <MathInline>{"S"}</MathInline>,
          then <MathInline>{"\\mathbb{E}[S]"}</MathInline> and <MathInline>{"P(S = 0), P(S = 1)"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Composition:{" "}
          <MathInline>{"G_X(s) = \\tfrac{s}{2 - s}"}</MathInline>, so{" "}
          <MathInline>{"G_S(s) = G_N(G_X(s)) = \\exp\\!\\big(2\\big(\\tfrac{s}{2 - s} - 1\\big)\\big)"}</MathInline>.
          Wald: <MathInline>{"\\mathbb{E}[S] = 2 \\times 2 = 4"}</MathInline>. Atoms:{" "}
          <MathInline>{"P(S = 0) = G_S(0) = e^{-2} \\approx 0.1353"}</MathInline> — exactly{" "}
          <MathInline>{"P(N = 0)"}</MathInline>, since every claim is at least 1; and{" "}
          <MathInline>{"P(S = 1) = G_S'(0) = 2 G_X'(0) e^{-2} = e^{-2} \\approx 0.1353"}</MathInline>, agreeing
          with <MathInline>{"P(N = 1)P(X = 1) = 2e^{-2} \\cdot \\tfrac12"}</MathInline>. Composition turned a
          two-layer random object into function evaluation.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — extinction with offspring {0, 1, 2}">
        <P>
          A branching process has offspring distribution{" "}
          <MathInline>{"P(X = 0) = \\tfrac14, P(X = 1) = \\tfrac14, P(X = 2) = \\tfrac12"}</MathInline>. Find the extinction probability.
        </P>
        <P>
          <Strong>Solution.</Strong>{" "}
          <MathInline>{"G(s) = \\tfrac14 + \\tfrac14 s + \\tfrac12 s^2"}</MathInline>, mean{" "}
          <MathInline>{"m = G'(1) = \\tfrac54 > 1"}</MathInline>: supercritical. Solve{" "}
          <MathInline>{"s = G(s)"}</MathInline>: multiplying by 4,{" "}
          <MathInline>{"2s^2 - 3s + 1 = (2s - 1)(s - 1) = 0"}</MathInline>, roots{" "}
          <MathInline>{"\\tfrac12"}</MathInline> and 1; the extinction probability is the <em>smallest</em> root,{" "}
          <MathInline>{"q = \\tfrac12 = 0.5"}</MathInline> (<MathInline>{"s = 1"}</MathInline> is always a root, so
          factor it out first). A coin-flip fate for a population growing 25% per generation on average —
          expectation says explode, the fixed point says half of all lines still die.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — no two consecutive heads in ten flips">
        <P>
          A fair coin is flipped 10 times. What is the probability that no two consecutive flips are both heads?
        </P>
        <P>
          <Strong>Solution.</Strong> The recursion <MathInline>{"a_n = a_{n-1} + a_{n-2}"}</MathInline>,{" "}
          <MathInline>{"a_1 = 2, a_2 = 3"}</MathInline> runs{" "}
          <MathInline>{"2, 3, 5, 8, 13, 21, 34, 55, 89, 144"}</MathInline>, so{" "}
          <MathInline>{"a_{10} = 144 = F_{12}"}</MathInline> — or extract the{" "}
          <MathInline>{"x^{10}"}</MathInline> coefficient of{" "}
          <MathInline>{"A(x) = (1 + x)/(1 - x - x^2)"}</MathInline>. Probability:{" "}
          <MathInline>{"144/1024 = 9/64 \\approx 0.1406"}</MathInline> — equivalently{" "}
          <MathInline>{"P(N > 10)"}</MathInline> for the first-HH waiting time. The takeaway generalises:
          pattern-avoidance counts satisfy linear recursions, their generating functions are rational, and
          survival probabilities decay geometrically at a rate set by the dominant root.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> from packing distributions into functions to reading probabilities off pictures —
        lengths, areas, and volumes as probability measures, Buffon&rsquo;s needle, and the art of choosing the right
        &ldquo;uniform&rdquo;: <A href="/probstats/geometric-probability">Geometric probability</A>.
      </P>
    </>
  );
}
