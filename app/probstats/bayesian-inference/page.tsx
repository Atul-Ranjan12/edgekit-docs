import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Bayesian inference" };

export default function Page() {
  return (
    <>
      <H1>Bayesian inference</H1>
      <Lead>
        The frequentist chapter kept insisting that a p-value is not the probability the hypothesis is true. Bayesian
        inference is the framework in which that probability <em>exists</em>: treat the unknown parameter as a random
        variable, encode what you believed before the data as a prior, and let Bayes&rsquo; theorem convert data into
        an updated belief. This chapter derives — not merely states — the three classic conjugate updates
        (beta&ndash;binomial, normal&ndash;normal, gamma&ndash;Poisson), pins down exactly how credible intervals
        differ from confidence intervals, and connects posterior means, MAP, and MLE through loss functions.
      </Lead>

      <Callout kind="tip" title="Intuition — inference as bookkeeping on beliefs">
        <P>
          You already reason this way at the desk. You believe a strategy has a small edge (prior). It wins seven of
          its next ten trades (likelihood). You now believe in it a bit more — but not as much as the raw 70% hit
          rate suggests, because ten trades is nothing (posterior: a compromise, weighted by how much information
          each side carries). Bayes&rsquo; theorem is the unique consistent arithmetic for that compromise. The
          entire chapter is one identity applied relentlessly:{" "}
          <MathInline>{"\\text{posterior} \\propto \\text{likelihood} \\times \\text{prior}"}</MathInline>, with the
          normalising constant left to fend for itself.
        </P>
      </Callout>

      <H2>Bayes for parameters</H2>
      <P>
        Let <MathInline>{"\\theta"}</MathInline> be the unknown parameter and <MathInline>{"x"}</MathInline> the data.
        The four objects of Bayesian inference:
      </P>
      <Math>{"\\underbrace{p(\\theta \\mid x)}_{\\text{posterior}} \\;=\\; \\frac{\\overbrace{p(x \\mid \\theta)}^{\\text{likelihood}}\\;\\overbrace{p(\\theta)}^{\\text{prior}}}{\\underbrace{p(x)}_{\\text{evidence}}}, \\qquad p(x) = \\int p(x \\mid \\theta)\\,p(\\theta)\\,d\\theta."}</Math>
      <P>
        The evidence <MathInline>{"p(x)"}</MathInline> is a constant in <MathInline>{"\\theta"}</MathInline>, so in
        practice you work with{" "}
        <MathInline>{"p(\\theta \\mid x) \\propto p(x \\mid \\theta)\\,p(\\theta)"}</MathInline> and normalise at the
        end — the engine of every derivation below. Two structural properties fall out immediately:
      </P>
      <Ul>
        <Li>
          <Strong>Sequential updating.</Strong> Today&rsquo;s posterior is tomorrow&rsquo;s prior. Processing
          observations one at a time, or all at once, gives the identical posterior — multiply the likelihoods and
          the order of multiplication cannot matter. Bayesian learning is streaming by construction.
        </Li>
        <Li>
          <Strong>Prediction.</Strong> The <Strong>posterior predictive</Strong> for a new observation averages the
          model over remaining parameter uncertainty:{" "}
          <MathInline>{"p(\\tilde{x} \\mid x) = \\int p(\\tilde{x} \\mid \\theta)\\,p(\\theta \\mid x)\\,d\\theta"}</MathInline>{" "}
          — fatter-tailed than any single-<MathInline>{"\\theta"}</MathInline> forecast, because it prices in not
          knowing <MathInline>{"\\theta"}</MathInline>.
        </Li>
      </Ul>
      <ChartFigure
        name="tut/bayes_updating"
        alt="A sequence of posterior densities for a coin's heads probability, starting flat and sharpening around the true value as flips accumulate"
        caption="Sequential Bayesian updating: a flat prior over a coin's heads probability sharpens flip by flip. Each posterior becomes the next prior; the batch answer and the one-at-a-time answer coincide exactly. Information accumulates as the density narrows — the Bayesian picture of the law of large numbers."
      />

      <H2>Conjugacy I — beta&ndash;binomial, derived</H2>
      <P>
        A prior is <Strong>conjugate</Strong> to a likelihood when the posterior stays in the prior&rsquo;s family —
        updating reduces to updating a few hyperparameters. The workhorse example: a coin (a trade&rsquo;s win
        indicator) with unknown heads probability <MathInline>{"\\theta"}</MathInline>.
      </P>
      <Callout kind="tip" title="Derivation — Beta prior + binomial data ⇒ Beta posterior">
        <P>
          Take prior <MathInline>{"\\theta \\sim \\mathrm{Beta}(a, b)"}</MathInline>, density{" "}
          <MathInline>{"p(\\theta) \\propto \\theta^{a-1}(1-\\theta)^{b-1}"}</MathInline>, and observe{" "}
          <MathInline>{"k"}</MathInline> heads in <MathInline>{"n"}</MathInline> flips, likelihood{" "}
          <MathInline>{"p(k \\mid \\theta) \\propto \\theta^{k}(1-\\theta)^{n-k}"}</MathInline>. Multiply and keep
          only <MathInline>{"\\theta"}</MathInline>-dependence:
        </P>
        <Math>{"p(\\theta \\mid k) \\;\\propto\\; \\theta^{k}(1-\\theta)^{n-k} \\cdot \\theta^{a-1}(1-\\theta)^{b-1} \\;=\\; \\theta^{a+k-1}(1-\\theta)^{b+n-k-1}."}</Math>
        <P>
          That is precisely the kernel of a Beta density, so — no integration required —
        </P>
        <Math>{"\\theta \\mid k \\;\\sim\\; \\mathrm{Beta}(a + k,\\; b + n - k)."}</Math>
        <P>
          The hyperparameters act as <em>pseudo-counts</em>: the prior behaves like{" "}
          <MathInline>{"a"}</MathInline> imaginary heads and <MathInline>{"b"}</MathInline> imaginary tails already
          seen. The posterior mean exposes the compromise explicitly:
        </P>
        <Math>{"\\mathbb{E}[\\theta \\mid k] = \\frac{a + k}{a + b + n} \\;=\\; \\underbrace{\\frac{a+b}{a+b+n}}_{w_{\\text{prior}}} \\cdot \\frac{a}{a+b} \\;+\\; \\underbrace{\\frac{n}{a+b+n}}_{w_{\\text{data}}} \\cdot \\frac{k}{n}."}</Math>
        <P>
          A weighted average of prior mean and sample frequency, with weights proportional to pseudo-counts vs real
          counts. As <MathInline>{"n \\to \\infty"}</MathInline> the data weight tends to 1 and the posterior mean
          approaches the MLE <MathInline>{"k/n"}</MathInline> — priors wash out under data.
        </P>
      </Callout>
      <P>
        Worked numeric: prior <MathInline>{"\\mathrm{Beta}(2,2)"}</MathInline> (mean 0.5, worth 4 pseudo-flips),
        observe 7 wins in 10 trades. Posterior: <MathInline>{"\\mathrm{Beta}(9, 5)"}</MathInline>, mean{" "}
        <MathInline>{"9/14 \\approx 0.643"}</MathInline> — pulled from the raw 0.700 toward 0.5 by exactly the ratio{" "}
        <MathInline>{"4/14"}</MathInline> of pseudo-data to total data. Posterior standard deviation{" "}
        <MathInline>{"\\sqrt{9 \\cdot 5 / (14^2 \\cdot 15)} \\approx 0.124"}</MathInline>: the hit rate is known to
        roughly &plusmn;12% — still very little.
      </P>
      <ChartFigure
        name="tut/beta_binomial"
        alt="Beta prior, scaled binomial likelihood, and resulting Beta posterior for a coin's heads probability on one axis"
        caption="Beta prior, binomial likelihood, Beta posterior — the conjugate triangle. The posterior sits between prior and likelihood, closer to whichever carries more effective observations. With pseudo-counts a + b = 4 against n = 10 real flips, the data get 10/14 of the vote."
      />

      <H2>Conjugacy II — normal&ndash;normal and precision weighting</H2>
      <P>
        Now estimate a mean — a strategy&rsquo;s true daily edge <MathInline>{"\\theta"}</MathInline> — from{" "}
        <MathInline>{"n"}</MathInline> observations <MathInline>{"x_i \\sim \\mathcal{N}(\\theta, \\sigma^2)"}</MathInline>{" "}
        with <MathInline>{"\\sigma^2"}</MathInline> known, and prior{" "}
        <MathInline>{"\\theta \\sim \\mathcal{N}(\\mu_0, \\tau_0^2)"}</MathInline>. Define{" "}
        <Strong>precision</Strong> = 1/variance; the result is cleanest in that currency.
      </P>
      <Callout kind="tip" title="Derivation — complete the square, get precision-weighted shrinkage">
        <P>
          The likelihood depends on the data only through{" "}
          <MathInline>{"\\bar{x} \\sim \\mathcal{N}(\\theta, \\sigma^2/n)"}</MathInline>. The log-posterior is, up to
          constants,
        </P>
        <Math>{"\\log p(\\theta \\mid \\bar{x}) = -\\frac{(\\theta - \\mu_0)^2}{2\\tau_0^2} - \\frac{n(\\theta - \\bar{x})^2}{2\\sigma^2} + \\text{const}."}</Math>
        <P>
          Expand and collect the quadratic and linear terms in <MathInline>{"\\theta"}</MathInline>:
        </P>
        <Math>{"\\log p(\\theta \\mid \\bar{x}) = -\\tfrac{1}{2}\\Big(\\tfrac{1}{\\tau_0^2} + \\tfrac{n}{\\sigma^2}\\Big)\\theta^2 + \\Big(\\tfrac{\\mu_0}{\\tau_0^2} + \\tfrac{n\\bar{x}}{\\sigma^2}\\Big)\\theta + \\text{const}."}</Math>
        <P>
          A quadratic log-density is a Gaussian, with precision equal to the coefficient of{" "}
          <MathInline>{"-\\theta^2/2"}</MathInline> and mean equal to (linear coefficient)/(precision):
        </P>
        <Math>{"\\theta \\mid \\bar{x} \\sim \\mathcal{N}(\\mu_1, \\tau_1^2), \\qquad \\frac{1}{\\tau_1^2} = \\frac{1}{\\tau_0^2} + \\frac{n}{\\sigma^2}, \\qquad \\mu_1 = \\frac{\\frac{\\mu_0}{\\tau_0^2} + \\frac{n\\bar{x}}{\\sigma^2}}{\\frac{1}{\\tau_0^2} + \\frac{n}{\\sigma^2}}."}</Math>
        <P>
          <Strong>Read it twice.</Strong> Precisions <em>add</em>: certainty accumulates linearly in information.
          And the posterior mean is a <em>precision-weighted average</em> of prior mean and sample mean — each source
          of information votes in proportion to how sure it is. Writing{" "}
          <MathInline>{"w = \\tau_0^2/(\\tau_0^2 + \\sigma^2/n)"}</MathInline>, the mean is{" "}
          <MathInline>{"\\mu_1 = w\\bar{x} + (1-w)\\mu_0"}</MathInline>: the data estimate <em>shrunk toward the
          prior</em> by a factor determined by relative noise. This is the same shrinkage that reappears as
          James&ndash;Stein and empirical Bayes in{" "}
          <A href="/probstats/estimators-and-sampling">estimators &amp; sampling</A>, and as beta shrinkage in{" "}
          <A href="/probstats/regression-inference">regression</A>.
        </P>
      </Callout>
      <P>
        Worked numeric: prior <MathInline>{"\\theta \\sim \\mathcal{N}(0, 2^2)"}</MathInline> (edge probably near
        zero), data <MathInline>{"\\bar{x} = 1.2"}</MathInline> with{" "}
        <MathInline>{"\\sigma^2/n = 1"}</MathInline>. Posterior precision{" "}
        <MathInline>{"= 1/4 + 1 = 1.25"}</MathInline>, so <MathInline>{"\\tau_1^2 = 0.8"}</MathInline>; posterior
        mean <MathInline>{"= (0 \\times 0.25 + 1.2 \\times 1)/1.25 = 0.96"}</MathInline>. The data are four times as
        precise as the prior, so the estimate moves 80% of the way from 0 to 1.2.
      </P>
      <ChartFigure
        name="ps/conjugate_shrinkage"
        alt="Prior, likelihood, and posterior Gaussians on one axis, with the posterior mean visibly between the prior and sample means, weighted toward the sharper density"
        caption="Normal-normal updating: the posterior Gaussian sits between prior and likelihood, its mean the precision-weighted average and its precision the sum. The sharper curve pulls harder. Shrinkage is not a correction bolted on afterwards — it is what Bayes' theorem computes."
      />

      <H2>Conjugacy III — gamma&ndash;Poisson</H2>
      <P>
        For count data — order arrivals, jump counts (<A href="/probstats/poisson-processes">Poisson processes</A>) —
        with rate <MathInline>{"\\lambda"}</MathInline>: take prior{" "}
        <MathInline>{"\\lambda \\sim \\mathrm{Gamma}(a, b)"}</MathInline> (shape <MathInline>{"a"}</MathInline>, rate{" "}
        <MathInline>{"b"}</MathInline>), density <MathInline>{"\\propto \\lambda^{a-1}e^{-b\\lambda}"}</MathInline>,
        and observe counts <MathInline>{"x_1, \\dots, x_n"}</MathInline> with likelihood{" "}
        <MathInline>{"\\propto \\lambda^{\\sum x_i} e^{-n\\lambda}"}</MathInline>. Multiplying kernels:
      </P>
      <Math>{"p(\\lambda \\mid x) \\;\\propto\\; \\lambda^{a + \\sum x_i - 1}\\, e^{-(b + n)\\lambda} \\;\\Longrightarrow\\; \\lambda \\mid x \\sim \\mathrm{Gamma}\\Big(a + \\textstyle\\sum x_i,\\; b + n\\Big)."}</Math>
      <P>
        Posterior mean <MathInline>{"(a + \\sum x_i)/(b + n)"}</MathInline>: again pseudo-data — the prior is worth{" "}
        <MathInline>{"a"}</MathInline> events over <MathInline>{"b"}</MathInline> periods, blended with the observed{" "}
        <MathInline>{"\\sum x_i"}</MathInline> events over <MathInline>{"n"}</MathInline> periods. Worked numeric: a
        desk believes a venue sends roughly 20 fills/hour, worth two hours of pseudo-observation:{" "}
        <MathInline>{"\\mathrm{Gamma}(40, 2)"}</MathInline>. Watching 3 hours with 45 fills gives posterior{" "}
        <MathInline>{"\\mathrm{Gamma}(85, 5)"}</MathInline>, mean 17/hour, sd{" "}
        <MathInline>{"\\sqrt{85}/5 \\approx 1.84"}</MathInline>. The three conjugate families share one grammar:
      </P>
      <Table
        head={["Likelihood", "Conjugate prior", "Posterior update", "Pseudo-data reading"]}
        rows={[
          ["Binomial(n, θ)", "Beta(a, b)", "Beta(a + k, b + n − k)", "a heads, b tails already seen"],
          ["Normal(θ, σ² known)", "Normal(μ₀, τ₀²)", "precision-weighted Normal", "prior ≈ σ²/τ₀² extra observations"],
          ["Poisson(λ)", "Gamma(a, b)", "Gamma(a + Σx, b + n)", "a events over b periods"],
        ]}
      />

      <H2>Credible vs confidence intervals — the exact difference</H2>
      <P>
        A <MathInline>{"95\\%"}</MathInline> <Strong>credible interval</Strong> is a set with posterior probability
        0.95: <MathInline>{"\\mathbb{P}(\\theta \\in C \\mid x) = 0.95"}</MathInline> — a direct probability
        statement about the parameter, given <em>your</em> data and prior. A{" "}
        <A href="/probstats/hypothesis-testing">confidence interval</A> makes a coverage promise about the{" "}
        <em>procedure</em> across hypothetical repetitions:{" "}
        <MathInline>{"\\mathbb{P}_\\theta(\\theta \\in C(X)) = 0.95"}</MathInline> before the data arrive. With flat
        priors and no constraints the two often coincide numerically, which breeds the confusion. They split apart
        the moment real prior information exists — most vividly, a support constraint:
      </P>
      <Callout kind="tip" title="Worked example — where the two intervals genuinely differ">
        <P>
          Suppose <MathInline>{"\\theta \\ge 0"}</MathInline> is known (a variance, a capacity, a squared quantity),
          and one observation <MathInline>{"x \\sim \\mathcal{N}(\\theta, 1)"}</MathInline> lands at{" "}
          <MathInline>{"x = -1.0"}</MathInline>. The standard 95% confidence interval is
        </P>
        <Math>{"x \\pm 1.96 = [-2.96,\\; 0.96],"}</Math>
        <P>
          which is mostly impossible values — and had <MathInline>{"x = -2.5"}</MathInline> occurred, the interval{" "}
          <MathInline>{"[-4.46, -0.54]"}</MathInline> would contain <em>no</em> feasible value at all, while the
          procedure still boasts 95% coverage (it fails only in the 5% of samples like this one). The Bayesian
          answer with a flat prior on <MathInline>{"[0, \\infty)"}</MathInline> is the truncated normal{" "}
          <MathInline>{"p(\\theta \\mid x) \\propto \\varphi(\\theta + 1)\\,\\mathbf{1}\\{\\theta \\ge 0\\}"}</MathInline>.
          Its equal-tailed 95% credible interval solves{" "}
          <MathInline>{"\\Phi(\\theta + 1) = \\Phi(1) + q\\,(1 - \\Phi(1))"}</MathInline> at{" "}
          <MathInline>{"q = 0.025, 0.975"}</MathInline>, giving approximately
        </P>
        <Math>{"[0.02,\\; 1.65]."}</Math>
        <P>
          Every value is feasible, and the interval concentrates just above zero — exactly what the evidence plus the
          constraint warrant. The confidence procedure is calibrated <em>on average over samples</em>; the credible
          interval is calibrated <em>for the sample you actually have</em>. Interviewers phrase it as: &ldquo;the CI
          answers a question about the method, the credible interval answers a question about the parameter.&rdquo;
        </P>
      </Callout>

      <H2>Point estimates as loss functions — MAP vs MLE vs posterior mean</H2>
      <P>
        Collapsing a posterior to one number is a decision, and decisions need a loss. Choosing the estimate{" "}
        <MathInline>{"a"}</MathInline> to minimise expected posterior loss gives:
      </P>
      <Ul>
        <Li>
          <Strong>Squared loss ⇒ posterior mean.</Strong>{" "}
          <MathInline>{"\\tfrac{d}{da}\\,\\mathbb{E}[(\\theta - a)^2 \\mid x] = -2\\,\\mathbb{E}[\\theta - a \\mid x] = 0"}</MathInline>{" "}
          gives <MathInline>{"a = \\mathbb{E}[\\theta \\mid x]"}</MathInline> — the same L2-optimality as conditional
          expectation in <A href="/probstats/joint-distributions">joint distributions</A>.
        </Li>
        <Li>
          <Strong>Absolute loss ⇒ posterior median.</Strong> Balancing probability mass on each side.
        </Li>
        <Li>
          <Strong>0&ndash;1 loss ⇒ MAP</Strong> (posterior mode), the limit of rewarding only near-exact hits. And
          since <MathInline>{"\\arg\\max_\\theta p(\\theta \\mid x) = \\arg\\max_\\theta p(x \\mid \\theta)p(\\theta)"}</MathInline>,{" "}
          <Strong>MAP with a flat prior is exactly the MLE</Strong> of{" "}
          <A href="/probstats/maximum-likelihood">the previous part</A>. A Gaussian prior turns MAP into ridge
          regression; a Laplace prior into lasso — regularisation is a prior in disguise.
        </Li>
      </Ul>
      <P>
        For skewed posteriors the three disagree materially: in the Beta(9,5) example, mean 0.643, mode{" "}
        <MathInline>{"8/12 \\approx 0.667"}</MathInline>, median <MathInline>{"\\approx 0.647"}</MathInline>. For the
        heavy-tailed German-tank posterior in Problem 5, mean and median differ by 40%.
      </P>

      <H2>Priors — choice, Jeffreys, and sensitivity</H2>
      <P>
        The prior is the framework&rsquo;s cost of admission. Practical guidance:
      </P>
      <Ul>
        <Li>
          <Strong>Flat is not innocent.</Strong> A uniform prior on <MathInline>{"\\theta"}</MathInline> is{" "}
          <em>not</em> uniform on <MathInline>{"\\theta^2"}</MathInline> or{" "}
          <MathInline>{"\\log\\theta"}</MathInline> — &ldquo;no information&rdquo; is parameterisation-dependent.
          The <Strong>Jeffreys prior</Strong> <MathInline>{"\\pi(\\theta) \\propto \\sqrt{I(\\theta)}"}</MathInline>{" "}
          (Fisher information from <A href="/probstats/estimators-and-sampling">Cramér&ndash;Rao</A>) fixes this by
          being invariant under reparameterisation; for a Bernoulli it is{" "}
          <MathInline>{"\\mathrm{Beta}(\\tfrac12, \\tfrac12)"}</MathInline>.
        </Li>
        <Li>
          <Strong>Sensitivity fades as</Strong> <MathInline>{"n"}</MathInline> <Strong>grows.</Strong> The data
          weight in every conjugate update above is <MathInline>{"n/(n + n_{\\text{pseudo}})"}</MathInline>; report
          posterior conclusions under two or three plausible priors and show they agree before trusting them.
        </Li>
        <Li>
          <Strong>Empirical Bayes teaser.</Strong> With many parallel problems (5,000 strategies, each with a hit
          rate), estimate the prior <em>from the ensemble</em> and shrink each estimate toward it — the
          James&ndash;Stein phenomenon operationalised. This is the statistically honest version of &ldquo;compare
          each strategy to the population of strategies you tried.&rdquo;
        </Li>
      </Ul>

      <H2>Checking a derivation by simulation</H2>
      <P>
        Conjugacy claims are exactly checkable: sample <MathInline>{"\\theta"}</MathInline> from the prior, simulate
        data, keep the draws whose simulated data match the observed data. The surviving draws <em>are</em> samples
        from the posterior (this is rejection ABC — and the definition of conditioning). Verifying{" "}
        <MathInline>{"\\mathrm{Beta}(2,2) + 7/10 \\Rightarrow \\mathrm{Beta}(9,5)"}</MathInline>:
      </P>
      <CodeBlock
        filename="conjugacy_check.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
a, b, n, k = 2.0, 2.0, 10, 7

theta = rng.beta(a, b, size=2_000_000)     # draws from the prior
sims = rng.binomial(n, theta)              # each theta flips its own coin
post = theta[sims == k]                    # condition on the observed data

exact_mean = (a + k) / (a + b + n)         # Beta(9,5) mean = 0.6429
exact_var = ((a + k) * (b + n - k)) / ((a + b + n) ** 2 * (a + b + n + 1))
print(f"accepted draws:   {post.size}")
print(f"posterior mean:   {post.mean():.4f}   exact {exact_mean:.4f}")
print(f"posterior var:    {post.var():.5f}  exact {exact_var:.5f}")
print(f"P(theta > 0.5):   {(post > 0.5).mean():.4f}")`}
      />
      <P>
        The empirical mean and variance land on the Beta(9,5) values to three decimals, and you get{" "}
        <MathInline>{"\\mathbb{P}(\\theta > 0.5 \\mid \\text{data}) \\approx 0.85"}</MathInline> for free — the
        probability the strategy is better than a coin, a number no p-value will ever hand you.
      </P>
      <Callout kind="note" title="Quant lens — Kelly under parameter uncertainty, regimes, and Thompson">
        <P>
          Three places this machinery earns money. <Strong>(1) Sizing.</Strong> Kelly says bet{" "}
          <MathInline>{"f^* = 2p - 1"}</MathInline> of bankroll on an even-money edge — but you never know{" "}
          <MathInline>{"p"}</MathInline>, only a posterior. Maximising expected log growth over the{" "}
          <em>posterior predictive</em> shrinks the bet: uncertainty about the edge behaves like extra variance, and
          overbetting an overestimated edge is ruinous while underbetting is merely slow (see{" "}
          <A href="/tutorials/bandits-and-allocation">bandits &amp; allocation</A>). Fractional Kelly is an informal
          posterior shrinkage. <Strong>(2) Regimes.</Strong> Beliefs about the current market state update by exactly
          the sequential Bayes rule above — the filter behind{" "}
          <A href="/tutorials/regime-detection">regime detection</A> is this chapter running in a loop.{" "}
          <Strong>(3) Exploration.</Strong> Thompson sampling allocates capital to strategies by sampling each
          one&rsquo;s posterior and backing the sampled winner — randomised exactly in proportion to the probability
          each strategy is best. See <A href="/tutorials/bayesian-methods">Bayesian methods</A> for the applied
          toolkit.
        </P>
      </Callout>

      <H2>Interview problems</H2>
      <Callout kind="note" title="Problem 1 — posterior for a biased coin">
        <P>
          With a uniform prior on <MathInline>{"\\theta"}</MathInline>, a coin shows 7 heads in 10 flips. Give the
          posterior, its mean, its mode, and the probability the next flip is heads.
        </P>
        <P>
          <Strong>Solution.</Strong> Uniform = Beta(1,1), so the posterior is{" "}
          <MathInline>{"\\mathrm{Beta}(1+7, 1+3) = \\mathrm{Beta}(8, 4)"}</MathInline>. Mean{" "}
          <MathInline>{"8/12 = 2/3"}</MathInline>; mode <MathInline>{"(8-1)/(8+4-2) = 0.7"}</MathInline> — equal to
          the MLE, as it must be under a flat prior. The predictive probability of heads is the posterior mean,{" "}
          <MathInline>{"2/3"}</MathInline>, <em>not</em> 0.7: prediction integrates over uncertainty rather than
          plugging in the best guess, and the integral drags the answer toward 1/2. Distinguishing those two numbers
          crisply is the point of the question.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — Laplace's rule of succession">
        <P>
          Derive: after observing <MathInline>{"k"}</MathInline> successes in <MathInline>{"n"}</MathInline> trials
          with a uniform prior, the probability the next trial succeeds is{" "}
          <MathInline>{"(k+1)/(n+2)"}</MathInline>.
        </P>
        <P>
          <Strong>Solution.</Strong> Posterior is <MathInline>{"\\mathrm{Beta}(k+1, n-k+1)"}</MathInline> by the
          beta&ndash;binomial derivation. The predictive is its mean:
        </P>
        <Math>{"\\mathbb{P}(\\text{success} \\mid \\text{data}) = \\mathbb{E}[\\theta \\mid \\text{data}] = \\frac{k+1}{(k+1) + (n-k+1)} = \\frac{k+1}{n+2}."}</Math>
        <P>
          The +1/+2 are the flat prior&rsquo;s pseudo-counts (one imagined success, one imagined failure). Note the
          consequences: after n successes in n trials the answer is <MathInline>{"(n+1)/(n+2) < 1"}</MathInline> — a
          Bayesian never assigns probability 1 from finite data — and with n = 0 the rule gives 1/2. A strategy that
          is 3-for-3 has predictive win rate 4/5, not 1.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — a normal-normal update by hand">
        <P>
          Prior: <MathInline>{"\\theta \\sim \\mathcal{N}(0, 4)"}</MathInline>. You observe a sample mean of 1.2 with
          sampling variance 1. Posterior?
        </P>
        <P>
          <Strong>Solution.</Strong> Work in precisions: prior 1/4, data 1. Posterior precision{" "}
          <MathInline>{"= 0.25 + 1 = 1.25 \\Rightarrow"}</MathInline> variance{" "}
          <MathInline>{"0.8"}</MathInline>. Posterior mean = precision-weighted average:
        </P>
        <Math>{"\\mu_1 = \\frac{0.25 \\times 0 + 1 \\times 1.2}{1.25} = 0.96, \\qquad \\theta \\mid x \\sim \\mathcal{N}(0.96,\\; 0.8)."}</Math>
        <P>
          Sanity checks an interviewer listens for: the posterior mean lies between 0 and 1.2, closer to the data
          (which are 4&times; more precise); the posterior variance (0.8) is smaller than <em>both</em> the
          prior&rsquo;s (4) and the data&rsquo;s (1), because precisions add.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — would one more win change your mind?">
        <P>
          A strategy has won 55 of 100 trades (uniform prior). It wins the next trade. How much does your estimate of
          its hit rate move? What if it had only ever traded twice, winning both?
        </P>
        <P>
          <Strong>Solution.</Strong> Before: Beta(56, 46), mean <MathInline>{"56/102 \\approx 0.549"}</MathInline>.
          After: Beta(57, 46), mean <MathInline>{"57/103 \\approx 0.553"}</MathInline> — a move of 0.4%. In general
          one observation moves the posterior mean by{" "}
          <MathInline>{"O(1/n)"}</MathInline>: with n = 100 the belief is stiff. With 2-for-2, the mean jumps from{" "}
          <MathInline>{"3/4"}</MathInline> to <MathInline>{"4/5"}</MathInline> — 5 points — because the posterior is
          still wide. The interview point: the <em>same</em> evidence moves beliefs by an amount inversely
          proportional to the information already held; anyone who re-sizes positions dramatically on one good week
          is running an n-of-5 posterior on an n-of-500 problem.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — Bayesian German tank">
        <P>
          You see serial numbers 17, 42, 60 from a fleet numbered 1..N. With a flat prior on N, estimate N. Why do
          the posterior mean and median disagree so much?
        </P>
        <P>
          <Strong>Solution.</Strong> The likelihood of observing 3 particular distinct serials is{" "}
          <MathInline>{"\\binom{N}{3}^{-1} \\propto N^{-3}"}</MathInline> (approximately) for{" "}
          <MathInline>{"N \\ge 60"}</MathInline>, zero below. With a flat prior, the posterior is{" "}
          <MathInline>{"\\propto N^{-3}"}</MathInline> on <MathInline>{"[60, \\infty)"}</MathInline> — a power law.
          Continuous approximation with <MathInline>{"m = 60, n = 3"}</MathInline>:
        </P>
        <Math>{"\\mathbb{E}[N \\mid \\text{data}] \\approx m\\,\\frac{n-1}{n-2} = 120, \\qquad \\text{median} = m \\cdot 2^{1/(n-1)} \\approx 85."}</Math>
        <P>
          The frequentist UMVU estimate <MathInline>{"m(1 + 1/n) - 1 = 79"}</MathInline> (see{" "}
          <A href="/probstats/estimators-and-sampling">estimators</A>) sits near the posterior median, while the
          posterior <em>mean</em> is dragged to 120 by the heavy right tail — enormous fleets are improbable but not
          impossible, and squared loss cares about them. The disagreement is the loss-function lesson of this
          chapter in one number: report the median (or the whole posterior) when tails are heavy, and know{" "}
          <em>which</em> loss your estimate is optimising before you quote it.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> from beliefs about single parameters to the workhorse of empirical finance — fitting
        lines through noise, and knowing precisely when to trust the fitted slope.{" "}
        <A href="/probstats/regression-inference">Regression &amp; Gauss&ndash;Markov</A>.
      </P>
    </>
  );
}
