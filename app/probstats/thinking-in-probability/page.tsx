import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Thinking in probability" };

export default function Page() {
  return (
    <>
      <H1>Thinking in probability</H1>
      <Lead>
        Before the theorems comes a habit of mind. This chapter fixes what a probability actually <em>is</em> — a
        long-run frequency, a degree of belief, and above all a number you should be willing to bet at — and then
        installs the working practices that make the rest of the series land: name the experiment, write the sample
        space, translate percentages into natural frequencies, and simulate whenever intuition and algebra disagree.
        None of this is decoration. Most wrong answers in probability are not calculation errors; they are answers
        to a different, unstated question.
      </Lead>

      <Callout kind="tip" title="Intuition — a probability is a price">
        <P>
          Every statement of the form &ldquo;the probability of <MathInline>{"A"}</MathInline> is{" "}
          <MathInline>{"p"}</MathInline>&rdquo; can be cashed out as a price: you should be indifferent to buying or
          selling, at <MathInline>{"p"}</MathInline> dollars, a ticket that pays $1 if <MathInline>{"A"}</MathInline>{" "}
          happens and $0 otherwise. This single reframing does three jobs at once. It makes vague beliefs{" "}
          <em>testable</em> — would you really pay 70 cents on that ticket? It makes incoherent beliefs{" "}
          <em>expensive</em> — anyone whose prices violate the axioms can be arbitraged, as we prove below. And it
          connects the whole subject to markets, where prices of binary claims <em>are</em> crowd-sourced
          probability estimates. When a problem feels slippery, ask: what ticket is being priced, and what
          experiment settles it?
        </P>
      </Callout>

      <H2>Two readings of one number</H2>
      <P>
        The <Strong>frequentist</Strong> reading: probability is long-run relative frequency. Say the experiment can
        be repeated independently under identical conditions — flips of a coin, hands of a shuffled deck. Then{" "}
        <MathInline>{"P(A)"}</MathInline> is the value the running fraction of occurrences settles toward:
      </P>
      <Math>{"\\frac{\\#\\{\\text{occurrences of } A \\text{ in } n \\text{ trials}\\}}{n} \\;\\longrightarrow\\; P(A) \\quad \\text{as } n \\to \\infty."}</Math>
      <P>
        The <Strong>Bayesian</Strong> reading: probability is a degree of belief held by a particular agent with
        particular information — perfectly meaningful for one-off events (&ldquo;this strategy has a real
        edge&rdquo;, &ldquo;this election goes to the incumbent&rdquo;) where no repetition is available. Different
        agents with different information may legitimately hold different probabilities for the same event.
      </P>
      <P>
        The crucial fact is that <em>both readings obey the same arithmetic</em> — the Kolmogorov axioms, stated
        and mined in <A href="/probstats/probability-axioms">axioms, conditioning &amp; Bayes</A>. Frequencies obey
        them because proportions do: counts of disjoint events add. Beliefs obey them because betting prices that
        don&rsquo;t can be exploited (next section). So the machinery of this series works verbatim under either
        interpretation, and we will move freely between them: frequencies when we simulate, beliefs when we price
        an uncertain one-off. The bridge between the two — the guarantee that frequencies converge to the number
        beliefs should track — is the law of large numbers, proved in{" "}
        <A href="/probstats/lln-and-clt">LLN &amp; the CLT</A> and visible below.
      </P>
      <ChartFigure
        name="ps/freq_convergence"
        alt="Running relative frequency of heads for five independent coin-flip sequences on a logarithmic x-axis, wobbling wildly at small n and converging into a shrinking band around one half"
        caption="Five independent coin-flip sequences, running frequency of heads, log-x scale. Early on the paths swing violently — 10 flips can easily show 70% heads — then all of them are squeezed into the ±1/√n band around 1/2. Convergence happens by dilution, not compensation: an early surplus of 7 heads in 10 is never 'corrected' by extra tails, it is simply drowned by thousands of later flips that average 50/50."
      />
      <Callout kind="warn" title="Dilution, not compensation">
        <P>
          The figure is the antidote to the gambler&rsquo;s fallacy before we even define independence. After five
          heads, tails is not &ldquo;due&rdquo;: the coin has no memory, and{" "}
          <MathInline>{"P(H_6 \\mid H_1 \\cdots H_5) = \\tfrac12"}</MathInline>. What the law of large numbers
          actually promises is that the early excess — a fixed <em>count</em> of about{" "}
          <MathInline>{"+2.5"}</MathInline> heads — becomes a vanishing <em>fraction</em>{" "}
          <MathInline>{"2.5/n \\to 0"}</MathInline>. Absolute deviations grow like{" "}
          <MathInline>{"\\sqrt{n}"}</MathInline> even as relative ones shrink like{" "}
          <MathInline>{"1/\\sqrt{n}"}</MathInline>. Traders who &ldquo;size up because the strategy is due a
          win&rdquo; are betting on compensation, and compensation does not exist.
        </P>
      </Callout>

      <H2>Odds, fair bets, and implied probability</H2>
      <P>
        Betting language predates probability theory and remains the fastest way to move numbers around. Odds of{" "}
        <MathInline>{"a\\,{:}\\,b"}</MathInline> <em>against</em> an event mean: stake <MathInline>{"b"}</MathInline>{" "}
        to win <MathInline>{"a"}</MathInline>. The conversions to memorise cold:
      </P>
      <Math>{"\\text{odds } a\\,{:}\\,b \\text{ against } \\;\\Longleftrightarrow\\; p = \\frac{b}{a+b}, \\qquad \\text{odds for} = \\frac{p}{1-p}, \\qquad \\text{decimal odds } d \\;\\Longleftrightarrow\\; p = \\frac{1}{d}."}</Math>
      <P>
        A bet is <Strong>fair</Strong> when its expected profit is zero: staking <MathInline>{"p"}</MathInline> to
        win <MathInline>{"1-p"}</MathInline> on an event of probability <MathInline>{"p"}</MathInline> has
        expectation <MathInline>{"p(1-p) - (1-p)p = 0"}</MathInline>. Run the logic backwards and any quoted price
        becomes an <Strong>implied probability</Strong>: a contract paying $1 if the Fed cuts, trading at $0.62,
        is the market asserting <MathInline>{"P(\\text{cut}) \\approx 0.62"}</MathInline>. Odds of 3:1 against a
        horse assert <MathInline>{"P = \\tfrac{1}{4}"}</MathInline>.
      </P>
      <Callout kind="tip" title="Proof sketch — incoherent prices get arbitraged (the Dutch book)">
        <P>
          Suppose your ticket prices <MathInline>{"q(\\cdot)"}</MathInline> violate additivity: for disjoint{" "}
          <MathInline>{"A"}</MathInline> and <MathInline>{"B"}</MathInline> you quote{" "}
          <MathInline>{"q(A) + q(B) > q(A \\cup B)"}</MathInline>. An opponent sells you the two separate tickets
          and buys the combined one, pocketing the difference{" "}
          <MathInline>{"q(A) + q(B) - q(A \\cup B) > 0"}</MathInline> up front. At settlement the payoffs cancel
          exactly — in every outcome, the two small tickets together pay precisely what the big ticket pays — so
          the opponent&rsquo;s profit is riskless. The same construction punishes{" "}
          <MathInline>{"q(\\Omega) \\ne 1"}</MathInline> and negative prices. <span>&#9632;</span> Conclusion
          (de Finetti): prices immune to guaranteed loss <em>must</em> satisfy non-negativity, normalisation and
          additivity — belief, if it is to be coherent, is forced into the same axioms that frequencies satisfy
          automatically. This is why one calculus serves both readings.
        </P>
      </Callout>
      <Callout kind="tip" title="Worked example — the two bets that started the subject (de Méré, 1654)">
        <P>
          The Chevalier de Méré profitably bet even money on &ldquo;at least one 6 in 4 rolls of a die&rdquo;,
          then switched to &ldquo;at least one double-6 in 24 rolls of two dice&rdquo; — reasoning by proportion
          that <MathInline>{"4/6 = 24/36"}</MathInline> made them equivalent — and started losing. Complements
          settle it:{" "}
          <MathInline>{"P_1 = 1 - (5/6)^4 = 1 - \\tfrac{625}{1296} \\approx 0.5177"}</MathInline>, while{" "}
          <MathInline>{"P_2 = 1 - (35/36)^{24} \\approx 0.4914"}</MathInline>. One bet is 1.8 points above fair,
          the other 0.9 below — invisible over an evening, ruinous over a season, and exactly the kind of thin
          edge the running-frequency figure above needs thousands of trials to reveal. The correspondence between
          Pascal and Fermat that resolved this is the founding document of probability: the subject was born
          pricing bets, and this series keeps that lens.
        </P>
      </Callout>
      <Callout kind="note" title="Quant lens — a market price is a probability estimate">
        <P>
          The betting-price view is not a metaphor in finance; it is the job description. A binary option&rsquo;s
          price <em>is</em> the risk-neutral probability of its event; a prediction-market contract at 62 cents{" "}
          <em>is</em> an aggregated forecast of 62%; a bookmaker&rsquo;s odds grid <em>is</em> a probability
          distribution with a fee smeared across it (Problem 1 extracts the fee). Trading against a price is
          therefore an assertion that your probability is better than the market&rsquo;s — which is why
          calibration, covered below, is a trader&rsquo;s core competency, and why every backtest in{" "}
          <A href="/tutorials/probability-and-distributions">probability &amp; distributions for trading</A> is
          ultimately a claim about whose probabilities are sharper. Edge is a probability disagreement, monetised.
        </P>
      </Callout>

      <H2>Name the experiment, write the sample space</H2>
      <P>
        The single most protective habit in probability: before computing anything, say precisely{" "}
        <em>what is being done</em> — the experiment — and list <em>what can happen</em> — the sample space{" "}
        <MathInline>{"\\Omega"}</MathInline>. Most famous &ldquo;paradoxes&rdquo; are not deep; they are two
        parties silently using different experiments. &ldquo;A family has two children and one is a boy&rdquo;
        means one thing if a child was met at random and another if the family was selected for containing a boy —
        different experiments, different answers (<MathInline>{"\\tfrac12"}</MathInline> versus{" "}
        <MathInline>{"\\tfrac13"}</MathInline>), both computed honestly in{" "}
        <A href="/probstats/probability-axioms">the conditioning chapter</A>. Until the experiment is named, the
        question has no answer.
      </P>
      <Callout kind="tip" title="Worked example — Leibniz's error: is 11 or 12 more likely?">
        <P>
          Leibniz claimed 11 and 12 are equally likely totals for two dice, &ldquo;since each can be made in one
          way&rdquo;: <MathInline>{"5+6"}</MathInline> and <MathInline>{"6+6"}</MathInline>. The mistake is an
          unstated sample space of unordered pairs, which are <em>not</em> equally likely. The honest space is the
          36 <em>ordered</em> outcomes, each with probability <MathInline>{"1/36"}</MathInline> because the dice
          are distinct physical objects: 11 arises as <MathInline>{"(5,6)"}</MathInline> or{" "}
          <MathInline>{"(6,5)"}</MathInline>, giving{" "}
          <MathInline>{"P(11) = \\tfrac{2}{36} = \\tfrac{1}{18} \\approx 0.0556"}</MathInline>, while 12 needs the
          single outcome <MathInline>{"(6,6)"}</MathInline>:{" "}
          <MathInline>{"P(12) = \\tfrac{1}{36} \\approx 0.0278"}</MathInline> — half as likely. The lesson
          generalises: &ldquo;equally likely&rdquo; is a physical claim about the experiment, never a free
          assumption about whatever categories you happened to write down.{" "}
          <A href="/probstats/counting-and-combinatorics">Counting &amp; combinatorics</A> builds the systematic
          version: choose a space of equally likely outcomes first, then count.
        </P>
      </Callout>

      <H2>Where raw intuition fails — and why</H2>
      <P>
        Human probability intuition was trained on small samples and vivid stories, and it fails in patterned,
        predictable ways. Knowing the failure modes by name is half the cure:
      </P>
      <Ul>
        <Li>
          <Strong>The law of small numbers.</Strong> We expect small samples to look like the population. They
          don&rsquo;t: 10 flips of a fair coin give 70%+ heads about 17% of the time. A hospital averaging 15
          births a day will record far more 60%-boy days than one averaging 45 — smaller samples fluctuate more, a
          fact quantified by the <MathInline>{"1/\\sqrt{n}"}</MathInline> scaling in{" "}
          <A href="/probstats/lln-and-clt">LLN &amp; the CLT</A>. Every &ldquo;hot streak&rdquo; read off a
          20-trade sample commits this error.
        </Li>
        <Li>
          <Strong>Representativeness.</Strong> HTHTTH looks &ldquo;more random&rdquo; than HHHHHH, so people call
          it more likely. Both are single outcomes of the same experiment, probability{" "}
          <MathInline>{"(1/2)^6 = 1/64"}</MathInline> each. The intuition is answering a different question — how
          likely is a sequence <em>of that general appearance</em> — and Problem 4 shows that question has a
          respectable answer the intuition is crudely tracking. The trap is swapping questions without noticing.
        </Li>
        <Li>
          <Strong>Stories over frequencies.</Strong> Adding detail makes a scenario more <em>plausible</em> but
          strictly less <em>probable</em>: &ldquo;a crash triggered by a failed bond auction&rdquo; is a subset of
          &ldquo;a crash&rdquo;, yet the vivid version gets the higher number from most people (the conjunction
          fallacy). Monotonicity — <MathInline>{"A \\subseteq B \\Rightarrow P(A) \\le P(B)"}</MathInline>, proved
          from the axioms in <A href="/probstats/probability-axioms">the next chapter</A> — is the two-line refutation.
        </Li>
        <Li>
          <Strong>Base-rate neglect.</Strong> A striking piece of evidence (a positive test, a stellar backtest)
          swamps the boring background rate of the thing being tested for. The full accounting is Bayes&rsquo;
          theorem, dissected with numbers in{" "}
          <A href="/probstats/probability-axioms">axioms, conditioning &amp; Bayes</A>; the preview is that when
          genuine cases are rare, <em>most alarms are false</em>, no matter how good the alarm.
        </Li>
      </Ul>
      <Callout kind="warn" title="Intuition is a hypothesis generator, not a judge">
        <P>
          The point of cataloguing biases is not to distrust intuition wholesale — Part II of this series is
          devoted to <em>building</em> reliable intuition through symmetry, expectation tricks and limiting cases.
          The point is procedural: intuition proposes, arithmetic disposes. When a probability feels obvious,
          that feeling is data about your cognition, not about the dice. Write the sample space, or run the
          simulation, before the feeling hardens into an answer.
        </P>
      </Callout>

      <H2>Think in natural frequencies</H2>
      <P>
        Percentages are a compressed format the brain decodes badly; whole numbers of cases decode cleanly. The
        repair, due to Gigerenzer: restate every percentage problem as counts in a concrete population —
        &ldquo;out of 10,000 cases&hellip;&rdquo; — and watch the confusion evaporate. Take the classic screening
        setup (1% prevalence, 99% sensitivity, 5% false-positive rate) that defeats a majority of physicians when
        posed in percentages. In natural frequencies:
      </P>
      <Ul>
        <Li>Out of 10,000 people, <Strong>100</Strong> have the condition; <Strong>9,900</Strong> do not.</Li>
        <Li>Of the 100 with it, <Strong>99</Strong> test positive.</Li>
        <Li>Of the 9,900 without it, 5% — <Strong>495</Strong> — also test positive.</Li>
        <Li>
          So the positives number <MathInline>{"99 + 495 = 594"}</MathInline>, of whom{" "}
          <MathInline>{"99/594 = \\tfrac{1}{6} \\approx 16.7\\%"}</MathInline> actually have the condition.
        </Li>
      </Ul>
      <P>
        No formula was needed — the frequency format <em>is</em> the computation, because it carries the base rate
        (100 versus 9,900) in plain sight instead of hiding it inside a conditional percentage. The habit for this
        series: whenever conditional probabilities tangle, drop to a population of 10,000 and count. Bayes&rsquo;
        theorem, when we prove it in{" "}
        <A href="/probstats/probability-axioms">axioms, conditioning &amp; Bayes</A>, will simply be this table
        turned into algebra.
      </P>

      <H2>Simulation as ground truth</H2>
      <P>
        This series has a standing rule: <Strong>when intuition and algebra disagree, simulate</Strong>. A Monte
        Carlo run is an experiment — probability practised as an experimental science — and it is astonishingly
        cheap insurance: a five-line script settles arguments that verbal reasoning can sustain for hours. The
        error of a simulated probability shrinks like{" "}
        <MathInline>{"\\sqrt{p(1-p)/n} \\le \\tfrac{1}{2\\sqrt{n}}"}</MathInline> (the CLT again, and the same{" "}
        <MathInline>{"1/\\sqrt{n}"}</MathInline> band as the coin-flip figure), so{" "}
        <MathInline>{"n = 10^5"}</MathInline> trials pins any probability to about{" "}
        <MathInline>{"\\pm 0.003"}</MathInline> — ample to catch every conceptual error, which tends to be off by
        far more. The full craft — variance reduction, convergence diagnostics, when Monte Carlo beats quadrature
        — is developed in <A href="/probstats/monte-carlo-methods">Monte Carlo methods</A>; here we establish the
        reflex.
      </P>
      <P>
        A demonstration on two awkward-feeling questions. First: roll a die 10 times — what is the chance some
        adjacent pair of rolls is equal? Intuition flails; the algebra is a clean chain-rule product (each of the 9
        gaps independently avoids a match with probability <MathInline>{"5/6"}</MathInline>):{" "}
        <MathInline>{"1 - (5/6)^9 \\approx 0.8062"}</MathInline>. Second: what is the fair price of this game —
        roll a die, then either keep the face value in dollars or re-roll once and keep the second roll? Optimal
        play re-rolls 1, 2, 3 (anything below the re-roll&rsquo;s expected value{" "}
        <MathInline>{"3.5"}</MathInline>), giving{" "}
        <MathInline>{"\\tfrac{4+5+6}{6} + \\tfrac{3}{6}\\cdot 3.5 = 2.5 + 1.75 = 4.25"}</MathInline>. The
        simulation checks both:
      </P>
      <CodeBlock
        filename="simulate_vs_exact.py"
        code={`import numpy as np

rng = np.random.default_rng(7)
trials = 200_000

# 1) P(at least one equal adjacent pair in 10 die rolls)
rolls = rng.integers(1, 7, size=(trials, 10))
has_pair = (rolls[:, 1:] == rolls[:, :-1]).any(axis=1)
exact = 1 - (5 / 6) ** 9
print(f"adjacent pair: sim {has_pair.mean():.4f}   exact 1-(5/6)^9 = {exact:.4f}")

# 2) Fair price of: roll a die, keep it, or re-roll once and keep that
first = rng.integers(1, 7, trials)
second = rng.integers(1, 7, trials)
payoff = np.where(first >= 4, first, second)   # optimal: re-roll 1, 2, 3
print(f"re-roll game:  sim {payoff.mean():.4f}   exact 17/4  = {17 / 4:.4f}")

# Monte Carlo standard error ~ sqrt(p(1-p)/n): here about 0.0009 for the
# probability — a conceptual error (wrong sample space, wrong conditioning)
# is typically 10-100x larger, so the sim catches it instantly.`}
      />
      <P>
        Note the division of labour: the simulation does not <em>replace</em> the exact answer — it{" "}
        <em>audits</em> it. When the two agree to three decimals you have independent confirmation of both the
        algebra and the code; when they disagree, one of your two models of the experiment is wrong, and finding
        which is where the real learning happens. Problem 5 makes you run this loop yourself.
      </P>

      <H2>Calibration — making &ldquo;70% confident&rdquo; mean something</H2>
      <P>
        If probabilities are prices, a forecaster can be audited like a market-maker. A forecaster is{" "}
        <Strong>calibrated</Strong> when, among all the occasions she says &ldquo;70%&rdquo;, the event happens
        about 70% of the time — and likewise at every stated level. Calibration is what elevates &ldquo;70%
        confident&rdquo; from mood to measurement: it is a frequentist property of your Bayesian utterances, the
        two readings of probability shaking hands.
      </P>
      <P>
        The standard audit is the <Strong>Brier score</Strong> — mean squared error between forecasts{" "}
        <MathInline>{"f_i \\in [0,1]"}</MathInline> and outcomes <MathInline>{"o_i \\in \\{0,1\\}"}</MathInline>:
      </P>
      <Math>{"\\text{BS} = \\frac{1}{N} \\sum_{i=1}^{N} (f_i - o_i)^2 \\qquad \\text{(lower is better; saying } 0.5 \\text{ always scores } 0.25\\text{)}."}</Math>
      <P>
        Worked micro-example: forecasts <MathInline>{"0.9, 0.7, 0.3"}</MathInline> with outcomes{" "}
        <MathInline>{"1, 1, 0"}</MathInline> score{" "}
        <MathInline>{"\\tfrac{0.01 + 0.09 + 0.09}{3} \\approx 0.063"}</MathInline> — far better than the 0.25 of a
        permanent fence-sitter. The Brier score is a <em>proper</em> scoring rule: your expected score is
        minimised by reporting your true belief, so it cannot be gamed by strategic exaggeration or hedging —
        honesty is the optimal policy, by construction. It also decomposes into calibration (are your 70%s really
        70%?) plus resolution (do your forecasts actually separate the 1s from the 0s?), so the audit tells you{" "}
        <em>which</em> skill you lack. A trading model&rsquo;s predicted win probabilities deserve exactly this
        audit before its P&amp;L is believed — a theme{" "}
        <A href="/tutorials/probability-and-distributions">the applied series</A> returns to with real backtests.
      </P>

      <H2>The road from here</H2>
      <P>
        The series builds in deliberate order. First the grammar:{" "}
        <A href="/probstats/counting-and-combinatorics">counting &amp; combinatorics</A> makes &ldquo;equally
        likely outcomes&rdquo; a computational tool, and{" "}
        <A href="/probstats/probability-axioms">axioms, conditioning &amp; Bayes</A> turns today&rsquo;s informal
        rules — prices must cohere, learning shrinks the sample space, base rates dominate — into theorems. Then
        the objects: random variables, expectation and variance, the named distributions, and joint behaviour.
        Then the payoff, the intuition toolkit of Part II: symmetry arguments that answer in one line what
        integrals answer in ten, indicator tricks, conditioning strategies, and the limit theorems —{" "}
        <A href="/probstats/lln-and-clt">LLN &amp; CLT</A> — that explain when averages can be trusted. Throughout,{" "}
        <A href="/probstats/monte-carlo-methods">simulation</A> rides shotgun as the experimental check on every
        claimed answer. The destination is not a formula sheet; it is the ability to look at an uncertain
        situation, name the experiment, and price it.
      </P>

      <H2>Practice problems</H2>
      <P>
        Five problems to test the habits before the machinery arrives — each is solvable with nothing but
        today&rsquo;s tools: honest sample spaces, odds arithmetic, natural frequencies, and simulation.
      </P>
      <Callout kind="note" title="Problem 1 — the bookmaker's hidden fee">
        <P>
          A bookmaker quotes decimal odds of 1.80 on team A and 2.10 on team B (no draw possible). What
          probabilities do these prices imply, why do they sum to more than 1, and what is the bookmaker&rsquo;s
          margin?
        </P>
        <P>
          <Strong>Solution.</Strong> Implied probabilities are reciprocals:{" "}
          <MathInline>{"1/1.80 \\approx 0.5556"}</MathInline> and{" "}
          <MathInline>{"1/2.10 \\approx 0.4762"}</MathInline>, summing to{" "}
          <MathInline>{"1.0317"}</MathInline>. A coherent probability measure must sum to 1 over a partition — so
          these are not probabilities but <em>prices with a fee baked in</em>: the overround or vig, here{" "}
          <MathInline>{"3.17\\%"}</MathInline>. The Dutch book argument runs in reverse: because the quoted prices
          sum to more than 1, a bettor backing both sides in proportion locks in a guaranteed <em>loss</em> of
          about 3.1% — which is precisely the bookmaker&rsquo;s guaranteed profit. To recover the
          bookmaker&rsquo;s actual opinion, renormalise:{" "}
          <MathInline>{"0.5556/1.0317 \\approx 0.538"}</MathInline> and{" "}
          <MathInline>{"0.4762/1.0317 \\approx 0.462"}</MathInline>. Lesson: market prices are probability
          estimates <em>plus transaction costs</em>, and the axioms are the tool that separates the two.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — fair price of a die game with re-rolls">
        <P>
          You roll a fair die and are paid the face value in dollars, but you may re-roll up to two times (each
          re-roll discards the previous face; you must keep the last roll). What is the fair price of this game?
        </P>
        <P>
          <Strong>Solution.</Strong> Work backwards from the end — the pattern behind every optimal-stopping
          problem. With no re-rolls left the value is <MathInline>{"\\mathbb{E}[\\text{die}] = 3.5"}</MathInline>.
          With one re-roll left, keep any face beating 3.5, i.e. 4, 5, 6:{" "}
          <MathInline>{"V_1 = \\tfrac{4+5+6}{6} + \\tfrac{3}{6}(3.5) = 2.5 + 1.75 = 4.25"}</MathInline>. With two
          re-rolls left, the continuation is worth 4.25, so keep only 5 or 6:{" "}
          <MathInline>{"V_2 = \\tfrac{5+6}{6} + \\tfrac{4}{6}(4.25) = \\tfrac{11}{6} + \\tfrac{17}{6} = \\tfrac{28}{6} = 4\\tfrac{2}{3} \\approx 4.67"}</MathInline>.
          Fair price: <MathInline>{"\\$4.67"}</MathInline>, versus <MathInline>{"\\$4.25"}</MathInline> with one
          re-roll and <MathInline>{"\\$3.50"}</MathInline> with none. Each option adds value, but with sharply
          diminishing returns (<MathInline>{"+0.75"}</MathInline>, then <MathInline>{"+0.42"}</MathInline>) — and
          notice the threshold <em>rises</em> as options remain: more optionality makes you pickier. That is the
          germ of option pricing, met again in the applied series.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — a scary headline, in natural frequencies">
        <P>
          A security screening system catches 99% of genuine threats, with a 2% false-alarm rate on innocent
          travellers. Genuine threats are 1 in 1,000. The system flags a traveller. Restate in natural
          frequencies and find the probability the traveller is a genuine threat.
        </P>
        <P>
          <Strong>Solution.</Strong> Take 100,000 travellers. Genuine threats:{" "}
          <MathInline>{"100"}</MathInline>, of whom <MathInline>{"99"}</MathInline> are flagged. Innocent:{" "}
          <MathInline>{"99{,}900"}</MathInline>, of whom 2% — <MathInline>{"1{,}998"}</MathInline> — are also
          flagged. Total flags: <MathInline>{"99 + 1{,}998 = 2{,}097"}</MathInline>, so{" "}
          <MathInline>{"P(\\text{threat} \\mid \\text{flag}) = 99/2097 \\approx 4.7\\%"}</MathInline> — about 1
          flag in 21, despite the &ldquo;99% accurate&rdquo; headline. The frequency table shows why instantly:
          the innocent pool is 999 times larger, so even a 2% leak from it (1,998) swamps a 99% catch from the
          tiny threat pool (99). Lesson: any detector of a rare condition is mostly measuring its own
          false-alarm rate — the theme formalised as Bayes&rsquo; theorem in{" "}
          <A href="/probstats/probability-axioms">the next chapter but one</A>.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — which sequence is more likely?">
        <P>
          A fair coin is flipped six times. (a) Which is more likely: HTHTTH or HHHHHH? (b) Which is more likely:
          a sequence with three heads and three tails in some order, or a sequence with six heads? Explain why
          honest answers to (a) and (b) differ.
        </P>
        <P>
          <Strong>Solution.</Strong> (a) Equally likely. Each specific length-6 sequence is a single outcome of
          the sample space of <MathInline>{"2^6 = 64"}</MathInline> equally likely strings:{" "}
          <MathInline>{"1/64 \\approx 1.56\\%"}</MathInline> apiece. (b) Now the events are <em>sets</em> of
          outcomes: &ldquo;three of each&rdquo; contains{" "}
          <MathInline>{"\\binom{6}{3} = 20"}</MathInline> strings, probability{" "}
          <MathInline>{"20/64 = 31.25\\%"}</MathInline>, versus <MathInline>{"1/64"}</MathInline> for the single
          all-heads string — twenty times more likely. The representativeness illusion is the brain silently
          answering (b) when asked (a): HTHTTH gets credit for the 19 siblings that share its <em>look</em>. Both
          intuitions are correct answers — to different questions about different events in the same sample
          space. Lesson: an unstated sample space, or an unstated event, is where wrong answers are manufactured;
          name both and the paradox dissolves.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — design the simulation: sum 7 before sum 8">
        <P>
          Two dice are rolled repeatedly. What is the probability a sum of 7 appears before a sum of 8? Design
          the Monte Carlo estimate, predict its standard error at{" "}
          <MathInline>{"n = 100{,}000"}</MathInline> trials, and verify against the exact answer.
        </P>
        <P>
          <Strong>Solution.</Strong> <em>Simulation design:</em> one trial = roll pairs until the sum is 7 or 8;
          record a win on 7. Loop <MathInline>{"n"}</MathInline> trials, report the win fraction. (Vectorised
          shortcut: rolls with sums other than 7 or 8 are irrelevant, so equivalently draw from the conditional
          distribution over decisive rolls only.) <em>Exact answer:</em> that same observation done analytically —
          only the first decisive roll matters, and among decisive sums,{" "}
          <MathInline>{"P(7) = \\tfrac{6}{36}"}</MathInline> vs <MathInline>{"P(8) = \\tfrac{5}{36}"}</MathInline>,
          so{" "}
          <MathInline>{"P(7 \\text{ first}) = \\tfrac{6/36}{6/36 + 5/36} = \\tfrac{6}{11} \\approx 0.5455"}</MathInline>.
          <em> Error budget:</em>{" "}
          <MathInline>{"\\sqrt{p(1-p)/n} = \\sqrt{0.5455 \\times 0.4545 / 10^5} \\approx 0.0016"}</MathInline>, so
          the simulation should land within about <MathInline>{"\\pm 0.003"}</MathInline> of{" "}
          <MathInline>{"0.5455"}</MathInline> — if it reads 0.58, the <em>code</em> is wrong, not the luck.
          Lesson: a simulation is only evidence once you have predicted its error bar; and the analytic trick —
          condition on the first decisive trial and ignore the rest — is the renormalisation idea that powers{" "}
          <A href="/probstats/probability-axioms">conditioning</A> and, much later, craps and first-passage
          problems in <A href="/probstats/monte-carlo-methods">Monte Carlo methods</A>.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> the &ldquo;equally likely outcomes&rdquo; promise gets its engine — permutations,
        combinations, and the art of counting without listing:{" "}
        <A href="/probstats/counting-and-combinatorics">Counting &amp; combinatorics</A>.
      </P>
    </>
  );
}
