import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/CodeBlock";
import { ChartFigure } from "@/components/ChartFigure";
import { H1, H2, H3, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";

export const metadata: Metadata = { title: "edgekit.dependence" };

export default function DependencePage() {
  return (
    <>
      <H1>edgekit.dependence</H1>
      <Lead>
        Dependence beyond Pearson — because Pearson lies in the tails. A linear correlation of 0.5
        can describe assets that diversify each other in a crash or assets that all die together;
        the number cannot tell them apart. This module measures dependence by <em>rank</em>{" "}
        (Kendall, Spearman), models it with copulas that can carry tail dependence, and reduces a
        correlation matrix to the tree that actually matters.
      </Lead>

      <P>
        <Strong>What&apos;s inside.</Strong> <Code>kendall_matrix</Code> and{" "}
        <Code>spearman_matrix</Code> are the rank-correlation replacements for{" "}
        <Code>corr()</Code>; <Code>fit_copula</Code> / <Code>sample_copula</Code> separate the
        marginals from the dependence structure and let you simulate joint scenarios (Gaussian or
        Student-t families); <Code>tail_dependence</Code> measures the co-crash probability
        directly from data; and <Code>corr_mst</Code> extracts the minimum-spanning tree of a
        correlation matrix — the skeleton of the market.
      </P>

      <Callout kind="note" title="Convention: rank in, uniforms out">
        <P>
          Everything here works on a <Code>pd.DataFrame</Code> of per-period returns, one column
          per asset. Copula sampling returns <Strong>uniforms in (0, 1)</Strong>, one column per
          input column — map them through your chosen marginals (empirical quantiles, fitted
          distributions) to get returns. The copula correlation is built from Kendall&rsquo;s tau
          via <Code>rho = sin(pi/2 * tau)</Code>, which is robust to fat-tailed marginals in a way
          the sample Pearson matrix is not.
        </P>
      </Callout>

      <H2>Rank correlation</H2>

      <H3>kendall_matrix</H3>
      <P>
        Kendall&rsquo;s tau for every pair of columns — the probability of concordance minus the
        probability of discordance. It only looks at the <em>ordering</em> of observations, so a
        single outlier day cannot drag the estimate the way it drags Pearson. This is the
        correlation the copula fit uses.
      </P>
      <CodeBlock code={`kendall_matrix(returns: pd.DataFrame) -> pd.DataFrame`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">returns</Code>, "pd.DataFrame", "—", "Per-period returns, one column per asset."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a square <Code>pd.DataFrame</Code> of pairwise Kendall tau,
        columns and index preserved.
      </P>
      <CodeBlock code={`import edgekit as ek
tau = ek.dependence.kendall_matrix(rets)   # robust rank correlation matrix`} />

      <H3>spearman_matrix</H3>
      <P>
        Spearman&rsquo;s rho — Pearson correlation of the <em>ranks</em>. Sits between Pearson and
        Kendall: still a familiar correlation scale, but invariant to any monotone transform of the
        marginals. If Spearman and Pearson disagree badly, your Pearson number is being driven by a
        handful of extreme days.
      </P>
      <CodeBlock code={`spearman_matrix(returns: pd.DataFrame) -> pd.DataFrame`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">returns</Code>, "pd.DataFrame", "—", "Per-period returns, one column per asset."],
        ]}
      />
      <P><Strong>Returns:</Strong> a square <Code>pd.DataFrame</Code> of pairwise Spearman rho.</P>
      <CodeBlock code={`rho_s = ek.dependence.spearman_matrix(rets)
(rho_s - rets.corr()).abs().max()   # big gap => outlier-driven Pearson`} />

      <H2>Copulas</H2>

      <H3>fit_copula</H3>
      <P>
        Fit a copula to the return panel — the dependence structure with the marginals stripped
        away. Two families: <Code>&quot;gaussian&quot;</Code> (no tail dependence — extremes are
        asymptotically independent, which is exactly the assumption that failed in 2008) and{" "}
        <Code>&quot;t&quot;</Code> (Student-t with <Code>df</Code> degrees of freedom — joint
        extremes cluster, and the lower <Code>df</Code>, the harder they cluster). The correlation
        matrix is derived from Kendall&rsquo;s tau via <Code>rho = sin(pi/2 * tau)</Code>, which is
        the correct inversion for both families.
      </P>
      <CodeBlock code={`fit_copula(returns: pd.DataFrame, family: str = "gaussian", df: float = 5.0) -> Copula`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">returns</Code>, "pd.DataFrame", "—", "Per-period returns, one column per asset."],
          [<Code key="b">family</Code>, "str", '"gaussian"', '"gaussian" or "t".'],
          [<Code key="c">df</Code>, "float", "5.0", "Degrees of freedom (t family only; lower = fatter joint tails)."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>Copula</Code> dataclass with fields{" "}
        <Code>family</Code>, <Code>corr</Code> (a <Code>pd.DataFrame</Code>) and <Code>df</Code>.
      </P>
      <CodeBlock code={`cop_g = ek.dependence.fit_copula(rets)                       # gaussian
cop_t = ek.dependence.fit_copula(rets, family="t", df=4.0)   # tail-dependent`} />

      <H3>sample_copula</H3>
      <P>
        Draw joint scenarios from a fitted copula. Gaussian: correlated normals pushed through the
        normal CDF. Student-t: correlated normals scaled by a shared chi-square draw, pushed
        through the t CDF — the <em>shared</em> scale is what makes extremes arrive together.
        Output is uniforms; feed them to your marginals&rsquo; quantile functions to build return
        scenarios for stress-testing a portfolio.
      </P>
      <CodeBlock code={`sample_copula(cop: Copula, n: int, rng=None) -> pd.DataFrame`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">cop</Code>, "Copula", "—", "A fitted Copula from fit_copula."],
          [<Code key="b">n</Code>, "int", "—", "Number of joint draws."],
          [<Code key="c">rng</Code>, "np.random.Generator", "None", "Seeded generator; defaults to bootstrap_rng()."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> an <Code>n x d</Code> <Code>pd.DataFrame</Code> of uniforms in{" "}
        <Code>(0, 1)</Code>, columns matching the fitted panel. Deterministic given a seeded{" "}
        <Code>rng</Code>.
      </P>
      <CodeBlock code={`from edgekit.core import bootstrap_rng
u = ek.dependence.sample_copula(cop_t, n=10_000, rng=bootstrap_rng())
# map uniforms through empirical marginals to get return scenarios
scenarios = u.apply(lambda col: rets[col.name].quantile(col).to_numpy())`} />

      <H2>Tail dependence &amp; structure</H2>

      <H3>tail_dependence</H3>
      <P>
        The empirical co-crash measure: given <Code>x</Code> is in its worst <Code>q</Code>{" "}
        fraction of days, how often is <Code>y</Code> in its worst <Code>q</Code> too (and the
        mirror image for the upper tail)? Under a Gaussian copula both numbers shrink to zero as{" "}
        <Code>q</Code> shrinks; real equity pairs hold a stubbornly high lower value. This is the
        single most direct diagnostic of &ldquo;my diversification will vanish when I need
        it&rdquo;.
      </P>
      <CodeBlock code={`tail_dependence(x, y, q: float = 0.05) -> dict`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">x</Code>, "array-like", "—", "Return series."],
          [<Code key="b">y</Code>, "array-like", "—", "Return series, same length."],
          [<Code key="c">q</Code>, "float", "0.05", "Tail fraction defining an extreme day."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a <Code>dict</Code> with keys <Code>&quot;lower&quot;</Code> and{" "}
        <Code>&quot;upper&quot;</Code> — conditional co-exceedance probabilities in{" "}
        <Code>[0, 1]</Code>.
      </P>
      <CodeBlock code={`td = ek.dependence.tail_dependence(rets["SPY"], rets["EEM"], q=0.05)
td["lower"], td["upper"]   # lower >> upper for most equity pairs`} />
      <ChartFigure
        name="tut/tail_dependence"
        alt="tail dependence chart"
        caption="Lower vs upper tail co-exceedance — the asymmetry a Pearson number cannot see."
      />

      <H3>corr_mst</H3>
      <P>
        The minimum-spanning tree of the correlation matrix (Mantegna). Correlations become
        distances via <Code>d = sqrt(2 * (1 - rho))</Code>, and Prim&rsquo;s algorithm keeps the{" "}
        <Code>d - 1</Code> strongest links that connect everything — the market&rsquo;s skeleton.
        Useful for spotting clusters, picking genuinely-distant diversifiers, and watching the tree
        contract when a crisis pulls everything together.
      </P>
      <CodeBlock code={`corr_mst(returns: pd.DataFrame) -> list[tuple[str, str, float]]`} />
      <Table
        head={["Param", "Type", "Default", "Meaning"]}
        rows={[
          [<Code key="a">returns</Code>, "pd.DataFrame", "—", "Per-period returns, one column per asset."],
        ]}
      />
      <P>
        <Strong>Returns:</Strong> a list of <Code>(name_a, name_b, distance)</Code> edges — the{" "}
        <Code>n_assets - 1</Code> links of the tree, where smaller distance means tighter
        correlation.
      </P>
      <CodeBlock code={`edges = ek.dependence.corr_mst(rets)
for a, b, d in sorted(edges, key=lambda e: e[2]):
    print(f"{a:>6} -- {b:<6}  d={d:.3f}")`} />

      <H2>See also</H2>
      <Ul>
        <Li><A href="/tutorials/copulas-and-dependence">Copulas &amp; dependence</A> — the chapter behind this module.</Li>
        <Li><A href="/docs/api/sim">edgekit.sim</A> — path models to pair with copula-driven scenarios.</Li>
        <Li><A href="/docs/api/optimize">edgekit.optimize</A> — the portfolio math that consumes a correlation matrix.</Li>
        <Li><A href="/docs/api/risk">edgekit.risk</A> — VaR / CVaR on the scenarios you simulate.</Li>
      </Ul>
    </>
  );
}
