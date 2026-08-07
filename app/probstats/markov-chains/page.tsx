import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Markov chains" };

export default function Page() {
  return (
    <>
      <H1>Markov chains</H1>
      <Lead>
        A Markov chain is a random process with amnesia: given the present state, the future is independent of the
        past. That one assumption buys an enormous amount of machinery — transition matrices, stationary
        distributions, and above all <Strong>first-step analysis</Strong>, the single most-used tool in applied
        probability. This chapter builds the theory, then drills the tool on the classics: expected flips
        to HH versus HT, frogs, mazes, deuce, and a drunk near a cliff.
      </Lead>

      <Callout kind="tip" title="Intuition — why memorylessness is a feature, not a bug">
        <P>
          Most real systems have long memories, but a surprising number are well described by a handful of{" "}
          <em>states</em> whose label absorbs everything relevant about the past: the weather is &ldquo;wet&rdquo; or
          &ldquo;dry&rdquo;, the market is &ldquo;calm&rdquo; or &ldquo;turbulent&rdquo;, your coin-flip progress
          toward HH is &ldquo;nothing yet&rdquo; or &ldquo;one head&rdquo;. Once the state summarises the past, the
          process restarts from the state — and every question about the future becomes linear algebra. That is the
          whole trick: <em>choose the state so the process forgets, then condition on one step.</em>
        </P>
      </Callout>

      <H2>The Markov property and transition matrices</H2>
      <P>
        A discrete-time process <MathInline>{"(X_n)_{n \\ge 0}"}</MathInline> on a countable state space{" "}
        <MathInline>{"S"}</MathInline> is a <Strong>Markov chain</Strong> if for all states and all{" "}
        <MathInline>{"n"}</MathInline>,
      </P>
      <Math>{"\\mathbb{P}(X_{n+1} = j \\mid X_n = i,\\, X_{n-1} = i_{n-1}, \\dots, X_0 = i_0) = \\mathbb{P}(X_{n+1} = j \\mid X_n = i) = p_{ij}."}</Math>
      <P>
        The chain is <em>time-homogeneous</em> when <MathInline>{"p_{ij}"}</MathInline> does not depend on{" "}
        <MathInline>{"n"}</MathInline>. Collect the one-step probabilities into the{" "}
        <Strong>transition matrix</Strong> <MathInline>{"P = (p_{ij})"}</MathInline>: every entry is non-negative and
        every row sums to one (a <em>stochastic matrix</em>). If the distribution of{" "}
        <MathInline>{"X_n"}</MathInline> is the row vector <MathInline>{"\\mu_n"}</MathInline>, then{" "}
        <MathInline>{"\\mu_{n+1} = \\mu_n P"}</MathInline> — the entire dynamics is matrix multiplication.
      </P>
      <P>
        A running example with a quant flavour: a two-state <Strong>regime chain</Strong> for daily market conditions,
        calm (C) or turbulent (T),
      </P>
      <Math>{"P = \\begin{pmatrix} 0.95 & 0.05 \\\\ 0.20 & 0.80 \\end{pmatrix} \\qquad \\text{rows/columns ordered } (C, T)."}</Math>
      <P>
        Calm days overwhelmingly stay calm; turbulence persists but decays. This is exactly the structure behind{" "}
        <A href="/tutorials/regime-detection">regime detection</A> — a hidden Markov model is this chain with noisy
        observations bolted on.
      </P>
      <Callout kind="tip" title="Proof — Chapman–Kolmogorov and n-step transitions">
        <P>
          Write <MathInline>{"p^{(n)}_{ij} = \\mathbb{P}(X_n = j \\mid X_0 = i)"}</MathInline>. Condition on the state
          at an intermediate time <MathInline>{"m"}</MathInline> using the law of total probability (see{" "}
          <A href="/probstats/probability-axioms">axioms &amp; conditioning</A>) and apply the Markov property to drop
          the past:
        </P>
        <Math>{"p^{(m+n)}_{ij} = \\sum_{k \\in S} \\mathbb{P}(X_m = k \\mid X_0 = i)\\,\\mathbb{P}(X_{m+n} = j \\mid X_m = k) = \\sum_{k \\in S} p^{(m)}_{ik}\\, p^{(n)}_{kj}."}</Math>
        <P>
          But the right side is precisely the <MathInline>{"(i,j)"}</MathInline> entry of the matrix product{" "}
          <MathInline>{"P^m P^n"}</MathInline>. By induction the <MathInline>{"n"}</MathInline>-step transition matrix
          is <MathInline>{"P^{(n)} = P^n"}</MathInline>: <em>powers of the one-step matrix</em>. Every multi-step
          question about a Markov chain is a statement about matrix powers.
        </P>
      </Callout>
      <P>
        <Strong>Worked example (by hand).</Strong> Starting calm, what is the probability of turbulence two days out?
        Sum over the intermediate day:
      </P>
      <Math>{"p^{(2)}_{CT} = p_{CC}\\,p_{CT} + p_{CT}\\,p_{TT} = 0.95 \\times 0.05 + 0.05 \\times 0.80 = 0.0475 + 0.04 = 0.0875."}</Math>
      <P>
        Either you stay calm a day and then flip, or you flip immediately and turbulence persists. Note{" "}
        <MathInline>{"0.0875 > 0.05"}</MathInline>: risk accumulates with horizon, but not linearly — the two-step
        matrix is already blending toward the long-run mix computed below.
      </P>

      <H2>Classifying states</H2>
      <P>
        The long-run behaviour of a chain is controlled by a small taxonomy. State{" "}
        <MathInline>{"j"}</MathInline> is <em>accessible</em> from <MathInline>{"i"}</MathInline> if{" "}
        <MathInline>{"p^{(n)}_{ij} > 0"}</MathInline> for some <MathInline>{"n"}</MathInline>; states that access each
        other <em>communicate</em>, and a chain whose states all communicate is <Strong>irreducible</Strong>.
      </P>
      <Ul>
        <Li>
          <Strong>Recurrent:</Strong> starting from <MathInline>{"i"}</MathInline>, the chain returns to{" "}
          <MathInline>{"i"}</MathInline> with probability 1 (and hence infinitely often). If the expected return time
          is finite the state is <em>positive recurrent</em>.
        </Li>
        <Li>
          <Strong>Transient:</Strong> the return probability is <MathInline>{"< 1"}</MathInline>; the chain visits the
          state only finitely many times, then leaves forever. Equivalent test:{" "}
          <MathInline>{"\\sum_n p^{(n)}_{ii} < \\infty"}</MathInline>.
        </Li>
        <Li>
          <Strong>Periodic:</Strong> the period of <MathInline>{"i"}</MathInline> is{" "}
          <MathInline>{"d(i) = \\gcd\\{n : p^{(n)}_{ii} > 0\\}"}</MathInline>. A chain that can only return at even
          times (period 2, like the simple random walk) never settles pointwise — it oscillates.{" "}
          <Strong>Aperiodic</Strong> means <MathInline>{"d(i) = 1"}</MathInline>.
        </Li>
        <Li>
          <Strong>Absorbing:</Strong> <MathInline>{"p_{ii} = 1"}</MathInline> — once entered, never left. Ruin at
          zero wealth is the canonical example.
        </Li>
      </Ul>
      <P>
        In a finite chain, at least one state must be recurrent (the chain has nowhere else to go), and all states of
        an irreducible finite chain are positive recurrent. Transience only truly bites on infinite state spaces —
        the random walk in three dimensions is the famous example, taken up in{" "}
        <A href="/probstats/random-walks-and-brownian-motion">random walks &amp; Brownian motion</A>.
      </P>

      <H2>Stationary distributions and convergence</H2>
      <P>
        A distribution <MathInline>{"\\pi"}</MathInline> (a row vector, <MathInline>{"\\pi_i \\ge 0"}</MathInline>,{" "}
        <MathInline>{"\\sum_i \\pi_i = 1"}</MathInline>) is <Strong>stationary</Strong> if it is a fixed point of the
        dynamics:
      </P>
      <Math>{"\\pi P = \\pi \\qquad \\Longleftrightarrow \\qquad \\pi_j = \\sum_i \\pi_i\\, p_{ij} \\;\\; \\text{for all } j."}</Math>
      <P>
        Start the chain in <MathInline>{"\\pi"}</MathInline> and it stays in <MathInline>{"\\pi"}</MathInline> forever.
        The fundamental theorem for finite chains: if the chain is <Strong>irreducible</Strong>, a stationary
        distribution exists and is <em>unique</em>, and <MathInline>{"\\pi_i = 1/\\mathbb{E}_i[\\text{return time to } i]"}</MathInline>.
        If additionally the chain is <Strong>aperiodic</Strong>, then from <em>any</em> start,
      </P>
      <Math>{"p^{(n)}_{ij} \\;\\longrightarrow\\; \\pi_j \\quad \\text{as } n \\to \\infty,"}</Math>
      <P>
        and long-run time averages converge to <MathInline>{"\\pi"}</MathInline>-averages (the ergodic theorem — the
        Markov cousin of the <A href="/probstats/lln-and-clt">law of large numbers</A>).
      </P>
      <P>
        <Strong>Worked example (by hand).</Strong> Solve <MathInline>{"\\pi P = \\pi"}</MathInline> for the regime
        chain. With <MathInline>{"\\pi = (\\pi_C, \\pi_T)"}</MathInline>, the balance equation for state C reads{" "}
        <MathInline>{"\\pi_C = 0.95\\,\\pi_C + 0.20\\,\\pi_T"}</MathInline>, i.e.{" "}
        <MathInline>{"0.05\\,\\pi_C = 0.20\\,\\pi_T"}</MathInline>. Probability out of calm must match probability
        into calm. With <MathInline>{"\\pi_C + \\pi_T = 1"}</MathInline>:
      </P>
      <Math>{"\\pi_C = \\frac{0.20}{0.20 + 0.05} = 0.8, \\qquad \\pi_T = 0.2."}</Math>
      <P>
        The market spends 80% of days calm in the long run, and the expected return time to turbulence is{" "}
        <MathInline>{"1/\\pi_T = 5"}</MathInline> days. The general two-state shortcut is worth memorising: with
        switch probabilities <MathInline>{"a"}</MathInline> (out of state 1) and <MathInline>{"b"}</MathInline> (out
        of state 2), <MathInline>{"\\pi = \\big(\\tfrac{b}{a+b}, \\tfrac{a}{a+b}\\big)"}</MathInline>.
      </P>
      <Callout kind="tip" title="Proof — detailed balance implies stationarity">
        <P>
          A distribution <MathInline>{"\\pi"}</MathInline> satisfies <Strong>detailed balance</Strong> if{" "}
          <MathInline>{"\\pi_i p_{ij} = \\pi_j p_{ji}"}</MathInline> for every pair — probability flows between each
          pair of states in equal and opposite amounts. Summing over <MathInline>{"i"}</MathInline>:
        </P>
        <Math>{"\\sum_i \\pi_i p_{ij} = \\sum_i \\pi_j p_{ji} = \\pi_j \\sum_i p_{ji} = \\pi_j,"}</Math>
        <P>
          which is exactly <MathInline>{"\\pi P = \\pi"}</MathInline>. Detailed balance is <em>stronger</em> than
          stationarity (it makes the chain look statistically identical run backwards — <em>reversible</em>), but it
          is much easier to solve: pairwise equations instead of a global linear system. Every two-state chain is
          reversible — check ours: <MathInline>{"\\pi_C p_{CT} = 0.8 \\times 0.05 = 0.04 = 0.2 \\times 0.20 = \\pi_T p_{TC}"}</MathInline>.
          This is also the design principle behind MCMC samplers: build <MathInline>{"P"}</MathInline> to satisfy
          detailed balance with respect to the distribution you want to sample.
        </P>
      </Callout>
      <ChartFigure
        name="ps/markov_convergence"
        alt="Rows of the n-step transition matrix of a two-state chain converging geometrically to the stationary distribution from different starting states"
        caption="Convergence to stationarity: the probability of being turbulent after n days, started calm versus started turbulent. Both curves converge geometrically to pi_T = 0.2 at rate |lambda_2| = 0.75 per step — the second eigenvalue of P sets the mixing speed, and the starting state is forgotten."
      />
      <P>
        The <em>speed</em> of convergence is geometric, governed by the second-largest eigenvalue modulus of{" "}
        <MathInline>{"P"}</MathInline> (here <MathInline>{"\\lambda_2 = 0.95 + 0.80 - 1 = 0.75"}</MathInline>):
        distance to stationarity shrinks by a factor <MathInline>{"|\\lambda_2|"}</MathInline> per step. Slow mixing
        (eigenvalue near 1) means persistent regimes — the statistical reason regime filters lag turns.
      </P>
      <Callout kind="note" title="Quant lens — regimes, persistence, and why sample averages mislead">
        Markov-chain persistence is the simplest model of volatility clustering: conditional on today being
        turbulent, tomorrow is turbulent with 0.80, not the unconditional 0.2. Two consequences for practice. First,
        unconditional statistics (average vol, average correlation) blend regimes and describe <em>no</em> actual
        market day — condition on state, as in <A href="/tutorials/regime-detection">regime detection</A>. Second,
        persistence slashes the effective sample size of a backtest: 1,000 daily observations of a slowly mixing
        chain carry far fewer independent data points than 1,000 coin flips, exactly the autocorrelation penalty
        derived in <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>.
      </Callout>
      <CodeBlock
        filename="markov_sim.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
P = np.array([[0.95, 0.05],
              [0.20, 0.80]])          # states: 0 = calm, 1 = turbulent

# --- 1) long-run occupation matches pi = (0.8, 0.2) ---------------------
n, x = 200_000, 0
visits = np.zeros(2)
for _ in range(n):
    visits[x] += 1
    x = rng.choice(2, p=P[x])
print(visits / n)                     # ~ [0.800, 0.200]

# eigenvector check: left eigenvector of P for eigenvalue 1
w, V = np.linalg.eig(P.T)
pi = np.real(V[:, np.argmax(w)]); pi /= pi.sum()
print(pi)                             # [0.8, 0.2]

# --- 2) first-step analysis check: expected fair flips to see HH = 6 ----
def flips_to_HH():
    prev, t = None, 0
    while True:
        c = rng.integers(2); t += 1   # 1 = heads
        if prev == 1 and c == 1:
            return t
        prev = c
print(np.mean([flips_to_HH() for _ in range(200_000)]))  # ~ 6.0`}
      />

      <H2>First-step analysis: the essential tool</H2>
      <P>
        Almost every Markov problem — hitting probabilities, expected durations, win probabilities from a
        score — yields to one move: <Strong>condition on the first step</Strong>. Let{" "}
        <MathInline>{"A \\subset S"}</MathInline> be a target set. Define the hitting probability{" "}
        <MathInline>{"h_i = \\mathbb{P}_i(\\text{hit } A)"}</MathInline> and the expected hitting time{" "}
        <MathInline>{"k_i = \\mathbb{E}_i[\\text{steps to reach } A]"}</MathInline>. Conditioning on{" "}
        <MathInline>{"X_1"}</MathInline> and using the Markov property to restart the chain gives linear systems:
      </P>
      <Math>{"h_i = \\sum_j p_{ij}\\, h_j \\;\\; (i \\notin A), \\qquad h_i = 1 \\;\\; (i \\in A);"}</Math>
      <Math>{"k_i = 1 + \\sum_j p_{ij}\\, k_j \\;\\; (i \\notin A), \\qquad k_i = 0 \\;\\; (i \\in A)."}</Math>
      <P>
        Read the second system aloud and it is obvious: <em>one step happens no matter what, plus wherever you land,
        you face the same problem from the new state.</em> The boundary conditions do the rest. (When several
        solutions exist — possible on infinite spaces — the hitting probabilities are the <em>minimal</em>{" "}
        non-negative solution.)
      </P>
      <P>
        <Strong>Worked example 1 — hitting probability.</Strong> A fair gambler starts with 1 unit and quits at 0
        (broke) or 3 (target); each round is <MathInline>{"\\pm 1"}</MathInline> with probability{" "}
        <MathInline>{"1/2"}</MathInline>. Let <MathInline>{"h_i"}</MathInline> be the probability of reaching 3 from{" "}
        <MathInline>{"i"}</MathInline>. Boundaries <MathInline>{"h_0 = 0"}</MathInline>,{" "}
        <MathInline>{"h_3 = 1"}</MathInline>; interior:
      </P>
      <Math>{"h_1 = \\tfrac12 h_0 + \\tfrac12 h_2, \\qquad h_2 = \\tfrac12 h_1 + \\tfrac12 h_3."}</Math>
      <P>
        Substituting: <MathInline>{"h_1 = \\tfrac12(\\tfrac12 h_1 + \\tfrac12) = \\tfrac14 h_1 + \\tfrac14"}</MathInline>,
        so <MathInline>{"h_1 = 1/3"}</MathInline> and <MathInline>{"h_2 = 2/3"}</MathInline> — in general{" "}
        <MathInline>{"h_i = i/N"}</MathInline> for a fair game, linear in wealth. The full gambler&rsquo;s-ruin
        treatment, including the biased case and expected duration via optional stopping, is in{" "}
        <A href="/probstats/martingales-and-stopping">martingales &amp; optional stopping</A> — first-step analysis
        and martingale arguments are two roads to the same linear systems.
      </P>
      <P>
        <Strong>Worked example 2 — expected hitting time.</Strong> Expected rolls of a fair die to see{" "}
        <em>two consecutive sixes</em>. States: <MathInline>{"S"}</MathInline> (no progress) and{" "}
        <MathInline>{"F"}</MathInline> (last roll was a six). Let <MathInline>{"x_S, x_F"}</MathInline> be expected
        remaining rolls:
      </P>
      <Math>{"x_S = 1 + \\tfrac{5}{6} x_S + \\tfrac{1}{6} x_F, \\qquad x_F = 1 + \\tfrac{5}{6} x_S + \\tfrac{1}{6} \\cdot 0."}</Math>
      <P>
        The first equation gives <MathInline>{"x_S = 6 + x_F"}</MathInline>; substituting the second,{" "}
        <MathInline>{"x_S = 7 + \\tfrac{5}{6} x_S"}</MathInline>, so{" "}
        <MathInline>{"x_S = 42"}</MathInline>. Six rolls to get one six, but 42 to get two in a row — failure late in
        the pattern throws you all the way back to the start, and that resetting is expensive. This asymmetry is the
        heart of Problem 1 below.
      </P>
      <ChartFigure
        name="ps/hitting_times"
        alt="Bar chart of expected hitting times from each state of a small chain, computed from the first-step linear system and matched by simulation"
        caption="Expected hitting times solve a linear system: one step plus the expectation from wherever you land. The bars show the exact solution of the first-step equations; the dots are seeded simulation averages. Patterns that reset on failure (like HH, or double sixes) have much longer waits than their probability alone suggests."
      />

      <H2>Absorbing chains and the fundamental matrix</H2>
      <P>
        First-step analysis scales to any number of states by matrix algebra. Order states with the transient ones
        first and write the transition matrix in canonical block form:
      </P>
      <Math>{"P = \\begin{pmatrix} Q & R \\\\ 0 & I \\end{pmatrix},"}</Math>
      <P>
        where <MathInline>{"Q"}</MathInline> maps transient to transient and <MathInline>{"R"}</MathInline> transient
        to absorbing. The <Strong>fundamental matrix</Strong> is{" "}
        <MathInline>{"N = (I - Q)^{-1} = I + Q + Q^2 + \\cdots"}</MathInline>: entry{" "}
        <MathInline>{"N_{ij}"}</MathInline> is the expected number of visits to transient state{" "}
        <MathInline>{"j"}</MathInline> starting from <MathInline>{"i"}</MathInline> (each power of{" "}
        <MathInline>{"Q"}</MathInline> counts visits at one time step). Then expected absorption times and absorption
        probabilities come out in one line each:
      </P>
      <Math>{"t = N\\mathbf{1} \\qquad (\\text{expected steps to absorption}), \\qquad B = NR \\qquad (B_{ik} = \\mathbb{P}_i(\\text{absorbed in } k))."}</Math>
      <P>
        <Strong>Worked example (by hand).</Strong> The gambler&rsquo;s chain on{" "}
        <MathInline>{"\\{0,1,2,3\\}"}</MathInline> has transient states <MathInline>{"\\{1,2\\}"}</MathInline> with
      </P>
      <Math>{"Q = \\begin{pmatrix} 0 & \\tfrac12 \\\\ \\tfrac12 & 0 \\end{pmatrix}, \\quad N = (I-Q)^{-1} = \\tfrac{1}{1 - \\tfrac14}\\begin{pmatrix} 1 & \\tfrac12 \\\\ \\tfrac12 & 1 \\end{pmatrix} = \\begin{pmatrix} \\tfrac43 & \\tfrac23 \\\\ \\tfrac23 & \\tfrac43 \\end{pmatrix}."}</Math>
      <P>
        So <MathInline>{"t = N\\mathbf{1} = (2, 2)^\\top"}</MathInline> — two expected rounds from either interior
        state (matching the general fair-game formula <MathInline>{"i(N-i) = 1 \\times 2"}</MathInline>) — and{" "}
        <MathInline>{"B = NR"}</MathInline> reproduces <MathInline>{"h_1 = 1/3, h_2 = 2/3"}</MathInline> from the
        previous section. One matrix inverse answers every hitting question about the chain at once.
      </P>

      <H2>Practice problems</H2>
      <Callout kind="note" title="Problem 1 — Expected flips: HH versus HT">
        <P>
          A fair coin is flipped until the pattern HH first appears; separately, until HT first appears. Find both
          expected waiting times and explain why they differ.
        </P>
        <P>
          <Strong>Solution.</Strong> <em>HH.</em> Track progress with states <MathInline>{"S_0"}</MathInline> (no
          useful history) and <MathInline>{"S_H"}</MathInline> (last flip H, no HH yet). First-step equations for the
          expected remaining flips <MathInline>{"x_0, x_H"}</MathInline>:
        </P>
        <Math>{"x_0 = 1 + \\tfrac12 x_H + \\tfrac12 x_0, \\qquad x_H = 1 + \\tfrac12 \\cdot 0 + \\tfrac12 x_0."}</Math>
        <P>
          From the first, <MathInline>{"x_0 = 2 + x_H"}</MathInline>. Substitute the second:{" "}
          <MathInline>{"x_0 = 3 + \\tfrac12 x_0"}</MathInline>, hence{" "}
          <Strong><MathInline>{"x_0 = 6"}</MathInline></Strong> (and <MathInline>{"x_H = 4"}</MathInline>).
        </P>
        <P>
          <em>HT.</em> Same states, but now from <MathInline>{"S_H"}</MathInline> a head is <em>not</em> a setback —
          it leaves you still holding a head:
        </P>
        <Math>{"y_0 = 1 + \\tfrac12 y_H + \\tfrac12 y_0, \\qquad y_H = 1 + \\tfrac12 \\cdot 0 + \\tfrac12 y_H."}</Math>
        <P>
          The second equation solves alone: <MathInline>{"y_H = 2"}</MathInline>; then{" "}
          <MathInline>{"y_0 = 2 + y_H = "}</MathInline> <Strong><MathInline>{"4"}</MathInline></Strong>.
        </P>
        <P>
          <Strong>Why they differ.</Strong> Both patterns occur with the same probability{" "}
          <MathInline>{"1/4"}</MathInline> in any two given flips, but the <em>failure geometry</em> differs. Waiting
          for HH, a tail after a head destroys all progress — back to <MathInline>{"S_0"}</MathInline>. Waiting for
          HT, once you hold a head you can never lose it: extra heads keep you at{" "}
          <MathInline>{"S_H"}</MathInline>, and the first tail finishes. Equivalently, HH can overlap with itself
          (occurrences can share a flip), which forces occurrences to clump and stretches the mean gap between them;
          the general statement is the pattern-overlap (Conway leading-number) correction, and the elegant martingale
          proof of it is the ABRACADABRA argument in{" "}
          <A href="/probstats/martingales-and-stopping">martingales &amp; optional stopping</A>. A classic
          follow-up: &ldquo;so which pattern appears <em>first</em> more often?&rdquo; — for HH vs HT it is a tie
          by symmetry of the first two outcomes, which is a different question than the mean wait.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — Frog on three lily pads">
        <P>
          A frog sits on one of three lily pads arranged in a triangle. Each minute it jumps to one of the other two
          pads uniformly at random. What is the expected time until it first returns to its starting pad?
        </P>
        <P>
          <Strong>Solution.</Strong> Slick route: the chain is irreducible on 3 states and symmetric, so the
          stationary distribution is uniform, <MathInline>{"\\pi_i = 1/3"}</MathInline>. By the return-time theorem,{" "}
          <MathInline>{"\\mathbb{E}_i[\\text{return time}] = 1/\\pi_i = 3"}</MathInline>. Systematic route
          (first-step): from either non-start pad, let <MathInline>{"h"}</MathInline> be the expected time to reach
          the start; by symmetry both non-start pads share it:{" "}
          <MathInline>{"h = 1 + \\tfrac12 \\cdot 0 + \\tfrac12 h"}</MathInline>, so{" "}
          <MathInline>{"h = 2"}</MathInline>, and the return time is{" "}
          <MathInline>{"1 + h = 3"}</MathInline>. The <MathInline>{"1/\\pi"}</MathInline> shortcut is worth
          volunteering: it dispatches every &ldquo;expected return time on a symmetric graph&rdquo; variant (a knight
          on a chessboard corner is the famous one — return time <MathInline>{"= \\text{total degree}/\\text{corner degree} = 336/2 = 168"}</MathInline>,
          since the random walk on a graph has <MathInline>{"\\pi_v \\propto \\deg v"}</MathInline> by detailed
          balance).
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — Rat in a maze (three doors)">
        <P>
          A rat is in a chamber with three doors, chosen uniformly at random each attempt. Door 1 leads outside after
          a 2-minute tunnel. Door 2 returns it to the chamber after 3 minutes; door 3 returns it after 5 minutes.
          Expected time to get out?
        </P>
        <P>
          <Strong>Solution.</Strong> Let <MathInline>{"T"}</MathInline> be the escape time and condition on the first
          choice; by the Markov property the rat restarts fresh after a returning tunnel (it learns nothing):
        </P>
        <Math>{"\\mathbb{E}[T] = \\tfrac13(2) + \\tfrac13\\big(3 + \\mathbb{E}[T]\\big) + \\tfrac13\\big(5 + \\mathbb{E}[T]\\big) = \\tfrac{10}{3} + \\tfrac23 \\mathbb{E}[T],"}</Math>
        <P>
          so <MathInline>{"\\tfrac13 \\mathbb{E}[T] = \\tfrac{10}{3}"}</MathInline> and{" "}
          <Strong><MathInline>{"\\mathbb{E}[T] = 10"}</MathInline></Strong> minutes. Sanity check via a renewal view:
          each attempt costs on average <MathInline>{"(2+3+5)/3 = 10/3"}</MathInline> minutes and succeeds with
          probability <MathInline>{"1/3"}</MathInline>, so the expected number of attempts is 3 and{" "}
          <MathInline>{"3 \\times 10/3 = 10"}</MathInline>. The trap variant gives the rat memory (it never repeats a
          door); then the conditioning changes and the answer drops — always ask whether the process resets.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — Tennis from deuce">
        <P>
          From deuce, a server wins each point independently with probability <MathInline>{"p"}</MathInline>. A player
          must lead by two points to take the game. What is the probability the server wins from deuce, and the value
          for <MathInline>{"p = 0.6"}</MathInline>?
        </P>
        <P>
          <Strong>Solution.</Strong> States: deuce <MathInline>{"D"}</MathInline>, advantage-server{" "}
          <MathInline>{"A"}</MathInline>, advantage-receiver <MathInline>{"B"}</MathInline>. With{" "}
          <MathInline>{"q = 1-p"}</MathInline> and <MathInline>{"w"}</MathInline> the win probability from deuce:
        </P>
        <Math>{"w = p\\,w_A + q\\,w_B, \\qquad w_A = p + q\\,w, \\qquad w_B = p\\,w."}</Math>
        <Math>{"w = p(p + qw) + q(pw) = p^2 + 2pq\\,w \\;\\Longrightarrow\\; w = \\frac{p^2}{1 - 2pq} = \\frac{p^2}{p^2 + q^2}."}</Math>
        <P>
          The slick reading: play points in <em>pairs</em>. A pair is decisive only if it splits{" "}
          <MathInline>{"pp"}</MathInline> or <MathInline>{"qq"}</MathInline>; conditional on a decisive pair, the
          server wins with probability <MathInline>{"p^2/(p^2+q^2)"}</MathInline>, and indecisive pairs (probability{" "}
          <MathInline>{"2pq"}</MathInline>) return to deuce — memorylessness makes them irrelevant. For{" "}
          <MathInline>{"p = 0.6"}</MathInline>: <MathInline>{"w = 0.36/(0.36+0.16) = 9/13 \\approx 0.692"}</MathInline> —
          a 60% point edge compounds to a 69% game edge from deuce. Expected number of points from deuce is{" "}
          <MathInline>{"2/(p^2+q^2) = 2/0.52 \\approx 3.85"}</MathInline> (geometric number of pairs times two).
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — Drunk on a cliff">
        <P>
          A drunk stands one step from a cliff edge. Each second he steps toward the edge with probability{" "}
          <MathInline>{"1/3"}</MathInline> and away with probability <MathInline>{"2/3"}</MathInline>. What is the
          probability he eventually falls off?
        </P>
        <P>
          <Strong>Solution.</Strong> Let <MathInline>{"q_k"}</MathInline> be the probability of ever reaching the
          edge from <MathInline>{"k"}</MathInline> steps away. Homogeneity plus the strong Markov property give the
          multiplicative structure <MathInline>{"q_k = q_1^k"}</MathInline>: to fall from distance 2 you must first
          reach distance 1, then fall from there, and the two stages are independent replicas. First-step analysis at{" "}
          <MathInline>{"k=1"}</MathInline>:
        </P>
        <Math>{"q_1 = \\tfrac13 + \\tfrac23\\, q_2 = \\tfrac13 + \\tfrac23\\, q_1^2 \\;\\Longrightarrow\\; 2q_1^2 - 3q_1 + 1 = 0 \\;\\Longrightarrow\\; q_1 \\in \\{\\tfrac12, 1\\}."}</Math>
        <P>
          Hitting probabilities are the <em>minimal</em> non-negative solution, so{" "}
          <Strong><MathInline>{"q_1 = 1/2"}</MathInline></Strong>. In general, stepping toward doom with probability{" "}
          <MathInline>{"p < 1/2"}</MathInline> gives <MathInline>{"q_1 = p/(1-p)"}</MathInline>; at{" "}
          <MathInline>{"p = 1/2"}</MathInline> the answer jumps to 1 — the fair walk is recurrent (see{" "}
          <A href="/probstats/random-walks-and-brownian-motion">random walks</A>), so even a fair game against a
          barrier is eventually fatal. That discontinuity at <MathInline>{"p = 1/2"}</MathInline> is the point
          worth dwelling on.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 6 — Weather chain">
        <P>
          If it rains today it rains tomorrow with probability 0.7; if it is sunny it rains tomorrow with probability
          0.4. (a) Given rain today, the probability of rain the day after tomorrow? (b) The long-run fraction of
          rainy days?
        </P>
        <P>
          <Strong>Solution.</Strong> (a) Chapman&ndash;Kolmogorov, summing over tomorrow:{" "}
          <MathInline>{"p^{(2)}_{RR} = 0.7 \\times 0.7 + 0.3 \\times 0.4 = 0.49 + 0.12 = 0.61"}</MathInline>.
          (b) Balance flow between states: <MathInline>{"\\pi_R \\times 0.3 = \\pi_S \\times 0.4"}</MathInline>, so{" "}
          <MathInline>{"\\pi_R = 0.4/(0.4+0.3) = 4/7 \\approx 0.571"}</MathInline>. Note the two-step answer 0.61 is
          already drifting from 0.7 toward the stationary 0.571 at geometric rate{" "}
          <MathInline>{"\\lambda_2 = 0.7 - 0.4 = 0.3"}</MathInline> per day: after <MathInline>{"n"}</MathInline>{" "}
          days, <MathInline>{"p^{(n)}_{RR} = \\tfrac47 + \\tfrac37 (0.3)^n"}</MathInline> — a closed form worth
          quoting to close the question.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> the drunk near a cliff was a preview; the next chapter gives gambler&rsquo;s ruin its
        own full treatment — solved three ways, by difference equations, martingales, and symmetry — and follows the
        consequences all the way to risk of ruin.{" "}
        <A href="/probstats/gamblers-ruin-and-fair-games">Gambler&rsquo;s ruin &amp; fair games</A>.
      </P>
    </>
  );
}
