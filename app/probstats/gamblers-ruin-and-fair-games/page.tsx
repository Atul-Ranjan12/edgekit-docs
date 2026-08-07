import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Gambler's ruin & fair games" };

export default function Page() {
  return (
    <>
      <H1>Gambler&rsquo;s ruin &amp; fair games</H1>
      <Lead>
        A gambler with a finite bankroll bets one unit at a time against a target: what is the chance of reaching it
        before going broke, and how long does the game last? This is the oldest problem in probability with a modern
        pulse — the exact mathematics of drawdown limits, prop-firm rules, and bet sizing. This chapter solves it
        three independent ways — first-step analysis, martingales, pure symmetry — because each method generalises in
        a different direction, then extracts the consequences: a fair game against a deep pocket is a losing game,
        ruin probability is <em>exponentially</em> sensitive to edge, and when the odds are against you the correct
        play is to bet big, not small.
      </Lead>

      <Callout kind="tip" title="Intuition — a linear resource against an exponential penalty">
        <P>
          Hold two pictures. In a <em>fair</em> game, expected bankroll is conserved, so the probabilities of the two
          endings split in proportion to the distances: starting at <MathInline>{"k"}</MathInline> out of{" "}
          <MathInline>{"N"}</MathInline>, you reach the target with probability exactly{" "}
          <MathInline>{"k/N"}</MathInline> — a straight line in <MathInline>{"k"}</MathInline>. In a{" "}
          <em>biased</em> game, every unit of distance gets taxed by the same factor{" "}
          <MathInline>{"q/p"}</MathInline>, and taxes on distance compound: the relevant quantity is{" "}
          <MathInline>{"(q/p)^k"}</MathInline>, an <em>exponential</em> in the bankroll. Linear resource, exponential
          penalty — that mismatch is why a 1&ndash;2% edge deficit, invisible in any single round, is catastrophic
          over a campaign, and why everything in this chapter reduces to controlling the exponent.
        </P>
      </Callout>

      <H2>The setup and the two questions</H2>
      <P>
        You start with a bankroll of <MathInline>{"k"}</MathInline> units and play repeated one-unit bets: each round
        you win <MathInline>{"+1"}</MathInline> with probability <MathInline>{"p"}</MathInline> and lose{" "}
        <MathInline>{"-1"}</MathInline> with probability <MathInline>{"q = 1 - p"}</MathInline>, rounds independent.
        The game stops when the bankroll first hits <MathInline>{"0"}</MathInline> (<Strong>ruin</Strong>) or a
        target <MathInline>{"N > k"}</MathInline> (<Strong>success</Strong>). In the language of{" "}
        <A href="/probstats/markov-chains">Markov chains</A> this is a birth&ndash;death chain on{" "}
        <MathInline>{"\\{0, 1, \\dots, N\\}"}</MathInline> with two absorbing states, and absorption is certain. Two
        questions carry everything:
      </P>
      <Ul>
        <Li>
          <Strong>Where does it end?</Strong>{" "}
          <MathInline>{"P_k = \\mathbb{P}(\\text{hit } N \\text{ before } 0 \\mid \\text{start at } k)"}</MathInline>.
        </Li>
        <Li>
          <Strong>How long does it take?</Strong> <MathInline>{"\\mathbb{E}[T_k]"}</MathInline>, the expected number
          of rounds until absorption.
        </Li>
      </Ul>
      <P>
        The problem made a cameo in{" "}
        <A href="/probstats/martingales-and-stopping">martingales &amp; optional stopping</A>; here it gets the
        dedicated treatment, solved three ways on purpose — the same answer from a difference equation, a stopped
        martingale, and a conservation law is how you <em>know</em> the answer.
      </P>

      <H2>Method 1 — first-step analysis</H2>
      <P>
        Condition on the first bet, exactly as in the{" "}
        <A href="/probstats/markov-chains">first-step analysis of Markov chains</A>. From state{" "}
        <MathInline>{"k"}</MathInline> you move to <MathInline>{"k+1"}</MathInline> with probability{" "}
        <MathInline>{"p"}</MathInline> or <MathInline>{"k-1"}</MathInline> with probability{" "}
        <MathInline>{"q"}</MathInline>, and the memoryless structure restarts the problem from the new state:
      </P>
      <Math>{"P_k = p\\,P_{k+1} + q\\,P_{k-1}, \\qquad 1 \\le k \\le N-1, \\qquad P_0 = 0, \\quad P_N = 1."}</Math>
      <Callout kind="tip" title="Proof — solving the difference equation by telescoping">
        <P>
          Since <MathInline>{"p + q = 1"}</MathInline>, rewrite the left side as{" "}
          <MathInline>{"(p+q)P_k"}</MathInline> and regroup:
        </P>
        <Math>{"p\\,(P_{k+1} - P_k) = q\\,(P_k - P_{k-1}) \\quad\\Longrightarrow\\quad d_k = \\Big(\\frac{q}{p}\\Big) d_{k-1}, \\qquad d_k := P_{k+1} - P_k."}</Math>
        <P>
          The successive differences form a geometric sequence, <MathInline>{"d_k = r^k d_0"}</MathInline> with{" "}
          <MathInline>{"r = q/p"}</MathInline> (equivalently: the characteristic equation{" "}
          <MathInline>{"p x^2 - x + q = 0"}</MathInline> has roots <MathInline>{"1"}</MathInline> and{" "}
          <MathInline>{"q/p"}</MathInline>, so the general solution is{" "}
          <MathInline>{"A + B\\,r^k"}</MathInline>). Telescope from <MathInline>{"P_0 = 0"}</MathInline>:
        </P>
        <Math>{"P_k = \\sum_{j=0}^{k-1} d_j = d_0\\,(1 + r + \\cdots + r^{k-1}) = d_0\\,\\frac{r^k - 1}{r - 1} \\quad (r \\ne 1)."}</Math>
        <P>
          The other boundary <MathInline>{"P_N = 1"}</MathInline> fixes{" "}
          <MathInline>{"d_0 = (r-1)/(r^N - 1)"}</MathInline>, giving the biased-game answer; when{" "}
          <MathInline>{"r = 1"}</MathInline> (fair game) the differences are all equal, so{" "}
          <MathInline>{"P_k = k\\,d_0"}</MathInline> and <MathInline>{"P_N = 1"}</MathInline> forces{" "}
          <MathInline>{"d_0 = 1/N"}</MathInline>. <span>&#9632;</span>
        </P>
      </Callout>
      <Math>{"P_k = \\begin{cases} \\dfrac{k}{N}, & p = \\tfrac12, \\\\[2ex] \\dfrac{1 - (q/p)^k}{1 - (q/p)^N}, & p \\ne \\tfrac12. \\end{cases}"}</Math>
      <P>
        Sanity checks: as <MathInline>{"p \\to \\tfrac12"}</MathInline> the biased formula collapses to{" "}
        <MathInline>{"k/N"}</MathInline> (all differences become equal) — the fair case is the limit, not a separate
        universe — and your opponent&rsquo;s success probability (start{" "}
        <MathInline>{"N-k"}</MathInline>, win-probability <MathInline>{"q"}</MathInline>) plus yours sums to 1:
        absorption is certain, nobody plays forever.
      </P>

      <H2>Method 2 — martingales: two-line answers</H2>
      <P>
        With the optional stopping theorem in hand from{" "}
        <A href="/probstats/martingales-and-stopping">martingales &amp; optional stopping</A>, both cases collapse to
        one substitution each. Let <MathInline>{"S_n"}</MathInline> be the bankroll and{" "}
        <MathInline>{"\\tau"}</MathInline> the absorption time; the stopped process is bounded in{" "}
        <MathInline>{"[0, N]"}</MathInline> with <MathInline>{"\\mathbb{E}[\\tau] < \\infty"}</MathInline>, so
        stopping is legal throughout.
      </P>
      <Ul>
        <Li>
          <Strong>Fair case.</Strong> <MathInline>{"S_n"}</MathInline> is itself a martingale, so{" "}
          <MathInline>{"\\mathbb{E}[S_\\tau] = k"}</MathInline>. But{" "}
          <MathInline>{"S_\\tau \\in \\{0, N\\}"}</MathInline>, so{" "}
          <MathInline>{"N P_k = k"}</MathInline>, i.e. <MathInline>{"P_k = k/N"}</MathInline>.
        </Li>
        <Li>
          <Strong>Biased case.</Strong> <MathInline>{"(q/p)^{S_n}"}</MathInline> is the exponential martingale (the
          MGF-killing choice <MathInline>{"e^\\theta = q/p"}</MathInline>), so{" "}
          <MathInline>{"\\mathbb{E}[r^{S_\\tau}] = r^k"}</MathInline> with{" "}
          <MathInline>{"r = q/p"}</MathInline>:{" "}
          <MathInline>{"P_k\\,r^N + (1 - P_k) = r^k"}</MathInline>, which rearranges to{" "}
          <MathInline>{"P_k = (1 - r^k)/(1 - r^N)"}</MathInline>.
        </Li>
      </Ul>
      <P>
        Same answers, a tenth of the work. First-step analysis needs no theory and survives state-dependent
        transition probabilities; the martingale route needs machinery but transfers verbatim to continuous time,
        pricing barrier-hitting for Brownian motion in the same two lines (
        <A href="/probstats/random-walks-and-brownian-motion">random walks &amp; Brownian motion</A>).
      </P>

      <H2>Method 3 — symmetry: no free lunch in a fair game</H2>
      <P>
        The fair case needs no computation at all. A fair bet conserves expected wealth; a sequence of fair bets,
        stopped by any rule that cannot see the future, still conserves it. Your expected final bankroll therefore
        equals your starting bankroll. But the final bankroll is either <MathInline>{"0"}</MathInline> or{" "}
        <MathInline>{"N"}</MathInline> — nothing in between survives — so
      </P>
      <Math>{"P_k \\cdot N + (1 - P_k) \\cdot 0 = k \\quad\\Longrightarrow\\quad P_k = \\frac{k}{N}."}</Math>
      <P>
        Read it as a <Strong>no-free-lunch statement</Strong>: in a fair game, the probability of multiplying your
        stake by <MathInline>{"N/k"}</MathInline> is exactly <MathInline>{"k/N"}</MathInline> — probability times
        payoff multiple equals one, always. No bet-sizing pattern, stopping rule, or streak-reading system moves it,
        because any adapted scheme keeps wealth a martingale. Every claimed system for beating a fair game hides an
        assumption of infinite credit somewhere — dissected as the doubling-system counterexample in{" "}
        <A href="/probstats/martingales-and-stopping">the martingale chapter</A>.
      </P>

      <H2>How long does the game last?</H2>
      <P>
        First-step analysis answers the duration question with the same move: condition on round one, which costs one
        round and restarts the clock from the new state.
      </P>
      <Math>{"\\mathbb{E}[T_k] = 1 + p\\,\\mathbb{E}[T_{k+1}] + q\\,\\mathbb{E}[T_{k-1}], \\qquad \\mathbb{E}[T_0] = \\mathbb{E}[T_N] = 0."}</Math>
      <Callout kind="tip" title="Proof — the fair-case duration is k(N − k)">
        <P>
          With <MathInline>{"p = q = \\tfrac12"}</MathInline> the recursion says the second difference of{" "}
          <MathInline>{"\\mathbb{E}[T_k]"}</MathInline> is constant:{" "}
          <MathInline>{"\\mathbb{E}[T_{k+1}] - 2\\mathbb{E}[T_k] + \\mathbb{E}[T_{k-1}] = -2"}</MathInline>. A
          particular solution is <MathInline>{"-k^2"}</MathInline>; the homogeneous solutions are{" "}
          <MathInline>{"a + bk"}</MathInline>; so{" "}
          <MathInline>{"\\mathbb{E}[T_k] = -k^2 + a + bk"}</MathInline>. The boundaries{" "}
          <MathInline>{"\\mathbb{E}[T_0] = 0"}</MathInline> and{" "}
          <MathInline>{"\\mathbb{E}[T_N] = 0"}</MathInline> force <MathInline>{"a = 0"}</MathInline>,{" "}
          <MathInline>{"b = N"}</MathInline>:
        </P>
        <Math>{"\\mathbb{E}[T_k] = k\\,(N - k). \\quad \\blacksquare"}</Math>
        <P>
          The martingale route lands the same place in one line — stop{" "}
          <MathInline>{"S_n^2 - n"}</MathInline>; Wald&rsquo;s second identity is the same fact under another name.
          For the biased game, stop the drift-compensated walk <MathInline>{"S_n - n(p - q)"}</MathInline> instead:{" "}
          <MathInline>{"\\mathbb{E}[T_k] = \\big(N P_k - k\\big)/(p - q)"}</MathInline>.
        </P>
      </Callout>
      <P>
        The size of the fair-case answer is the striking part. Trying to double 50 into 100 by unit bets:{" "}
        <MathInline>{"\\mathbb{E}[T] = 50 \\times 50 = 2{,}500"}</MathInline> rounds. The product form{" "}
        <MathInline>{"k(N-k)"}</MathInline> says games starting near a barrier end fast while centred games last{" "}
        <em>quadratically</em> long — diffusion covers distance like <MathInline>{"\\sqrt{t}"}</MathInline>, so
        distance <MathInline>{"d"}</MathInline> costs time of order <MathInline>{"d^2"}</MathInline>. A fair game is
        not just unprofitable in expectation; it is a spectacular waste of time.
      </P>

      <H2>The infinitely rich opponent</H2>
      <P>
        Now let the opponent be a casino, a market, or anyone whose bankroll you cannot exhaust: send{" "}
        <MathInline>{"N \\to \\infty"}</MathInline> and ask for the probability of{" "}
        <em>escaping ruin forever</em>.
      </P>
      <Ul>
        <Li>
          <Strong>Fair game (<MathInline>{"p = \\tfrac12"}</MathInline>):</Strong>{" "}
          <MathInline>{"P_k = k/N \\to 0"}</MathInline>. Ruin is <em>certain</em>.
        </Li>
        <Li>
          <Strong>Unfavourable game (<MathInline>{"p < \\tfrac12"}</MathInline>):</Strong>{" "}
          <MathInline>{"r = q/p > 1"}</MathInline>, so{" "}
          <MathInline>{"P_k = (1 - r^k)/(1 - r^N) \\to 0"}</MathInline>. Ruin is certain, and faster.
        </Li>
        <Li>
          <Strong>Favourable game (<MathInline>{"p > \\tfrac12"}</MathInline>):</Strong>{" "}
          <MathInline>{"r < 1"}</MathInline>, so <MathInline>{"r^N \\to 0"}</MathInline> and{" "}
          <MathInline>{"\\mathbb{P}(\\text{never ruined}) = 1 - r^k = 1 - (q/p)^k"}</MathInline>. Ruin probability{" "}
          <MathInline>{"(q/p)^k"}</MathInline>, exponentially small in the bankroll.
        </Li>
      </Ul>
      <P>
        The first bullet deserves a pause, because it violates most people&rsquo;s intuition about the word
        &ldquo;fair.&rdquo; Round by round you are not being cheated; yet against a deep enough pocket you lose
        everything with probability 1. The mechanism: the fair walk is recurrent — it <em>will</em> visit 0
        eventually — and once your target is removed, the only absorbing state left is your ruin.{" "}
        <Strong>A fair game against an infinitely rich adversary is a losing game</Strong>; the casino does not even
        need its house edge to beat a patron who keeps playing — the edge just collects the inevitable sooner. On the
        favourable side: <MathInline>{"p = 0.55"}</MathInline> with <MathInline>{"k = 10"}</MathInline> gives ruin
        probability <MathInline>{"(9/11)^{10} \\approx 0.134"}</MathInline> — a genuine 10-point edge still loses
        everything 13.4% of the time when the bankroll is only ten bets deep.
      </P>

      <H2>Sensitivity to edge: why 1% is catastrophic</H2>
      <P>
        Fix <MathInline>{"k = 50"}</MathInline>, <MathInline>{"N = 100"}</MathInline> — a campaign to double a
        bankroll — and dial the win probability down by steps a single session could never detect:
      </P>
      <Math>{"\\mathbb{P}(\\text{ruin}) : \\quad p = 0.50 \\Rightarrow 50\\%, \\quad p = 0.49 \\Rightarrow 88.1\\%, \\quad p = 0.48 \\Rightarrow 98.2\\%, \\quad p = 0.45 \\Rightarrow 99.996\\%."}</Math>
      <P>
        A one-point deficit nearly doubles the ruin probability; two points make success a 1-in-56 shot; five points,
        1-in-23,000. The mechanism is the exponent: for <MathInline>{"p"}</MathInline> near{" "}
        <MathInline>{"\\tfrac12"}</MathInline>, <MathInline>{"\\ln(q/p) \\approx 2(q - p)"}</MathInline>, so
      </P>
      <Math>{"\\Big(\\frac{q}{p}\\Big)^{k} \\approx e^{\\,2(q-p)\\,k} \\qquad\\text{— the edge deficit is multiplied by the whole distance before being exponentiated.}"}</Math>
      <P>
        At <MathInline>{"p = 0.49"}</MathInline> the per-round tax is 2 cents on the dollar, but over{" "}
        <MathInline>{"k = 50"}</MathInline> units of distance the exponent is{" "}
        <MathInline>{"2 \\times 0.02 \\times 50 = 2"}</MathInline>, and <MathInline>{"e^2 \\approx 7.4"}</MathInline>{" "}
        already dominates the arithmetic. Edges do not add across a campaign; they compound.
      </P>
      <ChartFigure
        name="ps/ruin_curves"
        alt="Ruin probability as a function of starting bankroll k for win probabilities 0.50, 0.49, 0.48 and 0.45 with target 100, showing the fair-game straight line against biased curves collapsing toward certain ruin"
        caption="Ruin probability against starting bankroll k for a target of N = 100. The fair game is the straight line 1 − k/N; every biased curve bows toward certain ruin, and by p = 0.45 the curve hugs 100% until k is nearly the whole target. The gap between curves is governed by (q/p)^k ≈ e^{2(q−p)k} — ruin probability responds exponentially, not linearly, to the per-round edge."
      />
      <CodeBlock
        filename="ruin_check.py"
        code={`import numpy as np

rng = np.random.default_rng(21)

def theory(p, k, N):
    """Closed-form (ruin probability, expected duration)."""
    if p == 0.5:
        return 1 - k / N, k * (N - k)
    r = (1 - p) / p
    win = (1 - r**k) / (1 - r**N)
    return 1 - win, (N * win - k) / (2 * p - 1)

def simulate(p, k, N, reps=20_000):
    """Vectorised gambler's ruin: (ruin frequency, mean duration)."""
    s = np.full(reps, k)
    active = (s > 0) & (s < N)
    steps = 0
    while active.any():
        n = active.sum()
        s[active] += np.where(rng.random(n) < p, 1, -1)
        steps += n
        active = (s > 0) & (s < N)
    return (s == 0).mean(), steps / reps

k, N = 50, 100
print(f"{'p':>5} | {'ruin sim':>9} {'ruin theory':>12} | {'E[T] sim':>9} {'E[T] theory':>12}")
for p in (0.50, 0.49, 0.48, 0.45):
    r_sim, t_sim = simulate(p, k, N)
    r_th, t_th = theory(p, k, N)
    print(f"{p:>5.2f} | {r_sim:>9.4f} {r_th:>12.4f} | {t_sim:>9.1f} {t_th:>12.1f}")
# Expected: ruin 0.5000 / 0.8808 / 0.9821 / ~1.0000; fair-case duration 2,500.`}
      />

      <H2>Bold play vs timid play</H2>
      <P>
        Bet size is a free parameter the formulas price exactly: betting <MathInline>{"b"}</MathInline> units per
        round is the unit-bet problem with <MathInline>{"k/b"}</MathInline> and <MathInline>{"N/b"}</MathInline> —
        rescaling shrinks the exponent. The consequence is a rule most people find backwards:{" "}
        <Strong>when the game is unfavourable, bet big; when it is favourable, bet small.</Strong> Each round of a
        negative-edge game is another chance for the house to collect its tax; subdividing a campaign into many small
        bets maximises the number of collections, and bold play minimises them.
      </P>
      <Callout kind="tip" title="Worked example — turning 50 into 100 at p = 0.47">
        <P>
          Target: double a 50-unit bankroll at win probability{" "}
          <MathInline>{"p = 0.47"}</MathInline> (<MathInline>{"r = 53/47 \\approx 1.1277"}</MathInline>).
        </P>
        <Ul>
          <Li>
            <Strong>Timid — unit bets</Strong> (<MathInline>{"k = 50, N = 100"}</MathInline>):{" "}
            <MathInline>{"P = \\dfrac{1 - r^{50}}{1 - r^{100}} = \\dfrac{1 - 406}{1 - 165{,}000} \\approx 0.0025"}</MathInline>{" "}
            — a 0.25% chance.
          </Li>
          <Li>
            <Strong>Medium — 10-unit bets</Strong> (<MathInline>{"k = 5, N = 10"}</MathInline>):{" "}
            <MathInline>{"P = \\dfrac{1 - r^{5}}{1 - r^{10}} = \\dfrac{1 - 1.823}{1 - 3.325} \\approx 0.354"}</MathInline>{" "}
            — 35.4%.
          </Li>
          <Li>
            <Strong>Bold — one double-or-nothing bet</Strong> (<MathInline>{"k = 1, N = 2"}</MathInline>):{" "}
            <MathInline>{"P = \\dfrac{1 - r}{1 - r^2} = \\dfrac{1}{1 + r} = p = 0.47"}</MathInline> — 47%.
          </Li>
        </Ul>
        <P>
          Same game, same goal, and the win probability spans a factor of nearly 190 purely through stake size: the
          single maximal bet exposes the edge deficit exactly once, while grinding is maximally ruinous. Flip the
          edge and everything reverses — at <MathInline>{"p = 0.53"}</MathInline>, unit bets succeed{" "}
          <MathInline>{"\\approx 99.75\\%"}</MathInline> of the time while the bold bet wins only 53%: with an edge
          you want the LLN grinding <em>for</em> you, in many small installments (
          <A href="/probstats/lln-and-clt">LLN &amp; CLT</A>). In the exactly fair game size does not matter:{" "}
          <MathInline>{"P = k/N"}</MathInline> at every stake — bet size buys duration, never probability.
        </P>
      </Callout>

      <H2>Quant lens — risk of ruin for traders</H2>
      <P>
        Translate the board game into a trading account. Measure everything in <Strong>R-multiples</Strong> — one R
        is the amount risked per trade — with each trade winning <MathInline>{"+1R"}</MathInline> with probability{" "}
        <MathInline>{"p"}</MathInline> or losing <MathInline>{"-1R"}</MathInline> with probability{" "}
        <MathInline>{"q"}</MathInline>. A <Strong>drawdown limit</Strong> — yours, or one imposed by a{" "}
        <A href="/tutorials/prop-firm-capital">prop firm</A> — sits <MathInline>{"D"}</MathInline> percent below
        starting equity. The distance to ruin is then <MathInline>{"k = D / f"}</MathInline> units, where{" "}
        <MathInline>{"f"}</MathInline> is the fraction risked per trade, and the probability of ever breaching the
        limit while trading toward an open-ended upside is exactly the infinite-opponent formula:
      </P>
      <Math>{"\\mathbb{P}(\\text{breach}) = \\Big(\\frac{q}{p}\\Big)^{k} = \\Big(\\frac{q}{p}\\Big)^{D/f} \\qquad (p > \\tfrac12)."}</Math>
      <P>
        Every term is a lever. Risking <MathInline>{"f = 2\\%"}</MathInline> against a{" "}
        <MathInline>{"D = 10\\%"}</MathInline> limit gives <MathInline>{"k = 5"}</MathInline> — a prop trader is a
        gambler five bets from the rail, whatever the account&rsquo;s notional size. Halving the risk per trade
        doubles <MathInline>{"k"}</MathInline> and therefore <em>squares</em> the ruin probability: a 36.7% breach
        risk becomes 13.4% (Problem 5). That squaring law is the practical content of this chapter for{" "}
        <A href="/tutorials/position-sizing">position sizing</A>: size is not a linear dial on risk of ruin, it is an
        exponent. The growth-optimal resolution of the trade-off is the Kelly criterion, developed there too — full
        Kelly maximises expected log growth, and any fixed fraction of it buys exponentially better ruin protection
        at a linear cost in growth rate. And note which side of the table an edge puts you on: <em>you</em> are the
        house — small bets, long games, let the exponent work for you.
      </P>
      <Callout kind="warn" title="The formulas assume i.i.d. bets of fixed size">
        <P>
          Everything above is exact for independent, identically distributed bets with a constant stake — and real
          trading violates all three clauses. Serial correlation makes losing streaks longer than the i.i.d.
          arithmetic allows, effectively shrinking <MathInline>{"k"}</MathInline>; volatility clustering means
          &ldquo;1R&rdquo; is not constant precisely when it matters; fat-tailed fills can lose several R in one
          step, jumping <em>over</em> the barrier arithmetic entirely. Treat{" "}
          <MathInline>{"(q/p)^k"}</MathInline> as an optimistic floor on ruin risk, not an estimate — and test the
          dependence structure before trusting it, with the tools of{" "}
          <A href="/probstats/time-series-statistics">time-series statistics</A>.
        </P>
      </Callout>

      <H2>Practice problems</H2>
      <P>
        Five problems to test understanding — one workout per method or consequence, numbers carried to the end.
      </P>
      <Callout kind="note" title="Problem 1 — unequal stakes, fair game">
        <P>
          You have 10 units, your opponent has 15; you bet one unit per round on a fair coin until someone is broke.
          Find your probability of winning everything and the expected length of the game.
        </P>
        <P>
          <Strong>Solution.</Strong> Here <MathInline>{"k = 10"}</MathInline>,{" "}
          <MathInline>{"N = 10 + 15 = 25"}</MathInline>. By the conservation argument (Method 3), your win
          probability is your share of the total capital:{" "}
          <MathInline>{"P = k/N = 10/25 = 0.4"}</MathInline>; ruin probability <MathInline>{"0.6"}</MathInline>;
          duration <MathInline>{"\\mathbb{E}[T] = k(N-k) = 10 \\times 15 = 150"}</MathInline> rounds. Takeaway: in a
          fair game the capital split <em>is</em> the probability split — the richer player wins more often only
          because the poorer player&rsquo;s barrier is closer — and the duration is the product of the two distances,
          not their sum.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — the same game with a 1% edge deficit">
        <P>
          Same stakes — <MathInline>{"k = 10"}</MathInline>, <MathInline>{"N = 25"}</MathInline> — but now{" "}
          <MathInline>{"p = 0.49"}</MathInline>. Compute your success probability and compare it to the fair answer.
        </P>
        <P>
          <Strong>Solution.</Strong> <MathInline>{"r = q/p = 51/49 \\approx 1.0408"}</MathInline>, so{" "}
          <MathInline>{"r^{10} \\approx 1.492"}</MathInline>, <MathInline>{"r^{25} \\approx 2.719"}</MathInline>, and
        </P>
        <Math>{"P = \\frac{1 - r^{10}}{1 - r^{25}} = \\frac{1 - 1.492}{1 - 2.719} = \\frac{0.492}{1.719} \\approx 0.286."}</Math>
        <P>
          The fair game gave 40%; a one-point edge deficit strips more than a quarter of the winning chances (28.6%),
          while the expected duration barely moves:{" "}
          <MathInline>{"\\mathbb{E}[T] = (25 \\times 0.286 - 10)/(0.49 - 0.51) \\approx 142"}</MathInline> rounds
          against the fair 150. Takeaway: small bias barely changes how long you play but dramatically changes where
          you end up — drift acts on the destination, variance on the clock.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — deriving the fair-game clock">
        <P>
          Derive <MathInline>{"\\mathbb{E}[T_k] = k(N-k)"}</MathInline> for the fair game directly from the
          difference equation, and verify it at <MathInline>{"k = 50"}</MathInline>,{" "}
          <MathInline>{"N = 100"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> The recursion{" "}
          <MathInline>{"\\mathbb{E}[T_k] = 1 + \\tfrac12\\mathbb{E}[T_{k+1}] + \\tfrac12\\mathbb{E}[T_{k-1}]"}</MathInline>{" "}
          rearranges to a constant second difference{" "}
          <MathInline>{"\\Delta^2 \\mathbb{E}[T_k] = -2"}</MathInline> — the discrete analogue of{" "}
          <MathInline>{"u'' = -2"}</MathInline>. Integrate twice: <MathInline>{"-k^2"}</MathInline> plus the linear
          homogeneous family <MathInline>{"a + bk"}</MathInline>; the boundaries{" "}
          <MathInline>{"\\mathbb{E}[T_0] = \\mathbb{E}[T_N] = 0"}</MathInline> give{" "}
          <MathInline>{"a = 0, b = N"}</MathInline>, hence{" "}
          <MathInline>{"\\mathbb{E}[T_k] = k(N-k)"}</MathInline>; at <MathInline>{"k = 50"}</MathInline>,{" "}
          <MathInline>{"50 \\times 50 = 2{,}500"}</MathInline> rounds. Cross-check by stopping{" "}
          <MathInline>{"S_n^2 - n"}</MathInline>: <MathInline>{"\\mathbb{E}[T] = kN - k^2"}</MathInline> — same
          answer, two roads. Takeaway: absorbing-barrier durations solve a discrete Poisson equation; recognising the
          shape turns these from memorised formulas into thirty-second derivations.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — escaping an infinitely rich opponent">
        <P>
          You play an infinitely rich adversary with a real edge: <MathInline>{"p = 0.52"}</MathInline>, starting
          bankroll <MathInline>{"k = 20"}</MathInline>. What is the probability you are never ruined? What does the
          answer become at <MathInline>{"p = 0.50"}</MathInline>, and at <MathInline>{"k = 40"}</MathInline>?
        </P>
        <P>
          <Strong>Solution.</Strong> Escape probability <MathInline>{"1 - (q/p)^k"}</MathInline> with{" "}
          <MathInline>{"q/p = 48/52 = 12/13"}</MathInline>:{" "}
          <MathInline>{"(12/13)^{20} = e^{20 \\ln(12/13)} \\approx e^{-1.601} \\approx 0.202"}</MathInline>, so you
          survive forever with probability <MathInline>{"\\approx 79.8\\%"}</MathInline> — a 2-point edge still
          carries a 1-in-5 lifetime ruin risk at 20 units of depth. At{" "}
          <MathInline>{"p = 0.50"}</MathInline> the escape probability is <MathInline>{"0"}</MathInline>: ruin is
          certain whatever <MathInline>{"k"}</MathInline> — the deep pocket wins fair games by attrition. Doubling
          the bankroll to <MathInline>{"k = 40"}</MathInline> squares the ruin term:{" "}
          <MathInline>{"(12/13)^{40} \\approx 0.202^2 \\approx 0.041"}</MathInline>, survival{" "}
          <MathInline>{"\\approx 95.9\\%"}</MathInline>. Takeaway: with an edge, depth buys safety exponentially;
          without one, no depth buys any.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — a trader's risk of ruin">
        <P>
          A trader risks 2% of equity per trade with 1R payoffs; the win probability is 55% (45% of trades lose 1R).
          The account dies at a 10% drawdown. Find the probability of eventually breaching the limit; then for the
          same trader risking 1% per trade; then for a strategy whose win rate is actually 45%.
        </P>
        <P>
          <Strong>Solution.</Strong> The barrier is <MathInline>{"k = 10\\%/2\\% = 5"}</MathInline> R-units away and
          the upside open-ended, so the infinite-opponent formula applies with{" "}
          <MathInline>{"q/p = 0.45/0.55 = 9/11"}</MathInline>:
        </P>
        <Math>{"\\mathbb{P}(\\text{breach}) = \\Big(\\frac{9}{11}\\Big)^{5} = e^{5 \\ln(9/11)} \\approx e^{-1.003} \\approx 0.367."}</Math>
        <P>
          A strategy with a genuine 10-point edge per trade still breaches a 10% drawdown limit{" "}
          <em>36.7% of the time</em> at 2% risk. Halving the size to 1% doubles <MathInline>{"k"}</MathInline> to 10
          and squares the answer: <MathInline>{"(9/11)^{10} \\approx 0.134"}</MathInline> — 13.4%. And if the win
          rate is actually 45% — the edge was a backtest artefact — then{" "}
          <MathInline>{"p < \\tfrac12"}</MathInline> and the breach is <em>certain</em>, arriving after{" "}
          <MathInline>{"\\mathbb{E}[T] = k/(q-p) = 5/0.10 = 50"}</MathInline> trades on average. Takeaway: drawdown
          rules turn trading into gambler&rsquo;s ruin with a nearby barrier; sizing is an exponent on survival, and
          a negative-edge strategy does not risk ruin — it schedules it.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> from bankrolls absorbing at barriers to events arriving in continuous time —
        memorylessness, superposition and thinning: <A href="/probstats/poisson-processes">Poisson processes</A>.
      </P>
    </>
  );
}
