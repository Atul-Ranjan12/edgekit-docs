import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Random matrix theory" };

export default function Page() {
  return (
    <>
      <H1>Random matrix theory</H1>
      <Lead>
        Estimate a correlation matrix for 100 assets from a year of daily data and most of what you get is noise —
        structured, plausible-looking noise that an optimizer will happily leverage into a portfolio. Random matrix
        theory supplies the antidote: an exact description of what the eigenvalue spectrum of <em>pure noise</em> looks
        like, so anything inside that envelope can be discarded and anything outside it — the market mode, the sectors —
        can be kept. It is the multiple-testing correction of{" "}
        <A href="/tutorials/linear-algebra-for-quants">linear algebra</A>: a null distribution for eigenvalues.
      </Lead>

      <Callout kind="tip" title="Intuition — why more assets makes estimation worse, not better">
        <P>
          A correlation matrix for <MathInline>{"N"}</MathInline> assets holds{" "}
          <MathInline>{"N(N-1)/2"}</MathInline> distinct numbers. For <MathInline>{"N = 100"}</MathInline> that is 4,950
          correlations — estimated from <MathInline>{"T = 252"}</MathInline> days, i.e. about 25,000 data points. Five
          data points per parameter. Each individual correlation is merely fuzzy, but an optimizer does not read them
          individually: it hunts through all 4,950 at once for the combination that <em>looks</em> most diversifying —
          and with five points per parameter, the best-looking combination is almost always a sampling fluke. This is
          the same trap as testing 4,950 strategies and funding the best backtest. What you need is exactly what the{" "}
          <A href="/tutorials/monte-carlo">gauntlet</A> gave you for backtests: the distribution of what pure luck
          produces. For eigenvalues, that distribution has a name — Marchenko-Pastur — and a closed form.
        </P>
      </Callout>

      <H2>The estimation problem: N/T is not small</H2>
      <P>
        Classical statistics lives in the limit <MathInline>{"T \\to \\infty"}</MathInline> with{" "}
        <MathInline>{"N"}</MathInline> fixed, where the sample covariance converges to the truth. Portfolios live
        elsewhere: <MathInline>{"N = 100"}</MathInline> assets, <MathInline>{"T = 252"}</MathInline> days, so the ratio
      </P>
      <Math>{"q = \\frac{N}{T} = \\frac{100}{252} \\approx 0.40"}</Math>
      <P>
        is order one, and stays order one no matter how you grow the universe (more history means older, staler
        regimes — you cannot just crank <MathInline>{"T"}</MathInline>). In this regime the sample covariance is not a
        noisy version of the truth; it is <em>systematically distorted</em>: sample eigenvalues spread out around the
        true ones — the largest biased up, the smallest biased down. The smallest-eigenvalue directions are precisely
        the ones a minimum-variance optimizer loads up on (&ldquo;look, a riskless combination!&rdquo;), which is why
        naive Markowitz out of sample is an <Strong>error maximizer</Strong>: it invests most where the estimate is
        worst, as Part VI&rsquo;s <A href="/tutorials/optimization-and-portfolios">optimization chapter</A> warned.
      </P>

      <H2>The Marchenko-Pastur law</H2>
      <P>
        Random matrix theory answers the null question exactly. Take <MathInline>{"T"}</MathInline> observations of{" "}
        <MathInline>{"N"}</MathInline> <em>truly independent</em> unit-variance series — pure noise, true correlation
        matrix <MathInline>{"= I"}</MathInline>, all true eigenvalues equal to 1 — and form the sample correlation
        matrix. As <MathInline>{"N, T \\to \\infty"}</MathInline> with <MathInline>{"q = N/T"}</MathInline> fixed, its
        eigenvalue histogram converges to the <Strong>Marchenko-Pastur density</Strong>
      </P>
      <Math>{"\\rho(\\lambda) = \\frac{1}{2\\pi q}\\,\\frac{\\sqrt{(\\lambda_+ - \\lambda)(\\lambda - \\lambda_-)}}{\\lambda}, \\qquad \\lambda_\\pm = \\big(1 \\pm \\sqrt{q}\\big)^2 = \\big(1 \\pm \\sqrt{N/T}\\big)^2,"}</Math>
      <P>
        supported only on <MathInline>{"[\\lambda_-, \\lambda_+]"}</MathInline>. Read what it says: even though every{" "}
        <em>true</em> eigenvalue is exactly 1, the <em>sample</em> eigenvalues smear across a whole interval — for{" "}
        <MathInline>{"q = 0.4"}</MathInline>, from about 0.14 up to about 2.66. That smear is created by estimation
        alone. Any eigenvalue of a real correlation matrix that lands inside{" "}
        <MathInline>{"[\\lambda_-, \\lambda_+]"}</MathInline> is indistinguishable from noise; only eigenvalues{" "}
        <em>above</em> <MathInline>{"\\lambda_+"}</MathInline> carry evidence of true correlation structure. The MP edge
        is the significance threshold for factors.
      </P>
      <Callout kind="tip" title="Derivation — the spread is exactly q, by trace bookkeeping">
        <P>
          Two moments of the MP law follow from bookkeeping alone, no heavy machinery. First, the trace of a
          correlation matrix is <MathInline>{"N"}</MathInline> (ones on the diagonal), and the trace is the sum of
          eigenvalues — so the <em>average</em> sample eigenvalue is exactly 1, noise or not:
        </P>
        <Math>{"\\overline{\\lambda} = \\frac{1}{N}\\operatorname{tr}(C) = 1."}</Math>
        <P>
          Second, the average <em>squared</em> eigenvalue is{" "}
          <MathInline>{"\\tfrac{1}{N}\\operatorname{tr}(C^2) = \\tfrac{1}{N}\\sum_{i,j} C_{ij}^2"}</MathInline> — ones
          on the diagonal plus <MathInline>{"N(N-1)"}</MathInline> squared off-diagonal entries. For independent series,
          each sample correlation has variance <MathInline>{"\\approx 1/T"}</MathInline>, so
        </P>
        <Math>{"\\overline{\\lambda^2} \\approx \\frac{1}{N}\\Big(N + N(N-1)\\cdot\\tfrac{1}{T}\\Big) \\approx 1 + q, \\qquad \\operatorname{Var}(\\lambda) = \\overline{\\lambda^2} - \\overline{\\lambda}^2 \\approx q."}</Math>
        <P>
          <Strong>Why it matters:</Strong> the eigenvalue spread of pure noise has variance{" "}
          <MathInline>{"q = N/T"}</MathInline> — it comes <em>entirely</em> from the tiny{" "}
          <MathInline>{"1/T"}</MathInline> errors in each pairwise correlation, aggregated across{" "}
          <MathInline>{"N^2"}</MathInline> of them. The distortion is not a flaw in your estimator; it is the
          unavoidable arithmetic of estimating quadratically many parameters from linearly much data. Only the ratio{" "}
          <MathInline>{"N/T"}</MathInline> can shrink it, and in live portfolios <MathInline>{"N/T"}</MathInline> is
          never small.
        </P>
      </Callout>
      <P>
        The law is easy to see for yourself — correlate pure noise and look at the spectrum:
      </P>
      <CodeBlock
        filename="mp_null.py"
        code={`import numpy as np

rng = np.random.default_rng(11)
N, T = 100, 252
q = N / T

X = rng.standard_normal((T, N))          # T obs of N independent series: zero true structure
evals = np.linalg.eigvalsh(np.corrcoef(X, rowvar=False))

lam_plus = (1 + np.sqrt(q)) ** 2          # ~ 2.66: the MP noise ceiling
evals.min(), evals.max()                  # ~ (0.14, 2.66) -- the full MP smear from nothing
(evals > lam_plus).sum()                  # ~ 0: no true factors, none detected`}
      />
      <ChartFigure
        name="tut/mp_spectrum"
        alt="Histogram of sample correlation eigenvalues with the Marchenko-Pastur density overlaid on the noise bulk, and a few large outlier eigenvalues including the market mode standing far above the upper edge"
        caption="Eigenvalue spectrum of an equity correlation matrix vs the Marchenko-Pastur null (curve). The bulk of eigenvalues hugs the MP density — statistically pure noise. A handful escape above the edge lambda_+: sector factors just outside, and far to the right the market mode, an eigenvalue an order of magnitude above the bulk."
      />
      <Callout kind="tip" title="Scenario — N = 100, T = 252: where is the noise line?">
        <P>
          The house case: <MathInline>{"N = 100"}</MathInline> assets, one year of daily data,{" "}
          <MathInline>{"T = 252"}</MathInline>. Then <MathInline>{"\\sqrt{q} = \\sqrt{100/252} \\approx 0.63"}</MathInline>{" "}
          and the noise bulk spans
        </P>
        <Math>{"\\lambda_- = (1 - 0.63)^2 \\approx 0.14, \\qquad \\lambda_+ = (1 + 0.63)^2 \\approx 2.66."}</Math>
        <P>
          An eigenvalue must exceed roughly <MathInline>{"2.7"}</MathInline> — carry nearly <em>three times</em> an
          average asset&rsquo;s share of variance — before it means anything at all. In a typical equity universe that
          leaves perhaps 5–10 survivors out of 100: the <Strong>market mode</Strong> (eigenvalue{" "}
          <MathInline>{"\\approx N\\bar\\rho \\approx 30"}</MathInline> for average correlation{" "}
          <MathInline>{"\\bar\\rho \\approx 0.3"}</MathInline> — a tenth of a 100-asset universe&rsquo;s variance riding
          one direction) and a handful of sector factors in the 3–10 range. The other ~90 eigenvalues — 90% of the
          matrix&rsquo;s dimensions, the ones encoding all those tempting fine-grained hedges — are statistically
          indistinguishable from what you would get correlating 100 streams of white noise. Every optimizer decision
          built on them is curve-fitting.
        </P>
      </Callout>
      <ChartFigure
        name="tut/pca_variance"
        alt="Scree plot of variance explained by principal components of an asset return correlation matrix, with one dominant component, a few moderate ones, and a long flat tail"
        caption="The same story as a PCA scree plot: one dominant component (the market), a few meaningful ones (sectors), then a long flat tail. RMT turns this picture quantitative — the MP edge says exactly where the meaningful components end and the flat tail of noise begins."
      />

      <H2>Cleaning the matrix: clipping vs shrinkage</H2>
      <P>
        Two families of fixes, both keeping the eigen<em>vectors</em> and repairing the eigen<em>values</em>.{" "}
        <Strong>Eigenvalue clipping</Strong> (MP denoising) is surgical: keep every eigenvalue above{" "}
        <MathInline>{"\\lambda_+"}</MathInline> as measured, and replace all eigenvalues below it by their common
        average (preserving the trace, i.e. total variance), flattening the noise bulk back toward the identity it
        statistically is. Reassemble <MathInline>{"C' = V \\Lambda' V^\\top"}</MathInline>, rescale the diagonal to
        ones, done:
      </P>
      <CodeBlock
        filename="denoise.py"
        code={`import edgekit as ek

corr = returns.corr().to_numpy()            # N x N sample correlation, T rows in returns

# Marchenko-Pastur clipping: eigenvalues below lambda_+ are noise -> averaged.
corr_mp = ek.optimize.mp_denoise(corr, n_obs=len(returns))

# Ledoit-Wolf: shrink the sample covariance toward a structured target,
# with the shrinkage intensity chosen optimally from the data itself.
cov_lw = ek.optimize.ledoit_wolf(returns)

# Same optimizer, three inputs -- compare the weights they produce:
w_raw = ek.optimize.min_variance(ek.optimize.sample_cov(returns))
w_lw  = ek.optimize.min_variance(cov_lw)
# (and min_variance on the vol-rescaled corr_mp) -- raw weights are extreme
# and flip sign across resamples; cleaned weights are stable and spread out.`}
      />
      <P>
        <Strong>Ledoit-Wolf shrinkage</Strong> is statistical rather than spectral: replace the sample covariance{" "}
        <MathInline>{"\\hat\\Sigma"}</MathInline> with a convex blend{" "}
        <MathInline>{"\\Sigma_{\\mathrm{LW}} = \\alpha F + (1-\\alpha)\\,\\hat\\Sigma"}</MathInline> toward a simple
        target <MathInline>{"F"}</MathInline> (identity, or constant correlation), with the intensity{" "}
        <MathInline>{"\\alpha"}</MathInline> chosen by an explicit formula that minimises expected estimation error —
        more data or less noise, less shrinkage. It is the{" "}
        <A href="/tutorials/bayesian-methods">Bayesian</A> move (pull noisy estimates toward a prior) applied to a whole
        matrix. In the eigenvalue picture, shrinkage squeezes <em>all</em> eigenvalues toward the centre
        proportionally, while clipping flattens the bulk exactly and leaves the outliers untouched. In practice:
        clipping is more aggressive on the noise floor and keeps sector structure crisp; Ledoit-Wolf is smoother,
        never produces a singular matrix, and needs no threshold. Both beat the raw matrix out of sample, essentially
        always; which of the two wins is second-order compared to using either.
      </P>
      <ChartFigure
        name="tut/denoised_frontier"
        alt="Realized out-of-sample efficient frontiers built from the raw sample covariance versus the Marchenko-Pastur denoised covariance, with the denoised frontier dominating and the raw frontier far below its promised in-sample position"
        caption="Out-of-sample frontiers: portfolios optimized on the raw sample covariance vs the MP-denoised one. The raw optimizer's frontier promised more in-sample (it fit the noise) and delivers less out-of-sample; the denoised frontier gives up fictional in-sample efficiency and dominates where it counts."
      />

      <H2>Eigenportfolios</H2>
      <P>
        The surviving eigenvectors are portfolios. Eigenvector <MathInline>{"v_k"}</MathInline> defines the{" "}
        <Strong>eigenportfolio</Strong> with weights proportional to <MathInline>{"v_k"}</MathInline> (normalised), and
        the eigenvalue <MathInline>{"\\lambda_k"}</MathInline> is that portfolio&rsquo;s variance in correlation units —
        eigenportfolios are uncorrelated with each other by construction. The first is the market: all weights the same
        sign, roughly equal — its return is essentially the index, and{" "}
        <MathInline>{"\\lambda_1/N"}</MathInline> is the fraction of total variance the market factor commands. The next
        few are long-short <em>sector</em> spreads (long energy, short tech). Everything below the MP edge is an
        unstable direction that will reshuffle completely in the next sample — treating those as tradable
        &ldquo;factors&rdquo; is fitting noise. This gives statistical arbitrage its standard decomposition: project
        returns on the significant eigenportfolios, call that the systematic part, and trade the residual —
        mean-reversion machinery of <A href="/tutorials/cointegration-and-pairs">pairs trading</A> generalised to a
        whole universe, with RMT deciding how many factors to strip.
      </P>

      <H2>The working recipe</H2>
      <Ul>
        <Li>
          <Strong>Compute the edge first.</Strong> <MathInline>{"\\lambda_+ = (1 + \\sqrt{N/T})^2"}</MathInline> before
          you look at the spectrum — decide the threshold before seeing the data, exactly as with any hypothesis test.
        </Li>
        <Li>
          <Strong>Count survivors, not components.</Strong> Keep eigenvalues above <MathInline>{"\\lambda_+"}</MathInline>;
          expect a market mode plus a handful of sectors, and be suspicious of anything barely over the line.
        </Li>
        <Li>
          <Strong>Clean before you optimize.</Strong> <code>mp_denoise</code> or <code>ledoit_wolf</code> on the way
          into any optimizer — never the raw sample matrix for <MathInline>{"N/T \\gtrsim 0.1"}</MathInline>.
        </Li>
        <Li>
          <Strong>Judge out of sample.</Strong> The only test that counts is realized variance of the resulting
          weights on unseen data — the cleaned matrix should win, and does.
        </Li>
      </Ul>

      <H2>Assumptions vs reality</H2>
      <Table
        head={["RMT assumes", "Reality", "Consequence"]}
        rows={[
          ["i.i.d. returns over time", "Volatility clustering, autocorrelation", "Effective T is smaller; the true noise band is wider than MP"],
          ["Gaussian-ish entries", "Fat tails", "Heavy tails fatten the bulk edge; a few big days can fake an outlier"],
          ["N, T large (asymptotic law)", "Finite samples", "Edge is fuzzy (Tracy-Widom): eigenvalues just above lambda_+ are marginal"],
          ["Stationary correlations", "Correlations spike toward 1 in crises", "The market mode grows exactly when diversification is needed most"],
        ]}
      />
      <Callout kind="warn" title="An eigenvalue just above the edge is a maybe, not a factor">
        The MP edge is an asymptotic statement; in finite samples the largest noise eigenvalue fluctuates around{" "}
        <MathInline>{"\\lambda_+"}</MathInline> (Tracy-Widom fluctuations), and fat tails plus volatility clustering
        push it higher still. Treat eigenvalues at <MathInline>{"1.1\\times"}</MathInline> the edge as suspects, not
        factors — and confirm any borderline factor the same way you confirm any edge: does it persist out of sample?
        The eigenvector of a marginal eigenvalue typically rotates completely between adjacent years, which is the
        spectral version of a backtest that fails <A href="/tutorials/walk-forward">walk-forward</A>.
      </Callout>

      <P>
        <Strong>Next:</Strong> cleaned covariance in hand, the question becomes what to do with it — constraints,
        resampling, and turnover-aware weights in{" "}
        <A href="/tutorials/portfolio-construction">Portfolio construction</A>.
      </P>
    </>
  );
}
