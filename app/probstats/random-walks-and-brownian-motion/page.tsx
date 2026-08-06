import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Random walks & Brownian motion" };

export default function Page() {
  return (
    <>
      <H1>Random walks &amp; Brownian motion</H1>
      <Lead>
        The simple random walk is the fruit fly of probability: simple enough to compute with exactly, rich enough to
        exhibit recurrence, first passages, reflection symmetry, and the shockingly lopsided arcsine law. Rescale it
        and it becomes Brownian motion, the continuous backbone of every diffusion model of prices. This chapter
        derives the walk&rsquo;s classical results, passes to the limit, and works the barrier-hitting formulas that
        quant interviews ask about stop-losses in disguise.
      </Lead>

      <Callout kind="tip" title="Intuition — one walk, three questions">
        <P>
          Everything here is about a fair coin&rsquo;s running sum, and interviews recycle three questions about it.{" "}
          <em>Does it come back?</em> (Recurrence — yes in 1D, barely; no in 3D.) <em>When does it first reach a
          level?</em> (First passage — the reflection principle counts the paths.) <em>Where has it spent its
          time?</em> (The arcsine law — almost never half-and-half.) Each answer transfers verbatim to Brownian
          motion, where combinatorics is replaced by two martingales, <MathInline>{"W_t"}</MathInline> and{" "}
          <MathInline>{"W_t^2 - t"}</MathInline>, and one symmetry: reflection.
        </P>
      </Callout>

      <H2>The simple random walk</H2>
      <P>
        Let <MathInline>{"\\xi_1, \\xi_2, \\dots"}</MathInline> be iid with{" "}
        <MathInline>{"\\mathbb{P}(\\xi = +1) = \\mathbb{P}(\\xi = -1) = \\tfrac12"}</MathInline>, and{" "}
        <MathInline>{"S_n = \\xi_1 + \\cdots + \\xi_n"}</MathInline>. Then{" "}
        <MathInline>{"\\mathbb{E}[S_n] = 0"}</MathInline>, <MathInline>{"\\operatorname{Var}(S_n) = n"}</MathInline> —
        the <MathInline>{"\\sqrt{n}"}</MathInline> spread — and <MathInline>{"S_n"}</MathInline> is both a Markov
        chain (<A href="/probstats/markov-chains">previous chapter</A>) and a martingale (
        <A href="/probstats/martingales-and-stopping">martingales &amp; optional stopping</A>). Exact probabilities
        are binomial counts: to end at level <MathInline>{"k"}</MathInline> after <MathInline>{"n"}</MathInline>{" "}
        steps you need <MathInline>{"(n+k)/2"}</MathInline> up-steps, so
      </P>
      <Math>{"\\mathbb{P}(S_n = k) = \\binom{n}{(n+k)/2} 2^{-n} \\quad (n + k \\text{ even}), \\qquad \\mathbb{P}(S_{2n} = 0) = \\binom{2n}{n} 2^{-2n} \\sim \\frac{1}{\\sqrt{\\pi n}},"}</Math>
      <P>
        the asymptotics by Stirling&rsquo;s formula. <Strong>Worked example:</Strong>{" "}
        <MathInline>{"\\mathbb{P}(S_4 = 0) = \\binom{4}{2}/16 = 6/16 = 0.375"}</MathInline>, already close to the
        Stirling estimate <MathInline>{"1/\\sqrt{2\\pi} \\approx 0.399"}</MathInline>. That{" "}
        <MathInline>{"1/\\sqrt{\\pi n}"}</MathInline> decay is slow — and it decides the walk&rsquo;s fate.
      </P>
      <Callout kind="tip" title="Proof sketch — recurrent in 1D and 2D, transient in 3D (Pólya)">
        <P>
          Let <MathInline>{"m"}</MathInline> be the expected number of visits to the origin. Each return probability
          contributes an indicator, so <MathInline>{"m = \\sum_n \\mathbb{P}(S_n = 0)"}</MathInline>; and if the
          probability of <em>ever</em> returning is <MathInline>{"r"}</MathInline>, the number of visits is geometric
          with mean <MathInline>{"1/(1-r)"}</MathInline>. Hence:{" "}
          <em>recurrent (<MathInline>{"r = 1"}</MathInline>) iff the sum diverges.</em> In{" "}
          <MathInline>{"d"}</MathInline> dimensions the local CLT gives{" "}
          <MathInline>{"\\mathbb{P}(S_{2n} = 0) \\asymp n^{-d/2}"}</MathInline> (each coordinate must
          separately return, costing <MathInline>{"n^{-1/2}"}</MathInline> apiece). So the sum behaves like{" "}
          <MathInline>{"\\sum n^{-d/2}"}</MathInline>: divergent for <MathInline>{"d = 1, 2"}</MathInline> (harmonic
          and worse), convergent for <MathInline>{"d \\ge 3"}</MathInline>. A drunk man finds his way home; a drunk
          bird may be lost forever — in 3D the return probability is only about{" "}
          <MathInline>{"0.34"}</MathInline>. Note the fine print in 1D: return is certain, but the <em>expected</em>{" "}
          return time is infinite — recurrence without positive recurrence.
        </P>
      </Callout>

      <H2>The reflection principle</H2>
      <P>
        The walk&rsquo;s deepest symmetry: fix a level <MathInline>{"a > 0"}</MathInline> and let{" "}
        <MathInline>{"T_a = \\min\\{n : S_n = a\\}"}</MathInline> be its first-passage time. Any path that touches{" "}
        <MathInline>{"a"}</MathInline> and finishes <em>below</em> it can be reflected about the level{" "}
        <MathInline>{"a"}</MathInline> after its first touch, producing an equally likely path finishing the mirrored
        distance <em>above</em>. Reflection is a bijection on paths, so it is an equality of probabilities:
      </P>
      <Math>{"\\mathbb{P}(T_a \\le n,\\; S_n < a) = \\mathbb{P}(S_n > a),"}</Math>
      <P>
        and since <MathInline>{"\\{S_n > a\\} \\subset \\{T_a \\le n\\}"}</MathInline>, adding{" "}
        <MathInline>{"\\mathbb{P}(T_a \\le n, S_n \\ge a)"}</MathInline> to both sides gives the first-passage /
        running-maximum law with <MathInline>{"M_n = \\max_{k \\le n} S_k"}</MathInline>:
      </P>
      <Math>{"\\mathbb{P}(M_n \\ge a) = \\mathbb{P}(T_a \\le n) = 2\\,\\mathbb{P}(S_n > a) + \\mathbb{P}(S_n = a)."}</Math>
      <ChartFigure
        name="ps/reflection_principle"
        alt="A random walk path that touches a barrier level and its mirror image reflected about the barrier after the first touch, illustrating the path bijection"
        caption="The reflection principle: after the first touch of level a, flip the rest of the path about a. The map is a bijection between paths that touch a and end below it and paths that end above it — so the maximum of the walk has a distribution expressible entirely in terms of the endpoint."
      />
      <P>
        <Strong>Worked example (by hand).</Strong> Probability a fair walk reaches <MathInline>{"+2"}</MathInline>{" "}
        within 4 steps: <MathInline>{"\\mathbb{P}(T_2 \\le 4) = 2\\,\\mathbb{P}(S_4 > 2) + \\mathbb{P}(S_4 = 2) = 2 \\cdot \\tfrac{1}{16} + \\tfrac{4}{16} = \\tfrac{6}{16} = 0.375"}</MathInline>.
        Check directly: hit at step 2 (UU, probability <MathInline>{"1/4"}</MathInline>) or first hit at step 4
        (UD&thinsp;UU or DU&thinsp;UU, probability <MathInline>{"2/16"}</MathInline>) — total{" "}
        <MathInline>{"6/16"}</MathInline>. The reflection count agrees with brute force.
      </P>
      <P>
        The same trick proves the <Strong>ballot theorem</Strong>, met via martingales in{" "}
        <A href="/probstats/martingales-and-stopping">the stopping chapter</A>: if candidate A receives{" "}
        <MathInline>{"a"}</MathInline> votes and B receives <MathInline>{"b < a"}</MathInline>, the probability A
        leads <em>throughout</em> the count is <MathInline>{"(a-b)/(a+b)"}</MathInline> — reflect the bad paths that
        touch zero to count them. And for hitting one barrier before another, the martingale route is fastest: for a
        fair walk (or Brownian motion) started at 0 with barriers <MathInline>{"a > 0 > -b"}</MathInline>, optional
        stopping on <MathInline>{"S_n"}</MathInline> gives{" "}
        <MathInline>{"0 = a\\,p - b\\,(1-p)"}</MathInline>, so
      </P>
      <Math>{"\\mathbb{P}(\\text{hit } a \\text{ before } -b) = \\frac{b}{a+b}"}</Math>
      <P>— inversely proportional to distance: twice as far means half as likely to be hit first.</P>

      <H2>Leads and the arcsine law</H2>
      <P>
        Intuition says a fair game spends about half its time in the lead. It does not. Let{" "}
        <MathInline>{"L_n"}</MathInline> be the number of steps (out of <MathInline>{"n"}</MathInline>) the walk
        spends positive. The <Strong>arcsine law</Strong> says the fraction <MathInline>{"L_n/n"}</MathInline>{" "}
        converges in distribution to the arcsine distribution:
      </P>
      <Math>{"\\mathbb{P}\\!\\left(\\frac{L_n}{n} \\le x\\right) \\;\\longrightarrow\\; \\frac{2}{\\pi} \\arcsin\\sqrt{x}, \\qquad \\text{density } \\frac{1}{\\pi\\sqrt{x(1-x)}},"}</Math>
      <P>
        a <em>U-shaped</em> density: the most likely outcomes are that one side leads nearly the whole time, and the
        balanced 50/50 split is the <em>least</em> likely. The mechanism is recurrence-in-slow-motion — sign changes
        require returns to zero, and returns are rare (<MathInline>{"\\sim 1/\\sqrt{\\pi n}"}</MathInline>), so the
        walk gets stuck on one side for long stretches. The same law governs the location of the maximum and the
        last zero of the path.
      </P>
      <Callout kind="note" title="Quant lens — lucky streaks and track records">
        The arcsine law is the null model of performance streaks. Two strategies flipping the same fair coin will
        typically show one &ldquo;dominating&rdquo; the other for most of a backtest — with zero true edge. A trader
        up on the year for 10 straight months, a fund ahead of its benchmark since inception: under pure chance these
        are the <em>typical</em> outcomes, not the surprising ones. Before reading skill into a persistent lead,
        price in the U-shape — and then run the honest tests in{" "}
        <A href="/tutorials/why-backtests-lie">why backtests lie</A> and the multiple-comparison corrections in{" "}
        <A href="/probstats/multiple-testing-and-paradoxes">multiple testing &amp; paradoxes</A>.
      </Callout>
      <CodeBlock
        filename="arcsine_sim.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
reps, n = 50_000, 1_000
steps = rng.choice([-1, 1], size=(reps, n))
S = np.cumsum(steps, axis=1)

# fraction of time strictly positive
frac = (S > 0).mean(axis=1)
print((frac <= 0.10).mean())   # ~ (2/pi) arcsin(sqrt(0.1)) = 0.205
print((0.45 <= frac).mean() - (frac > 0.55).mean())
                               # middle decile ~ 0.064 -- rarest region!

# reflection-principle check: P(max of walk >= a) = 2P(S_n > a) + P(S_n = a)
a = 40
print((S.max(axis=1) >= a).mean())                       # empirical
print(2*(S[:, -1] > a).mean() + (S[:, -1] == a).mean())  # reflection formula`}
      />

      <H2>From walk to Brownian motion</H2>
      <P>
        Speed the walk up and shrink its steps in the diffusive ratio — <MathInline>{"n"}</MathInline> steps per unit
        time, each of size <MathInline>{"1/\\sqrt{n}"}</MathInline> — and Donsker&rsquo;s invariance principle says
        the whole <em>path</em>
      </P>
      <Math>{"W^{(n)}_t = \\frac{S_{\\lfloor nt \\rfloor}}{\\sqrt{n}} \\;\\xrightarrow{\\;d\\;}\\; W_t"}</Math>
      <P>
        converges to <Strong>Brownian motion</Strong> — the CLT (see{" "}
        <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>) upgraded from a single sum to entire trajectories.
        Because the limit forgets the step distribution (any finite-variance step works), every path formula proved
        for the walk by counting — reflection, arcsine, ballot — passes to BM, usually in cleaner form. Recall the
        definition from the <A href="/tutorials/stochastic-processes">stochastic processes tutorial</A>:{" "}
        <MathInline>{"W_0 = 0"}</MathInline>; independent increments;{" "}
        <MathInline>{"W_{s+t} - W_s \\sim \\mathcal{N}(0, t)"}</MathInline>; continuous paths.
      </P>
      <ChartFigure
        name="tut/brownian_motion"
        alt="Several sample paths of Brownian motion diverging from zero, with a shaded band widening like the square root of time"
        caption="Brownian motion: the diffusive limit of the fair random walk. Increments over time t are N(0, t), so the fan of paths widens like sqrt(t) — the continuous version of Var(S_n) = n."
      />
      <P>
        One structural property deserves its own heuristic: <Strong>quadratic variation</Strong>. Chop{" "}
        <MathInline>{"[0, t]"}</MathInline> into <MathInline>{"n"}</MathInline> slices; each squared increment{" "}
        <MathInline>{"(\\Delta W)^2"}</MathInline> has mean <MathInline>{"t/n"}</MathInline> and variance of order{" "}
        <MathInline>{"(t/n)^2"}</MathInline>, so the sum of squares has mean <MathInline>{"t"}</MathInline> and
        vanishing variance:
      </P>
      <Math>{"\\sum_{i=1}^{n} \\big(W_{t_i} - W_{t_{i-1}}\\big)^2 \\;\\longrightarrow\\; t \\qquad \\text{(in probability, as } n \\to \\infty)."}</Math>
      <P>
        A smooth function has zero quadratic variation; BM has a deterministic, <em>positive</em> one. This is the
        precise sense in which &ldquo;<MathInline>{"(dW)^2 = dt"}</MathInline>&rdquo; holds, the identity that powers
        Itô&rsquo;s lemma and the volatility-drag derivation in the{" "}
        <A href="/tutorials/stochastic-processes">tutorial chapter</A> — and it is why realised variance is computed
        by summing squared returns.
      </P>

      <H2>Hitting times and barriers</H2>
      <P>
        Now the barrier toolkit, with barriers <MathInline>{"a > 0 > -b"}</MathInline> and{" "}
        <MathInline>{"\\tau = \\min\\{t : W_t \\in \\{a, -b\\}\\}"}</MathInline>. Optional stopping (conditions
        verified in <A href="/probstats/martingales-and-stopping">martingales &amp; optional stopping</A>) applied to
        the martingale <MathInline>{"W_t"}</MathInline> gave{" "}
        <MathInline>{"\\mathbb{P}(W_\\tau = a) = b/(a+b)"}</MathInline> above. The second martingale gives the
        expected exit time.
      </P>
      <Callout kind="tip" title="Proof — E[tau] = ab via the martingale W_t^2 − t">
        <P>
          <MathInline>{"W_t^2 - t"}</MathInline> is a martingale: using independent increments,{" "}
          <MathInline>{"\\mathbb{E}[W_{t+s}^2 \\mid \\mathcal{F}_t] = \\mathbb{E}[(W_t + (W_{t+s}-W_t))^2 \\mid \\mathcal{F}_t] = W_t^2 + s"}</MathInline>,
          so subtracting elapsed time restores the fair game. Optional stopping at{" "}
          <MathInline>{"\\tau"}</MathInline> (justified by localisation — stop at{" "}
          <MathInline>{"\\tau \\wedge t"}</MathInline>, use boundedness of <MathInline>{"W"}</MathInline> before exit,
          let <MathInline>{"t \\to \\infty"}</MathInline>):
        </P>
        <Math>{"0 = \\mathbb{E}\\big[W_\\tau^2 - \\tau\\big] = a^2\\,\\frac{b}{a+b} + b^2\\,\\frac{a}{a+b} - \\mathbb{E}[\\tau],"}</Math>
        <Math>{"\\mathbb{E}[\\tau] = \\frac{a^2 b + a b^2}{a+b} = ab."}</Math>
        <P>
          The product form is the memorable part: symmetric barriers at <MathInline>{"\\pm a"}</MathInline> take
          expected time <MathInline>{"a^2"}</MathInline> (time scales as distance squared — diffusive scaling again),
          and widening one barrier lengthens the game only linearly in the other. The identical argument with{" "}
          <MathInline>{"S_n^2 - n"}</MathInline> handles the discrete walk, giving{" "}
          <MathInline>{"\\mathbb{E}[\\tau] = ab"}</MathInline> in steps.
        </P>
      </Callout>
      <P>
        <Strong>Worked example (by hand).</Strong> Barriers at <MathInline>{"+1"}</MathInline> and{" "}
        <MathInline>{"-2"}</MathInline>: hit the near barrier first with probability{" "}
        <MathInline>{"2/3"}</MathInline>, and <MathInline>{"\\mathbb{E}[\\tau] = 1 \\times 2 = 2"}</MathInline> time
        units. In trading dress: a stop 1R below entry and a target 2R above, on a driftless price, is hit-target
        with probability <MathInline>{"1/3"}</MathInline> — the &ldquo;win rate&rdquo; of a 2:1 reward-to-risk stop
        pair is <em>forced</em> to <MathInline>{"1/3"}</MathInline> when there is no edge, so payoff asymmetry alone
        creates nothing. That is the optional stopping theorem talking.
      </P>
      <P>
        For the <Strong>one-barrier</Strong> question — how likely is BM to have touched level{" "}
        <MathInline>{"a"}</MathInline> by time <MathInline>{"t"}</MathInline> — reflection returns, now as a symmetry
        of the strong Markov property: a path that touches <MathInline>{"a"}</MathInline> before{" "}
        <MathInline>{"t"}</MathInline> is equally likely to finish above or below <MathInline>{"a"}</MathInline>{" "}
        (the post-touch increment is symmetric). With <MathInline>{"M_t = \\max_{s \\le t} W_s"}</MathInline>:
      </P>
      <Math>{"\\mathbb{P}(M_t \\ge a) = 2\\,\\mathbb{P}(W_t \\ge a) = 2\\,\\Phi\\!\\left(-\\frac{a}{\\sqrt{t}}\\right),"}</Math>
      <P>
        with no discrete <MathInline>{"\\mathbb{P}(S_n = a)"}</MathInline> correction — continuous paths cannot sit
        exactly on the barrier at the end with positive probability. Differentiating in{" "}
        <MathInline>{"t"}</MathInline> gives the first-passage density of{" "}
        <MathInline>{"T_a"}</MathInline> (the Lévy distribution,{" "}
        <MathInline>{"f_{T_a}(t) = \\tfrac{a}{\\sqrt{2\\pi t^3}} e^{-a^2/2t}"}</MathInline>), whose tail is so heavy
        that <MathInline>{"\\mathbb{E}[T_a] = \\infty"}</MathInline>: BM hits every level eventually, but the
        expected wait is infinite — the continuous echo of null recurrence.
      </P>
      <ChartFigure
        name="ps/first_passage"
        alt="Brownian paths absorbed at an upper barrier with the heavy-tailed first-passage time density and the reflection identity for the running maximum"
        caption="First passage to a barrier: P(M_t >= a) = 2 P(W_t >= a) by reflection, and the first-passage time has the heavy-tailed Levy density a/sqrt(2 pi t^3) exp(-a^2/2t). Hitting is certain, yet the expected hitting time is infinite."
      />
      <P>
        <Strong>Drift changes everything.</Strong> For <MathInline>{"X_t = \\mu t + \\sigma W_t"}</MathInline> the
        symmetric martingale is replaced by the exponential martingale{" "}
        <MathInline>{"e^{-2\\mu X_t/\\sigma^2}"}</MathInline>, and optional stopping gives
      </P>
      <Math>{"\\mathbb{P}(\\text{hit } a \\text{ before } -b) = \\frac{e^{2\\mu b/\\sigma^2} - 1}{e^{2\\mu b/\\sigma^2} - e^{-2\\mu a/\\sigma^2}},"}</Math>
      <P>
        exponentially tilted toward the drift: even a small <MathInline>{"\\mu"}</MathInline> dominates the barrier
        odds over long horizons, because drift grows like <MathInline>{"t"}</MathInline> while noise grows like{" "}
        <MathInline>{"\\sqrt{t}"}</MathInline>. With zero variance the process is a deterministic line and hits only
        the barrier on the drift&rsquo;s side — the formula&rsquo;s{" "}
        <MathInline>{"\\sigma \\to 0"}</MathInline> limit. These barrier identities price knock-outs, model
        stop-loss survival, and underlie drawdown mathematics on the{" "}
        <A href="/tutorials/monte-carlo">simulated GBM paths</A> shown below.
      </P>
      <ChartFigure
        name="tut/gbm_paths"
        alt="Many simulated geometric Brownian motion price paths starting from one point, fanning out into a right-skewed log-normal cloud, with the mean path above the median path"
        caption="Geometric Brownian motion — exp of a drifted BM — is where these hitting results earn money: barrier-option knock-out probabilities, stop-loss survival curves, and drawdown distributions are all first-passage calculations on the log-price."
      />

      <H2>Interview problems</H2>
      <Callout kind="note" title="Problem 1 — Does the walk return to zero?">
        <P>
          A fair simple random walk starts at 0. What is the probability it eventually returns to 0? What about the
          walk on <MathInline>{"\\mathbb{Z}^3"}</MathInline>?
        </P>
        <P>
          <Strong>Solution.</Strong> Let <MathInline>{"r"}</MathInline> be the return probability. The number of
          visits to 0 is geometric with mean <MathInline>{"1/(1-r)"}</MathInline>, but that mean also equals{" "}
          <MathInline>{"\\sum_n \\mathbb{P}(S_n = 0) \\approx \\sum_n \\tfrac{1}{\\sqrt{\\pi n}} = \\infty"}</MathInline> —
          so <MathInline>{"1/(1-r)"}</MathInline> is infinite and <Strong><MathInline>{"r = 1"}</MathInline></Strong>:
          the 1D walk is recurrent. The follow-up trap: the expected return time is <em>infinite</em>{" "}
          (the return-time distribution has a <MathInline>{"n^{-3/2}"}</MathInline> tail), so &ldquo;it always comes
          back&rdquo; and &ldquo;on average it never comes back&rdquo; are simultaneously true. In 3D the return
          probabilities decay like <MathInline>{"n^{-3/2}"}</MathInline>, the sum converges, and the return
          probability drops to <MathInline>{"\\approx 0.34"}</MathInline> — transience. Mean-reversion claims for a
          market price are claims about which regime it is in; recurrence of a fair walk is <em>not</em> an edge,
          because the wait is unbudgetable.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — Expected time to exit [−a, a]">
        <P>
          A fair simple random walk starts at 0. Find the expected number of steps until{" "}
          <MathInline>{"|S_n| = a"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> <MathInline>{"S_n^2 - n"}</MathInline> is a martingale:{" "}
          <MathInline>{"\\mathbb{E}[S_{n+1}^2 \\mid \\mathcal{F}_n] = S_n^2 + 2S_n\\mathbb{E}[\\xi] + 1 = S_n^2 + 1"}</MathInline>.
          Optional stopping at the exit time <MathInline>{"\\tau"}</MathInline> (bounded increments, and{" "}
          <MathInline>{"\\mathbb{E}[\\tau] < \\infty"}</MathInline> since exit happens with positive probability in
          each block of <MathInline>{"2a"}</MathInline> steps):{" "}
          <MathInline>{"\\mathbb{E}[S_\\tau^2] - \\mathbb{E}[\\tau] = 0"}</MathInline>. But{" "}
          <MathInline>{"S_\\tau^2 = a^2"}</MathInline> always, so{" "}
          <Strong><MathInline>{"\\mathbb{E}[\\tau] = a^2"}</MathInline></Strong>. First-step analysis from the{" "}
          <A href="/probstats/markov-chains">Markov chapter</A> confirms it: solving{" "}
          <MathInline>{"k_i = 1 + \\tfrac12 k_{i-1} + \\tfrac12 k_{i+1}"}</MathInline> with{" "}
          <MathInline>{"k_{\\pm a} = 0"}</MathInline> gives <MathInline>{"k_i = a^2 - i^2"}</MathInline>. Diffusive
          scaling in one line: doubling the range quadruples the time. For asymmetric barriers{" "}
          <MathInline>{"a, b"}</MathInline> the same argument yields <MathInline>{"ab"}</MathInline>.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — P(BM hits 1 before −2)">
        <P>
          Standard Brownian motion starts at 0. What is the probability it reaches <MathInline>{"+1"}</MathInline>{" "}
          before <MathInline>{"-2"}</MathInline>? And the expected time until it hits one of them?
        </P>
        <P>
          <Strong>Solution.</Strong> Stop the martingale <MathInline>{"W_t"}</MathInline> at the two-barrier exit{" "}
          <MathInline>{"\\tau"}</MathInline>. With <MathInline>{"p = \\mathbb{P}(\\text{hit } 1 \\text{ first})"}</MathInline>:{" "}
          <MathInline>{"0 = \\mathbb{E}[W_\\tau] = 1 \\cdot p + (-2)(1-p)"}</MathInline>, so{" "}
          <Strong><MathInline>{"p = 2/3"}</MathInline></Strong> — the general{" "}
          <MathInline>{"b/(a+b)"}</MathInline> with <MathInline>{"a = 1, b = 2"}</MathInline>. Then{" "}
          <MathInline>{"W_t^2 - t"}</MathInline> gives{" "}
          <MathInline>{"\\mathbb{E}[\\tau] = ab = 2"}</MathInline>. Sanity checks interviewers reward: the answer
          depends only on the barrier <em>ratio</em> (BM is scale-invariant:{" "}
          <MathInline>{"c^{-1}W_{c^2 t}"}</MathInline> is again BM), and as{" "}
          <MathInline>{"b \\to \\infty"}</MathInline>, <MathInline>{"p \\to 1"}</MathInline> — with the lower barrier
          removed, recurrence guarantees hitting <MathInline>{"+1"}</MathInline> eventually, though (Problem 1&rsquo;s
          moral) in infinite expected time.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — Distribution of the maximum of BM">
        <P>
          Find the distribution of <MathInline>{"M_t = \\max_{s \\le t} W_s"}</MathInline>, and compute{" "}
          <MathInline>{"\\mathbb{P}(M_1 \\ge 1)"}</MathInline> and <MathInline>{"\\mathbb{E}[M_t]"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> By reflection at the first touch of <MathInline>{"a"}</MathInline> (strong
          Markov + symmetry): <MathInline>{"\\mathbb{P}(M_t \\ge a) = 2\\mathbb{P}(W_t \\ge a) = 2\\Phi(-a/\\sqrt{t})"}</MathInline>.
          Equivalently <MathInline>{"M_t \\stackrel{d}{=} |W_t|"}</MathInline> — the running maximum has the same law
          as the absolute endpoint, a genuinely surprising identity. Numbers:{" "}
          <MathInline>{"\\mathbb{P}(M_1 \\ge 1) = 2\\Phi(-1) \\approx 0.317"}</MathInline>, double the endpoint
          probability <MathInline>{"\\Phi(-1) \\approx 0.159"}</MathInline>. And{" "}
          <MathInline>{"\\mathbb{E}[M_t] = \\mathbb{E}|W_t| = \\sqrt{2t/\\pi} \\approx 0.798\\sqrt{t}"}</MathInline>{" "}
          (the folded-normal mean from <A href="/probstats/common-distributions">the zoo</A>). Quant reading: over
          any horizon, the expected high-water mark of a driftless account is about{" "}
          <MathInline>{"0.8\\sigma\\sqrt{t}"}</MathInline> — noise alone manufactures impressive-looking peaks, which
          is the correct null when admiring an equity curve&rsquo;s best point.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — How long is the lead?">
        <P>
          Two people flip a fair coin 1,000 times; A scores on heads, B on tails. Which is more likely: the running
          score is tied in share of time-in-lead (each leads about 50%), or one player leads more than 90% of the
          time?
        </P>
        <P>
          <Strong>Solution.</Strong> The lopsided outcome wins, and it is not close. By the arcsine law the fraction
          of time A leads has density <MathInline>{"1/(\\pi\\sqrt{x(1-x)})"}</MathInline>, minimised at{" "}
          <MathInline>{"x = 1/2"}</MathInline> and blowing up at the edges. Quantitatively,
        </P>
        <Math>{"\\mathbb{P}(\\text{one side leads} > 90\\%) = 2\\Big(1 - \\tfrac{2}{\\pi}\\arcsin\\sqrt{0.9}\\Big) \\approx 0.41,"}</Math>
        <P>
          while <MathInline>{"\\mathbb{P}(0.45 \\le \\text{share} \\le 0.55) = \\tfrac{2}{\\pi}\\big(\\arcsin\\sqrt{0.55} - \\arcsin\\sqrt{0.45}\\big) \\approx 0.064"}</MathInline>.
          A 9-to-1 domination is six times likelier than a near-even split. The mechanism to narrate: leads change
          only at zeros of the walk, zeros arrive at rate <MathInline>{"\\sim 1/\\sqrt{n}"}</MathInline>, so a
          1,000-flip game has only ~25 expected ties — the lead is <em>sticky</em>. This is the standard
          counter-question to &ldquo;my strategy has beaten the benchmark almost all year&rdquo;: under the no-edge
          null, that is the modal outcome, not evidence.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> the tools are assembled — counting, conditioning, indicators, martingales, walks. Now
        the victory lap: the classic brainteasers every quant interview recycles, each solved fast and solved
        rigorously. <A href="/probstats/probability-brainteasers">Probability brainteasers</A>.
      </P>
    </>
  );
}
