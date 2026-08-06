import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Order statistics & extremes" };

export default function Page() {
  return (
    <>
      <H1>Order statistics &amp; extremes</H1>
      <Lead>
        Sort a sample and every position in the sorted list becomes a random variable with its own distribution: the
        minimum, the maximum, the median, the second-highest bid in an auction, the best-looking strategy out of fifty.
        Order statistics are the calculus of ranked randomness — and because trading constantly <em>selects</em>{" "}
        extremes (best backtest, worst drawdown, record high), their distributions are the honest answer to &ldquo;how
        good should the best one look by luck alone?&rdquo; This chapter derives the k-th order statistic&rsquo;s
        distribution, the Beta law for uniforms, the probability integral transform, the{" "}
        <MathInline>{"\\sqrt{2\\ln n}"}</MathInline> growth of Gaussian maxima, records, and the German tank problem.
      </Lead>

      <Callout kind="tip" title="Intuition — the maximum is a biased estimator of quality">
        <P>
          Ask fifty coin-flippers to flip twenty times each and the best of them will get around fifteen heads — not
          because anyone is skilled, but because you <em>selected</em> the maximum. The maximum of{" "}
          <MathInline>{"n"}</MathInline> draws is pushed into the tail by construction, and its distribution tells you
          exactly how far. Everything in this chapter is a version of that one calculation, and the punchline for
          quants is uncomfortable: the expected best of <MathInline>{"n"}</MathInline> zero-edge strategies grows like{" "}
          <MathInline>{"\\sqrt{2\\ln n}"}</MathInline> — slowly, but never zero. Selection <em>is</em> a source of
          apparent performance.
        </P>
      </Callout>

      <H2>The distribution of the k-th order statistic</H2>
      <P>
        Let <MathInline>{"X_1, \\ldots, X_n"}</MathInline> be i.i.d. with CDF <MathInline>{"F"}</MathInline> and
        density <MathInline>{"f"}</MathInline>, and let{" "}
        <MathInline>{"X_{(1)} \\le X_{(2)} \\le \\cdots \\le X_{(n)}"}</MathInline> be the sorted values. The key
        observation is a <em>counting</em> one: the event{" "}
        <MathInline>{"\\{X_{(k)} \\le x\\}"}</MathInline> happens exactly when <em>at least</em>{" "}
        <MathInline>{"k"}</MathInline> of the <MathInline>{"n"}</MathInline> draws land at or below{" "}
        <MathInline>{"x"}</MathInline>. The number that do is Binomial(<MathInline>{"n, F(x)"}</MathInline>), so
      </P>
      <Math>{"F_{X_{(k)}}(x) \\;=\\; \\mathbb{P}\\big(X_{(k)} \\le x\\big) \\;=\\; \\sum_{j=k}^{n} \\binom{n}{j}\\, F(x)^j\\, \\big(1 - F(x)\\big)^{n-j}."}</Math>
      <P>
        The two ends are the cases to know cold — they need no summation:
      </P>
      <Math>{"F_{X_{(n)}}(x) = F(x)^n \\quad (\\text{all } n \\text{ below } x), \\qquad\\qquad F_{X_{(1)}}(x) = 1 - \\big(1 - F(x)\\big)^n \\quad (\\text{not all above})."}</Math>
      <Callout kind="tip" title="Proof sketch — the density of the k-th order statistic">
        <P>
          Differentiating the sum works but is messy. The direct argument: for{" "}
          <MathInline>{"X_{(k)}"}</MathInline> to land in the sliver <MathInline>{"[x, x + dx]"}</MathInline>, one draw
          must fall in the sliver (probability <MathInline>{"f(x)\\,dx"}</MathInline>), exactly{" "}
          <MathInline>{"k-1"}</MathInline> must fall below (probability <MathInline>{"F(x)^{k-1}"}</MathInline>), and
          the remaining <MathInline>{"n-k"}</MathInline> above (probability{" "}
          <MathInline>{"(1-F(x))^{n-k}"}</MathInline>). The number of ways to assign draws to the three roles is the
          multinomial coefficient <MathInline>{"\\binom{n}{k-1,\\,1,\\,n-k} = \\frac{n!}{(k-1)!\\,1!\\,(n-k)!}"}</MathInline>.
          Multiply:
        </P>
        <Math>{"f_{X_{(k)}}(x) \\;=\\; \\frac{n!}{(k-1)!\\,(n-k)!}\\; F(x)^{k-1}\\, \\big(1-F(x)\\big)^{n-k}\\, f(x). \\qquad \\blacksquare"}</Math>
        <P>
          (Two draws in the sliver has probability of order <MathInline>{"(dx)^2"}</MathInline> — negligible. This
          &ldquo;one here, count the rest&rdquo; pattern is the same combinatorial move as{" "}
          <A href="/probstats/counting-and-combinatorics">stars and bars</A>, and it is worth being able to reproduce
          it in an interview in one line.)
        </P>
      </Callout>
      <P>
        <Strong>Worked example (by hand).</Strong> Three independent{" "}
        <MathInline>{"U(0,1)"}</MathInline> draws. Probability the maximum is below 0.9:{" "}
        <MathInline>{"0.9^3 = 0.729"}</MathInline>. Probability the minimum exceeds 0.5:{" "}
        <MathInline>{"0.5^3 = 0.125"}</MathInline>. Density of the maximum:{" "}
        <MathInline>{"f_{(3)}(x) = 3x^2"}</MathInline>, so{" "}
        <MathInline>{"\\mathbb{E}[X_{(3)}] = \\int_0^1 3x^3\\,dx = 3/4"}</MathInline>. The maximum of three uniforms
        sits, on average, three-quarters of the way up — each extra draw pushes the record closer to 1, but with
        diminishing returns.
      </P>

      <H2>Uniform order statistics — the Beta law and spacings</H2>
      <P>
        For uniforms, <MathInline>{"F(x) = x"}</MathInline> on <MathInline>{"[0,1]"}</MathInline> and the general
        density specialises to something famous. Substituting into the boxed density:
      </P>
      <Math>{"f_{X_{(k)}}(x) = \\frac{n!}{(k-1)!\\,(n-k)!}\\, x^{k-1} (1-x)^{n-k} \\quad\\Longrightarrow\\quad X_{(k)} \\sim \\text{Beta}(k,\\; n+1-k)."}</Math>
      <P>
        This <em>is</em> the Beta distribution&rsquo;s origin story (see{" "}
        <A href="/probstats/common-distributions">the distribution zoo</A>): Beta(<MathInline>{"a, b"}</MathInline>) is
        the law of the <MathInline>{"a"}</MathInline>-th smallest of <MathInline>{"a + b - 1"}</MathInline> uniforms.
        From the Beta mean <MathInline>{"a/(a+b)"}</MathInline>:
      </P>
      <Math>{"\\mathbb{E}\\big[X_{(k)}\\big] = \\frac{k}{n+1}, \\qquad \\mathbb{E}\\big[X_{(1)}\\big] = \\frac{1}{n+1}, \\qquad \\mathbb{E}\\big[X_{(n)}\\big] = \\frac{n}{n+1}."}</Math>
      <Callout kind="tip" title="The slick symmetry argument for k/(n+1)">
        <P>
          No integration needed: <MathInline>{"n"}</MathInline> uniform points cut{" "}
          <MathInline>{"[0,1]"}</MathInline> into <MathInline>{"n+1"}</MathInline> <Strong>spacings</Strong>. By
          symmetry (exchangeability of the gaps — rotate the circle obtained by gluing 0 to 1), all{" "}
          <MathInline>{"n+1"}</MathInline> spacings have the same distribution, and they sum to 1, so each has
          expectation <MathInline>{"1/(n+1)"}</MathInline>. Then{" "}
          <MathInline>{"X_{(k)}"}</MathInline> is the sum of the first <MathInline>{"k"}</MathInline> spacings:{" "}
          <MathInline>{"\\mathbb{E}[X_{(k)}] = k/(n+1)"}</MathInline>. The sorted uniforms sit, on average, at
          perfectly even quantile positions — this is why p-p plots and{" "}
          <MathInline>{"k/(n+1)"}</MathInline> plotting positions work. Each single spacing is{" "}
          <MathInline>{"\\text{Beta}(1, n)"}</MathInline>, i.e.{" "}
          <MathInline>{"\\mathbb{P}(\\text{gap} > x) = (1-x)^n"}</MathInline> — for large{" "}
          <MathInline>{"n"}</MathInline>, approximately exponential with rate <MathInline>{"n"}</MathInline>, the bridge
          to <A href="/probstats/poisson-processes">Poisson-process interarrivals</A>.
        </P>
      </Callout>
      <ChartFigure
        name="ps/order_stats"
        alt="Beta densities of the order statistics of uniform samples, showing the minimum, median, and maximum densities peaking at evenly spaced positions"
        caption="Densities of the order statistics of n uniforms: X_(k) ~ Beta(k, n+1-k). The minimum and maximum hug the edges, the median peaks in the centre, and the means line up at the even quantile positions k/(n+1). Sorting turns one flat distribution into a fan of sharply located ones."
      />
      <P>
        The range <MathInline>{"R = X_{(n)} - X_{(1)}"}</MathInline> follows immediately:{" "}
        <MathInline>{"\\mathbb{E}[R] = \\tfrac{n}{n+1} - \\tfrac{1}{n+1} = \\tfrac{n-1}{n+1}"}</MathInline>. Ten
        uniform draws span, on average, <MathInline>{"9/11 \\approx 82\\%"}</MathInline> of the interval.
      </P>

      <H2>The probability integral transform</H2>
      <P>
        One theorem explains why uniforms are the universal currency of simulation <em>and</em> of p-values.
      </P>
      <Callout kind="tip" title="Proof — F(X) is uniform, and F⁻¹(U) has law F">
        <P>
          Let <MathInline>{"X"}</MathInline> have a continuous, strictly increasing CDF{" "}
          <MathInline>{"F"}</MathInline>, and set <MathInline>{"U = F(X)"}</MathInline>. For any{" "}
          <MathInline>{"u \\in (0,1)"}</MathInline>,
        </P>
        <Math>{"\\mathbb{P}(U \\le u) = \\mathbb{P}\\big(F(X) \\le u\\big) = \\mathbb{P}\\big(X \\le F^{-1}(u)\\big) = F\\big(F^{-1}(u)\\big) = u,"}</Math>
        <P>
          which is exactly the <MathInline>{"U(0,1)"}</MathInline> CDF. Conversely, if{" "}
          <MathInline>{"U \\sim U(0,1)"}</MathInline> then{" "}
          <MathInline>{"\\mathbb{P}(F^{-1}(U) \\le x) = \\mathbb{P}(U \\le F(x)) = F(x)"}</MathInline>, so{" "}
          <MathInline>{"F^{-1}(U)"}</MathInline> has CDF <MathInline>{"F"}</MathInline>.{" "}
          <MathInline>{"\\blacksquare"}</MathInline> (For general <MathInline>{"F"}</MathInline>, use the generalised
          inverse <MathInline>{"F^{-1}(u) = \\inf\\{x : F(x) \\ge u\\}"}</MathInline>; the second statement survives
          untouched.)
        </P>
        <P>
          <Strong>Two consequences.</Strong> <em>Simulation:</em> to sample any distribution, sample a uniform and push
          it through <MathInline>{"F^{-1}"}</MathInline> — the inverse-transform method of{" "}
          <A href="/probstats/monte-carlo-methods">Monte Carlo</A>. <em>Inference:</em> a p-value is{" "}
          <MathInline>{"1 - F_0(T)"}</MathInline> for a test statistic <MathInline>{"T"}</MathInline> with null CDF{" "}
          <MathInline>{"F_0"}</MathInline>, so <em>under the null the p-value is exactly Uniform(0,1)</em> — the fact
          that makes p-value thresholds meaningful and multiple-testing corrections computable (
          <A href="/probstats/multiple-testing-and-paradoxes">multiple testing &amp; paradoxes</A>).
        </P>
      </Callout>

      <H2>How big is the maximum? Gaussian extremes</H2>
      <P>
        For uniforms the maximum crawls toward the endpoint. For unbounded distributions the question is <em>how
        fast</em> the maximum grows, and for Gaussians there is a clean, interview-favourite answer.
      </P>
      <Callout kind="tip" title="Heuristic derivation — E[max] of n standard normals ≈ √(2 ln n)">
        <P>
          The maximum of <MathInline>{"n"}</MathInline> draws sits near the level <MathInline>{"t"}</MathInline> that a
          single draw exceeds about once in <MathInline>{"n"}</MathInline> tries — i.e. solve{" "}
          <MathInline>{"n\\,\\mathbb{P}(X > t) \\approx 1"}</MathInline>. Using the Gaussian tail approximation{" "}
          <MathInline>{"\\mathbb{P}(X > t) \\approx \\tfrac{\\varphi(t)}{t} = \\tfrac{1}{t\\sqrt{2\\pi}} e^{-t^2/2}"}</MathInline>,
          take logs of <MathInline>{"n\\,e^{-t^2/2} \\approx t\\sqrt{2\\pi}"}</MathInline>:
        </P>
        <Math>{"\\ln n - \\tfrac{t^2}{2} \\approx \\ln\\big(t\\sqrt{2\\pi}\\big) \\quad\\Longrightarrow\\quad t^2 \\approx 2\\ln n - O(\\ln\\ln n) \\quad\\Longrightarrow\\quad \\mathbb{E}\\big[\\max\\big] \\sim \\sqrt{2 \\ln n}."}</Math>
        <P>
          The correction terms are negative and decay slowly, so{" "}
          <MathInline>{"\\sqrt{2\\ln n}"}</MathInline> <em>overstates</em> the mean at practical{" "}
          <MathInline>{"n"}</MathInline> (see the table) — but the growth rate is right, and the qualitative fact is
          the one to internalise: the max of Gaussians grows only <em>logarithmically</em>. Doubling your number of
          tries barely moves the record; and fluctuations of the max stay <MathInline>{"O(1/\\sqrt{2\\ln n})"}</MathInline> —
          the max concentrates. The full limit theory (Gumbel, Fréchet, Weibull) is in{" "}
          <A href="/tutorials/extreme-value-theory">extreme value theory</A>.
        </P>
      </Callout>
      <Table
        head={["n", "√(2 ln n)", "E[max] (exact/simulated)"]}
        rows={[
          ["10", "2.15", "1.54"],
          ["100", "3.03", "2.51"],
          ["1,000", "3.72", "3.24"],
          ["1,000,000", "5.26", "4.86"],
        ]}
      />
      <ChartFigure
        name="ps/expected_max"
        alt="Expected maximum of n standard normal draws plotted against n on a log scale, growing like the square root of two log n, with the asymptote drawn above the exact curve"
        caption="The expected maximum of n standard normals grows like sqrt(2 ln n) — painfully slowly, with the asymptote (upper curve) approached from below. Selection inflates the best observation, but only logarithmically: the 1000th strategy you try moves the luck ceiling far less than the 10th did."
      />
      <Callout kind="note" title="Quant lens — the best backtest of N is a max, not a mean">
        <P>
          Test <MathInline>{"N"}</MathInline> independent zero-edge strategies and each produces a roughly Gaussian
          Sharpe t-stat. The <em>best</em> one is the max of{" "}
          <MathInline>{"N"}</MathInline> Gaussians: expected value{" "}
          <MathInline>{"\\approx \\sqrt{2\\ln N}"}</MathInline> standard errors — about 2.1 for{" "}
          <MathInline>{"N=10"}</MathInline>, 3.0 for <MathInline>{"N=100"}</MathInline>. So &ldquo;our best strategy
          has t = 3&rdquo; is the <em>expected outcome of trying a hundred random ones</em>. This is the mathematical
          core of data snooping, the deflated Sharpe ratio, and the reason{" "}
          <A href="/tutorials/overfitting-detection">overfitting detection</A> asks &ldquo;how many did you try?&rdquo;
          before it asks anything else. Same math, different market: the winning bid in an auction and the
          highest-water-mark fund in a database are maxima too — both flattered by exactly this amount.
        </P>
      </Callout>

      <H2>Records — 1/n by pure symmetry</H2>
      <P>
        Observation <MathInline>{"n"}</MathInline> sets a <Strong>record</Strong> if it exceeds all before it:{" "}
        <MathInline>{"X_n > \\max(X_1, \\ldots, X_{n-1})"}</MathInline>.
      </P>
      <Callout kind="tip" title="Proof — P(record at n) = 1/n, and E[# records] = H_n">
        <P>
          Among the exchangeable draws <MathInline>{"X_1, \\ldots, X_n"}</MathInline> (i.i.d., continuous so no ties),
          each is equally likely to be the largest, so{" "}
          <MathInline>{"\\mathbb{P}(X_n \\text{ is the largest of the first } n) = 1/n"}</MathInline> — no calculation,
          pure symmetry. With indicator variables <MathInline>{"I_n = \\mathbf{1}\\{\\text{record at } n\\}"}</MathInline>{" "}
          and linearity of expectation (the workhorse of{" "}
          <A href="/probstats/random-variables">random variables &amp; moments</A>):
        </P>
        <Math>{"\\mathbb{E}[\\#\\text{records in } n \\text{ draws}] = \\sum_{m=1}^{n} \\frac{1}{m} = H_n \\approx \\ln n + 0.5772. \\qquad \\blacksquare"}</Math>
        <P>
          A century of annual data yields <MathInline>{"H_{100} \\approx 5.19"}</MathInline> expected records — record
          heat, record volume, record drawdown are <em>frequent under pure randomness</em>, and (a lovely deeper fact)
          the record indicators are mutually independent. When a desk celebrates a &ldquo;record month,&rdquo; the
          base-rate question is <MathInline>{"1/n"}</MathInline>, not zero.
        </P>
      </Callout>

      <H2>The German tank problem</H2>
      <P>
        Order statistics power one of the great applied-statistics war stories. Serial numbers{" "}
        <MathInline>{"1, \\ldots, N"}</MathInline> with <MathInline>{"N"}</MathInline> unknown; you capture{" "}
        <MathInline>{"k"}</MathInline> tanks — a sample without replacement — and observe maximum serial{" "}
        <MathInline>{"m"}</MathInline>. The maximum alone is the sufficient statistic, but{" "}
        <MathInline>{"m"}</MathInline> itself is biased low (the max of a sample never exceeds, and rarely equals, the
        max of the population). The expected gap above <MathInline>{"m"}</MathInline> should equal the average spacing:
        the <MathInline>{"k"}</MathInline> observed serials cut <MathInline>{"1..N"}</MathInline> into{" "}
        <MathInline>{"k+1"}</MathInline> nearly-equal gaps, so <MathInline>{"\\mathbb{E}[m] = \\tfrac{k}{k+1}(N+1) - \\tfrac{1}{2}"}</MathInline>{" "}
        roughly — solving gives the unbiased (indeed UMVU) estimator
      </P>
      <Math>{"\\hat{N} \\;=\\; m\\Big(1 + \\frac{1}{k}\\Big) - 1 \\;=\\; m + \\frac{m - k}{k}."}</Math>
      <P>
        <Strong>Worked example.</Strong> Five captured tanks, highest serial 60:{" "}
        <MathInline>{"\\hat{N} = 60 \\cdot 1.2 - 1 = 71"}</MathInline>. Read the second form: take the observed max and
        add the average observed gap (<MathInline>{"(60-5)/5 = 11"}</MathInline>) — the sample&rsquo;s own spacing
        estimates how far beyond the sample the population extends. In WWII this estimator put German tank production
        near 270/month while intelligence guessed 1,400; records later showed 276. The same logic prices &ldquo;how
        many competitors are in this trade&rdquo; from the sparse ones you can see.
      </P>

      <CodeBlock
        filename="order_stats_check.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
reps = 100_000

# 1) k-th order statistic of uniforms is Beta(k, n+1-k): check k=2, n=5
u = np.sort(rng.random(size=(reps, 5)), axis=1)
x2 = u[:, 1]                                   # X_(2) of n=5 -> Beta(2, 4)
print(f"X_(2) of 5 uniforms: mean={x2.mean():.4f} (theory 2/6={2/6:.4f}), "
      f"var={x2.var():.5f} (theory {2*4/(6**2*7):.5f})")

# 2) E[max of n normals] vs the sqrt(2 ln n) asymptote
for n in (10, 100, 1000):
    mx = rng.standard_normal(size=(20_000, n)).max(axis=1)
    print(f"n={n:5d}  E[max]={mx.mean():.3f}   sqrt(2 ln n)={np.sqrt(2*np.log(n)):.3f}")

# 3) Records: expected count in n draws = H_n = 1 + 1/2 + ... + 1/n
n = 100
x = rng.standard_normal(size=(reps, n))
records = (x >= np.maximum.accumulate(x, axis=1)).sum(axis=1)
print(f"records in {n} draws: {records.mean():.3f}  (H_100 = {sum(1/i for i in range(1, n+1)):.3f})")`}
      />

      <H2>Interview problems</H2>
      <Callout kind="note" title="Problem 1 — expected max of two (and three) uniforms">
        <P>
          <MathInline>{"X, Y \\sim U(0,1)"}</MathInline> independent. Find{" "}
          <MathInline>{"\\mathbb{E}[\\max(X, Y)]"}</MathInline>; then for three uniforms.
        </P>
        <P>
          <Strong>Solution.</Strong> Systematic: <MathInline>{"F_{\\max}(x) = x^2"}</MathInline>, density{" "}
          <MathInline>{"2x"}</MathInline>, so{" "}
          <MathInline>{"\\mathbb{E}[\\max] = \\int_0^1 2x^2 dx = 2/3"}</MathInline>; for three,{" "}
          <MathInline>{"\\int_0^1 3x^3 dx = 3/4"}</MathInline>. Slick: by the spacings symmetry,{" "}
          <MathInline>{"\\mathbb{E}[X_{(k)}] = k/(n+1)"}</MathInline>, giving <MathInline>{"2/3"}</MathInline> and{" "}
          <MathInline>{"3/4"}</MathInline> instantly — and the general answer{" "}
          <MathInline>{"n/(n+1)"}</MathInline> for the max of <MathInline>{"n"}</MathInline>. Worth adding unprompted:{" "}
          <MathInline>{"\\mathbb{E}[\\min] = 1/(n+1)"}</MathInline>, and{" "}
          <MathInline>{"\\mathbb{E}[\\max] + \\mathbb{E}[\\min] = 1"}</MathInline> by the symmetry{" "}
          <MathInline>{"x \\mapsto 1 - x"}</MathInline> — a one-line sanity check interviewers notice.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — expected number of records">
        <P>
          You observe 100 i.i.d. yearly returns. How many record years (each beating all previous) do you expect? Why
          does the answer not depend on the return distribution?
        </P>
        <P>
          <Strong>Solution.</Strong> Record at year <MathInline>{"m"}</MathInline> has probability{" "}
          <MathInline>{"1/m"}</MathInline> — among <MathInline>{"m"}</MathInline> exchangeable continuous draws, each
          is equally likely to be largest, so the distribution cancels out entirely. By linearity of expectation over
          the indicators (dependence irrelevant):{" "}
          <MathInline>{"\\mathbb{E} = H_{100} = 1 + \\tfrac12 + \\cdots + \\tfrac{1}{100} \\approx 5.19"}</MathInline>.
          About five record years per century — logarithmic growth, so records keep arriving forever, just ever more
          rarely. Follow-up they like: the probability year 100 <em>itself</em> is a record is exactly{" "}
          <MathInline>{"1/100"}</MathInline>, distribution-free — the cleanest nonparametric test statistic there is.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — broken stick, triangle">
        <P>
          Break a unit stick at two points chosen uniformly at random. What is the probability the three pieces form a
          triangle?
        </P>
        <P>
          <Strong>Solution.</Strong> Let the cut points be <MathInline>{"U_{(1)} < U_{(2)}"}</MathInline> (the order
          statistics of two uniforms); pieces are{" "}
          <MathInline>{"U_{(1)},\\; U_{(2)} - U_{(1)},\\; 1 - U_{(2)}"}</MathInline>. A triangle exists iff every piece
          is shorter than <MathInline>{"\\tfrac12"}</MathInline> (each side must be beaten by the other two summing
          past it). In the <MathInline>{"(u_1, u_2)"}</MathInline> unit square the failure regions — some piece{" "}
          <MathInline>{"\\ge \\tfrac12"}</MathInline> — carve out three corner triangles of total area{" "}
          <MathInline>{"\\tfrac34"}</MathInline>, leaving
        </P>
        <Math>{"\\mathbb{P}(\\text{triangle}) = \\frac{1}{4}."}</Math>
        <P>
          Fast symmetry version: the three &ldquo;a piece exceeds ½&rdquo; events are disjoint and each has
          probability <MathInline>{"\\tfrac14"}</MathInline> (both cuts must land in the same half-stick region), so
          the failure probability is <MathInline>{"\\tfrac34"}</MathInline>. Classic enough that the escalation —
          &ldquo;break the longer piece again instead&rdquo; — should be expected; the machinery is identical, only
          the conditioning changes.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — the second-highest bid">
        <P>
          <MathInline>{"n"}</MathInline> bidders draw private values i.i.d.{" "}
          <MathInline>{"U(0,1)"}</MathInline>. In a second-price auction (winner pays the second-highest value), what
          revenue does the seller expect?
        </P>
        <P>
          <Strong>Solution.</Strong> Truthful bidding is dominant in a second-price auction, so revenue is the second
          order statistic from the top:{" "}
          <MathInline>{"X_{(n-1)} \\sim \\text{Beta}(n-1, 2)"}</MathInline>, hence
        </P>
        <Math>{"\\mathbb{E}[\\text{revenue}] = \\mathbb{E}\\big[X_{(n-1)}\\big] = \\frac{n-1}{n+1}."}</Math>
        <P>
          Two bidders: <MathInline>{"1/3"}</MathInline>; five: <MathInline>{"2/3"}</MathInline>; the gap to the
          highest value <MathInline>{"n/(n+1)"}</MathInline> — the winner&rsquo;s information rent — is exactly one
          average spacing, <MathInline>{"1/(n+1)"}</MathInline>, shrinking as competition thickens. The market
          intuition transfers directly to order books: the spread you pay crossing to the best quote behaves like a
          top spacing, and it tightens as the number of competing quotes grows.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — the median of three uniforms">
        <P>
          Three i.i.d. <MathInline>{"U(0,1)"}</MathInline> draws. Find the distribution, mean, and variance of the
          median.
        </P>
        <P>
          <Strong>Solution.</Strong> <MathInline>{"X_{(2)}"}</MathInline> with{" "}
          <MathInline>{"n = 3, k = 2"}</MathInline> is{" "}
          <MathInline>{"\\text{Beta}(2, 2)"}</MathInline>: density{" "}
          <MathInline>{"f(x) = \\tfrac{3!}{1!\\,1!} x(1-x) = 6x(1-x)"}</MathInline> — an inverted parabola peaking at{" "}
          <MathInline>{"\\tfrac12"}</MathInline>. Mean <MathInline>{"\\tfrac12"}</MathInline> by symmetry (or{" "}
          <MathInline>{"k/(n+1) = 2/4"}</MathInline>); variance from the Beta formula{" "}
          <MathInline>{"\\tfrac{ab}{(a+b)^2(a+b+1)} = \\tfrac{4}{16 \\cdot 5} = \\tfrac{1}{20}"}</MathInline>. Compare
          a single draw: variance <MathInline>{"1/12"}</MathInline>. The median of three is a better estimator of the
          centre than one draw (variance down 40%) yet uses no arithmetic on the values — the germ of robust
          statistics, and of why <A href="/tutorials/statistics-for-traders">median-based statistics</A> resist
          outliers that wreck means.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> from sorted randomness to <em>sequential</em> randomness — fair games, stopping rules,
        and the theorem that says no exit strategy can beat a game with no edge:{" "}
        <A href="/probstats/martingales-and-stopping">Martingales &amp; optional stopping</A>.
      </P>
    </>
  );
}
