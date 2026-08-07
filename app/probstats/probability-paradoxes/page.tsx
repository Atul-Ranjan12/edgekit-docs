import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Probability paradoxes" };

export default function Page() {
  return (
    <>
      <H1>Probability paradoxes</H1>
      <Lead>
        A paradox is a precise confusion: two arguments that both look airtight and contradict each other. None of
        the classics in this chapter is a genuine contradiction — each is a theorem plus a mis-stated model, and
        locating the mis-statement is the entire exercise. Dissected properly, every one of them leaves a permanent
        upgrade: St. Petersburg teaches you what expectation cannot do, the two envelopes teach you what a prior is
        for, the boy&ndash;girl family teaches you that <em>how</em> information arrived matters as much as what it
        says, and non-transitive dice teach you that pairwise comparisons refuse to aggregate. This capstone
        stress-tests everything Part II built, at the exact points where intuition snaps.
      </Lead>

      <Callout kind="tip" title="Intuition — a paradox is an under-specified experiment">
        <P>
          Every paradox below dissolves the same way: write down the <em>experiment</em> — the full generating
          procedure, including how the information you hold was produced — and compute inside that model, because
          the contradiction always lives in the gap between two different experiments wearing the same words.
          &ldquo;The other envelope holds double or half&rdquo; is not a model until you say what distribution the
          amounts came from; &ldquo;at least one child is a boy&rdquo; is not evidence until you say how you
          learned it. And the fallback is mechanical: simulate the procedure and let frequencies arbitrate.
        </P>
      </Callout>

      <H2>St. Petersburg: infinite expectation, twenty-dollar offers</H2>
      <P>
        Flip a fair coin until the first head. If the head arrives on toss <MathInline>{"k"}</MathInline>, you are
        paid <MathInline>{"2^k"}</MathInline>. The expected payout is
      </P>
      <Math>{"\\mathbb{E}[X] \\;=\\; \\sum_{k=1}^{\\infty} 2^{-k} \\cdot 2^{k} \\;=\\; 1 + 1 + 1 + \\cdots \\;=\\; \\infty."}</Math>
      <P>
        So an expectation-maximiser should pay any finite price to play — yet almost nobody pays more than about
        $20. The instinct is right, in three distinct ways worth separating.
      </P>
      <Ul>
        <Li>
          <Strong>Bounded bankrolls truncate the sum.</Strong> A counterparty who can pay at most{" "}
          <MathInline>{"2^{30}"}</MathInline> (about a billion) caps the series at 30 terms:{" "}
          <MathInline>{"\\mathbb{E}[X \\wedge 2^{30}] = 30 + 1 = 31"}</MathInline> (thirty $1 terms plus the capped
          tail — Problem 1). The truncated game is worth roughly{" "}
          <MathInline>{"\\log_2(\\text{bankroll})"}</MathInline>: the &ldquo;infinite&rdquo; value is supplied
          entirely by payouts no real counterparty can honour.
        </Li>
        <Li>
          <Strong>The typical outcome is tiny.</Strong> The median payout is 2 and{" "}
          <MathInline>{"P(X \\le 8) = 7/8"}</MathInline>. The mean is dragged to infinity by outcomes you will
          essentially never see; the mean&ndash;median gap is the whole story. A log-utility player computes{" "}
          <MathInline>{"\\mathbb{E}[\\log_2 X] = \\sum_k k\\,2^{-k} = 2"}</MathInline>, a certainty equivalent of{" "}
          <MathInline>{"2^2 = 4"}</MathInline> — Bernoulli&rsquo;s original 1738 resolution.
        </Li>
        <Li>
          <Strong>The sample mean never settles.</Strong> Because <MathInline>{"\\mathbb{E}[X] = \\infty"}</MathInline>,
          the law of large numbers (<A href="/probstats/lln-and-clt">LLN &amp; CLT</A>) does not apply — the running
          mean of <MathInline>{"n"}</MathInline> plays grows like <MathInline>{"\\log_2 n"}</MathInline> (Feller:
          the fair fee for a block of <MathInline>{"n"}</MathInline> games is about{" "}
          <MathInline>{"n \\log_2 n"}</MathInline>). No amount of experience converges to a price, because there is
          no price to converge to.
        </Li>
      </Ul>
      <ChartFigure
        name="ps/st_petersburg"
        alt="Running sample mean of St. Petersburg payouts over many plays on a logarithmic x-axis for several seeds, climbing without settling and jumping at rare deep runs"
        caption="Infinite expectation in practice: the running sample mean of St. Petersburg payouts never converges — it lurches upward at every new record payout and climbs like log2(n) between lurches. Each seed tells the same story with different jump times: the rare deep runs that carry the expectation have never all happened yet, and never will have."
      />
      <Callout kind="note" title="Quant lens — expectation alone cannot price a gamble">
        <P>
          St. Petersburg is the cleanest possible model of a fat-tailed strategy: almost all plays return a small
          amount, and the entire expectation lives in rare monsters. First, sample means of fat-tailed P&amp;L
          converge glacially or not at all — a short-vol or tail-buying book cannot be judged by its backtest
          average, because the observations that dominate <MathInline>{"\\mathbb{E}"}</MathInline> are exactly the
          ones missing from any finite sample (<A href="/probstats/lln-and-clt">LLN &amp; CLT</A>). Second, a
          positive — even infinite — expectation says nothing about what to <em>pay or size</em>: sizing is a
          statement about the whole distribution and your bankroll, which is why the Kelly criterion maximises{" "}
          <MathInline>{"\\mathbb{E}[\\log(\\text{wealth})]"}</MathInline> rather than{" "}
          <MathInline>{"\\mathbb{E}[\\text{wealth}]"}</MathInline> — Bernoulli&rsquo;s fix, three centuries early (
          <A href="/tutorials/position-sizing">position sizing</A>).
        </P>
      </Callout>

      <H2>The two-envelope paradox: the prior you forgot to state</H2>
      <P>
        Two envelopes, one holding twice the other. You pick one, see <MathInline>{"X = x"}</MathInline>, and are
        offered a swap. The seductive argument: the other envelope holds <MathInline>{"x/2"}</MathInline> or{" "}
        <MathInline>{"2x"}</MathInline>, each with probability <MathInline>{"1/2"}</MathInline>, so
      </P>
      <Math>{"\\mathbb{E}[\\text{other} \\mid X = x] \\;=\\; \\tfrac12 \\cdot \\tfrac{x}{2} + \\tfrac12 \\cdot 2x \\;=\\; \\tfrac{5x}{4} \\;>\\; x \\quad \\text{— always switch?}"}</Math>
      <P>
        Always switching cannot be right by symmetry: before opening anything, the two envelopes are exchangeable,
        so switching gains exactly zero. The error is a single unstated assumption:{" "}
        <Strong>
          &ldquo;the other is <MathInline>{"x/2"}</MathInline> or <MathInline>{"2x"}</MathInline> with probability{" "}
          <MathInline>{"1/2"}</MathInline> each, <em>for every observed</em> <MathInline>{"x"}</MathInline>&rdquo;
        </Strong>{" "}
        is a claim about the conditional distribution of the pair given your observation — and no prior on the
        amounts makes it true. It would require every pair <MathInline>{"(2^k, 2^{k+1})"}</MathInline> to be equally
        likely — a uniform distribution on an infinite set, which no more exists than a uniform distribution on
        all positive reals. Conditioning on{" "}
        <MathInline>{"X = x"}</MathInline> requires a prior over pairs; the paradox smuggles in an improper one and
        computes with it (<A href="/probstats/conditional-expectation">conditional expectation</A>,{" "}
        <A href="/probstats/bayesian-inference">Bayesian inference</A>).
      </P>
      <Callout kind="tip" title="Worked example — the correct analysis under a proper prior">
        <P>
          Give the pair a real distribution: <MathInline>{"(10, 20)"}</MathInline> with probability{" "}
          <MathInline>{"p"}</MathInline>, <MathInline>{"(20, 40)"}</MathInline> with probability{" "}
          <MathInline>{"1 - p"}</MathInline>; pick an envelope uniformly. Observe <MathInline>{"x = 20"}</MathInline>{" "}
          — the only ambiguous value. Both pairs produce a 20 with likelihood <MathInline>{"1/2"}</MathInline>, so
          the posterior over pairs equals the prior, and
        </P>
        <Math>{"\\mathbb{E}[\\text{other} \\mid X = 20] \\;=\\; p \\cdot 10 + (1 - p) \\cdot 40 \\;=\\; 40 - 30p."}</Math>
        <P>
          Switch iff <MathInline>{"40 - 30p > 20"}</MathInline>, i.e. iff <MathInline>{"p < 2/3"}</MathInline>.
          Seeing 10 you always switch; seeing 40 you never do. That is the general shape under any proper prior:
          switching is right <em>below a threshold</em> and wrong above it, because a large observed amount is
          itself evidence that you already hold the bigger envelope. Averaged over everything, gains and losses
          cancel exactly — symmetry restored, paradox gone. An expectation conditional on data is only defined
          relative to a prior, and &ldquo;I have no prior&rdquo; is not a prior.
        </P>
      </Callout>

      <H2>Boy&ndash;girl, Tuesday&rsquo;s boy, and the procedure that produced the words</H2>
      <P>
        The boy&ndash;girl puzzles were solved by counting in{" "}
        <A href="/probstats/probability-axioms">axioms, conditioning &amp; Bayes</A>: &ldquo;at least one of two
        children is a boy&rdquo; gives <MathInline>{"P(\\text{both boys}) = 1/3"}</MathInline>; &ldquo;at least one
        is a boy born on a Tuesday&rdquo; gives <MathInline>{"13/27"}</MathInline>. The general lesson those
        answers were hiding: <Strong>the probability depends on the procedure that produced the information, not
        on the information alone.</Strong> Compare two ways of learning the same sentence:
      </P>
      <Ul>
        <Li>
          <Strong>&ldquo;She told me at least one is a boy.&rdquo;</Strong> If this report is guaranteed whenever
          the family has any boy, it merely deletes <MathInline>{"GG"}</MathInline> from{" "}
          <MathInline>{"\\{BB, BG, GB, GG\\}"}</MathInline>: answer <MathInline>{"1/3"}</MathInline>.
        </Li>
        <Li>
          <Strong>&ldquo;I met one of her children — a boy.&rdquo;</Strong> Now the evidence is &ldquo;a uniformly
          random child of the family is a boy.&rdquo; Likelihoods:{" "}
          <MathInline>{"P(\\text{evidence} \\mid BB) = 1"}</MathInline> but{" "}
          <MathInline>{"P(\\text{evidence} \\mid BG) = P(\\text{evidence} \\mid GB) = 1/2"}</MathInline>. Posterior
          odds for <MathInline>{"BB"}</MathInline> against &ldquo;one of each&rdquo;:{" "}
          <MathInline>{"1 \\cdot \\tfrac14 : \\tfrac12 \\cdot \\tfrac12 = 1 : 1"}</MathInline> — answer{" "}
          <MathInline>{"1/2"}</MathInline>.
        </Li>
      </Ul>
      <P>
        Same sentence, different experiments, different answers. The Tuesday-boy jump from{" "}
        <MathInline>{"1/3"}</MathInline> toward <MathInline>{"1/2"}</MathInline> is the same phenomenon in motion:
        the more specific the reported feature, the more the report behaves like pointing at a particular child,
        which gives <MathInline>{"1/2"}</MathInline>. This is
        exactly Monty Hall&rsquo;s protocol-dependence: the host who <em>must</em> open a goat door and the host
        who <em>happened</em> to open one produce different likelihood ratios from the identical visible event.
        Condition on the mechanism, not the words.
      </P>
      <Callout kind="warn" title="Pitfall — treating a report as a random sample">
        <P>
          The failure mode in the wild: treating volunteered information as a neutral sample. A fund that{" "}
          <em>tells you</em> about its best strategy, a backtest you <em>chose</em> to look at because it looked
          good — the reporting rule is part of the experiment, and ignoring it is how selection bias enters (
          <A href="/probstats/multiple-testing-and-paradoxes">multiple testing &amp; paradoxes</A>). &ldquo;At
          least one of my strategies has a Sharpe above 2&rdquo; differs from &ldquo;this randomly audited strategy
          has a Sharpe above 2&rdquo; for precisely the boy&ndash;girl reason.
        </P>
      </Callout>

      <H2>Bertrand&rsquo;s box and the three prisoners: Monty Hall in disguise</H2>
      <P>
        Three boxes: one holds two gold coins, one two silver, one one of each. Pick a box at random, draw a coin
        at random: it is gold. What is the chance the <em>other</em> coin in your box is also gold? The reflex
        answer <MathInline>{"1/2"}</MathInline> ignores that the GG box is twice as good at producing the evidence;
        the odds form (<A href="/probstats/probability-axioms">Bayes</A>) settles it in three lines:
      </P>
      <Math>{"\\underbrace{\\frac{P(GG \\mid \\text{gold})}{P(GS \\mid \\text{gold})}}_{\\text{posterior odds}} \\;=\\; \\underbrace{\\frac{1/3}{1/3}}_{1} \\times \\underbrace{\\frac{P(\\text{gold} \\mid GG)}{P(\\text{gold} \\mid GS)}}_{= \\frac{1}{1/2} = 2} \\;=\\; 2 : 1 \\;\\;\\Longrightarrow\\;\\; P(GG \\mid \\text{gold}) = \\frac{2}{3}."}</Math>
      <P>
        The three prisoners problem is the same computation in a prison uniform: prisoner A, one of three
        candidates for pardon, asks the warden to name one of the <em>others</em> who will be executed; the warden
        says B. A&rsquo;s survival probability stays <MathInline>{"1/3"}</MathInline> while C&rsquo;s jumps to{" "}
        <MathInline>{"2/3"}</MathInline> — the warden was <em>forced</em> to say B when C holds the pardon but only{" "}
        <em>chose</em> B (coin toss) when A holds it: likelihood ratio 2. Bertrand&rsquo;s box, the three
        prisoners, and Monty Hall are one problem — a constrained revealer whose choice leaks information through
        the constraint. Ask what the revealer <em>could not</em> have shown you, and the likelihood ratio writes
        itself.
      </P>

      <H2>Simpson&rsquo;s paradox: aggregation reverses conditionals</H2>
      <P>
        It is perfectly possible that <MathInline>{"P(W \\mid A, C_i) > P(W \\mid B, C_i)"}</MathInline> in{" "}
        <em>every</em> stratum <MathInline>{"C_i"}</MathInline>, and yet{" "}
        <MathInline>{"P(W \\mid A) < P(W \\mid B)"}</MathInline> overall. No axiom is violated: by the law of total
        probability, the aggregate is a <em>weighted average</em> of the conditionals, and the two strategies can
        carry wildly different weights. A compact trading example — win rates across two regimes:
      </P>
      <Ul>
        <Li>
          <Strong>Strategy A:</Strong> trending regime <MathInline>{"8/10 = 80\\%"}</MathInline>, choppy regime{" "}
          <MathInline>{"30/90 = 33.3\\%"}</MathInline> — overall <MathInline>{"38/100 = 38\\%"}</MathInline>.
        </Li>
        <Li>
          <Strong>Strategy B:</Strong> trending regime <MathInline>{"70/90 = 77.8\\%"}</MathInline>, choppy regime{" "}
          <MathInline>{"3/10 = 30\\%"}</MathInline> — overall <MathInline>{"73/100 = 73\\%"}</MathInline>.
        </Li>
      </Ul>
      <P>
        A beats B in <em>both</em> regimes (80% vs 77.8%, 33.3% vs 30%) and loses the aggregate by 35 points,
        because A took 90% of its trades in the hostile regime while B concentrated where winning is easy. Which
        table answers your question depends on what you control: if you can choose when to trade, per-regime rates
        matter; if the strategy&rsquo;s regime mix is intrinsic to it, the aggregate is the honest number. The
        statistics-flavoured treatment — kidney stones, admissions data, the causal reading — lives in{" "}
        <A href="/probstats/multiple-testing-and-paradoxes">multiple testing &amp; paradoxes</A>; the probability
        content is just this: <Strong>aggregation hides conditioning</Strong>, and a marginal inequality never
        implies the conditional ones, nor conversely.
      </P>

      <H2>Non-transitive dice: &ldquo;beats&rdquo; is not an ordering</H2>
      <P>
        Three dice with faces (each value appearing twice):
      </P>
      <Math>{"A = \\{2, 4, 9\\}, \\qquad B = \\{1, 6, 8\\}, \\qquad C = \\{3, 5, 7\\}."}</Math>
      <P>
        Roll two against each other; higher face wins (no ties are possible — the values are distinct). Counting
        the <MathInline>{"3 \\times 3 = 9"}</MathInline> equally likely value pairs (each standing for 4 of the 36
        face outcomes):
      </P>
      <Ul>
        <Li>
          <Strong>A vs B:</Strong> A wins on <MathInline>{"(2,1), (4,1), (9,1), (9,6), (9,8)"}</MathInline> — 5 of
          9, so <MathInline>{"P(A > B) = 5/9 = 20/36 \\approx 0.556"}</MathInline>.
        </Li>
        <Li>
          <Strong>B vs C:</Strong> B wins on <MathInline>{"(6,3), (6,5), (8,3), (8,5), (8,7)"}</MathInline> — again{" "}
          <MathInline>{"P(B > C) = 5/9"}</MathInline>.
        </Li>
        <Li>
          <Strong>C vs A:</Strong> C wins on <MathInline>{"(3,2), (5,2), (5,4), (7,2), (7,4)"}</MathInline> — again{" "}
          <MathInline>{"P(C > A) = 5/9"}</MathInline>.
        </Li>
      </Ul>
      <P>
        So A beats B beats C beats A, each with probability <MathInline>{"5/9"}</MathInline> — a perfect cycle (the
        magic-square dice; Efron&rsquo;s four-dice set cycles at <MathInline>{"2/3"}</MathInline>). Nothing is
        broken: &ldquo;beats&rdquo; compares the <em>joint</em> distribution of a pair, and pairwise comparisons of
        joint distributions have no obligation to chain — transitivity is a property of <em>numbers</em> (means,
        medians, any scalar summary), not of head-to-head records. Hence the classic hustle: let your opponent
        pick a die first, then take the one behind it in the cycle.
      </P>
      <Callout kind="note" title="Quant lens — pairwise comparisons don't aggregate">
        <P>
          Strategy comparisons inherit the disease. &ldquo;A outperformed B in most months, and B outperformed C in
          most months&rdquo; does not imply A outperforms C in most months — month-by-month head-to-heads compare
          joint distributions, exactly like the dice. Tournament-style rankings built from pairwise records (fund
          shortlists, model bake-offs) can cycle, and any ranking extracted from them silently depends on the
          aggregation rule — Condorcet&rsquo;s voting impossibility in a backtest. If you need an ordering, rank
          on a scalar and accept what it ignores; if you need head-to-head behaviour, keep the full matrix.
        </P>
      </Callout>
      <CodeBlock
        filename="paradox_sims.py"
        code={`import numpy as np

rng = np.random.default_rng(7)

# --- St. Petersburg: the sample mean grows like log2(n), forever ---
def st_petersburg(n):
    k = rng.geometric(0.5, size=n)   # toss index of the first head
    return 2.0 ** k                  # payout 2^k

for n in (10**3, 10**5, 10**7):
    x = st_petersburg(n)
    print(f"n={n:>10,}   sample mean = {x.mean():9.2f}   log2(n) = {np.log2(n):5.1f}")
# E[X] = infinity: the sample mean climbs with n and never becomes representative.

# --- Non-transitive dice: A beats B beats C beats A, each 5/9 ---
A = np.array([2, 2, 4, 4, 9, 9])
B = np.array([1, 1, 6, 6, 8, 8])
C = np.array([3, 3, 5, 5, 7, 7])

def beats(x, y, n=300_000):
    return (rng.choice(x, n) > rng.choice(y, n)).mean()

print(f"P(A>B) = {beats(A, B):.4f}   (theory 5/9 = 0.5556)")
print(f"P(B>C) = {beats(B, C):.4f}   (theory 5/9 = 0.5556)")
print(f"P(C>A) = {beats(C, A):.4f}   (theory 5/9 = 0.5556)")
# A cycle: no die is 'best'. Pairwise win rates are not an ordering.`}
      />

      <H2>The inspection paradox: sampling by size, not by count</H2>
      <P>
        Buses arrive with headways averaging 10 minutes, yet your average wait exceeds 5 — because you are more
        likely to <em>land inside a long gap</em>: long gaps cover more of the timeline. Arriving at a uniformly
        random time samples headways with probability proportional to their <em>length</em>: the headway you
        experience is <Strong>size-biased</Strong>, with mean{" "}
        <MathInline>{"\\mathbb{E}[L^2]/\\mathbb{E}[L] \\ge \\mathbb{E}[L]"}</MathInline> (strict unless headways are
        deterministic), and your expected wait is half of that. For exponential headways with mean 10, the
        experienced gap averages 20 and the wait is the full 10 — the memorylessness at the heart of{" "}
        <A href="/probstats/poisson-processes">Poisson processes</A>, where this gets its complete treatment. The
        general phenomenon is everywhere: sampling classes in proportion to their size makes the average
        experienced class bigger than the average class. Your friends have more friends than you do (you sample
        people in proportion to their friend count); the average fund performance experienced by <em>dollars</em>{" "}
        differs from that by <em>funds</em> — money concentrates in large funds and arrives after good runs, so
        dollar-weighted returns trail fund-weighted ones. Whenever a summary statistic depends on <em>who is
        asking</em>, suspect size-biased sampling.
      </P>

      <H2>Sleeping Beauty: a genuinely contested question</H2>
      <P>
        One paradox here is honestly unresolved. Beauty sleeps; a fair coin is flipped. Heads: she is woken once
        (Monday). Tails: woken twice (Monday and Tuesday), her memory of Monday erased. Waking, she is asked: what
        is your credence that the coin landed heads? <Strong>Thirders</Strong> answer{" "}
        <MathInline>{"1/3"}</MathInline>: one awakening in three follows heads, so betting at every awakening,
        1/3 is the calibrated price. <Strong>Halfers</Strong> answer <MathInline>{"1/2"}</MathInline>: the coin was
        fair and waking was certain either way, so nothing discriminating was learned. Both sides compute
        correctly; they disagree about what &ldquo;credence&rdquo; <em>refers to</em> — a per-awakening betting
        frequency or a per-experiment one. The
        arithmetic is trivial and undisputed; the referent of the question is not. This marks the honest boundary
        of the chapter&rsquo;s method: each paradox above hid one well-posed question, Sleeping Beauty contains
        two, and no theorem selects between them — know which kind of dispute you are in before arguing.
      </P>

      <H2>The meta-lessons</H2>
      <P>
        Five habits, each extracted from at least two of the paradoxes above:
      </P>
      <Ul>
        <Li>
          <Strong>Name the experiment.</Strong> Sample space, generating procedure, what is random and what is
          fixed. The two-envelope argument dies the moment you ask &ldquo;what is the distribution of the
          pair?&rdquo;
        </Li>
        <Li>
          <Strong>How information arrived matters.</Strong> Identical words from different procedures carry
          different likelihood ratios: told-a-boy vs met-a-boy, forced host vs lucky host, volunteered backtest vs
          audited backtest.
        </Li>
        <Li>
          <Strong>Expectation is not value.</Strong> St. Petersburg has infinite mean, median 2, and a street
          price near $20 — distributions are priced by utility, bankroll, and tails; the mean is one moment, not a
          verdict.
        </Li>
        <Li>
          <Strong>Aggregation hides conditioning.</Strong> Simpson reversals, size-biased averages, dollar- vs
          fund-weighted returns: every aggregate is a weighted average of conditionals, and the weights can carry
          the whole conclusion.
        </Li>
        <Li>
          <Strong>When confused, simulate.</Strong> Every well-posed paradox here yields to twenty lines of numpy,
          because simulation forces you to specify the procedure — always the missing step. If you cannot write
          the simulation, you have not yet stated the problem.
        </Li>
      </Ul>

      <H2>Practice problems</H2>
      <P>
        Five practice questions that test whether the dissection stuck — in each, the work is stating the
        experiment; the computing is easy.
      </P>
      <Callout kind="note" title="Problem 1 — pricing truncated St. Petersburg">
        <P>
          A casino with a bankroll of <MathInline>{"2^{30}"}</MathInline> offers St. Petersburg: payout{" "}
          <MathInline>{"2^k"}</MathInline> if the first head lands on toss <MathInline>{"k"}</MathInline>, capped at{" "}
          <MathInline>{"2^{30}"}</MathInline> (thirty straight tails pays the cap). What is the fair price?
        </P>
        <P>
          <Strong>Solution.</Strong> Split at the cap. For <MathInline>{"k \\le 30"}</MathInline> each term
          contributes <MathInline>{"2^{-k} \\cdot 2^k = 1"}</MathInline>: total 30. The cap event — thirty tails —
          has probability <MathInline>{"2^{-30}"}</MathInline> and pays <MathInline>{"2^{30}"}</MathInline>:
          contribution exactly 1. Fair price:{" "}
          <MathInline>{"\\mathbb{E}[X \\wedge 2^{30}] = 30 + 1 = 31"}</MathInline>. Doubling the bankroll to{" "}
          <MathInline>{"2^{31}"}</MathInline> adds exactly $1 — value accrues one dollar per <em>doubling</em> of
          the guarantor, so the uncapped game&rsquo;s street price is roughly <MathInline>{"\\log_2"}</MathInline>{" "}
          of whatever you believe they can pay. Expectation is only as real as the tail that carries it.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — two envelopes with a stated prior">
        <P>
          The pair is <MathInline>{"(10, 20)"}</MathInline> with probability <MathInline>{"0.7"}</MathInline> and{" "}
          <MathInline>{"(20, 40)"}</MathInline> with probability <MathInline>{"0.3"}</MathInline>; you open a
          uniformly chosen envelope. For each possible observation, should you switch?
        </P>
        <P>
          <Strong>Solution.</Strong> Observing 10: you certainly hold the smaller of{" "}
          <MathInline>{"(10, 20)"}</MathInline> — switch, gaining 10. Observing 40: certainly the larger — keep.
          Observing 20: both pairs produce it with likelihood <MathInline>{"1/2"}</MathInline>, so the posterior
          equals the prior and{" "}
          <MathInline>{"\\mathbb{E}[\\text{other} \\mid 20] = 0.7 \\times 10 + 0.3 \\times 40 = 7 + 12 = 19 < 20"}</MathInline>{" "}
          — keep (the text&rsquo;s threshold: <MathInline>{"0.7 > 2/3"}</MathInline>, so barely). Sanity check: any
          unconditional rule averages <MathInline>{"0.7 \\times 15 + 0.3 \\times 30 = 19.5"}</MathInline>; the
          optimal rule averages <MathInline>{"0.35(20) + 0.50(20) + 0.15(40) = 23"}</MathInline>. Information plus
          a prior beats any unconditional rule — and without a prior, &ldquo;should I switch?&rdquo; is not a
          question.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — boy–girl, by procedure">
        <P>
          A colleague has two children. Compute <MathInline>{"P(\\text{both boys})"}</MathInline> under three
          procedures: (a) you ask &ldquo;is at least one a boy?&rdquo; and she says yes; (b) you meet one child,
          chosen at random, and it is a boy; (c) she says &ldquo;my eldest is a boy.&rdquo;
        </P>
        <P>
          <Strong>Solution.</Strong> Prior: <MathInline>{"BB, BG, GB, GG"}</MathInline> each{" "}
          <MathInline>{"1/4"}</MathInline> (order = age). (a) The yes has likelihood 1 for{" "}
          <MathInline>{"BB, BG, GB"}</MathInline> and 0 for <MathInline>{"GG"}</MathInline>:{" "}
          <MathInline>{"P = \\tfrac{1/4}{3/4} = 1/3"}</MathInline>. (b) Likelihoods: 1 for{" "}
          <MathInline>{"BB"}</MathInline>, <MathInline>{"1/2"}</MathInline> for each mixed family, 0 for{" "}
          <MathInline>{"GG"}</MathInline>:{" "}
          <MathInline>{"P = \\tfrac{1/4}{1/4 + 1/8 + 1/8} = 1/2"}</MathInline>. (c) Deletes{" "}
          <MathInline>{"GB, GG"}</MathInline>: <MathInline>{"P = 1/2"}</MathInline>. One visible fact, three
          procedures, answers <MathInline>{"1/3, 1/2, 1/2"}</MathInline> — (b) matches (c) because a random meeting
          that shows a boy is equivalent to designating a specific child and finding it male. The takeaway:
          evidence is a <em>procedure with an outcome</em>, never an outcome alone.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — verify a non-transitive triple">
        <P>
          Verify by explicit counting that <MathInline>{"A = \\{2, 4, 9\\}"}</MathInline>,{" "}
          <MathInline>{"B = \\{1, 6, 8\\}"}</MathInline>, <MathInline>{"C = \\{3, 5, 7\\}"}</MathInline> (faces
          doubled on real dice) form a cycle, and show that the cycle survives even though the three dice have{" "}
          <em>equal means</em>.
        </P>
        <P>
          <Strong>Solution.</Strong> Means first: <MathInline>{"(2 + 4 + 9)/3 = (1 + 6 + 8)/3 = (3 + 5 + 7)/3 = 5"}</MathInline>{" "}
          — identical, so the cycle owes nothing to a mean edge. Count wins over the 9 value pairs:{" "}
          <MathInline>{"A > B"}</MathInline> on{" "}
          <MathInline>{"\\{(2,1), (4,1), (9,1), (9,6), (9,8)\\}"}</MathInline>: 5/9.{" "}
          <MathInline>{"B > C"}</MathInline> on{" "}
          <MathInline>{"\\{(6,3), (6,5), (8,3), (8,5), (8,7)\\}"}</MathInline>: 5/9.{" "}
          <MathInline>{"C > A"}</MathInline> on{" "}
          <MathInline>{"\\{(3,2), (5,2), (5,4), (7,2), (7,4)\\}"}</MathInline>: 5/9. Each die beats the next with
          probability <MathInline>{"5/9 \\approx 0.556"}</MathInline> around a closed loop. The mechanism: each die
          concentrates its losses into catastrophic face-offs while grinding narrow wins elsewhere — winning{" "}
          <em>often</em> and losing <em>big</em> is invisible to head-to-head records, the same signature as
          strategies with high win rates and fat left tails.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — construct a Simpson reversal">
        <P>
          Construct explicit trade counts for two strategies across two regimes such that A has a strictly higher
          win rate than B in each regime but a strictly lower win rate overall, and say which comparison a capital
          allocator should trust.
        </P>
        <P>
          <Strong>Solution.</Strong> With 100 trades each — strategy A: trending{" "}
          <MathInline>{"9/10 = 90\\%"}</MathInline>, choppy <MathInline>{"20/90 \\approx 22.2\\%"}</MathInline> —
          overall <MathInline>{"29/100 = 29\\%"}</MathInline>. Strategy B: trending{" "}
          <MathInline>{"78/90 \\approx 86.7\\%"}</MathInline>, choppy <MathInline>{"2/10 = 20\\%"}</MathInline> —
          overall <MathInline>{"80/100 = 80\\%"}</MathInline>. Per-regime: A wins both, 90% vs 86.7% and 22.2% vs
          20%. Aggregate: B by 51 points. The reversal engine is the weighting —{" "}
          <MathInline>{"0.29 = 0.1(0.9) + 0.9(0.222)"}</MathInline> versus{" "}
          <MathInline>{"0.80 = 0.9(0.867) + 0.1(0.2)"}</MathInline>: A spends 90% of its trades where everyone
          loses. Which to trust depends on what is <em>chosen</em>: if regime exposure can be overridden (trade A
          only in trends), the conditional rates govern; if each strategy&rsquo;s regime mix is baked into its
          signal, the aggregate is what your capital will experience. Simpson&rsquo;s paradox is never a
          contradiction — it is a question about who controls the weights.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> Part III begins with the workhorse toolkit for taming randomness quantitatively —
        Markov, Chebyshev, Chernoff, and friends:{" "}
        <A href="/probstats/inequalities-and-bounds">Inequalities &amp; tail bounds</A>.
      </P>
    </>
  );
}
