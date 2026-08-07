import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Conditional expectation" };

export default function Page() {
  return (
    <>
      <H1>Conditional expectation</H1>
      <Lead>
        Part I treated <MathInline>{"\\mathbb{E}[X \\mid Y]"}</MathInline> as a passing tool; this chapter makes it
        the main character. The idea unfolds as a ladder — condition on an event, then on a value, then realise the
        whole family of values assembles into a <em>random variable</em> — and once you see{" "}
        <MathInline>{"\\mathbb{E}[X \\mid Y]"}</MathInline> as an object in its own right, three of the most useful
        theorems in probability fall out almost for free: the tower property, the law of total variance, and the
        fact that <MathInline>{"\\mathbb{E}[X \\mid Y]"}</MathInline> is the best possible predictor of{" "}
        <MathInline>{"X"}</MathInline> from <MathInline>{"Y"}</MathInline>. The same machinery, pointed at a process
        instead of a pair, becomes first-step analysis — the one-line solver for &ldquo;how long until&hellip;&rdquo;
        questions — and Wald&rsquo;s identity for random sums.
      </Lead>

      <Callout kind="tip" title="Intuition — a best guess that is itself random">
        <P>
          Before observing anything, your best guess for <MathInline>{"X"}</MathInline> is the single number{" "}
          <MathInline>{"\\mathbb{E}[X]"}</MathInline>. After observing <MathInline>{"Y"}</MathInline>, your best
          guess <em>depends on what you saw</em>: it is a rule, &ldquo;if <MathInline>{"Y = y"}</MathInline>, guess{" "}
          <MathInline>{"m(y)"}</MathInline>.&rdquo; Feed the random <MathInline>{"Y"}</MathInline> into that rule and
          the guess itself becomes random: <MathInline>{"\\mathbb{E}[X \\mid Y] = m(Y)"}</MathInline>. Everything in
          this chapter is a consequence of taking that seriously. Average the guess over what you might see and you
          recover the unconditional answer (tower property). Split <MathInline>{"X"}</MathInline>&rsquo;s
          uncertainty into &ldquo;scatter around the guess&rdquo; plus &ldquo;scatter <em>of</em> the guess&rdquo;
          and you get the law of total variance. Ask which function of <MathInline>{"Y"}</MathInline> predicts{" "}
          <MathInline>{"X"}</MathInline> with least squared error and the answer is — this same object. One
          definition, three theorems, and a technique (condition on the first step) that dissolves whole families of
          problems.
        </P>
      </Callout>

      <H2>The ladder: event, value, random variable</H2>
      <P>
        <Strong>Rung 1 — conditioning on an event.</Strong> For an event <MathInline>{"A"}</MathInline> with{" "}
        <MathInline>{"P(A) > 0"}</MathInline>, the conditional expectation of a discrete{" "}
        <MathInline>{"X"}</MathInline> is the ordinary expectation under the renormalised measure of{" "}
        <A href="/probstats/probability-axioms">the axioms chapter</A>:
      </P>
      <Math>{"\\mathbb{E}[X \\mid A] = \\sum_x x\\,P(X = x \\mid A) = \\frac{\\mathbb{E}[X\\,\\mathbf{1}_A]}{P(A)}."}</Math>
      <P>A number. For a fair die, <MathInline>{"\\mathbb{E}[X \\mid X \\text{ even}] = \\tfrac{2+4+6}{3} = 4"}</MathInline>.</P>
      <P>
        <Strong>Rung 2 — conditioning on a value.</Strong> Take <MathInline>{"A = \\{Y = y\\}"}</MathInline> and let{" "}
        <MathInline>{"y"}</MathInline> range. Each value of <MathInline>{"y"}</MathInline> produces a number, so we
        have built an ordinary function,
      </P>
      <Math>{"m(y) = \\mathbb{E}[X \\mid Y = y] = \\sum_x x\\,P(X = x \\mid Y = y),"}</Math>
      <P>
        the <Strong>regression function</Strong> of <MathInline>{"X"}</MathInline> on{" "}
        <MathInline>{"Y"}</MathInline> — the same object estimated from data in{" "}
        <A href="/probstats/regression-inference">regression &amp; inference</A>. (In the continuous case the sum
        becomes an integral against the conditional density{" "}
        <MathInline>{"f_{X \\mid Y}(x \\mid y)"}</MathInline> from{" "}
        <A href="/probstats/joint-distributions">joint distributions</A>; nothing conceptual changes.)
      </P>
      <P>
        <Strong>Rung 3 — conditioning on the random variable.</Strong> Now compose the function with the random
        input:
      </P>
      <Math>{"\\mathbb{E}[X \\mid Y] \\;:=\\; m(Y)."}</Math>
      <P>
        This is the step that upgrades conditioning from a computation to a concept.{" "}
        <MathInline>{"\\mathbb{E}[X \\mid Y]"}</MathInline> is a <em>random variable</em> — a function of{" "}
        <MathInline>{"Y"}</MathInline> and of nothing else. Before <MathInline>{"Y"}</MathInline> is revealed you do
        not know which best guess you will make, but you know the complete rule; the rule evaluated at the random
        observation is <MathInline>{"\\mathbb{E}[X \\mid Y]"}</MathInline>. Being a random variable, it has a
        distribution, an expectation, a variance — and interrogating those is precisely what the next two sections
        do.
      </P>
      <Callout kind="warn" title="Pitfall — E[X | Y] is not E[X] with Y &ldquo;plugged in&rdquo;">
        <P>
          Two confusions account for most errors with this object. First:{" "}
          <MathInline>{"\\mathbb{E}[X \\mid Y]"}</MathInline> is not obtained by taking the number{" "}
          <MathInline>{"\\mathbb{E}[X]"}</MathInline> and decorating it with a <MathInline>{"Y"}</MathInline> — it is
          a genuinely different object, computed from the <em>conditional</em> distribution, and it varies with{" "}
          <MathInline>{"Y"}</MathInline> whenever <MathInline>{"X"}</MathInline> and{" "}
          <MathInline>{"Y"}</MathInline> are dependent (it collapses to the constant{" "}
          <MathInline>{"\\mathbb{E}[X]"}</MathInline> exactly when knowing <MathInline>{"Y"}</MathInline> tells you
          nothing about the mean of <MathInline>{"X"}</MathInline>). Second: keep{" "}
          <MathInline>{"\\mathbb{E}[X \\mid Y = y]"}</MathInline> (a number, one per <MathInline>{"y"}</MathInline>)
          distinct from <MathInline>{"\\mathbb{E}[X \\mid Y]"}</MathInline> (a random variable). Identities relate
          objects of the same type: the tower property below equates two <em>numbers</em>,{" "}
          <MathInline>{"\\mathbb{E}[\\mathbb{E}[X \\mid Y]]"}</MathInline> and{" "}
          <MathInline>{"\\mathbb{E}[X]"}</MathInline>, by first averaging the random guess over{" "}
          <MathInline>{"Y"}</MathInline>. Writing which type each expression has — number or function of{" "}
          <MathInline>{"Y"}</MathInline> — catches sign-level blunders before they happen, including the
          two-envelope trap at the end of this chapter.
        </P>
      </Callout>

      <H2>The tower property (Adam&rsquo;s law)</H2>
      <P>
        The first thing to ask of the random variable <MathInline>{"\\mathbb{E}[X \\mid Y]"}</MathInline> is: what
        is <em>its</em> expectation? The answer is the law of iterated expectations, previewed in{" "}
        <A href="/probstats/joint-distributions">joint distributions</A> and proved properly here:
      </P>
      <Math>{"\\mathbb{E}\\big[\\,\\mathbb{E}[X \\mid Y]\\,\\big] = \\mathbb{E}[X]."}</Math>
      <Callout kind="tip" title="Proof — swap the order of summation">
        <P>
          Discrete case. <MathInline>{"\\mathbb{E}[X \\mid Y]"}</MathInline> is the function{" "}
          <MathInline>{"m(Y)"}</MathInline>, so its expectation is a weighted average of the numbers{" "}
          <MathInline>{"m(y)"}</MathInline>:
        </P>
        <Math>{"\\mathbb{E}[m(Y)] = \\sum_y m(y)\\,P(Y = y) = \\sum_y \\sum_x x\\,\\frac{P(X = x, Y = y)}{P(Y = y)}\\,P(Y = y) = \\sum_x x \\sum_y P(X = x, Y = y) = \\sum_x x\\,P(X = x) = \\mathbb{E}[X]. \\quad \\blacksquare"}</Math>
        <P>
          The <MathInline>{"P(Y = y)"}</MathInline> factors cancel, the sum over <MathInline>{"y"}</MathInline>{" "}
          marginalises the joint, and nothing else happens — the theorem is bookkeeping. In words: an{" "}
          <em>average of averages, weighted correctly</em>. Group outcomes by the value of{" "}
          <MathInline>{"Y"}</MathInline>, average within each group, then average the group means weighted by group
          probabilities: you must recover the grand mean, because every outcome is counted exactly once with its
          original weight. It is the expectation-level version of the law of total probability.
        </P>
      </Callout>
      <P>
        The tower property is the licence behind every &ldquo;condition on something helpful&rdquo; computation: to
        find a hard unconditional expectation, choose a <MathInline>{"Y"}</MathInline> that makes the conditional
        answer easy, then average. First-step analysis below is this strategy industrialised. It also composes:
        conditioning on more information first and less information second gives{" "}
        <MathInline>{"\\mathbb{E}[\\,\\mathbb{E}[X \\mid Y, Z] \\mid Y\\,] = \\mathbb{E}[X \\mid Y]"}</MathInline> —
        the form that powers every martingale argument in{" "}
        <A href="/probstats/martingales-and-stopping">martingales &amp; optional stopping</A>.
      </P>
      <ChartFigure
        name="ps/cond_exp_regression"
        alt="Scatter of simulated X, Y pairs with the conditional mean curve E[Y|X=x] drawn through the cloud and the flat dashed line at the unconditional mean E[Y]"
        caption="E[Y|X] is a function — the best-guess curve threading the cloud, tracking the local mean of Y at each x. The flat dashed line is the single number E[Y]. The tower property is the statement that averaging the curve over the distribution of X lands exactly on the flat line: iterated expectation made visible."
      />

      <H2>The law of total variance (Eve&rsquo;s law)</H2>
      <P>
        The second question: how does the variance of <MathInline>{"X"}</MathInline> relate to the conditional
        world? Define the <Strong>conditional variance</Strong>{" "}
        <MathInline>{"\\operatorname{Var}(X \\mid Y) = \\mathbb{E}[X^2 \\mid Y] - (\\mathbb{E}[X \\mid Y])^2"}</MathInline>{" "}
        — again a random variable, a function of <MathInline>{"Y"}</MathInline>. Then:
      </P>
      <Math>{"\\operatorname{Var}(X) = \\underbrace{\\mathbb{E}\\big[\\operatorname{Var}(X \\mid Y)\\big]}_{\\text{within-group}} + \\underbrace{\\operatorname{Var}\\big(\\mathbb{E}[X \\mid Y]\\big)}_{\\text{between-group}}."}</Math>
      <Callout kind="tip" title="Proof — expand both second moments with the tower property">
        <P>
          Apply the tower property to <MathInline>{"X^2"}</MathInline>:{" "}
          <MathInline>{"\\mathbb{E}[X^2] = \\mathbb{E}\\big[\\mathbb{E}[X^2 \\mid Y]\\big] = \\mathbb{E}\\big[\\operatorname{Var}(X \\mid Y) + (\\mathbb{E}[X \\mid Y])^2\\big]"}</MathInline>,
          using the definition of conditional variance inside. Subtract{" "}
          <MathInline>{"(\\mathbb{E}[X])^2 = \\big(\\mathbb{E}[\\mathbb{E}[X \\mid Y]]\\big)^2"}</MathInline> (tower
          again):
        </P>
        <Math>{"\\operatorname{Var}(X) = \\mathbb{E}\\big[\\operatorname{Var}(X \\mid Y)\\big] + \\Big( \\mathbb{E}\\big[(\\mathbb{E}[X \\mid Y])^2\\big] - \\big(\\mathbb{E}[\\mathbb{E}[X \\mid Y]]\\big)^2 \\Big) = \\mathbb{E}\\big[\\operatorname{Var}(X \\mid Y)\\big] + \\operatorname{Var}\\big(\\mathbb{E}[X \\mid Y]\\big). \\quad \\blacksquare"}</Math>
        <P>
          The bracketed term is exactly the variance of the random variable{" "}
          <MathInline>{"\\mathbb{E}[X \\mid Y]"}</MathInline> — the proof only works because rung 3 of the ladder
          made that a legitimate object. Intuition: total scatter = average scatter <em>within</em> groups + scatter{" "}
          <em>between</em> the group means. Both terms are non-negative, so conditioning never increases expected
          variance: <MathInline>{"\\mathbb{E}[\\operatorname{Var}(X \\mid Y)] \\le \\operatorname{Var}(X)"}</MathInline>{" "}
          — information can only help, on average.
        </P>
      </Callout>
      <Callout kind="note" title="Quant lens — decomposing PnL variance across regimes">
        <P>
          Let <MathInline>{"X"}</MathInline> be a strategy&rsquo;s daily PnL and <MathInline>{"R"}</MathInline> the
          market regime: calm with probability <MathInline>{"0.7"}</MathInline> (mean{" "}
          <MathInline>{"0.1"}</MathInline>, standard deviation <MathInline>{"1"}</MathInline>) and stressed with
          probability <MathInline>{"0.3"}</MathInline> (mean <MathInline>{"-0.2"}</MathInline>, standard deviation{" "}
          <MathInline>{"3"}</MathInline>). Tower:{" "}
          <MathInline>{"\\mathbb{E}[X] = 0.7(0.1) + 0.3(-0.2) = 0.01"}</MathInline>. Eve: within-group{" "}
          <MathInline>{"\\mathbb{E}[\\operatorname{Var}(X \\mid R)] = 0.7(1) + 0.3(9) = 3.4"}</MathInline>;
          between-group{" "}
          <MathInline>{"\\operatorname{Var}(\\mathbb{E}[X \\mid R]) = 0.7(0.1 - 0.01)^2 + 0.3(-0.2 - 0.01)^2 = 0.00567 + 0.01323 = 0.0189"}</MathInline>.
          Total <MathInline>{"\\operatorname{Var}(X) = 3.4189"}</MathInline>, of which{" "}
          <MathInline>{"99.4\\%"}</MathInline> is within-regime — the risk lives inside the stressed regime&rsquo;s
          fat volatility, not in the drift difference between regimes. That is the generic shape of trading risk:
          regime shifts move the mean a little and the volatility a lot, so hedging the <em>mean</em> exposure to
          regimes barely dents the variance. The decomposition also explains why mixtures grow fat tails —{" "}
          <MathInline>{"X"}</MathInline> here has kurtosis well above 3 despite being conditionally Gaussian — the
          statistical engine behind <A href="/tutorials/regime-detection">regime detection</A> and the vol-mixing
          story in <A href="/probstats/time-series-statistics">time-series statistics</A>. The simulation below
          verifies both identities on a three-regime version.
        </P>
      </Callout>

      <H2>The best predictor: least squares lives here</H2>
      <P>
        Suppose you must predict <MathInline>{"X"}</MathInline> using any function{" "}
        <MathInline>{"g(Y)"}</MathInline> whatsoever — linear, polynomial, a lookup table — and you are scored by
        mean squared error. The minimiser is the conditional expectation:
      </P>
      <Math>{"\\mathbb{E}\\big[(X - g(Y))^2\\big] \\;\\ge\\; \\mathbb{E}\\big[(X - \\mathbb{E}[X \\mid Y])^2\\big] = \\mathbb{E}\\big[\\operatorname{Var}(X \\mid Y)\\big] \\quad \\text{for every } g."}</Math>
      <Callout kind="tip" title="Proof — the error decomposes like Pythagoras">
        <P>
          Write <MathInline>{"m(Y) = \\mathbb{E}[X \\mid Y]"}</MathInline> and split the error:{" "}
          <MathInline>{"X - g(Y) = \\big(X - m(Y)\\big) + \\big(m(Y) - g(Y)\\big)"}</MathInline>. Square and take
          expectations; the cross term dies by the tower property, because for any function{" "}
          <MathInline>{"h(Y) = m(Y) - g(Y)"}</MathInline>,
        </P>
        <Math>{"\\mathbb{E}\\big[(X - m(Y))\\,h(Y)\\big] = \\mathbb{E}\\Big[h(Y)\\,\\underbrace{\\mathbb{E}\\big[X - m(Y) \\,\\big|\\, Y\\big]}_{=\\,0}\\Big] = 0,"}</Math>
        <P>
          since given <MathInline>{"Y"}</MathInline>, <MathInline>{"h(Y)"}</MathInline> is a constant and{" "}
          <MathInline>{"\\mathbb{E}[X \\mid Y] = m(Y)"}</MathInline> by definition. Hence
        </P>
        <Math>{"\\mathbb{E}\\big[(X - g(Y))^2\\big] = \\mathbb{E}\\big[(X - m(Y))^2\\big] + \\mathbb{E}\\big[(m(Y) - g(Y))^2\\big],"}</Math>
        <P>
          and the second term is non-negative, zero exactly when <MathInline>{"g = m"}</MathInline> (almost surely).{" "}
          <MathInline>{"\\blacksquare"}</MathInline> Geometrically: the prediction residual{" "}
          <MathInline>{"X - m(Y)"}</MathInline> is orthogonal to every function of{" "}
          <MathInline>{"Y"}</MathInline> — conditional expectation is a projection, and the display is Pythagoras.
        </P>
      </Callout>
      <P>
        This is why <MathInline>{"m(y) = \\mathbb{E}[Y \\mid X = x]"}</MathInline> is called <em>the</em> regression
        function: every supervised method that minimises squared error — ordinary least squares in{" "}
        <A href="/probstats/regression-inference">regression &amp; inference</A>, trees, neural networks — is an
        estimate of this one theoretical object from finite data. OLS restricts{" "}
        <MathInline>{"g"}</MathInline> to linear functions and therefore finds the best <em>linear</em>{" "}
        approximation to the curve; when the true <MathInline>{"m"}</MathInline> is nonlinear the gap between them
        is real, predictable, and exploitable (Problem 5 makes it exactly <MathInline>{"2/9"}</MathInline> on a toy
        example). The irreducible floor, <MathInline>{"\\mathbb{E}[\\operatorname{Var}(X \\mid Y)]"}</MathInline>,
        is Eve&rsquo;s within-group term: no model, however flexible, predicts away the scatter that survives
        conditioning.
      </P>

      <H2>First-step analysis: condition on the first move</H2>
      <P>
        Point the tower property at a process: to compute an expected duration, condition on the{" "}
        <em>first step</em>, whose conditional answers are one step closer to done. The memoryless structure that
        makes this exact is the subject of <A href="/probstats/markov-chains">Markov chains</A>; here are the three
        canonical computations.
      </P>
      <P>
        <Strong>Flips until the first head.</Strong> Let <MathInline>{"E"}</MathInline> be the expected number of
        fair flips. Condition on flip one: with probability <MathInline>{"\\tfrac12"}</MathInline> you are done in
        1; with probability <MathInline>{"\\tfrac12"}</MathInline> you spent 1 flip and — by the fresh-start
        property — face the original problem again:
      </P>
      <Math>{"E = \\tfrac12 (1) + \\tfrac12 (1 + E) \\;\\Longrightarrow\\; E = 2."}</Math>
      <P>One line replaces the geometric series of <A href="/probstats/common-distributions">common distributions</A>.</P>
      <Callout kind="tip" title="Worked example — HH takes 6 flips, HT takes 4">
        <P>
          <Strong>HH.</Strong> Track progress: state 0 (no useful history) with expected remaining time{" "}
          <MathInline>{"E_0"}</MathInline>, state 1 (last flip was H) with{" "}
          <MathInline>{"E_1"}</MathInline>. Condition on the next flip in each state:
        </P>
        <Math>{"E_0 = 1 + \\tfrac12 E_1 + \\tfrac12 E_0, \\qquad E_1 = 1 + \\tfrac12 \\cdot 0 + \\tfrac12 E_0."}</Math>
        <P>
          The first equation gives <MathInline>{"E_0 = 2 + E_1"}</MathInline>; substituting the second,{" "}
          <MathInline>{"E_0 = 3 + \\tfrac12 E_0"}</MathInline>, so{" "}
          <MathInline>{"E_0 = 6"}</MathInline> (and <MathInline>{"E_1 = 4"}</MathInline>).
        </P>
        <P>
          <Strong>HT.</Strong> Same states: <MathInline>{"E_0 = 1 + \\tfrac12 E_1 + \\tfrac12 E_0"}</MathInline>{" "}
          again, but now from state 1 a tail <em>finishes</em> and a head <em>keeps you in state 1</em> — a head can
          never hurt an HT-hunter:
        </P>
        <Math>{"E_1 = 1 + \\tfrac12 \\cdot 0 + \\tfrac12 E_1 \\;\\Longrightarrow\\; E_1 = 2, \\qquad E_0 = 2 + E_1 = 4."}</Math>
        <P>
          Why the asymmetry, when both patterns have probability <MathInline>{"\\tfrac14"}</MathInline> in any two
          given flips? Look at what failure costs. Hunting HH in state 1, a tail demolishes you back to state 0 —
          all progress lost. Hunting HT in state 1, the failing flip is a <em>head</em>, which leaves you exactly
          where you were: progress toward HT never resets. Self-overlapping patterns recycle their near-misses into
          rivals&rsquo; progress, not their own — the same overlap arithmetic{" "}
          (<MathInline>{"2^2 + 2 = 6"}</MathInline> vs <MathInline>{"2^2 = 4"}</MathInline>) that the
          betting-team martingale of{" "}
          <A href="/probstats/martingales-and-stopping">martingales &amp; optional stopping</A> reads off
          ABRACADABRA. First-step analysis and the martingale argument are two roads to one truth.
        </P>
      </Callout>

      <H2>Random sums: Wald&rsquo;s identity and Eve on N</H2>
      <P>
        Many quantities are sums with a <em>random number of terms</em>: total insurance claims in a year, total
        PnL over a random number of trades, total offspring in a branching process. Let{" "}
        <MathInline>{"X_1, X_2, \\ldots"}</MathInline> be i.i.d. with mean <MathInline>{"\\mu"}</MathInline> and
        variance <MathInline>{"\\sigma^2"}</MathInline>, let <MathInline>{"N"}</MathInline> be a non-negative
        integer random variable independent of the <MathInline>{"X_i"}</MathInline>, and set{" "}
        <MathInline>{"S_N = X_1 + \\cdots + X_N"}</MathInline>. Condition on <MathInline>{"N"}</MathInline>:{" "}
        <MathInline>{"\\mathbb{E}[S_N \\mid N] = N\\mu"}</MathInline> and{" "}
        <MathInline>{"\\operatorname{Var}(S_N \\mid N) = N\\sigma^2"}</MathInline>, so tower and Eve give
      </P>
      <Math>{"\\mathbb{E}[S_N] = \\mathbb{E}[N]\\,\\mu, \\qquad \\operatorname{Var}(S_N) = \\mathbb{E}[N]\\,\\sigma^2 + \\mu^2 \\operatorname{Var}(N)."}</Math>
      <P>
        The mean formula is <Strong>Wald&rsquo;s identity</Strong> in its independent-<MathInline>{"N"}</MathInline>{" "}
        form; the remarkable upgrade — it survives when <MathInline>{"N"}</MathInline> is a <em>stopping time</em>{" "}
        that peeks at the <MathInline>{"X_i"}</MathInline> as they arrive — is proved in{" "}
        <A href="/probstats/martingales-and-stopping">martingales &amp; optional stopping</A>. The variance formula
        is pure Eve: within-group scatter <MathInline>{"\\mathbb{E}[N]\\sigma^2"}</MathInline> from the terms
        themselves, between-group scatter <MathInline>{"\\mu^2 \\operatorname{Var}(N)"}</MathInline> from not
        knowing how many there are. Note the second term vanishes when{" "}
        <MathInline>{"\\mu = 0"}</MathInline>: for a zero-edge book, uncertainty in the <em>number</em> of trades
        adds nothing to PnL variance. For Poisson <MathInline>{"N"}</MathInline> with rate{" "}
        <MathInline>{"\\lambda"}</MathInline>, both pieces merge into the compound-Poisson formula{" "}
        <MathInline>{"\\operatorname{Var}(S_N) = \\lambda\\,\\mathbb{E}[X^2]"}</MathInline> (
        <A href="/probstats/poisson-processes">Poisson processes</A>), worked with numbers in Problem 2.
      </P>
      <P>
        A closing teaser on <em>misusing</em> the machinery. Two envelopes, one holding twice the other; you hold
        one. The seductive computation — &ldquo;the other contains <MathInline>{"2x"}</MathInline> or{" "}
        <MathInline>{"x/2"}</MathInline> with probability <MathInline>{"\\tfrac12"}</MathInline> each, so its
        conditional expectation is <MathInline>{"1.25x"}</MathInline>, so always switch&rdquo; — silently assumes
        that <em>given your envelope contains</em> <MathInline>{"x"}</MathInline>, both cases are equally likely for
        every <MathInline>{"x"}</MathInline>, which no genuine prior on the amounts can satisfy. It is a type error
        on the ladder: a statement about <MathInline>{"\\mathbb{E}[\\text{other} \\mid \\text{yours} = x]"}</MathInline>{" "}
        that was never derived from any joint distribution. The full dissection, including priors under which
        switching genuinely is right for some <MathInline>{"x"}</MathInline>, is in{" "}
        <A href="/probstats/probability-paradoxes">probability paradoxes</A>.
      </P>
      <CodeBlock
        filename="tower_and_eve.py"
        code={`import numpy as np

rng = np.random.default_rng(21)
n = 1_000_000

# Daily PnL from a 3-regime mixture: calm / choppy / crisis
p     = np.array([0.60, 0.30, 0.10])   # regime probabilities
mu    = np.array([0.08, 0.00, -0.50])  # conditional means E[X|R]
sigma = np.array([0.60, 1.20, 3.00])   # conditional vols  sd(X|R)

regime = rng.choice(3, size=n, p=p)
pnl = rng.normal(mu[regime], sigma[regime])

# Tower property: E[X] = E[ E[X|R] ] = sum_k p_k mu_k
lhs_mean = pnl.mean()
rhs_mean = p @ mu
print(f"tower:  E[X] sim = {lhs_mean:+.4f}   E[E[X|R]] = {rhs_mean:+.4f}")

# Eve's law: Var(X) = E[Var(X|R)] + Var(E[X|R])
within  = p @ sigma**2                 # E[Var(X|R)]
between = p @ (mu - rhs_mean)**2       # Var(E[X|R])
print(f"eve:    Var(X) sim = {pnl.var():.4f}   "
      f"within {within:.4f} + between {between:.4f} = {within + between:.4f}")

# Same decomposition estimated from the sample, group by group
p_hat  = np.bincount(regime) / n
m_hat  = np.array([pnl[regime == k].mean() for k in range(3)])
v_hat  = np.array([pnl[regime == k].var()  for k in range(3)])
print(f"sample: within {p_hat @ v_hat:.4f} + "
      f"between {p_hat @ (m_hat - lhs_mean)**2:.4f}")
# Theory: E[X] = -0.0020, Var(X) = 1.5480 + 0.0288 = 1.5768 --
# 98% of the variance is within-regime, and the mixture's kurtosis
# (try from scipy.stats import kurtosis) is far above Gaussian.`}
      />

      <H2>Practice problems</H2>
      <P>
        Five problems that test whether the ladder, the two laws, and first-step conditioning are actually usable —
        each yields to writing down <em>what is being conditioned on</em>.
      </P>
      <Callout kind="note" title="Problem 1 — two consecutive sixes">
        <P>
          Roll a fair die repeatedly. What is the expected number of rolls until you first see two sixes in a row?
        </P>
        <P>
          <Strong>Solution.</Strong> First-step analysis with two states: <MathInline>{"E_0"}</MathInline> (last
          roll not a six) and <MathInline>{"E_1"}</MathInline> (last roll a six). Conditioning on the next roll:
        </P>
        <Math>{"E_0 = 1 + \\tfrac16 E_1 + \\tfrac56 E_0, \\qquad E_1 = 1 + \\tfrac16 \\cdot 0 + \\tfrac56 E_0."}</Math>
        <P>
          The first gives <MathInline>{"E_0 = 6 + E_1"}</MathInline>; substituting the second,{" "}
          <MathInline>{"E_0 = 7 + \\tfrac56 E_0"}</MathInline>, so{" "}
          <MathInline>{"E_0 = 42"}</MathInline> (and <MathInline>{"E_1 = 36"}</MathInline>). The general pattern for
          a success probability <MathInline>{"p"}</MathInline>: two in a row costs{" "}
          <MathInline>{"p^{-1} + p^{-2} = 6 + 36 = 42"}</MathInline>, matching the overlap rule (the pattern
          &ldquo;66&rdquo; overlaps itself in &ldquo;6&rdquo;). Lesson: name the progress states, condition on one
          step, and the recursion does the rest — no distributions required.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — total insurance claims">
        <P>
          Claims arrive in a year as <MathInline>{"N \\sim \\text{Poisson}(\\lambda = 20)"}</MathInline>,
          independent of claim sizes <MathInline>{"X_i \\sim \\text{Exponential}"}</MathInline> with mean{" "}
          <MathInline>{"5"}</MathInline> (in thousands). Find the mean and variance of the total payout{" "}
          <MathInline>{"S_N"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Wald: <MathInline>{"\\mathbb{E}[S_N] = \\mathbb{E}[N]\\,\\mu = 20 \\times 5 = 100"}</MathInline>.
          Eve with <MathInline>{"\\sigma^2 = 25"}</MathInline> (exponential: variance = mean²) and{" "}
          <MathInline>{"\\operatorname{Var}(N) = 20"}</MathInline>:{" "}
          <MathInline>{"\\operatorname{Var}(S_N) = 20 \\times 25 + 25 \\times 20 = 1000"}</MathInline> — equivalently
          the compound-Poisson shortcut{" "}
          <MathInline>{"\\lambda\\,\\mathbb{E}[X^2] = 20 \\times 2(5^2) = 1000"}</MathInline>, standard deviation{" "}
          <MathInline>{"\\sqrt{1000} \\approx 31.6"}</MathInline>. Note the two variance sources contribute equally
          here (<MathInline>{"500 + 500"}</MathInline>): random claim <em>count</em> is as risky as random claim{" "}
          <em>size</em>. Lesson: never bolt <MathInline>{"\\operatorname{Var}(N)"}</MathInline> onto{" "}
          <MathInline>{"\\sigma^2"}</MathInline> by guesswork — Eve dictates the exact weights.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — a die, then coins: two-stage conditioning">
        <P>
          Roll a fair die to get <MathInline>{"N"}</MathInline>, then flip <MathInline>{"N"}</MathInline> fair
          coins. Find the mean and variance of the number of heads <MathInline>{"H"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Given <MathInline>{"N"}</MathInline>,{" "}
          <MathInline>{"H \\sim \\text{Binomial}(N, \\tfrac12)"}</MathInline>, so{" "}
          <MathInline>{"\\mathbb{E}[H \\mid N] = N/2"}</MathInline> and{" "}
          <MathInline>{"\\operatorname{Var}(H \\mid N) = N/4"}</MathInline>. Tower:{" "}
          <MathInline>{"\\mathbb{E}[H] = \\mathbb{E}[N]/2 = 3.5/2 = 1.75"}</MathInline>. Eve:
        </P>
        <Math>{"\\operatorname{Var}(H) = \\mathbb{E}\\Big[\\frac{N}{4}\\Big] + \\operatorname{Var}\\Big(\\frac{N}{2}\\Big) = \\frac{3.5}{4} + \\frac{35/12}{4} = \\frac{42}{48} + \\frac{35}{48} = \\frac{77}{48} \\approx 1.604."}</Math>
        <P>
          Sanity checks: larger than a fixed-<MathInline>{"N"}</MathInline> binomial&rsquo;s{" "}
          <MathInline>{"3.5/4 = 0.875"}</MathInline> (die uncertainty adds between-group variance), and both pieces
          are visibly non-negative. Lesson: two-stage experiments are not harder than one-stage ones — they are one
          conditioning away from being routine.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — the larger of two dice, by conditioning">
        <P>
          Roll two fair dice. Compute <MathInline>{"\\mathbb{E}[\\max]"}</MathInline> by conditioning on the first
          die.
        </P>
        <P>
          <Strong>Solution.</Strong> Given the first die shows <MathInline>{"i"}</MathInline>, the max is{" "}
          <MathInline>{"i"}</MathInline> if the second lands in <MathInline>{"\\{1, \\ldots, i\\}"}</MathInline> and
          otherwise equals the second die:{" "}
          <MathInline>{"\\mathbb{E}[\\max \\mid X_1 = i] = \\tfrac{1}{6}\\big(i \\cdot i + \\sum_{j > i} j\\big)"}</MathInline>.
          The six conditional answers are{" "}
          <MathInline>{"\\tfrac{21}{6}, \\tfrac{22}{6}, \\tfrac{24}{6}, \\tfrac{27}{6}, \\tfrac{31}{6}, \\tfrac{36}{6}"}</MathInline>{" "}
          — a genuinely varying function of the first roll, i.e. the random variable{" "}
          <MathInline>{"\\mathbb{E}[\\max \\mid X_1]"}</MathInline> in the flesh. Tower-average them:
        </P>
        <Math>{"\\mathbb{E}[\\max] = \\frac{21 + 22 + 24 + 27 + 31 + 36}{36} = \\frac{161}{36} \\approx 4.47,"}</Math>
        <P>
          agreeing with the tail-sum route via{" "}
          <MathInline>{"P(\\max \\le k) = (k/6)^2"}</MathInline> from{" "}
          <A href="/probstats/order-statistics">order statistics</A>. Lesson: when a joint quantity resists direct
          attack, condition on one coordinate — the conditional answers are one-dimensional, and the tower property
          stitches them back together.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — beating every linear predictor">
        <P>
          Let <MathInline>{"X"}</MathInline> be uniform on <MathInline>{"\\{-1, 0, 1\\}"}</MathInline> and{" "}
          <MathInline>{"Y = X^2"}</MathInline>. Find the best predictor of <MathInline>{"Y"}</MathInline> from{" "}
          <MathInline>{"X"}</MathInline>, the best <em>linear</em> predictor, and both mean squared errors.
        </P>
        <P>
          <Strong>Solution.</Strong> The best predictor is{" "}
          <MathInline>{"\\mathbb{E}[Y \\mid X] = X^2"}</MathInline> — it predicts perfectly, MSE{" "}
          <MathInline>{"= 0"}</MathInline>. The best linear predictor{" "}
          <MathInline>{"a + bX"}</MathInline> needs{" "}
          <MathInline>{"b = \\operatorname{Cov}(X, Y)/\\operatorname{Var}(X)"}</MathInline>, and{" "}
          <MathInline>{"\\operatorname{Cov}(X, Y) = \\mathbb{E}[X^3] - \\mathbb{E}[X]\\mathbb{E}[X^2] = 0"}</MathInline>{" "}
          by symmetry — so the best line is the flat constant{" "}
          <MathInline>{"\\mathbb{E}[Y] = \\tfrac23"}</MathInline>, with MSE{" "}
          <MathInline>{"= \\operatorname{Var}(Y) = \\tfrac23 - \\tfrac49 = \\tfrac29 \\approx 0.222"}</MathInline>.
          Here <MathInline>{"X"}</MathInline> and <MathInline>{"Y"}</MathInline> are{" "}
          <em>uncorrelated yet completely dependent</em>: correlation sees only the linear shadow of the regression
          function. Lesson: &ldquo;no correlation&rdquo; never means &ldquo;no predictability&rdquo; — a nonlinear{" "}
          <MathInline>{"\\mathbb{E}[Y \\mid X]"}</MathInline> can carry an entire signal that every linear model
          scores as zero, which is exactly the gap nonlinear features exist to close in{" "}
          <A href="/probstats/regression-inference">regression &amp; inference</A>.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> the other great labour-saving principle — arguments that finish before computation
        starts because relabelling cannot change an answer: exchangeability, symmetric sampling, and why uniform
        random positions are so often the whole solution.{" "}
        <A href="/probstats/symmetry-and-exchangeability">Symmetry &amp; exchangeability</A>.
      </P>
    </>
  );
}
