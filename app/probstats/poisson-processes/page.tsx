import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Poisson processes" };

export default function Page() {
  return (
    <>
      <H1>Poisson processes</H1>
      <Lead>
        The Poisson process is the mathematics of events that arrive &ldquo;completely at random&rdquo; in continuous
        time: order flow hitting a book, trades printing, jumps in a price path, buses (allegedly) arriving. From two
        innocuous axioms — independent, stationary increments — everything follows: Poisson counts, exponential gaps,
        the ability to split and merge streams, and a family of paradoxes that quant interviewers mine relentlessly.
      </Lead>

      <Callout kind="tip" title="Intuition — pure randomness in time">
        <P>
          Take a long interval and sprinkle <MathInline>{"n"}</MathInline> points into it uniformly and independently
          — no clustering rule, no spacing rule, no memory. Now zoom into a subwindow: the count you see is binomial
          with tiny success probability, which is the Poisson limit derived in{" "}
          <A href="/probstats/common-distributions">the distribution zoo</A>. The Poisson process is this picture
          made rigorous, and its slogan is worth memorising: <em>Poisson counts in time windows, exponential gaps
          between events, uniform positions given the count.</em> Three descriptions, one process — interview
          problems are usually easy in exactly one of the three.
        </P>
      </Callout>

      <H2>The counting-process definition</H2>
      <P>
        A counting process <MathInline>{"N(t)"}</MathInline> counts events in <MathInline>{"[0, t]"}</MathInline>:
        integer-valued, non-decreasing, <MathInline>{"N(0) = 0"}</MathInline>. It is a{" "}
        <Strong>Poisson process with rate <MathInline>{"\\lambda"}</MathInline></Strong> if:
      </P>
      <Ul>
        <Li>
          <Strong>Independent increments:</Strong> counts over disjoint intervals are independent — what happened
          before <MathInline>{"t"}</MathInline> says nothing about arrivals after <MathInline>{"t"}</MathInline>.
        </Li>
        <Li>
          <Strong>Stationary increments:</Strong> the count over <MathInline>{"(s, s+t]"}</MathInline> depends only
          on the length <MathInline>{"t"}</MathInline>, not on where the window sits.
        </Li>
        <Li>
          <Strong>Orderliness:</Strong> in a sliver of length <MathInline>{"h"}</MathInline>,{" "}
          <MathInline>{"\\mathbb{P}(\\text{one event}) = \\lambda h + o(h)"}</MathInline> and{" "}
          <MathInline>{"\\mathbb{P}(\\text{two or more}) = o(h)"}</MathInline> — events arrive one at a time.
        </Li>
      </Ul>
      <P>These axioms force the marginal counts to be Poisson distributed:</P>
      <Math>{"\\mathbb{P}\\big(N(t) = k\\big) = e^{-\\lambda t}\\, \\frac{(\\lambda t)^k}{k!}, \\qquad \\mathbb{E}[N(t)] = \\operatorname{Var}\\big(N(t)\\big) = \\lambda t."}</Math>
      <Callout kind="tip" title="Proof sketch — why the counts must be Poisson">
        <P>
          Let <MathInline>{"p_k(t) = \\mathbb{P}(N(t) = k)"}</MathInline>. Split{" "}
          <MathInline>{"[0, t+h]"}</MathInline> into <MathInline>{"[0,t]"}</MathInline> and a sliver{" "}
          <MathInline>{"(t, t+h]"}</MathInline>; independence and orderliness give
        </P>
        <Math>{"p_k(t+h) = p_k(t)(1 - \\lambda h) + p_{k-1}(t)\\,\\lambda h + o(h)."}</Math>
        <P>
          Rearrange, divide by <MathInline>{"h"}</MathInline>, and let{" "}
          <MathInline>{"h \\to 0"}</MathInline>: <MathInline>{"p_k'(t) = -\\lambda p_k(t) + \\lambda p_{k-1}(t)"}</MathInline>,
          with <MathInline>{"p_0'(t) = -\\lambda p_0(t)"}</MathInline>. The base case solves to{" "}
          <MathInline>{"p_0(t) = e^{-\\lambda t}"}</MathInline>, and induction (or the integrating factor{" "}
          <MathInline>{"e^{\\lambda t}"}</MathInline>) climbs the ladder:{" "}
          <MathInline>{"p_k(t) = e^{-\\lambda t}(\\lambda t)^k / k!"}</MathInline>. Alternatively: chop{" "}
          <MathInline>{"[0,t]"}</MathInline> into <MathInline>{"n"}</MathInline> slivers, each an independent
          Bernoulli(<MathInline>{"\\lambda t/n"}</MathInline>) trial, and invoke the binomial-to-Poisson limit from{" "}
          <A href="/probstats/common-distributions">the distribution zoo</A>.
        </P>
      </Callout>
      <P>
        <Strong>Worked example (by hand).</Strong> Market orders hit a book at rate{" "}
        <MathInline>{"\\lambda = 2"}</MathInline> per minute. The probability of exactly 3 orders in the next 2
        minutes uses <MathInline>{"\\lambda t = 4"}</MathInline>:
      </P>
      <Math>{"\\mathbb{P}\\big(N(2) = 3\\big) = e^{-4}\\,\\frac{4^3}{3!} = e^{-4}\\cdot\\frac{64}{6} \\approx 0.195."}</Math>
      <P>
        And <MathInline>{"\\mathbb{P}(N(2) = 0) = e^{-4} \\approx 0.018"}</MathInline>: quiet two-minute stretches
        happen about once an hour. Because mean equals variance, empirical counts that are <em>overdispersed</em>{" "}
        (variance greater than mean) are the standard evidence that real order flow clusters — the first crack the
        Poisson model shows in practice.
      </P>
      <ChartFigure
        name="ps/poisson_process"
        alt="A staircase sample path of a Poisson counting process with event ticks on the time axis and exponential gaps between them"
        caption="One sample path of a Poisson process: a staircase that jumps by 1 at each arrival. Counts in disjoint windows are independent Poisson variables; the gaps between steps are iid exponentials; and given the number of arrivals in a window, their positions are iid uniform — three equivalent descriptions of the same object."
      />

      <H2>Interarrival times are exponential</H2>
      <P>
        Let <MathInline>{"T_1"}</MathInline> be the time of the first event. The event{" "}
        <MathInline>{"\\{T_1 > t\\}"}</MathInline> is exactly <MathInline>{"\\{N(t) = 0\\}"}</MathInline>, so
      </P>
      <Math>{"\\mathbb{P}(T_1 > t) = e^{-\\lambda t} \\quad\\Longrightarrow\\quad T_1 \\sim \\mathrm{Exp}(\\lambda), \\qquad \\mathbb{E}[T_1] = 1/\\lambda."}</Math>
      <P>
        By independent and stationary increments, the process restarts fresh at each arrival, so the gaps{" "}
        <MathInline>{"T_1, T_2, \\dots"}</MathInline> are iid <MathInline>{"\\mathrm{Exp}(\\lambda)"}</MathInline>.
        The converse also holds — laying down iid exponential gaps <em>constructs</em> a Poisson process — which is
        how you simulate one. The <MathInline>{"n"}</MathInline>-th arrival time{" "}
        <MathInline>{"S_n = T_1 + \\cdots + T_n"}</MathInline> is a sum of iid exponentials, hence{" "}
        <Strong>Erlang / Gamma</Strong>:
      </P>
      <Math>{"S_n \\sim \\mathrm{Gamma}(n, \\lambda), \\qquad f_{S_n}(t) = \\frac{\\lambda^n t^{n-1}}{(n-1)!}\\, e^{-\\lambda t}, \\qquad \\mathbb{P}(S_n \\le t) = \\mathbb{P}\\big(N(t) \\ge n\\big)."}</Math>
      <P>
        That last identity — <em>the <MathInline>{"n"}</MathInline>-th arrival is early iff the count is high</em> —
        converts arrival-time questions into count questions, and it is usually the fastest route by hand.{" "}
        <Strong>Worked example:</Strong> with <MathInline>{"\\lambda = 2"}</MathInline>/min, the probability the third
        order arrives within 2 minutes is
      </P>
      <Math>{"\\mathbb{P}(S_3 \\le 2) = \\mathbb{P}\\big(N(2) \\ge 3\\big) = 1 - e^{-4}\\big(1 + 4 + \\tfrac{16}{2}\\big) = 1 - 13e^{-4} \\approx 0.762."}</Math>
      <Callout kind="tip" title="Proof — memorylessness of the exponential">
        <P>
          For <MathInline>{"T \\sim \\mathrm{Exp}(\\lambda)"}</MathInline> and{" "}
          <MathInline>{"s, t \\ge 0"}</MathInline>:
        </P>
        <Math>{"\\mathbb{P}(T > s + t \\mid T > s) = \\frac{\\mathbb{P}(T > s+t)}{\\mathbb{P}(T > s)} = \\frac{e^{-\\lambda(s+t)}}{e^{-\\lambda s}} = e^{-\\lambda t} = \\mathbb{P}(T > t)."}</Math>
        <P>
          Having waited <MathInline>{"s"}</MathInline> already changes nothing — the residual wait is a fresh{" "}
          <MathInline>{"\\mathrm{Exp}(\\lambda)"}</MathInline>. The exponential is the <em>only</em> continuous
          distribution with this property: memorylessness forces the survival function to satisfy{" "}
          <MathInline>{"\\bar F(s+t) = \\bar F(s)\\bar F(t)"}</MathInline>, whose only right-continuous solutions are
          exponentials (Cauchy&rsquo;s functional equation) — the uniqueness proof is spelled out in{" "}
          <A href="/probstats/common-distributions">the distribution zoo</A>. Memorylessness is the engine of nearly
          every interview problem below.
        </P>
      </Callout>
      <ChartFigure
        name="ps/exponential_memoryless"
        alt="Exponential survival curve with the conditional survival after waiting s overlaid exactly on the original curve, illustrating memorylessness"
        caption="Memorylessness: the survival curve of the remaining wait, given you have already waited s, is the original exponential survival curve — rescaling the tail reproduces the whole distribution. No other continuous distribution does this."
      />

      <H2>Superposition and thinning</H2>
      <P>
        Poisson streams behave beautifully under merging and splitting.{" "}
        <Strong>Superposition:</Strong> if <MathInline>{"N_1, N_2"}</MathInline> are independent Poisson processes
        with rates <MathInline>{"\\lambda_1, \\lambda_2"}</MathInline>, then{" "}
        <MathInline>{"N_1 + N_2"}</MathInline> is Poisson with rate{" "}
        <MathInline>{"\\lambda_1 + \\lambda_2"}</MathInline> (independent stationary increments are inherited, and a
        sum of independent Poisson counts is Poisson — the MGF one-liner from{" "}
        <A href="/probstats/common-distributions">the zoo</A>). <Strong>Thinning</Strong> runs the other way: mark
        each arrival independently as type A with probability <MathInline>{"p"}</MathInline>, type B otherwise.
      </P>
      <Callout kind="tip" title="Proof — thinning yields two independent Poisson processes">
        <P>
          Fix <MathInline>{"t"}</MathInline> and let <MathInline>{"N_A, N_B"}</MathInline> be the type counts in{" "}
          <MathInline>{"[0,t]"}</MathInline>, with <MathInline>{"\\mu = \\lambda t"}</MathInline>. Condition on the
          total and split the multinomial:
        </P>
        <Math>{"\\mathbb{P}(N_A = j,\\, N_B = k) = \\mathbb{P}(N = j+k)\\binom{j+k}{j} p^j q^k = e^{-\\mu}\\frac{\\mu^{j+k}}{(j+k)!}\\cdot\\frac{(j+k)!}{j!\\,k!}\\, p^j q^k."}</Math>
        <Math>{"= \\left(e^{-\\mu p}\\, \\frac{(\\mu p)^j}{j!}\\right)\\left(e^{-\\mu q}\\, \\frac{(\\mu q)^k}{k!}\\right)."}</Math>
        <P>
          The joint pmf <em>factorises</em> into a Poisson(<MathInline>{"\\lambda p t"}</MathInline>) term times a
          Poisson(<MathInline>{"\\lambda q t"}</MathInline>) term — so the thinned counts are Poisson <em>and
          independent</em>, a genuinely surprising fact (knowing many buys arrived tells you nothing about how many
          sells did). The same computation over disjoint windows upgrades this to independence of the two{" "}
          <em>processes</em>.
        </P>
      </Callout>
      <P>
        <Strong>Worked example (by hand).</Strong> Orders arrive at 120 per hour; each is a buy with probability
        0.55, independently. Buys form a Poisson process at <MathInline>{"66"}</MathInline>/hour, sells at{" "}
        <MathInline>{"54"}</MathInline>/hour, independent of each other. The probability of <em>no sell</em> in a
        given minute is <MathInline>{"e^{-54/60} = e^{-0.9} \\approx 0.407"}</MathInline> — and learning that six
        buys printed in that minute would not change it.
      </P>

      <H2>Conditional uniformity</H2>
      <P>
        The third face of the process: <Strong>given</Strong> <MathInline>{"N(t) = n"}</MathInline>, the arrival
        times <MathInline>{"S_1 < \\cdots < S_n"}</MathInline> are distributed as the{" "}
        <A href="/probstats/order-statistics">order statistics</A> of <MathInline>{"n"}</MathInline> iid{" "}
        <MathInline>{"\\mathrm{Uniform}(0, t)"}</MathInline> draws. Conditional on the count, the process carries no
        further structure — the points are just uniform dust. This converts many expectations into uniform-variable
        calculations. <Strong>Worked example:</Strong> 10 orders arrived in the last hour; the expected number in the
        first 15 minutes is <MathInline>{"10 \\times \\tfrac{15}{60} = 2.5"}</MathInline>, and the expected total
        &ldquo;age&rdquo; of the orders, <MathInline>{"\\sum_i (60 - S_i)"}</MathInline>, is{" "}
        <MathInline>{"10 \\times 30 = 300"}</MathInline> order-minutes, since each arrival time is uniform with mean
        30.
      </P>
      <CodeBlock
        filename="poisson_sim.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
lam, T, reps = 2.0, 2.0, 100_000   # rate 2/min, 2-minute windows

# Build the process from iid exponential gaps; count arrivals in [0, T]
gaps = rng.exponential(1/lam, size=(reps, 40))
arrivals = np.cumsum(gaps, axis=1)
counts = (arrivals <= T).sum(axis=1)

print(counts.mean(), counts.var())          # both ~ lam*T = 4.0
print((counts == 3).mean())                 # ~ e^-4 * 4^3/3! = 0.1954

# Thinning: mark each arrival 'buy' w.p. 0.55 -> independent Poissons
marks = rng.random((reps, 40)) < 0.55
buys  = ((arrivals <= T) &  marks).sum(axis=1)
sells = ((arrivals <= T) & ~marks).sum(axis=1)
print(buys.mean(), sells.mean())            # ~ 2.2, 1.8
print(np.corrcoef(buys, sells)[0, 1])       # ~ 0.0  (independence!)`}
      />

      <H2>Compound Poisson: random sums</H2>
      <P>
        Let jumps arrive as a Poisson process and give the <MathInline>{"i"}</MathInline>-th jump a random size{" "}
        <MathInline>{"X_i"}</MathInline> (iid, independent of the clock). The <Strong>compound Poisson</Strong>{" "}
        process is <MathInline>{"Y(t) = \\sum_{i=1}^{N(t)} X_i"}</MathInline> — total P&amp;L from a random number
        of trades, total jump displacement of a price. Conditioning on the count (tower property and law of total
        variance, from <A href="/probstats/joint-distributions">joint distributions</A>):
      </P>
      <Math>{"\\mathbb{E}[Y(t)] = \\mathbb{E}[N(t)]\\,\\mathbb{E}[X] = \\lambda t\\, \\mathbb{E}[X],"}</Math>
      <Math>{"\\operatorname{Var}\\big(Y(t)\\big) = \\mathbb{E}[N]\\operatorname{Var}(X) + \\operatorname{Var}(N)\\,\\mathbb{E}[X]^2 = \\lambda t\\, \\mathbb{E}[X^2]."}</Math>
      <P>
        The variance collapses to <MathInline>{"\\lambda t\\,\\mathbb{E}[X^2]"}</MathInline> — the <em>second
        moment</em>, not the variance, of the jump size — because Poisson mean equals variance.{" "}
        <Strong>Worked example:</Strong> 100 trades/day, each with mean P&amp;L $2 and standard deviation $50. Daily
        P&amp;L has mean <MathInline>{"100 \\times 2 = \\$200"}</MathInline> and variance{" "}
        <MathInline>{"100 \\times (50^2 + 2^2) = 250{,}400"}</MathInline>, i.e. a daily sigma of about $500 — the
        trade-count randomness adds only the tiny <MathInline>{"\\mathbb{E}[X]^2"}</MathInline> term here, but for
        strategies with large mean-per-trade it dominates.
      </P>
      <Callout kind="note" title="Quant lens — order flow and jump models">
        The Poisson process is the null model of order arrivals — the &ldquo;fair coin&rdquo; of market
        microstructure. Real flow is overdispersed and self-exciting (one arrival raises the short-term rate), which
        is why Hawkes processes exist; but every such model is priced against the Poisson baseline. In continuous-time
        price modelling, the compound Poisson term is exactly the jump component bolted onto a diffusion in
        jump-diffusion models: rare, discontinuous moves that no Brownian term can produce, with variance{" "}
        <MathInline>{"\\lambda t\\,\\mathbb{E}[X^2]"}</MathInline> adding straight onto{" "}
        <MathInline>{"\\sigma^2 t"}</MathInline>. See{" "}
        <A href="/tutorials/jumps-and-stochastic-vol">jumps &amp; stochastic volatility</A> for the applied build,
        and note the non-homogeneous extension — <MathInline>{"\\lambda(t)"}</MathInline> varying with time-of-day —
        is the first realism upgrade for intraday arrival modelling (counts stay Poisson with mean{" "}
        <MathInline>{"\\int \\lambda(s)\\,ds"}</MathInline>).
      </Callout>

      <H2>The inspection paradox</H2>
      <P>
        Buses arrive as a Poisson process with rate <MathInline>{"\\lambda"}</MathInline>, so gaps average{" "}
        <MathInline>{"1/\\lambda"}</MathInline>. You show up at a &ldquo;random&rdquo; time. How long is the gap you
        land in? Not <MathInline>{"1/\\lambda"}</MathInline> — on average it is{" "}
        <Strong>twice</Strong> that. Your arrival time is fixed, and a fixed point is more likely to land in a{" "}
        <em>long</em> gap: sampling intervals by throwing a dart at the timeline size-biases them.
      </P>
      <Callout kind="tip" title="Proof sketch — the length-biased factor of two">
        <P>
          If gaps have density <MathInline>{"f"}</MathInline> and mean <MathInline>{"\\mu"}</MathInline>, an interval
          of length <MathInline>{"x"}</MathInline> captures the dart with probability proportional to{" "}
          <MathInline>{"x"}</MathInline>, so the gap you land in has the <em>length-biased</em> density{" "}
          <MathInline>{"x f(x)/\\mu"}</MathInline>, with mean{" "}
          <MathInline>{"\\mathbb{E}[X^2]/\\mathbb{E}[X]"}</MathInline>. For{" "}
          <MathInline>{"\\mathrm{Exp}(\\lambda)"}</MathInline>:{" "}
          <MathInline>{"\\mathbb{E}[X^2]/\\mathbb{E}[X] = (2/\\lambda^2)/(1/\\lambda) = 2/\\lambda"}</MathInline> —
          exactly double. The memoryless decomposition says the same thing: the <em>residual</em> wait ahead of you
          is <MathInline>{"\\mathrm{Exp}(\\lambda)"}</MathInline> (mean <MathInline>{"1/\\lambda"}</MathInline>), and
          by time-reversal so is the <em>age</em> behind you; age plus residual gives mean{" "}
          <MathInline>{"2/\\lambda"}</MathInline>. Only a perfectly regular schedule has zero size-bias; the factor{" "}
          <MathInline>{"\\mathbb{E}[X^2]/\\mathbb{E}[X]^2"}</MathInline> grows with gap variability, which is why
          heavy-tailed service times make queues feel so much worse than their averages suggest.
        </P>
      </Callout>
      <P>
        The same size-biasing shows up whenever you sample by <em>exposure</em>: the class sizes students experience
        average more than the college&rsquo;s mean class size, the drawdown you are currently in is longer than the
        typical drawdown, and the trade open when you glance at the book is likelier to be a slow one.
      </P>

      <H2>Interview problems</H2>
      <Callout kind="note" title="Problem 1 — k arrivals of A before the first B">
        <P>
          Streams A and B are independent Poisson processes with rates{" "}
          <MathInline>{"\\lambda_A"}</MathInline> and <MathInline>{"\\lambda_B"}</MathInline>. What is the probability
          that exactly <MathInline>{"k"}</MathInline> A-events occur before the first B-event?
        </P>
        <P>
          <Strong>Solution.</Strong> Merge the streams: the superposition is Poisson with rate{" "}
          <MathInline>{"\\lambda_A + \\lambda_B"}</MathInline>, and each event of the merged stream is independently
          an A with probability <MathInline>{"p = \\lambda_A/(\\lambda_A + \\lambda_B)"}</MathInline> (thinning read
          backwards, or the min-of-exponentials fact of Problem 4). The question becomes: in a sequence of iid coin
          flips, probability of <MathInline>{"k"}</MathInline> A&rsquo;s then a B —
        </P>
        <Math>{"\\mathbb{P}(k \\text{ A's before first B}) = \\left(\\frac{\\lambda_A}{\\lambda_A+\\lambda_B}\\right)^{\\!k} \\frac{\\lambda_B}{\\lambda_A+\\lambda_B},"}</Math>
        <P>
          a geometric distribution. With <MathInline>{"\\lambda_A = 2, \\lambda_B = 1"}</MathInline>: exactly two
          A&rsquo;s first has probability <MathInline>{"(2/3)^2 (1/3) = 4/27 \\approx 0.148"}</MathInline>.
          Continuous time has quietly disappeared — memorylessness reduces racing clocks to coin sequences, the
          single most reusable trick in this topic.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — The bus waiting-time paradox">
        <P>
          Buses arrive as a Poisson process, on average every 10 minutes. You arrive at a uniformly random time. What
          is your expected wait — and why is the naive answer of 5 minutes wrong?
        </P>
        <P>
          <Strong>Solution.</Strong> Memorylessness answers instantly: whatever has happened, the time to the next
          bus is <MathInline>{"\\mathrm{Exp}(1/10)"}</MathInline>, so the expected wait is{" "}
          <Strong>10 minutes</Strong>, not 5. The &ldquo;half the average gap&rdquo; intuition fails because you do
          not land in an average gap: you land in a length-biased one, mean{" "}
          <MathInline>{"\\mathbb{E}[X^2]/\\mathbb{E}[X] = 20"}</MathInline> minutes, and your expected position in it
          is halfway — <MathInline>{"20/2 = 10"}</MathInline>. Both routes agree. For a <em>deterministic</em>{" "}
          10-minute schedule the wait really is 5; the gap between 5 and 10 is purely the variance of the
          headways, <MathInline>{"\\tfrac{\\mathbb{E}[X^2]}{2\\mathbb{E}[X]} = \\tfrac{\\mu}{2}(1 + c_v^2)"}</MathInline>{" "}
          with <MathInline>{"c_v"}</MathInline> the coefficient of variation — a formula worth quoting.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — Probability the count is odd">
        <P>
          For a Poisson process with rate <MathInline>{"\\lambda"}</MathInline>, find{" "}
          <MathInline>{"\\mathbb{P}(N(t) \\text{ is odd})"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Split the exponential series by parity. With{" "}
          <MathInline>{"\\mu = \\lambda t"}</MathInline>:
        </P>
        <Math>{"\\sum_{k \\text{ even}} \\frac{\\mu^k}{k!} = \\cosh\\mu, \\qquad \\sum_{k \\text{ odd}} \\frac{\\mu^k}{k!} = \\sinh\\mu,"}</Math>
        <Math>{"\\mathbb{P}(N \\text{ odd}) = e^{-\\mu}\\sinh\\mu = \\frac{1 - e^{-2\\mu}}{2}."}</Math>
        <P>
          Slicker: evaluate the probability generating function at <MathInline>{"-1"}</MathInline>.{" "}
          <MathInline>{"\\mathbb{E}[(-1)^N] = e^{\\mu(-1-1)} = e^{-2\\mu}"}</MathInline>, and{" "}
          <MathInline>{"\\mathbb{E}[(-1)^N] = \\mathbb{P}(\\text{even}) - \\mathbb{P}(\\text{odd})"}</MathInline>;
          combined with the two summing to 1, the odd probability is{" "}
          <MathInline>{"(1 - e^{-2\\mu})/2"}</MathInline>. Note it is always <em>below</em>{" "}
          <MathInline>{"1/2"}</MathInline>, approaching it as <MathInline>{"\\mu \\to \\infty"}</MathInline> — the
          even side always keeps the head start from <MathInline>{"\\mathbb{P}(N=0)"}</MathInline>. The{" "}
          <MathInline>{"\\mathbb{E}[s^N]"}</MathInline>-at-a-special-point move recurs across interview problems;
          file it next to the indicator trick from{" "}
          <A href="/probstats/random-variables">random variables</A>.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — Min of exponentials, and who finishes first">
        <P>
          Let <MathInline>{"X \\sim \\mathrm{Exp}(\\lambda)"}</MathInline> and{" "}
          <MathInline>{"Y \\sim \\mathrm{Exp}(\\mu)"}</MathInline> be independent. Find the distribution of{" "}
          <MathInline>{"\\min(X, Y)"}</MathInline> and <MathInline>{"\\mathbb{P}(X < Y)"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Survival functions multiply for independent minima:
        </P>
        <Math>{"\\mathbb{P}\\big(\\min(X,Y) > t\\big) = \\mathbb{P}(X>t)\\,\\mathbb{P}(Y>t) = e^{-(\\lambda+\\mu)t} \\;\\Longrightarrow\\; \\min(X,Y) \\sim \\mathrm{Exp}(\\lambda+\\mu)."}</Math>
        <P>For the race, integrate over the time of the minimum:</P>
        <Math>{"\\mathbb{P}(X < Y) = \\int_0^\\infty \\lambda e^{-\\lambda t}\\, e^{-\\mu t}\\, dt = \\frac{\\lambda}{\\lambda + \\mu}."}</Math>
        <P>
          Rates behave like lottery tickets: the faster clock wins in proportion to its rate. Moreover the winner
          identity is <em>independent</em> of the winning time — the fact that lets Problem 1 treat the merged
          stream as iid coin flips. This trio (min is exponential at the summed rate; winner odds proportional to
          rates; independence of the two) is the complete toolkit for &ldquo;which happens first&rdquo; questions.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — Two clerks (will you be last to leave?)">
        <P>
          You enter a post office where two clerks are each serving a customer; you are next in line. Service times
          are iid <MathInline>{"\\mathrm{Exp}(\\lambda)"}</MathInline>. What is the probability you are the{" "}
          <em>last</em> of the three customers to leave?
        </P>
        <P>
          <Strong>Solution.</Strong> You start service when the first of the two current services ends. At that
          moment, the other customer&rsquo;s <em>remaining</em> service time is — by memorylessness — a fresh{" "}
          <MathInline>{"\\mathrm{Exp}(\\lambda)"}</MathInline>, exactly like yours. Two iid clocks, one race:{" "}
          <Strong><MathInline>{"\\mathbb{P}(\\text{you last}) = 1/2"}</MathInline></Strong>. The tempting answer
          (&ldquo;they had a head start, so more than 1/2&rdquo;) is precisely the intuition memorylessness deletes.
          The same reasoning solves the light-bulb classic — a bulb that has burned 50 hours of an exponential
          mean-100-hour life has expected remaining life 100 hours, not 50 — and the follow-up{" "}
          <MathInline>{"\\mathbb{E}[\\text{your total time in the office}]"}</MathInline>:{" "}
          <MathInline>{"\\tfrac{1}{2\\lambda} + \\tfrac{1}{\\lambda}"}</MathInline> (wait for the first departure at
          the doubled rate, then your own service).
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> from event clocks back to price paths — the simple random walk, the reflection
        principle, and its continuous limit, Brownian motion, with barrier-hitting results derived by martingale
        arguments. <A href="/probstats/random-walks-and-brownian-motion">Random walks &amp; Brownian motion</A>.
      </P>
    </>
  );
}
