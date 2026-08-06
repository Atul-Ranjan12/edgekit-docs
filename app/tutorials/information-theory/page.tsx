import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Information theory for traders" };

export default function Page() {
  return (
    <>
      <H1>Information theory for traders</H1>
      <Lead>
        An edge is information the market has not priced. Information theory makes that sentence literal: it measures
        information in <em>bits</em>, gives a dependence measure that catches what correlation misses, and — through a
        result that still feels like a magic trick — shows that the growth rate of optimally-bet capital <em>equals</em>{" "}
        the information rate of your signal. Kelly sizing is not merely related to information theory; it is information
        theory, with wealth as the channel decoder.
      </Lead>

      <Callout kind="tip" title="Intuition — why bits are the right unit for edge">
        <P>
          Suppose someone whispers tomorrow&rsquo;s direction to you and is right 100% of the time. Each whisper resolves
          one fair coin — one <Strong>bit</Strong> — and with even-money bets you can double your capital every day: one
          bit in, one doubling out. Now degrade the whisperer to 55% accuracy. The whisper still carries information, but
          much less than a bit — and, correspondingly, your best possible compound growth collapses from one doubling per
          bet to a small fraction of one. That exchange rate — <em>bits of information in, doublings of capital out</em> —
          is exact, not a metaphor, and it is the cleanest way to understand why real edges (a few hundredths of a bit)
          take hundreds of bets to compound into anything, and why anyone claiming to double monthly is claiming an
          information channel no market leaves open.
        </P>
      </Callout>

      <H2>Entropy: the size of your uncertainty</H2>
      <P>
        Start with a discrete random variable <MathInline>{"X"}</MathInline> taking values with probabilities{" "}
        <MathInline>{"p_i"}</MathInline>. Its <Strong>Shannon entropy</Strong> is
      </P>
      <Math>{"H(X) = -\\sum_i p_i \\log_2 p_i \\quad \\text{bits}."}</Math>
      <P>
        Entropy is the average surprise: <MathInline>{"-\\log_2 p_i"}</MathInline> is how surprising outcome{" "}
        <MathInline>{"i"}</MathInline> is (rare events carry more surprise), and <MathInline>{"H"}</MathInline> averages
        it over the distribution. A fair coin has <MathInline>{"H = 1"}</MathInline> bit — maximal uncertainty for two
        outcomes. A biased coin with <MathInline>{"p = 0.55"}</MathInline> has
      </P>
      <Math>{"H(0.55) = -0.55 \\log_2 0.55 - 0.45 \\log_2 0.45 \\approx 0.9928 \\text{ bits},"}</Math>
      <P>
        barely below the maximum — which already tells you a 55/45 edge is a whisper, not a shout. For market returns,
        entropy measures how <em>unpredictable</em> the return stream is: a perfectly efficient market maximises the
        entropy of the sign of the next return given the past. Rolling entropy of binned returns is therefore a crude
        efficiency gauge — entropy dropping below its usual level flags a window where returns became more structured
        (trending, stuck at a peg, regime-bound), which is precisely when simple rules start working.
      </P>
      <CodeBlock
        filename="rolling_entropy.py"
        code={`import edgekit as ek

# Rolling Shannon entropy of binned returns: a crude market-efficiency gauge.
# High entropy ~ returns look like fair coin flips; dips ~ structure crept in.
r = bars["close"].pct_change().dropna()
ent = ek.timeseries.shannon_entropy(r, bins=10, window=100)   # pd.Series, bits
ent.tail()`}
      />

      <H2>KL divergence: the cost of a wrong model</H2>
      <P>
        The <Strong>Kullback-Leibler divergence</Strong> measures how far a distribution{" "}
        <MathInline>{"q"}</MathInline> (your model) is from the truth <MathInline>{"p"}</MathInline>:
      </P>
      <Math>{"D_{\\mathrm{KL}}(p \\,\\|\\, q) = \\sum_i p_i \\log_2 \\frac{p_i}{q_i} \\;\\ge\\; 0, \\qquad = 0 \\iff p = q."}</Math>
      <P>
        Read it as the number of extra bits you pay, per observation, for coding reality with the wrong model. It is
        asymmetric — being wrong about tails costs differently than being wrong about the centre — and it is the natural
        loss behind maximum likelihood: fitting by ML is minimising the KL divergence from the empirical distribution to
        your model. For a trader the sharpest reading is this: <em>your compound growth deficit from betting with the
        wrong probabilities is a KL divergence</em>. If reality deals outcomes from <MathInline>{"p"}</MathInline> but
        you size positions as if they came from <MathInline>{"q"}</MathInline>, your Kelly growth rate falls short of the
        optimum by exactly <MathInline>{"D_{\\mathrm{KL}}(p \\| q)"}</MathInline> bits per bet. Model error is not an
        abstraction — it has a price, denominated in doublings.
      </P>

      <H2>Mutual information: dependence beyond correlation</H2>
      <P>
        Correlation measures <em>linear</em> co-movement. <Strong>Mutual information</Strong> measures dependence of any
        shape. For two variables it is the KL divergence between their joint distribution and the product of their
        marginals — how far reality is from independence:
      </P>
      <Math>{"I(X; Y) = D_{\\mathrm{KL}}\\big(p(x,y) \\,\\|\\, p(x)\\,p(y)\\big) = H(X) - H(X \\mid Y)."}</Math>
      <P>
        The second form is the operational one: mutual information is <em>how many bits of uncertainty about</em>{" "}
        <MathInline>{"X"}</MathInline> <em>are removed by observing</em> <MathInline>{"Y"}</MathInline>. It is zero if
        and only if the variables are independent — a much stronger statement than zero correlation. The canonical
        counterexample: let <MathInline>{"Y = X^2"}</MathInline> with <MathInline>{"X"}</MathInline> symmetric around
        zero. Correlation is exactly zero (the relationship has no linear part), yet <MathInline>{"Y"}</MathInline> is a
        deterministic function of <MathInline>{"X"}</MathInline> — mutual information is maximal. Volatility signals live
        in exactly this blind spot: the <em>magnitude</em> of yesterday&rsquo;s return predicts the magnitude of
        today&rsquo;s (volatility clustering) while the signed correlation stays near zero. Correlation says markets are
        unpredictable; mutual information says their <em>risk</em> is highly predictable. Both are right.
      </P>
      <ChartFigure
        name="tut/mutual_info_vs_corr"
        alt="Scatter plots of relationships with near-zero correlation but high mutual information, such as a quadratic and a volatility-clustering pattern, contrasted with a linear relationship"
        caption="Correlation vs mutual information. Left: a linear relationship — both measures detect it. Right: a symmetric nonlinear dependence (returns vs squared returns, the shape of volatility clustering) — correlation is ~0 while mutual information is large. MI is zero only under true independence; correlation is zero under mere linear independence."
      />
      <Callout kind="note" title="For Gaussians, MI and correlation agree — that is the special case">
        If <MathInline>{"(X, Y)"}</MathInline> are jointly Gaussian with correlation <MathInline>{"\\rho"}</MathInline>,
        mutual information collapses to{" "}
        <MathInline>{"I = -\\tfrac{1}{2} \\log_2 (1 - \\rho^2)"}</MathInline> — a monotone function of{" "}
        <MathInline>{"|\\rho|"}</MathInline>, so the two rankings coincide. Every gap between MI and correlation is
        therefore a measure of <em>non-Gaussian, nonlinear</em> structure — which, per{" "}
        <A href="/tutorials/probability-and-distributions">Part II</A>, is where markets actually live.
      </Callout>
      <CodeBlock
        filename="mutual_info.py"
        code={`import numpy as np

def mutual_information(x, y, bins=16):
    """Plug-in MI estimate (bits) from a 2-D histogram."""
    joint, _, _ = np.histogram2d(x, y, bins=bins)
    pxy = joint / joint.sum()
    px, py = pxy.sum(axis=1), pxy.sum(axis=0)
    nz = pxy > 0
    return float((pxy[nz] * np.log2(pxy[nz] / np.outer(px, py)[nz])).sum())

r = bars["close"].pct_change().dropna().to_numpy()
corr = np.corrcoef(r[:-1], np.abs(r[1:]))[0, 1]       # ~ 0: no linear link
mi   = mutual_information(r[:-1], np.abs(r[1:]))       # > 0: vol clustering`}
      />

      <H2>The information coefficient, in bits</H2>
      <P>
        Practitioners score forecasting signals with the <Strong>information coefficient</Strong> (IC) — the correlation
        between forecast and subsequent return. A monthly IC of 0.05 is respectable; 0.10 is excellent. Information
        theory tells you how little that is in absolute terms. Using the Gaussian bridge above, an IC of{" "}
        <MathInline>{"\\rho = 0.05"}</MathInline> carries
      </P>
      <Math>{"I = -\\tfrac{1}{2} \\log_2\\!\\big(1 - 0.05^2\\big) \\approx 0.0018 \\text{ bits per forecast.}"}</Math>
      <P>
        Two thousandths of a bit. That is the honest size of a good quant signal — and it is why the fundamental law of
        active management says value comes from <em>breadth</em>: many small, independent applications of a tiny edge.
        Information from independent signals adds; <MathInline>{"n"}</MathInline> independent forecasts at IC{" "}
        <MathInline>{"\\rho"}</MathInline> deliver roughly <MathInline>{"n"}</MathInline> times the bits, which is the
        information-theoretic reading of the <MathInline>{"\\mathrm{IR} \\approx \\mathrm{IC}\\sqrt{n}"}</MathInline>{" "}
        rule from <A href="/tutorials/the-math-of-edge">The math of edge</A>.
      </P>

      <H2>Kelly as channel capacity</H2>
      <P>
        Now the centrepiece. Kelly showed (1956, at Bell Labs, in Shannon&rsquo;s hallway) that for a repeated
        even-money bet won with probability <MathInline>{"p > \\tfrac12"}</MathInline>, betting the fixed fraction{" "}
        <MathInline>{"f^* = 2p - 1"}</MathInline> of capital maximises the long-run growth rate, and the maximised
        growth is
      </P>
      <Math>{"G^* = 1 - H(p) = 1 + p \\log_2 p + (1-p) \\log_2 (1-p) \\quad \\text{doublings per bet.}"}</Math>
      <Callout kind="tip" title="Derivation — growth rate of fractional betting, then maximise">
        <P>
          Bet a fraction <MathInline>{"f"}</MathInline> each round. After <MathInline>{"W"}</MathInline> wins and{" "}
          <MathInline>{"L"}</MathInline> losses in <MathInline>{"n = W + L"}</MathInline> rounds, capital is{" "}
          <MathInline>{"V_n = V_0 (1+f)^W (1-f)^L"}</MathInline>. The per-bet log growth is
        </P>
        <Math>{"G(f) = \\tfrac{1}{n} \\log_2 \\tfrac{V_n}{V_0} \\;\\xrightarrow{\\;n \\to \\infty\\;}\\; p \\log_2 (1+f) + (1-p) \\log_2 (1-f)"}</Math>
        <P>
          by the law of large numbers. Set the derivative to zero:{" "}
          <MathInline>{"\\frac{p}{1+f} = \\frac{1-p}{1-f}"}</MathInline>, giving{" "}
          <MathInline>{"f^* = 2p - 1"}</MathInline>. Substitute back with{" "}
          <MathInline>{"1 + f^* = 2p"}</MathInline> and <MathInline>{"1 - f^* = 2(1-p)"}</MathInline>:
        </P>
        <Math>{"G^* = p \\log_2 (2p) + (1-p) \\log_2 \\big(2(1-p)\\big) = 1 - H(p)."}</Math>
        <P>
          <Strong>Why it matters:</Strong> <MathInline>{"1 - H(p)"}</MathInline> is exactly the capacity of a binary
          symmetric channel with error rate <MathInline>{"1-p"}</MathInline> — the maximum rate at which information can
          pass through a noisy wire that flips bits with probability <MathInline>{"1-p"}</MathInline>. Your forecast is
          the wire; the market outcome is the received symbol; your bankroll is the decoder. Optimally-bet capital grows
          at precisely the rate information arrives. <em>Edge is measured in bits, and Kelly converts bits to wealth at
          par.</em>
        </P>
      </Callout>
      <ChartFigure
        name="tut/kelly_capacity"
        alt="Growth rate of optimally bet capital as a function of win probability, tracing the channel capacity curve 1 minus binary entropy, zero at p equals one half and one bit at p equals one"
        caption="Kelly growth equals channel capacity: G* = 1 − H(p), in doublings per bet. At p = 0.5 the channel is pure noise and the optimal bet — and growth — is zero. At p = 1 the channel is perfect: one bit per bet, capital doubles every round. Real edges live in the flat left corner of this curve."
      />
      <Callout kind="tip" title="Scenario — how many bits is a 55/45 edge, and how long to double?">
        <P>
          You have a genuine 55/45 binary edge at even money — a strong signal by trading standards. Kelly says bet{" "}
          <MathInline>{"f^* = 2(0.55) - 1 = 10\\%"}</MathInline> of capital per trade. The information rate is
        </P>
        <Math>{"G^* = 1 - H(0.55) \\approx 1 - 0.9928 = 0.0072 \\text{ bits per bet.}"}</Math>
        <P>
          Seven thousandths of a doubling per bet. Doubling your capital takes{" "}
          <MathInline>{"1 / 0.0072 \\approx 138"}</MathInline> bets — at one trade a day, about seven months of
          full-Kelly betting, enduring the drawdowns full Kelly implies (see{" "}
          <A href="/tutorials/position-sizing">Position sizing</A> for why half-Kelly, at ~three-quarters of the growth
          with far less pain, is the practitioner&rsquo;s choice). The lesson cuts both ways. Downward: even a strong
          edge compounds slowly, because 55/45 carries almost no information. Upward: anyone who reliably doubles in
          weeks is implicitly claiming multiple bits per day — the informational equivalent of near-perfect foresight —
          which is how information theory lets you price the plausibility of a track record before seeing a single
          trade.
        </P>
      </Callout>
      <ChartFigure
        name="tut/kelly_curve"
        alt="Long-run growth rate versus bet fraction for a favourable bet, peaking at the Kelly fraction and going negative beyond twice Kelly"
        caption="The growth curve G(f) for the 55/45 bet. It peaks at f* = 0.10 (where growth equals the 0.0072-bit information rate), falls away on both sides, and crosses zero at 2f*: betting more than twice Kelly turns a winning edge into a losing strategy. Overbetting destroys information."
      />

      <H2>What the identities buy you at the desk</H2>
      <Ul>
        <Li>
          <Strong>A speed limit.</Strong> Growth cannot exceed the information rate of your signals. Estimate the bits
          (via IC or MI) and you have a hard ceiling on believable performance — yours or a vendor&rsquo;s.
        </Li>
        <Li>
          <Strong>A model-error tax.</Strong> Betting with probabilities <MathInline>{"q"}</MathInline> when truth is{" "}
          <MathInline>{"p"}</MathInline> costs <MathInline>{"D_{\\mathrm{KL}}(p\\|q)"}</MathInline> bits per bet — the
          direct link between calibration (Part V) and compounding.
        </Li>
        <Li>
          <Strong>A better dependence screen.</Strong> Mutual information catches nonlinear links — vol clustering,
          threshold effects, tail co-movement — that a correlation matrix scores as zero.
        </Li>
        <Li>
          <Strong>A reason for breadth.</Strong> Bits from independent signals add. Ten independent 0.002-bit signals
          equal one 0.02-bit signal — and are far easier to find.
        </Li>
      </Ul>
      <Table
        head={["The theory assumes", "Reality", "Consequence"]}
        rows={[
          ["Known, stationary p", "Edges are estimated and decay", "Full Kelly on an estimated p overbets; shade down"],
          ["Independent bets", "Positions correlate; regimes cluster losses", "Effective breadth (and bits) lower than count"],
          ["Even-money binary payoffs", "Continuous, skewed, fat-tailed P&L", "Use the general Kelly (mu/sigma^2 form) with care"],
          ["MI estimable from data", "Histogram MI is biased upward in small samples", "Compare against a shuffled-data null before believing it"],
        ]}
      />
      <Callout kind="warn" title="Estimated bits are not bits">
        Every quantity in this chapter is a property of the <em>true</em> distribution, which you never observe. A
        histogram MI on 500 observations will read positive on pure noise (finite-sample bias); an IC of 0.05 has a
        standard error that can swallow it whole; and full Kelly sized on an optimistically estimated{" "}
        <MathInline>{"p"}</MathInline> is over-betting — which the growth curve punishes asymmetrically. The gauntlet
        applies to information estimates exactly as it applies to backtests: test them against a shuffled null (
        <A href="/tutorials/monte-carlo">Monte-Carlo methods</A>) before spending their bits.
      </Callout>

      <P>
        <Strong>Next:</Strong> the cleanest machine for extracting a small signal from noisy observations, one Bayesian
        update at a time — <A href="/tutorials/kalman-and-state-space">Kalman filters &amp; state-space models</A>.
      </P>
    </>
  );
}
