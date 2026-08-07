import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Maximum likelihood & method of moments" };

export default function Page() {
  return (
    <>
      <H1>Maximum likelihood &amp; method of moments</H1>
      <Lead>
        The previous chapter judged estimators; this one manufactures them. Maximum likelihood is the master recipe:
        write down the probability of the data as a function of the parameter, and pick the parameter that makes what
        you saw least surprising. It is invariant, asymptotically normal, and asymptotically efficient — it attains
        the Cramér&ndash;Rao floor in the limit. But it has famous failure modes (the uniform, mixtures), and its
        humbler cousin, the method of moments, is often the right first move. Mastery means knowing the derivations,
        the one non-regular case, and the asymptotics.
      </Lead>

      <Callout kind="tip" title="Intuition — likelihood is probability read backwards">
        <P>
          A density <MathInline>{"f(x;\\theta)"}</MathInline> answers &ldquo;given the parameter, how probable is this
          data?&rdquo; The <Strong>likelihood</Strong> fixes the observed data{" "}
          <MathInline>{"x_1, \\dots, x_n"}</MathInline> and reads the same formula as a function of{" "}
          <MathInline>{"\\theta"}</MathInline>:{" "}
          <MathInline>{"L(\\theta) = \\prod_i f(x_i;\\theta)"}</MathInline>. It is <em>not</em> a probability
          distribution over <MathInline>{"\\theta"}</MathInline> (that requires a prior —{" "}
          <A href="/probstats/bayesian-inference">Bayesian inference</A>); it is a relative-plausibility ranking. The{" "}
          <Strong>MLE</Strong> <MathInline>{"\\hat\\theta"}</MathInline> is its argmax — in practice the argmax of the
          log-likelihood <MathInline>{"\\ell(\\theta) = \\sum_i \\ln f(x_i;\\theta)"}</MathInline>, because sums beat
          products and the log changes nothing about the maximiser.
        </P>
      </Callout>

      <H2>The recipe, and five canonical MLEs</H2>
      <P>
        The regular-case recipe: write <MathInline>{"\\ell(\\theta)"}</MathInline>, set the <Strong>score</Strong>{" "}
        <MathInline>{"\\ell'(\\theta) = 0"}</MathInline>, solve, and check the second derivative is negative. The five
        derivations below cover almost every case you will meet.
      </P>
      <P>
        <Strong>Bernoulli(<MathInline>{"p"}</MathInline>).</Strong> With <MathInline>{"k = \\sum x_i"}</MathInline>{" "}
        heads, <MathInline>{"\\ell(p) = k\\ln p + (n-k)\\ln(1-p)"}</MathInline>;{" "}
        <MathInline>{"\\ell'(p) = k/p - (n-k)/(1-p) = 0"}</MathInline> gives{" "}
        <MathInline>{"\\hat p = k/n"}</MathInline>. Sixty-two heads in 100 tosses:{" "}
        <MathInline>{"\\hat p = 0.62"}</MathInline>.
      </P>
      <P>
        <Strong>Poisson(<MathInline>{"\\lambda"}</MathInline>).</Strong>{" "}
        <MathInline>{"\\ell(\\lambda) = -n\\lambda + \\sum x_i \\ln\\lambda - \\sum\\ln x_i!"}</MathInline>, so{" "}
        <MathInline>{"\\ell' = -n + \\sum x_i/\\lambda = 0"}</MathInline> gives{" "}
        <MathInline>{"\\hat\\lambda = \\bar x"}</MathInline> — the sample mean of counts.
      </P>
      <P>
        <Strong>Exponential(<MathInline>{"\\lambda"}</MathInline>).</Strong>{" "}
        <MathInline>{"\\ell(\\lambda) = n\\ln\\lambda - \\lambda\\sum x_i"}</MathInline>, so{" "}
        <MathInline>{"\\hat\\lambda = 1/\\bar x"}</MathInline>. Five order-arrival gaps{" "}
        <MathInline>{"\\{0.3, 0.9, 1.2, 0.4, 0.7\\}"}</MathInline> seconds: <MathInline>{"\\bar x = 0.7"}</MathInline>,{" "}
        <MathInline>{"\\hat\\lambda \\approx 1.43"}</MathInline> per second.
      </P>
      <Callout kind="tip" title="Derivation — normal (μ, σ²), and the biased σ̂²">
        <P>
          For <MathInline>{"\\mathcal{N}(\\mu, \\sigma^2)"}</MathInline>,
        </P>
        <Math>{"\\ell(\\mu, \\sigma^2) = -\\frac{n}{2}\\ln(2\\pi\\sigma^2) - \\frac{1}{2\\sigma^2}\\sum_i (x_i - \\mu)^2."}</Math>
        <P>
          <MathInline>{"\\partial\\ell/\\partial\\mu = \\tfrac{1}{\\sigma^2}\\sum (x_i - \\mu) = 0"}</MathInline>{" "}
          gives <MathInline>{"\\hat\\mu = \\bar x"}</MathInline> regardless of{" "}
          <MathInline>{"\\sigma^2"}</MathInline>. Substituting and setting{" "}
          <MathInline>{"\\partial\\ell/\\partial\\sigma^2 = -\\tfrac{n}{2\\sigma^2} + \\tfrac{1}{2\\sigma^4}\\sum(x_i - \\bar x)^2 = 0"}</MathInline>{" "}
          gives
        </P>
        <Math>{"\\hat\\sigma^2 = \\frac{1}{n}\\sum_i (x_i - \\bar x)^2 = \\frac{n-1}{n}\\,s^2."}</Math>
        <P>
          The MLE divides by <MathInline>{"n"}</MathInline>, so{" "}
          <MathInline>{"\\mathbb{E}[\\hat\\sigma^2] = \\tfrac{n-1}{n}\\sigma^2"}</MathInline>: biased low by{" "}
          <MathInline>{"\\sigma^2/n"}</MathInline> (the proof that{" "}
          <MathInline>{"\\mathbb{E}[s^2] = \\sigma^2"}</MathInline> is in{" "}
          <A href="/probstats/estimators-and-sampling">estimators &amp; sampling</A>). MLE does not promise
          unbiasedness — it promises asymptotic optimality, and the bias vanishes at rate{" "}
          <MathInline>{"1/n"}</MathInline>.
        </P>
      </Callout>
      <ChartFigure
        name="ps/likelihood_surface"
        alt="Log-likelihood surface for a normal model over mu and sigma, peaked at the sample mean and the MLE sigma, with contour lines showing curvature"
        caption="The normal log-likelihood surface. The MLE is the peak; the curvature at the peak is the observed information, and sharper curvature means a tighter sampling distribution — the geometry behind the I(theta)^-1 asymptotic variance."
      />
      <P>
        <Strong>Uniform<MathInline>{"[0, \\theta]"}</MathInline> — the non-regular case.</Strong> The likelihood is
        not smooth in <MathInline>{"\\theta"}</MathInline>:
      </P>
      <Math>{"L(\\theta) = \\theta^{-n}\\,\\mathbf{1}\\{\\theta \\ge \\max_i x_i\\}."}</Math>
      <P>
        No derivative is ever zero — <MathInline>{"\\theta^{-n}"}</MathInline> is strictly decreasing — so the maximum
        sits on the boundary of the allowed region:{" "}
        <MathInline>{"\\hat\\theta = \\max_i x_i"}</MathInline>. Setting derivatives to zero here is the classic trap;
        the support depends on the parameter, the regularity conditions fail, and (as shown in the{" "}
        <A href="/probstats/estimators-and-sampling">previous chapter</A>) the estimator converges at rate{" "}
        <MathInline>{"1/n"}</MathInline> rather than <MathInline>{"1/\\sqrt{n}"}</MathInline>, with{" "}
        <MathInline>{"n(\\theta - \\hat\\theta)"}</MathInline> converging to an exponential — not a normal —
        distribution.
      </P>

      <H2>Invariance — the free lunch</H2>
      <P>
        <Strong>Theorem (invariance).</Strong> If <MathInline>{"\\hat\\theta"}</MathInline> is the MLE of{" "}
        <MathInline>{"\\theta"}</MathInline>, then for any function <MathInline>{"g"}</MathInline>,{" "}
        <MathInline>{"g(\\hat\\theta)"}</MathInline> is the MLE of <MathInline>{"\\eta = g(\\theta)"}</MathInline>.
      </P>
      <Callout kind="tip" title="Proof — invariance of the MLE">
        <P>
          If <MathInline>{"g"}</MathInline> is one-to-one, the likelihood of <MathInline>{"\\eta"}</MathInline> is{" "}
          <MathInline>{"L^{g}(\\eta) = L\\big(g^{-1}(\\eta)\\big)"}</MathInline>; since{" "}
          <MathInline>{"L"}</MathInline> is maximised at <MathInline>{"\\hat\\theta"}</MathInline>,{" "}
          <MathInline>{"L^{g}"}</MathInline> is maximised exactly at{" "}
          <MathInline>{"\\eta = g(\\hat\\theta)"}</MathInline>. For general <MathInline>{"g"}</MathInline>, define the
          induced (profile) likelihood{" "}
          <MathInline>{"L^{g}(\\eta) = \\sup_{\\theta: g(\\theta) = \\eta} L(\\theta)"}</MathInline>. For every{" "}
          <MathInline>{"\\eta"}</MathInline>,{" "}
          <MathInline>{"L^{g}(\\eta) \\le L(\\hat\\theta)"}</MathInline>, and the value{" "}
          <MathInline>{"\\eta = g(\\hat\\theta)"}</MathInline> attains that ceiling because{" "}
          <MathInline>{"\\hat\\theta"}</MathInline> belongs to its preimage. Hence{" "}
          <MathInline>{"g(\\hat\\theta)"}</MathInline> maximises <MathInline>{"L^{g}"}</MathInline>.{" "}
          <Strong>Use it:</Strong> the MLE of an exponential tail probability{" "}
          <MathInline>{"\\mathbb{P}(X > 1) = e^{-\\lambda}"}</MathInline> is just{" "}
          <MathInline>{"e^{-\\hat\\lambda} = e^{-1.43} \\approx 0.24"}</MathInline> from the worked data above — no
          new optimisation. Note the contrast with unbiasedness, which is destroyed by nonlinear{" "}
          <MathInline>{"g"}</MathInline> (Jensen); invariance is the property unbiasedness wishes it had.
        </P>
      </Callout>

      <H2>Asymptotics — why MLE wins in the limit</H2>
      <P>
        Under regularity (smooth density, support free of <MathInline>{"\\theta"}</MathInline>, information{" "}
        <MathInline>{"I(\\theta)"}</MathInline> finite and positive), the MLE from an iid sample satisfies
      </P>
      <Math>{"\\sqrt{n}\\,(\\hat\\theta - \\theta_0) \\;\\xrightarrow{d}\\; \\mathcal{N}\\big(0,\\; I(\\theta_0)^{-1}\\big),"}</Math>
      <P>
        so the MLE is consistent, asymptotically normal, and asymptotically <em>efficient</em>: its limiting variance
        is the Cramér&ndash;Rao floor <MathInline>{"1/\\big(nI(\\theta_0)\\big)"}</MathInline> derived in{" "}
        <A href="/probstats/estimators-and-sampling">estimators &amp; sampling</A>.
      </P>
      <Callout kind="tip" title="Proof sketch — expand the score">
        <P>
          The MLE solves <MathInline>{"\\ell'(\\hat\\theta) = 0"}</MathInline>. Taylor-expand the score around the
          truth <MathInline>{"\\theta_0"}</MathInline>:
        </P>
        <Math>{"0 = \\ell'(\\hat\\theta) \\approx \\ell'(\\theta_0) + \\ell''(\\theta_0)(\\hat\\theta - \\theta_0) \\;\\Longrightarrow\\; \\sqrt{n}(\\hat\\theta - \\theta_0) \\approx \\frac{\\ell'(\\theta_0)/\\sqrt{n}}{-\\ell''(\\theta_0)/n}."}</Math>
        <P>
          The numerator is a scaled sum of iid score terms with mean 0 and variance{" "}
          <MathInline>{"I(\\theta_0)"}</MathInline>, so by the <A href="/probstats/lln-and-clt">CLT</A> it converges
          to <MathInline>{"\\mathcal{N}(0, I(\\theta_0))"}</MathInline>. The denominator is an average of iid terms
          with mean <MathInline>{"I(\\theta_0)"}</MathInline>, so by the LLN it converges to{" "}
          <MathInline>{"I(\\theta_0)"}</MathInline>. Slutsky&rsquo;s theorem combines them:{" "}
          <MathInline>{"\\mathcal{N}(0, I)/I = \\mathcal{N}(0, I^{-1})"}</MathInline>. Consistency itself needs a
          separate uniform-convergence argument (the average log-likelihood converges to its expectation, which is
          maximised at <MathInline>{"\\theta_0"}</MathInline> by Jensen applied to{" "}
          <MathInline>{"\\ln\\big(f_\\theta/f_{\\theta_0}\\big)"}</MathInline> — the Kullback&ndash;Leibler
          inequality).
        </P>
      </Callout>
      <P>
        <Strong>Observed vs expected information.</Strong> In practice <MathInline>{"I(\\theta_0)"}</MathInline> is
        unknown; two plug-ins compete. The <Strong>expected information</Strong> evaluates the formula{" "}
        <MathInline>{"nI(\\hat\\theta)"}</MathInline>; the <Strong>observed information</Strong> uses the actual
        curvature of your sample, <MathInline>{"J(\\hat\\theta) = -\\ell''(\\hat\\theta)"}</MathInline>. Both are
        consistent; Efron and Hinkley&rsquo;s classic argument favours the observed one — it conditions on how much
        information <em>this</em> sample happened to carry. Standard errors are then{" "}
        <MathInline>{"\\operatorname{se}(\\hat\\theta) = J(\\hat\\theta)^{-1/2}"}</MathInline>. Worked number: for the
        exponential, <MathInline>{"I(\\lambda) = 1/\\lambda^2"}</MathInline>, so with{" "}
        <MathInline>{"n = 5, \\hat\\lambda = 1.43"}</MathInline>:{" "}
        <MathInline>{"\\operatorname{se} \\approx \\hat\\lambda/\\sqrt{n} = 0.64"}</MathInline> — five observations
        pin down almost nothing, which is exactly what the width says.
      </P>

      <H2>Method of moments</H2>
      <P>
        The <Strong>method of moments</Strong> (MoM) predates likelihood: equate as many sample moments to model
        moments as there are parameters, and solve. It requires no optimisation, works when the likelihood is ugly,
        and by the LLN plus the continuous-mapping theorem is consistent whenever the moment map is invertible and
        continuous.
      </P>
      <Ul>
        <Li>
          <Strong>Gamma(shape <MathInline>{"\\alpha"}</MathInline>, rate <MathInline>{"\\beta"}</MathInline>):</Strong>{" "}
          mean <MathInline>{"\\alpha/\\beta"}</MathInline>, variance <MathInline>{"\\alpha/\\beta^2"}</MathInline>.
          Matching <MathInline>{"\\bar x"}</MathInline> and <MathInline>{"s^2"}</MathInline> gives{" "}
          <MathInline>{"\\hat\\alpha = \\bar x^2/s^2"}</MathInline>,{" "}
          <MathInline>{"\\hat\\beta = \\bar x/s^2"}</MathInline>. Data with{" "}
          <MathInline>{"\\bar x = 2, s^2 = 8"}</MathInline>: <MathInline>{"\\hat\\alpha = 0.5"}</MathInline>,{" "}
          <MathInline>{"\\hat\\beta = 0.25"}</MathInline>. The gamma MLE has no closed form (it involves the digamma
          function) — MoM hands you the answer, or the starting point for the numeric MLE.
        </Li>
        <Li>
          <Strong>Student-<MathInline>{"t"}</MathInline> degrees of freedom:</Strong> a standardised{" "}
          <MathInline>{"t_\\nu"}</MathInline> has variance <MathInline>{"\\nu/(\\nu - 2)"}</MathInline> for{" "}
          <MathInline>{"\\nu > 2"}</MathInline>. Matching the sample variance <MathInline>{"s^2"}</MathInline> gives{" "}
          <MathInline>{"\\hat\\nu = 2s^2/(s^2 - 1)"}</MathInline>: daily returns standardised to variance{" "}
          <MathInline>{"3"}</MathInline> imply <MathInline>{"\\hat\\nu = 3"}</MathInline> — the fat-tail regime where
          the fourth moment is already infinite (see the{" "}
          <A href="/probstats/common-distributions">distribution zoo</A>).
        </Li>
      </Ul>
      <Table
        head={["", "Maximum likelihood", "Method of moments"]}
        rows={[
          ["Efficiency", "Asymptotically efficient (attains CR bound)", "Generally inefficient"],
          ["Requirements", "Full density, regularity, optimisation", "Just moments and the LLN"],
          ["Robustness to misspecification", "Can be badly wrong if the density is wrong", "Only needs the moment structure to be right"],
          ["Typical role", "Final estimate + standard errors", "Closed forms, starting values, quick checks"],
        ]}
      />

      <H2>When likelihood breaks</H2>
      <P>
        The regularity conditions are not decoration; each failure mode is a classic follow-up question.
      </P>
      <Ul>
        <Li>
          <Strong>Parameter-dependent support</Strong> (Uniform<MathInline>{"[0,\\theta]"}</MathInline>): no score
          equation, boundary maximum, <MathInline>{"1/n"}</MathInline> rate, non-normal limit — everything above.
        </Li>
        <Li>
          <Strong>Unbounded likelihood</Strong> (Gaussian mixtures): put one component&rsquo;s mean on a data point
          and let its <MathInline>{"\\sigma \\to 0"}</MathInline> — the likelihood diverges to infinity at a useless
          &ldquo;solution.&rdquo; Honest fixes: constrain the variance ratio, penalise, or go Bayesian. In practice EM
          finds a good <em>local</em> maximum and everyone quietly ignores the global degeneracy.
        </Li>
        <Li>
          <Strong>Nuisance parameters:</Strong> maximise the ones you do not care about away — the{" "}
          <Strong>profile likelihood</Strong>{" "}
          <MathInline>{"L_p(\\psi) = \\sup_{\\eta} L(\\psi, \\eta)"}</MathInline> behaves like a likelihood for{" "}
          <MathInline>{"\\psi"}</MathInline> in regular problems and is how the invariance proof above generalises.
        </Li>
      </Ul>

      <Callout kind="note" title="Quant lens — every fitted model on a desk is an MLE">
        <P>
          GARCH volatility models, jump-diffusions, and regime-switching models are all fit by maximising a likelihood
          — usually a <em>quasi</em>-likelihood: a Gaussian <MathInline>{"\\ell"}</MathInline> maximised over returns
          that are not Gaussian. QMLE still delivers consistent parameter estimates for the conditional-variance
          dynamics (the moment structure is right even when the density is wrong — the MoM lesson in disguise), but
          the standard errors must be corrected. The practical workflow mirrors this chapter: MoM or sample statistics
          for starting values, numerical maximisation of <MathInline>{"\\ell"}</MathInline>, observed information for
          error bars, and suspicion at any likelihood surface as flat as five data points make it. See the applied fit
          in <A href="/tutorials/arima-and-garch">ARIMA &amp; GARCH</A> and the jump models in{" "}
          <A href="/tutorials/jumps-and-stochastic-vol">jumps &amp; stochastic vol</A>.
        </P>
      </Callout>

      <H2>Simulation — asymptotic normality, and the non-regular exception</H2>
      <P>
        Two headline claims, verified: the exponential MLE is asymptotically{" "}
        <MathInline>{"\\mathcal{N}(\\lambda, \\lambda^2/n)"}</MathInline>, and the uniform MLE is biased by exactly{" "}
        <MathInline>{"-\\theta/(n+1)"}</MathInline> with its <MathInline>{"1/n"}</MathInline> correction.
      </P>
      <CodeBlock
        filename="mle_asymptotics.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
reps, n = 100_000, 50

# Regular case: exponential(lambda = 2), MLE = 1/xbar
lam = 2.0
lam_hat = 1.0 / rng.exponential(1 / lam, size=(reps, n)).mean(axis=1)
print(f"E[lam_hat] = {lam_hat.mean():.4f}  (true 2; small-sample bias lam/(n-1) = {lam/(n-1):.4f})")
print(f"sd[lam_hat] = {lam_hat.std():.4f}  vs asymptotic lam/sqrt(n) = {lam/np.sqrt(n):.4f}")

# Non-regular case: Uniform(0, 1), MLE = max, bias -theta/(n+1)
mx = rng.uniform(0, 1, size=(reps, n)).max(axis=1)
print(f"E[max] = {mx.mean():.4f}  vs n/(n+1) = {n/(n+1):.4f}")
print(f"E[(n+1)/n * max] = {((n + 1) / n * mx).mean():.4f}  (bias-corrected)")`}
      />
      <P>
        Note the regular case&rsquo;s residual bias <MathInline>{"\\lambda/(n-1)"}</MathInline>: since{" "}
        <MathInline>{"\\sum X_i \\sim \\text{Gamma}(n, \\lambda)"}</MathInline>,{" "}
        <MathInline>{"\\mathbb{E}[1/\\bar X] = n\\lambda/(n-1)"}</MathInline> exactly — MLEs are typically biased at
        order <MathInline>{"1/n"}</MathInline>, and it does not matter asymptotically.
      </P>

      <H2>Practice problems</H2>
      <Callout kind="note" title="Problem 1 — Uniform MLE vs method of moments">
        <P>
          For Uniform<MathInline>{"[0,\\theta]"}</MathInline>, compare the MLE{" "}
          <MathInline>{"\\hat\\theta_{ML} = \\max X_i"}</MathInline> with the MoM estimator, and rank them.
        </P>
        <P>
          <Strong>Solution.</Strong> The mean is <MathInline>{"\\theta/2"}</MathInline>, so MoM gives{" "}
          <MathInline>{"\\hat\\theta_{MM} = 2\\bar X"}</MathInline>: unbiased with variance{" "}
          <MathInline>{"4\\cdot\\tfrac{\\theta^2/12}{n} = \\tfrac{\\theta^2}{3n}"}</MathInline>. The MLE has{" "}
          <MathInline>{"\\mathbb{E}[\\hat\\theta_{ML}] = \\tfrac{n}{n+1}\\theta"}</MathInline> (bias{" "}
          <MathInline>{"-\\theta/(n+1)"}</MathInline>) and{" "}
          <MathInline>{"\\operatorname{MSE} = \\tfrac{2\\theta^2}{(n+1)(n+2)}"}</MathInline>; the corrected{" "}
          <MathInline>{"\\tfrac{n+1}{n}\\max X_i"}</MathInline> is unbiased with variance{" "}
          <MathInline>{"\\tfrac{\\theta^2}{n(n+2)}"}</MathInline>. Ranking: corrected MLE{" "}
          <MathInline>{"(1/n^2)"}</MathInline> crushes MoM <MathInline>{"(1/n)"}</MathInline> — for{" "}
          <MathInline>{"n = 100"}</MathInline>, roughly a 30-fold smaller standard error. Also note{" "}
          <MathInline>{"\\hat\\theta_{MM}"}</MathInline> can be <em>smaller than an observed data point</em> — an
          estimate the data already contradicts, which is the memorable knock against it.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — MLE under censoring">
        <P>
          Lifetimes are Exponential(<MathInline>{"\\lambda"}</MathInline>). You observe <MathInline>{"d"}</MathInline>{" "}
          exact failure times <MathInline>{"t_1, \\dots, t_d"}</MathInline>, and <MathInline>{"m"}</MathInline> units
          still alive at time <MathInline>{"c"}</MathInline> (right-censored). Find the MLE.
        </P>
        <P>
          <Strong>Solution.</Strong> A failure contributes density{" "}
          <MathInline>{"\\lambda e^{-\\lambda t_i}"}</MathInline>; a censored unit contributes survival probability{" "}
          <MathInline>{"e^{-\\lambda c}"}</MathInline>. So{" "}
          <MathInline>{"\\ell(\\lambda) = d\\ln\\lambda - \\lambda\\big(\\sum_i t_i + mc\\big)"}</MathInline>, and
        </P>
        <Math>{"\\hat\\lambda = \\frac{d}{\\sum_i t_i + mc} = \\frac{\\text{events}}{\\text{total time at risk}}."}</Math>
        <P>
          Numeric: 3 defaults at years <MathInline>{"1, 2, 4"}</MathInline> and 2 names surviving 5 years:{" "}
          <MathInline>{"\\hat\\lambda = 3/(7 + 10) \\approx 0.176"}</MathInline> per year. The estimator is the
          occurrence/exposure rate — the form actuaries, credit-risk desks, and reliability engineers all use, and a
          neat example of the likelihood handling partial information that MoM cannot digest.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — Moments for a mixture">
        <P>
          Returns are drawn from an equal mixture of{" "}
          <MathInline>{"\\mathcal{N}(\\mu, 1)"}</MathInline> and{" "}
          <MathInline>{"\\mathcal{N}(-\\mu, 1)"}</MathInline> (a crude two-regime model). Estimate{" "}
          <MathInline>{"\\mu"}</MathInline> by moments. Why not first moments?
        </P>
        <P>
          <Strong>Solution.</Strong> By symmetry <MathInline>{"\\mathbb{E}[X] = 0"}</MathInline> for every{" "}
          <MathInline>{"\\mu"}</MathInline> — the first moment is blind. Go to the second: conditioning on the
          component, <MathInline>{"\\mathbb{E}[X^2] = \\mu^2 + 1"}</MathInline>. So match{" "}
          <MathInline>{"\\widehat{m_2} = \\tfrac1n\\sum x_i^2"}</MathInline>:
        </P>
        <Math>{"\\hat\\mu = \\sqrt{\\widehat{m_2} - 1}\\,, \\qquad \\text{(set } \\hat\\mu = 0 \\text{ if } \\widehat{m_2} < 1)."}</Math>
        <P>
          The truncation at zero is the tell that the parameter sits near a boundary where regular asymptotics warp.
          The mixture MLE has no closed form (and the unbounded-likelihood pathology if variances are also free) —
          this is the standard example of MoM succeeding where naive likelihood maximisation is treacherous.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — Why use a biased σ̂²?">
        <P>
          The normal MLE <MathInline>{"\\hat\\sigma^2"}</MathInline> divides by <MathInline>{"n"}</MathInline> and is
          biased. Why does anyone prefer it to <MathInline>{"s^2"}</MathInline>?
        </P>
        <P>
          <Strong>Solution.</Strong> Three reasons, in ascending depth. (1){" "}
          <Strong>MSE:</Strong>{" "}
          <MathInline>{"\\operatorname{MSE}(\\hat\\sigma^2) = \\tfrac{2n-1}{n^2}\\sigma^4 < \\tfrac{2}{n-1}\\sigma^4 = \\operatorname{MSE}(s^2)"}</MathInline>{" "}
          for all <MathInline>{"n"}</MathInline> — the bias buys more variance than it costs (and{" "}
          <MathInline>{"1/(n+1)"}</MathInline> beats both; see{" "}
          <A href="/probstats/estimators-and-sampling">estimators &amp; sampling</A>). (2){" "}
          <Strong>Invariance:</Strong> <MathInline>{"\\hat\\sigma = \\sqrt{\\hat\\sigma^2}"}</MathInline> is the MLE
          of <MathInline>{"\\sigma"}</MathInline>, while no divisor makes both{" "}
          <MathInline>{"s^2"}</MathInline> and <MathInline>{"s"}</MathInline> unbiased simultaneously (Jensen), so
          chasing unbiasedness is chasing a moving target. (3) <Strong>Asymptotics:</Strong> the difference is{" "}
          <MathInline>{"O(1/n)"}</MathInline>, inside the <MathInline>{"O(1/\\sqrt{n})"}</MathInline> sampling noise —
          the choice is invisible exactly when the estimate is trustworthy.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — A one-line MLE">
        <P>
          For the density <MathInline>{"f(x;\\theta) = \\theta x^{\\theta - 1}"}</MathInline> on{" "}
          <MathInline>{"(0,1)"}</MathInline> with <MathInline>{"\\theta > 0"}</MathInline>, find the MLE and its
          asymptotic variance.
        </P>
        <P>
          <Strong>Solution.</Strong>{" "}
          <MathInline>{"\\ell(\\theta) = n\\ln\\theta + (\\theta - 1)\\sum_i \\ln x_i"}</MathInline>, so{" "}
          <MathInline>{"\\ell' = n/\\theta + \\sum \\ln x_i = 0"}</MathInline> gives{" "}
          <MathInline>{"\\hat\\theta = -n/\\sum_i \\ln x_i"}</MathInline>. The trick worth saying aloud:{" "}
          <MathInline>{"Y = -\\ln X \\sim \\text{Exponential}(\\theta)"}</MathInline>, so this is the exponential MLE
          in disguise, and immediately{" "}
          <MathInline>{"I(\\theta) = 1/\\theta^2"}</MathInline>, giving asymptotic variance{" "}
          <MathInline>{"\\theta^2/n"}</MathInline> — transformation first, computation second.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> estimators in hand, decide between hypotheses — type I and II errors, p-values and
        their misreadings, power, and the confidence-interval duality.{" "}
        <A href="/probstats/hypothesis-testing">Hypothesis tests &amp; confidence intervals</A>.
      </P>
    </>
  );
}
