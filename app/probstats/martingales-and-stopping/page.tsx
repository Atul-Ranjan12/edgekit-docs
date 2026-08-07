import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Martingales & optional stopping" };

export default function Page() {
  return (
    <>
      <H1>Martingales &amp; optional stopping</H1>
      <Lead>
        A martingale is a fair game made precise: given everything you know now, the expected next value is the current
        value. That single definition produces the most elegant machinery in probability — and some of the most
        useful in practice. The optional stopping theorem turns hard-looking questions (ruin probabilities, expected game
        lengths, waiting times for ABRACADABRA) into one-line equations; and its <em>conditions</em> explain, with full
        rigor, why no stop-loss, take-profit, or doubling scheme can conjure edge from a fair game. This chapter builds
        filtrations in plain language, proves optional stopping for bounded stopping times, solves gambler&rsquo;s ruin
        both fair and biased, proves Wald&rsquo;s identity, and walks the famous monkey-typing martingale.
      </Lead>

      <Callout kind="tip" title="Intuition — a fair game stays fair, no matter how cleverly you quit">
        <P>
          Suppose each round of a game has zero expected profit. Can a clever <em>exit rule</em> — quit when ahead,
          double when behind, stop at the third loss — make the whole enterprise profitable? The optional stopping
          theorem says no, under conditions that amount to &ldquo;you cannot wait forever and you cannot bet
          infinity.&rdquo; Every apparent counterexample (the casino doubling system) works by violating exactly those
          conditions. For a trader the theorem is a null result of enormous value: if returns are a martingale, no
          overlay of stops and targets changes expectancy — so when a backtest improves after adding stops, the
          improvement came from <em>non-martingale structure</em> in the data (or from overfitting), never from the
          stop itself.
        </P>
      </Callout>

      <H2>Filtrations, adaptedness, and the definition</H2>
      <P>
        A <Strong>filtration</Strong> <MathInline>{"\\mathcal{F}_0 \\subseteq \\mathcal{F}_1 \\subseteq \\cdots"}</MathInline>{" "}
        is simply the growing record of information: <MathInline>{"\\mathcal{F}_n"}</MathInline> is everything
        observable by time <MathInline>{"n"}</MathInline> (all coin flips so far, all prices so far). A process{" "}
        <MathInline>{"M_n"}</MathInline> is <Strong>adapted</Strong> if <MathInline>{"M_n"}</MathInline> is knowable at
        time <MathInline>{"n"}</MathInline> — no peeking ahead. Then:
      </P>
      <Math>{"M_n \\text{ is a } \\textbf{martingale} \\text{ if } \\mathbb{E}|M_n| < \\infty \\text{ and } \\mathbb{E}[\\,M_{n+1} \\mid \\mathcal{F}_n\\,] = M_n \\text{ for all } n."}</Math>
      <P>
        Replace <MathInline>{"="}</MathInline> with <MathInline>{"\\ge"}</MathInline> for a{" "}
        <Strong>submartingale</Strong> (favourable game, drifting up) and <MathInline>{"\\le"}</MathInline> for a{" "}
        <Strong>supermartingale</Strong> (unfavourable — mnemonic: <em>super</em>martingales are what casinos
        offer&nbsp;you). Iterating the definition and using the tower property (
        <A href="/probstats/joint-distributions">joint distributions</A>) gives{" "}
        <MathInline>{"\\mathbb{E}[M_n] = \\mathbb{E}[M_0]"}</MathInline> for every <em>fixed</em>{" "}
        <MathInline>{"n"}</MathInline> — the content of optional stopping is extending this to <em>random</em> times.
      </P>
      <P>
        The three examples that solve ninety percent of problems — all built from i.i.d. steps{" "}
        <MathInline>{"X_i"}</MathInline> with <MathInline>{"S_n = X_1 + \\cdots + X_n"}</MathInline>:
      </P>
      <Ul>
        <Li>
          <Strong>The walk itself:</Strong> if <MathInline>{"\\mathbb{E}[X_i] = 0"}</MathInline>, then{" "}
          <MathInline>{"S_n"}</MathInline> is a martingale:{" "}
          <MathInline>{"\\mathbb{E}[S_{n+1}|\\mathcal{F}_n] = S_n + \\mathbb{E}[X_{n+1}] = S_n"}</MathInline>.
        </Li>
        <Li>
          <Strong>The compensated square:</Strong> if additionally{" "}
          <MathInline>{"\\operatorname{Var}(X_i) = \\sigma^2"}</MathInline>, then{" "}
          <MathInline>{"S_n^2 - n\\sigma^2"}</MathInline> is a martingale — expand{" "}
          <MathInline>{"(S_n + X_{n+1})^2"}</MathInline>: the cross term dies by independence, the{" "}
          <MathInline>{"X_{n+1}^2"}</MathInline> term contributes <MathInline>{"\\sigma^2"}</MathInline>, cancelled by
          the compensator. This one measures <em>time</em>.
        </Li>
        <Li>
          <Strong>The exponential (Wald) martingale:</Strong> for any <MathInline>{"\\theta"}</MathInline> where the
          MGF <MathInline>{"M(\\theta) = \\mathbb{E}[e^{\\theta X}]"}</MathInline> exists,{" "}
          <MathInline>{"Z_n = e^{\\theta S_n} / M(\\theta)^n"}</MathInline> is a martingale:{" "}
          <MathInline>{"\\mathbb{E}[Z_{n+1}|\\mathcal{F}_n] = Z_n \\cdot \\mathbb{E}[e^{\\theta X_{n+1}}]/M(\\theta) = Z_n"}</MathInline>.
          Choosing <MathInline>{"\\theta"}</MathInline> so that <MathInline>{"M(\\theta) = 1"}</MathInline> kills the
          denominator — the trick that cracks biased random walks below. Products of independent mean-one terms (e.g.
          gross return relatives of a zero-drift asset) are the same construction.
        </Li>
      </Ul>
      <P>
        <Strong>Worked check (by hand).</Strong> Fair coin steps <MathInline>{"\\pm 1"}</MathInline>:{" "}
        <MathInline>{"M(\\theta) = \\cosh\\theta"}</MathInline>, so{" "}
        <MathInline>{"e^{\\theta S_n}/\\cosh^n\\theta"}</MathInline> is a martingale for every{" "}
        <MathInline>{"\\theta"}</MathInline>. For a biased walk with{" "}
        <MathInline>{"\\mathbb{P}(X = +1) = p"}</MathInline>, <MathInline>{"\\mathbb{P}(X = -1) = q"}</MathInline>,
        try <MathInline>{"e^\\theta = q/p"}</MathInline>: then{" "}
        <MathInline>{"M(\\theta) = p\\cdot\\tfrac{q}{p} + q\\cdot\\tfrac{p}{q} = q + p = 1"}</MathInline>, so
      </P>
      <Math>{"\\Big(\\frac{q}{p}\\Big)^{S_n} \\text{ is a martingale — the key to biased gambler's ruin.}"}</Math>
      <Callout kind="note" title="Quant lens — the martingale is the no-edge null">
        <P>
          Weak-form market efficiency <em>is</em> the statement that (discounted) prices are a martingale with respect
          to the public filtration: <MathInline>{"\\mathbb{E}[P_{t+1}|\\mathcal{F}_t] = P_t"}</MathInline>, i.e.
          expected return conditional on the past is zero. Every systematic strategy is a claim that this fails for
          some computable conditioning — and every backtest evaluation implicitly tests against this null (
          <A href="/tutorials/stochastic-processes">stochastic processes</A>,{" "}
          <A href="/tutorials/why-backtests-lie">why backtests lie</A>). The optional stopping theorem sharpens the
          null: under it, <em>no entry rule, exit rule, stop, or target</em> — however path-dependent — has positive
          expectancy. Edges must come from the conditional mean, never from the choreography around it. That is why{" "}
          <A href="/tutorials/entries-exits-stops">entries, exits &amp; stops</A> treats stops as risk-shaping tools,
          not alpha sources.
        </P>
      </Callout>

      <H2>Stopping times and the optional stopping theorem</H2>
      <P>
        A <Strong>stopping time</Strong> <MathInline>{"\\tau"}</MathInline> is a random time whose arrival is decidable
        without foresight: <MathInline>{"\\{\\tau \\le n\\} \\in \\mathcal{F}_n"}</MathInline> for every{" "}
        <MathInline>{"n"}</MathInline>. &ldquo;First time the walk hits 10&rdquo; is a stopping time; &ldquo;the time
        the walk attains its eventual maximum&rdquo; is not — you need the future to recognise it. (Most look-ahead
        bugs in backtests are, in this language, non-stopping-time exits.)
      </P>
      <Math>{"\\textbf{Optional stopping theorem: } \\mathbb{E}[M_\\tau] = \\mathbb{E}[M_0] \\text{ holds if any of: } \\begin{cases} \\text{(a) } \\tau \\le K \\text{ bounded;} \\\\ \\text{(b) } \\tau < \\infty \\text{ a.s. and } |M_{n \\wedge \\tau}| \\le C; \\\\ \\text{(c) } \\mathbb{E}[\\tau] < \\infty \\text{ and } |M_{n+1} - M_n| \\le c. \\end{cases}"}</Math>
      <Callout kind="tip" title="Proof — optional stopping for bounded stopping times">
        <P>
          Suppose <MathInline>{"\\tau \\le K"}</MathInline>. Write the stopped value as a telescoping sum of increments
          taken only while the game is still running:
        </P>
        <Math>{"M_\\tau \\;=\\; M_0 + \\sum_{n=1}^{K} (M_n - M_{n-1})\\,\\mathbf{1}\\{\\tau \\ge n\\}."}</Math>
        <P>
          The crucial observation: <MathInline>{"\\{\\tau \\ge n\\} = \\{\\tau \\le n-1\\}^c \\in \\mathcal{F}_{n-1}"}</MathInline>{" "}
          — whether you are <em>still playing</em> at step <MathInline>{"n"}</MathInline> was decided yesterday. So by
          the tower property,
        </P>
        <Math>{"\\mathbb{E}\\big[(M_n - M_{n-1})\\mathbf{1}\\{\\tau \\ge n\\}\\big] = \\mathbb{E}\\big[\\mathbf{1}\\{\\tau \\ge n\\}\\,\\underbrace{\\mathbb{E}[M_n - M_{n-1} \\mid \\mathcal{F}_{n-1}]}_{=\\,0}\\big] = 0,"}</Math>
        <P>
          and summing gives <MathInline>{"\\mathbb{E}[M_\\tau] = \\mathbb{E}[M_0]"}</MathInline>.{" "}
          <MathInline>{"\\blacksquare"}</MathInline> Cases (b) and (c) follow by applying this to{" "}
          <MathInline>{"\\tau \\wedge n"}</MathInline> (always bounded) and passing to the limit — dominated
          convergence for (b), and for (c) the bound{" "}
          <MathInline>{"|M_{\\tau\\wedge n}| \\le |M_0| + c\\,\\tau"}</MathInline>, integrable since{" "}
          <MathInline>{"\\mathbb{E}[\\tau] < \\infty"}</MathInline>. The proof <em>is</em> the trading statement: a
          stopped fair game is a sum of fair bets, each scaled by a decision made before the bet resolves.
        </P>
      </Callout>
      <Callout kind="warn" title="Counterexample — the doubling (martingale) betting system">
        <P>
          Bet $1 on a fair coin; on each loss, double the stake; stop at the first win,{" "}
          <MathInline>{"\\tau = \\min\\{n : X_n = \\text{win}\\}"}</MathInline>. At{" "}
          <MathInline>{"\\tau"}</MathInline> you have lost <MathInline>{"1 + 2 + \\cdots + 2^{\\tau-2} = 2^{\\tau-1}-1"}</MathInline>{" "}
          and won <MathInline>{"2^{\\tau-1}"}</MathInline>: wealth <MathInline>{"W_\\tau = +1"}</MathInline>,{" "}
          <em>always</em>. Yet <MathInline>{"W_n"}</MathInline> is a martingale with{" "}
          <MathInline>{"W_0 = 0"}</MathInline> — so <MathInline>{"\\mathbb{E}[W_\\tau] = 1 \\ne 0"}</MathInline>.
          Which hypothesis failed? <MathInline>{"\\tau"}</MathInline> is finite a.s. and even{" "}
          <MathInline>{"\\mathbb{E}[\\tau] = 2"}</MathInline> — but the increments are unbounded (stakes double) and
          the stopped process is unbounded below: before the redeeming win you are down{" "}
          <MathInline>{"2^{n}-1"}</MathInline>, which exceeds any credit line with positive probability. The
          &ldquo;sure profit&rdquo; is financed by an infinitely deep pocket that no one has; impose any finite
          bankroll and the rare wipeout exactly cancels the frequent small wins. Every martingale betting system, risk
          parity doubling grid, or &ldquo;average down until saved&rdquo; scheme dies on this same rock.
        </P>
      </Callout>

      <H2>Gambler&rsquo;s ruin — fair and biased, via optional stopping</H2>
      <P>
        The canonical application. Start at <MathInline>{"k"}</MathInline> (integer), take{" "}
        <MathInline>{"\\pm 1"}</MathInline> steps, stop at{" "}
        <MathInline>{"\\tau"}</MathInline> = first hit of <MathInline>{"0"}</MathInline> (ruin) or{" "}
        <MathInline>{"N"}</MathInline> (target). The stopped walk is bounded in{" "}
        <MathInline>{"[0, N]"}</MathInline> and <MathInline>{"\\tau"}</MathInline> is a.s. finite with finite mean, so
        optional stopping applies in all uses below.
      </P>
      <Callout kind="tip" title="Derivation — fair case: hit probability and expected duration">
        <P>
          <Strong>Hit probability.</Strong> <MathInline>{"S_n"}</MathInline> is a martingale, so{" "}
          <MathInline>{"\\mathbb{E}[S_\\tau] = k"}</MathInline>. But{" "}
          <MathInline>{"S_\\tau \\in \\{0, N\\}"}</MathInline>, so with{" "}
          <MathInline>{"P = \\mathbb{P}(\\text{hit } N \\text{ first})"}</MathInline>:
        </P>
        <Math>{"N \\cdot P + 0 \\cdot (1 - P) = k \\quad\\Longrightarrow\\quad P = \\frac{k}{N}."}</Math>
        <P>
          <Strong>Duration.</Strong> Now stop the martingale <MathInline>{"S_n^2 - n"}</MathInline>:{" "}
          <MathInline>{"\\mathbb{E}[S_\\tau^2] - \\mathbb{E}[\\tau] = k^2"}</MathInline>, and{" "}
          <MathInline>{"\\mathbb{E}[S_\\tau^2] = N^2 \\cdot \\tfrac{k}{N} = kN"}</MathInline>, so
        </P>
        <Math>{"\\mathbb{E}[\\tau] = kN - k^2 = k\\,(N - k)."}</Math>
        <P>
          Start in the middle of <MathInline>{"[0, 20]"}</MathInline>: even odds and{" "}
          <MathInline>{"\\mathbb{E}[\\tau] = 100"}</MathInline> steps — the product form means games starting near an
          edge end fast, games starting centred last quadratically long.
        </P>
      </Callout>
      <Callout kind="tip" title="Derivation — biased case via the (q/p)^S martingale">
        <P>
          Now <MathInline>{"\\mathbb{P}(+1) = p \\ne \\tfrac12"}</MathInline>, <MathInline>{"q = 1 - p"}</MathInline>,{" "}
          <MathInline>{"r = q/p"}</MathInline>. Stop the martingale <MathInline>{"r^{S_n}"}</MathInline>:{" "}
          <MathInline>{"\\mathbb{E}[r^{S_\\tau}] = r^k"}</MathInline> gives{" "}
          <MathInline>{"P\\,r^N + (1-P)\\,r^0 = r^k"}</MathInline>, so
        </P>
        <Math>{"\\mathbb{P}(\\text{hit } N \\text{ before } 0) = \\frac{1 - r^{k}}{1 - r^{N}}, \\qquad r = \\frac{q}{p}."}</Math>
        <P>
          For the duration, stop the drift-compensated martingale{" "}
          <MathInline>{"S_n - n(p - q)"}</MathInline>:{" "}
          <MathInline>{"\\mathbb{E}[S_\\tau] - (p-q)\\,\\mathbb{E}[\\tau] = k"}</MathInline>, hence
        </P>
        <Math>{"\\mathbb{E}[\\tau] = \\frac{N P - k}{p - q}, \\qquad P = \\frac{1 - r^k}{1 - r^N}."}</Math>
        <P>
          <Strong>Worked numbers.</Strong> <MathInline>{"k = 10"}</MathInline>,{" "}
          <MathInline>{"N = 20"}</MathInline>, <MathInline>{"p = 0.49"}</MathInline>:{" "}
          <MathInline>{"r = 51/49 \\approx 1.0408"}</MathInline>,{" "}
          <MathInline>{"r^{10} \\approx 1.492"}</MathInline>, <MathInline>{"r^{20} \\approx 2.226"}</MathInline>, so{" "}
          <MathInline>{"P = \\tfrac{1 - 1.492}{1 - 2.226} \\approx 0.401"}</MathInline> and{" "}
          <MathInline>{"\\mathbb{E}[\\tau] = \\tfrac{20(0.401) - 10}{-0.02} \\approx 99"}</MathInline>. A 1% per-bet
          edge against you turns a 50/50 doubling shot into 40/60 — and the effect <em>compounds
          catastrophically with distance</em>: with <MathInline>{"k = 100, N = 200"}</MathInline> the same tiny bias
          gives <MathInline>{"P \\approx 1.8\\%"}</MathInline> (Problem 4). Small edges, iterated, are destiny — the
          martingale-side proof of the casino arithmetic in{" "}
          <A href="/probstats/lln-and-clt">LLN &amp; the CLT</A>.
        </P>
      </Callout>
      <ChartFigure
        name="ps/gamblers_ruin"
        alt="Simulated gambler's ruin paths between absorbing barriers at zero and N, with the probability of reaching the target shown collapsing as the per-step bias turns negative"
        caption="Gambler's ruin: random-walk paths between an absorbing floor (ruin) and ceiling (target). In the fair game the hit probability is the starting fraction k/N; with even a 1% per-step disadvantage the doubling probability collapses — (q/p)^S is the martingale that quantifies exactly how fast."
      />

      <H2>Wald&rsquo;s identity</H2>
      <P>
        Optional stopping applied to the drift-compensated walk deserves its own name, because it answers &ldquo;how
        long, on average?&rdquo; questions in one line.
      </P>
      <Callout kind="tip" title="Proof — Wald's identity">
        <P>
          Let <MathInline>{"X_1, X_2, \\ldots"}</MathInline> be i.i.d. with{" "}
          <MathInline>{"\\mathbb{E}|X| < \\infty"}</MathInline>, and <MathInline>{"\\tau"}</MathInline> a stopping time
          with <MathInline>{"\\mathbb{E}[\\tau] < \\infty"}</MathInline>. Then
        </P>
        <Math>{"\\mathbb{E}\\big[S_\\tau\\big] = \\mathbb{E}[X]\\;\\mathbb{E}[\\tau]."}</Math>
        <P>
          Write <MathInline>{"S_\\tau = \\sum_{n=1}^{\\infty} X_n \\mathbf{1}\\{\\tau \\ge n\\}"}</MathInline>. The
          event <MathInline>{"\\{\\tau \\ge n\\}"}</MathInline> is decided by{" "}
          <MathInline>{"X_1, \\ldots, X_{n-1}"}</MathInline> alone, hence independent of{" "}
          <MathInline>{"X_n"}</MathInline>. Taking expectations term by term (Fubini, justified by{" "}
          <MathInline>{"\\mathbb{E}[\\tau] < \\infty"}</MathInline>):
        </P>
        <Math>{"\\mathbb{E}[S_\\tau] = \\sum_{n\\ge 1} \\mathbb{E}[X_n]\\,\\mathbb{P}(\\tau \\ge n) = \\mathbb{E}[X] \\sum_{n \\ge 1} \\mathbb{P}(\\tau \\ge n) = \\mathbb{E}[X]\\,\\mathbb{E}[\\tau], "}</Math>
        <P>
          the last step being the tail-sum formula for expectations (
          <A href="/probstats/random-variables">random variables &amp; moments</A>).{" "}
          <MathInline>{"\\blacksquare"}</MathInline>
        </P>
      </Callout>
      <P>
        <Strong>Worked example.</Strong> Roll a fair die until the running total first reaches at least 300. Wald:{" "}
        <MathInline>{"\\mathbb{E}[S_\\tau] = 3.5\\,\\mathbb{E}[\\tau]"}</MathInline>. The stopped total is 300 plus a
        small overshoot (renewal theory puts the average overshoot near{" "}
        <MathInline>{"\\tfrac{\\mathbb{E}[X^2]}{2\\mathbb{E}[X]} - \\tfrac12 = \\tfrac{91/6}{7} - \\tfrac12 \\approx 1.67"}</MathInline>),
        so <MathInline>{"\\mathbb{E}[\\tau] \\approx 301.67/3.5 \\approx 86.2"}</MathInline> rolls. The quant reading
        of Wald: expected P&amp;L of a stopped strategy = (edge per trade) × (expected number of trades). Zero edge in,
        zero expectation out — <em>whatever</em> the stopping rule; and with positive edge, the way to earn more is to
        make <MathInline>{"\\mathbb{E}[\\tau]"}</MathInline> — time in the game — larger, not to choreograph exits.
      </P>

      <H2>The ballot problem</H2>
      <P>
        <Strong>Theorem (Bertrand).</Strong> In an election where A receives <MathInline>{"a"}</MathInline> votes and B
        receives <MathInline>{"b < a"}</MathInline> votes, counted in uniformly random order,
      </P>
      <Math>{"\\mathbb{P}\\big(\\text{A strictly leads throughout the count}\\big) = \\frac{a - b}{a + b}."}</Math>
      <P>
        <Strong>Sketch.</Strong> The count is a lattice path of <MathInline>{"+1"}</MathInline>s and{" "}
        <MathInline>{"-1"}</MathInline>s ending at <MathInline>{"a - b > 0"}</MathInline>. Paths that touch zero after
        the first step can be <Strong>reflected</Strong> about the axis up to their first zero, giving a bijection
        between &ldquo;bad&rdquo; paths starting with an A-vote and <em>all</em> paths starting with a B-vote; a short
        count then leaves the fraction <MathInline>{"(a-b)/(a+b)"}</MathInline> never tied. With{" "}
        <MathInline>{"a = 60, b = 40"}</MathInline>: only <MathInline>{"20\\%"}</MathInline> — even a landslide winner
        usually gets caught at least once. The reflection principle and its first-passage consequences are developed
        in <A href="/probstats/random-walks-and-brownian-motion">random walks &amp; Brownian motion</A>; the martingale
        proof (via the backwards martingale <MathInline>{"S_k/k"}</MathInline>) is a beautiful second look.
      </P>

      <H2>ABRACADABRA — the monkey-typing martingale</H2>
      <P>
        A monkey types i.i.d. uniform capital letters. What is the expected number of keystrokes until{" "}
        <Strong>ABRACADABRA</Strong> first appears? First-step recursions (
        <A href="/probstats/markov-chains">Markov chains</A>) work but drown in states. The martingale solution is one
        of the prettiest arguments in probability.
      </P>
      <Callout kind="tip" title="The betting-team argument, step by step">
        <P>
          Just before each keystroke <MathInline>{"n"}</MathInline>, a new gambler arrives with $1 and bets it on
          &ldquo;the next letter is A.&rdquo; Odds are fair (26-to-1 payout): winners hold $26 and let it ride on
          &ldquo;next is B,&rdquo; then &ldquo;R,&rdquo;&hellip; through the whole word; losers leave broke. Every
          individual bet is fair, so the team&rsquo;s total wealth minus total stakes-paid-in is a martingale with
          bounded increments; the first-appearance time <MathInline>{"\\tau"}</MathInline> has finite mean, so optional
          stopping (condition c) applies:{" "}
          <MathInline>{"\\mathbb{E}[\\text{wealth at } \\tau]"}</MathInline> = <MathInline>{"\\mathbb{E}[\\text{stakes paid in}] = \\mathbb{E}[\\tau]"}</MathInline>.
        </P>
        <P>
          Now <em>count the wealth</em> at the moment ABRACADABRA completes. The gambler who started 11 letters ago
          rode the full word: <MathInline>{"26^{11}"}</MathInline>. But she is not alone — any newer gambler whose
          partial ride matches a <em>suffix</em> of ABRACADABRA that is also a <em>prefix</em> survives too. The
          overlaps of ABRACADABRA with itself are <Strong>ABRA</Strong> (length 4) and <Strong>A</Strong> (length 1):
          the gambler 4 letters in holds <MathInline>{"26^4"}</MathInline>, the one 1 letter in holds{" "}
          <MathInline>{"26"}</MathInline>. Everyone else is broke. Hence
        </P>
        <Math>{"\\mathbb{E}[\\tau] \\;=\\; 26^{11} + 26^{4} + 26 \\;\\approx\\; 3.67 \\times 10^{15}."}</Math>
        <P>
          The general rule: <MathInline>{"\\mathbb{E}[\\tau] = \\sum 26^{\\ell}"}</MathInline> over all{" "}
          <MathInline>{"\\ell"}</MathInline> such that the length-<MathInline>{"\\ell"}</MathInline> prefix equals the
          length-<MathInline>{"\\ell"}</MathInline> suffix (including the full word). <em>Self-overlap makes patterns
          slower to appear</em>, because near-misses recycle progress for the pattern&rsquo;s rivals, not for it — the
          same reason HH takes 6 fair-coin flips on average while HT takes only 4 (overlaps:{" "}
          <MathInline>{"2^2 + 2 = 6"}</MathInline> vs <MathInline>{"2^2 = 4"}</MathInline>).
        </P>
      </Callout>
      <P>
        <Strong>Azuma&rsquo;s inequality</Strong> is the concentration bound for martingales with bounded increments{" "}
        <MathInline>{"|M_n - M_{n-1}| \\le c_n"}</MathInline>:{" "}
        <MathInline>{"\\mathbb{P}(M_n - M_0 \\ge t) \\le \\exp\\!\\big(-t^2 / 2\\sum c_k^2\\big)"}</MathInline> —
        Hoeffding generalised to dependent-but-fair increments, and the rigorous form of &ldquo;a zero-edge book with
        per-day risk limits cannot drift far&rdquo; (<A href="/probstats/inequalities-and-bounds">tail bounds</A>).
      </P>
      <ChartFigure
        name="tut/brownian_motion"
        alt="Sample paths of Brownian motion fanning out from zero with spread growing like the square root of time"
        caption="Continuous-time martingale par excellence: Brownian motion. Both W_t and W_t^2 - t are martingales, so every discrete argument in this chapter — ruin probabilities via E[W_tau], durations via the compensated square — transfers verbatim to barrier-hitting problems for BM (see Problem 5)."
      />
      <CodeBlock
        filename="ost_checks.py"
        code={`import numpy as np

rng = np.random.default_rng(11)

def ruin(p, k, N, reps=20_000):
    """Simulate gambler's ruin: return (P(hit N first), E[steps])."""
    wins, steps = 0, 0
    for _ in range(reps):
        s, t = k, 0
        while 0 < s < N:
            s += 1 if rng.random() < p else -1
            t += 1
        wins += (s == N)
        steps += t
    return wins / reps, steps / reps

P, ET = ruin(0.50, k=10, N=20)
print(f"fair:   P(win)={P:.3f} (theory 0.500)   E[tau]={ET:.1f} (theory 100.0)")
P, ET = ruin(0.49, k=10, N=20)
print(f"biased: P(win)={P:.3f} (theory 0.401)   E[tau]={ET:.1f} (theory ~99)")

# Pattern waiting times: HH vs HT for a fair coin (overlap rule: 6 vs 4)
def wait(pattern, reps=100_000):
    total = 0
    for _ in range(reps):
        h, n = "", 0
        while not h.endswith(pattern):
            h += "HT"[rng.integers(2)]
            n += 1
        total += n
    return total / reps

print(f"E[wait HH] = {wait('HH'):.2f} (theory 6)   E[wait HT] = {wait('HT'):.2f} (theory 4)")`}
      />

      <H2>Practice problems</H2>
      <Callout kind="note" title="Problem 1 — the $10 gambler">
        <P>
          You have $10, your opponent has $90. You bet $1 on fair coin flips until someone is broke. What is the
          probability you win everything?
        </P>
        <P>
          <Strong>Solution.</Strong> Your wealth is a martingale stopped at <MathInline>{"0"}</MathInline> or{" "}
          <MathInline>{"100"}</MathInline> (bounded, so optional stopping applies cleanly):{" "}
          <MathInline>{"100 \\cdot P + 0 \\cdot (1-P) = 10"}</MathInline>, so{" "}
          <MathInline>{"P = 10/100 = 0.1"}</MathInline> — your bankroll fraction, full stop. The slick framing to say
          out loud: a fair game preserves expected wealth, so probabilities of the two endings <em>must</em> be
          proportional to the distances, whatever the bet size pattern. Escalation to expect: &ldquo;what if you can
          choose bet sizes?&rdquo; Answer: still 0.1 — any adapted betting scheme keeps wealth a martingale (bold play
          changes the <em>duration</em>, not the probability, in a fair game).
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — how long does the game last?">
        <P>
          Same setup: $10 vs $90, fair $1 bets. What is the expected number of bets until someone is broke?
        </P>
        <P>
          <Strong>Solution.</Strong> Stop <MathInline>{"S_n^2 - n"}</MathInline> (unit-variance steps):{" "}
          <MathInline>{"\\mathbb{E}[\\tau] = k(N - k) = 10 \\times 90 = 900"}</MathInline> bets. The product structure
          is the discrete backbone of &ldquo;variance measures time&rdquo; — the same identity{" "}
          <MathInline>{"\\mathbb{E}[W_\\tau^2] = \\mathbb{E}[\\tau]"}</MathInline> that gives stopped Brownian motion
          its clock (Problem 5), and why a fair book&rsquo;s lifetime scales with the <em>product</em> of the
          distances to its risk limits, not their sum.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — ABRACADABRA vs ABC">
        <P>
          Monkey, uniform letters. Which appears sooner on average: ABC, or the same-length-11 word with no
          self-overlap, ABRACADABRZ — and how do both compare to ABRACADABRA?
        </P>
        <P>
          <Strong>Solution.</Strong> By the betting-team argument, expected time = sum of{" "}
          <MathInline>{"26^\\ell"}</MathInline> over self-overlap lengths <MathInline>{"\\ell"}</MathInline> (full word
          included). ABC has no proper overlaps: <MathInline>{"26^3 = 17{,}576"}</MathInline>. An 11-letter word with
          no self-overlap: <MathInline>{"26^{11} \\approx 3.67 \\times 10^{15}"}</MathInline>. ABRACADABRA adds its
          ABRA and A overlaps: <MathInline>{"26^{11} + 26^4 + 26"}</MathInline> — <em>longer</em> than the
          overlap-free word of the same length, by a tiny relative amount with a crisp reason: when ABRACADABRA fails
          at the final A, the failing attempt cannot double as progress toward a fresh attempt, whereas its dangling
          ABRA-prefix survivors were counted as extra wealth the team must be paid for. The fair-coin miniature to
          quote: HH takes 6 flips, HT takes 4, even though both are 2-flip patterns with probability{" "}
          <MathInline>{"1/4"}</MathInline> per placement.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — doubling a bankroll at a 1% disadvantage">
        <P>
          You start with 100 units and bet 1 unit per round at win probability <MathInline>{"p = 0.49"}</MathInline>.
          What is the probability you reach 200 before 0?
        </P>
        <P>
          <Strong>Solution.</Strong> Stop the martingale <MathInline>{"(q/p)^{S_n}"}</MathInline> with{" "}
          <MathInline>{"r = 0.51/0.49 \\approx 1.0408"}</MathInline>:
        </P>
        <Math>{"\\mathbb{P}(\\text{200 before 0}) = \\frac{1 - r^{100}}{1 - r^{200}} \\approx \\frac{1 - 54.6}{1 - 2986} \\approx 1.8\\%."}</Math>
        <P>
          Against the fair-game answer of 50%: a 1% per-bet edge deficit destroys 96% of your doubling chances,
          because the exponent compounds the bias over the whole distance —{" "}
          <MathInline>{"r^{100} = e^{100 \\ln r} \\approx e^{4}"}</MathInline>. Points to volunteer: betting{" "}
          <em>bigger</em> helps when the odds are against you (10-unit bets make this the{" "}
          <MathInline>{"k=10, N=20"}</MathInline> problem: <MathInline>{"P \\approx 40\\%"}</MathInline>) — minimising
          the number of times the house edge taxes you; and symmetrically, when you <em>have</em> the edge, small
          bets and long games make winning nearly certain. That is bankroll management in one martingale, and the
          bridge to <A href="/tutorials/position-sizing">position sizing</A> and the Kelly criterion.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — Brownian motion hitting 1 before −2">
        <P>
          <MathInline>{"W_t"}</MathInline> is standard Brownian motion started at 0;{" "}
          <MathInline>{"\\tau"}</MathInline> is the first time it hits <MathInline>{"+1"}</MathInline> or{" "}
          <MathInline>{"-2"}</MathInline>. Find <MathInline>{"\\mathbb{P}(W_\\tau = 1)"}</MathInline> and{" "}
          <MathInline>{"\\mathbb{E}[\\tau]"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Both discrete arguments transfer verbatim.{" "}
          <MathInline>{"W_t"}</MathInline> is a martingale and the stopped process is bounded in{" "}
          <MathInline>{"[-2, 1]"}</MathInline>: <MathInline>{"0 = \\mathbb{E}[W_\\tau] = 1 \\cdot P - 2(1 - P)"}</MathInline>{" "}
          gives <MathInline>{"P = 2/3"}</MathInline> — probabilities inversely proportional to barrier distances.{" "}
          <MathInline>{"W_t^2 - t"}</MathInline> is also a martingale:{" "}
          <MathInline>{"\\mathbb{E}[W_\\tau^2] = \\mathbb{E}[\\tau]"}</MathInline>, and{" "}
          <MathInline>{"\\mathbb{E}[W_\\tau^2] = \\tfrac{2}{3}(1)^2 + \\tfrac{1}{3}(4) = 2"}</MathInline>, so{" "}
          <MathInline>{"\\mathbb{E}[\\tau] = 2"}</MathInline>. In general: hit{" "}
          <MathInline>{"a"}</MathInline> before <MathInline>{"-b"}</MathInline> with probability{" "}
          <MathInline>{"b/(a+b)"}</MathInline>, expected time <MathInline>{"ab"}</MathInline> — the continuous
          gambler&rsquo;s ruin, and the exact expected lifetime of a bracket order (stop at{" "}
          <MathInline>{"-b"}</MathInline>, target at <MathInline>{"a"}</MathInline>) on a driftless diffusion. Note the
          expectancy check: <MathInline>{"\\tfrac{2}{3}(+1) + \\tfrac{1}{3}(-2) = 0"}</MathInline> — the bracket
          reshapes the distribution but cannot create edge, which is this whole chapter in one line.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> drop the fair-game requirement and keep only the memoryless structure — transition
        matrices, stationary distributions, and first-step analysis, the single most-used problem-solving technique:{" "}
        <A href="/probstats/markov-chains">Markov chains</A>.
      </P>
    </>
  );
}
