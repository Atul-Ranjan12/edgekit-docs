import type { Metadata } from "next";
import Link from "next/link";
import { A, Callout, H2, Li, P, Strong, Table, Ul } from "@/components/prose";

const PDF = "/papers/edgekit-gauntlet.pdf";
export const metadata: Metadata = {
  title: "An Audit and Nine Tests: the edgekit white paper",
  description: "Why a trading strategy should run a gauntlet before it earns your money: what each of the nine tests does, why it works, and evidence from 300 simulated markets. Read online or download the PDF.",
  alternates: { canonical: "/whitepaper" },
};

function Fig({ src, n, alt, children, wide }: { src: string; n: number; alt: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <figure className="my-8">
      <img src={"/papers/" + src} alt={alt} loading="lazy" className={"mx-auto rounded-lg border border-border bg-white " + (wide ? "w-full" : "w-full max-w-[38rem]")} />
      <figcaption className="mx-auto mt-3 max-w-[38rem] text-[13px] leading-5 text-muted"><span className="font-semibold text-fg-soft">Figure {n}.</span> {children}</figcaption>
    </figure>
  );
}
const Ref = ({ n }: { n: string }) => <a href="#references" className="align-baseline text-[0.85em] text-accent hover:underline">[{n}]</a>;

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
      <article className="fade-up">
        <p className="eyebrow">White paper · December 2026</p>
        <h1 className="mt-3 text-[2rem] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[2.6rem]">An Audit and Nine Tests</h1>
        <p className="mt-3 text-lg leading-7 text-fg-soft">Why a trading strategy should run a gauntlet before it earns your money, and a free tool that runs it in your browser.</p>
        <p className="mt-5 text-sm text-muted">Atul Ranjan · Gott Data</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href={PDF} download className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg">Download the PDF <span aria-hidden>↓</span></a>
          <a href={PDF} target="_blank" rel="noreferrer" className="wipe pb-0.5 text-sm text-fg">Open the PDF</a>
          <Link href="/playground" className="wipe pb-0.5 text-sm text-fg">Try the playground</Link>
        </div>

        <Callout kind="note" title="In short">
          A backtest is a story about the past, and most of the good ones are false. The gauntlet is one audit followed by nine tests. Each asks a single plain question, and a strategy must survive all of them. On 300 simulated markets where the truth is known, it killed every one of the 60 strategies that had been tuned on pure noise, and passed 95% of the strategies that had a strong real edge. It is deliberately strict, and this paper says plainly what that costs.
        </Callout>

        <H2>The problem in one picture</H2>
        <P>Take a market that is a pure coin flip, so that nothing can be predicted. Take a simple textbook strategy, and try it with different settings. Keep the best one. How good does it look?</P>
        <Fig src="selection.png" n={1} alt="The best of many settings looks better the more settings are tried, on old data only.">Trying more settings makes the winner look better on old data and no better on new data. Forty simulated markets with no edge, one hundred random settings of a channel breakout each, costs set to zero to isolate the effect.</Fig>
        <P>The red line is the winning setting on the data it was chosen from. The more settings we try, the better the winner looks, even though there is nothing to find. The blue line is the same winner on fresh data: it never improves. The gap is pure self-deception, and it grows with every extra try.</P>
        <P>This is not a rare accident. It is what happens by default. A handful of tries is enough to produce an impressive backtest from nothing <Ref n="1" />, most published trading factors would not survive a fair count of how many were tried <Ref n="3" />, and even peer-reviewed strategies lose much of their return out of sample <Ref n="8" />. Retail traders face the same problem with fewer defences.</P>

        <H2>Four ways a backtest lies</H2>
        <Ul>
          <Li><Strong>It saw the future.</Strong> One line of code that reads tomorrow&apos;s price is enough. Figure 2 shows a rule on a random market: written honestly it loses, and with one indicator shifted by a single bar it becomes a smooth winner.</Li>
          <Li><Strong>It was the best of many.</Strong> The backtest is real, but it was selected, and selection alone creates profit on paper <Ref n="4" /> <Ref n="5" /> <Ref n="6" />.</Li>
          <Li><Strong>The costs were left out.</Strong> Spread, commission, slippage and overnight financing turn many frequent traders from winners into steady losers.</Li>
          <Li><Strong>It was the market, not the strategy.</Strong> A rule that is simply long during a bull market makes money. So does holding the asset.</Li>
        </Ul>
        <Fig src="lookahead.png" n={2} alt="Two equity curves on a random market: the one that peeks one bar ahead rises smoothly.">The same five-bar rule on a random market, written two ways. The only difference is one bar of look-ahead. The audit flags the red version before any other number is shown.</Fig>
        <P>There is a fifth, quieter problem: too little evidence. A Sharpe ratio is a noisy estimate <Ref n="7" />. Telling a true Sharpe ratio S apart from zero takes about (2/S)² years of data. A true Sharpe of 1 needs about four years; a Sharpe of 0.5 needs sixteen. Three good months prove nothing.</P>
        <Fig src="years.png" n={3} alt="Years of data needed falls steeply as the true Sharpe ratio rises.">How much history is needed before a Sharpe ratio stands out from luck.</Fig>

        <H2>The gauntlet</H2>
        <P>The gauntlet answers each failure with a test that tries to break the strategy. The person who built a strategy wants it to work, and that is exactly the person who should not be trusted to judge it. So the gauntlet plays the prosecutor: cheap, decisive checks first, and no averaging. One failure kills, a warning means unproven, and only a clean sheet survives. Survivors face one last check on a year of data that was sealed from the start and can be opened once.</P>
        <Table
          head={["", "The question", "What is done", "Passes when"]}
          rows={[
            ["A", "Does it see the future?", "Every indicator is rebuilt with later bars removed, and trades are replayed without them.", "nothing changes"],
            ["1", "Are there enough trades?", "Count the independent bets.", "100 or more (fails under 30)"],
            ["2", "Does it survive costs?", "Re-run with costs doubled and tripled.", "still profitable at 3× (fails if not at 2×)"],
            ["3", "Is the profit spread through time?", "Cut history into six blocks; also remove the best block and the top 2% of trades.", "5 of 6 blocks profitable, and positive without the best"],
            ["4", "Is it more than the market?", "Regress daily profit on the asset's daily return and test what is left.", "leftover return has t ≥ 2"],
            ["5", "Are the settings stable?", "Nudge every number by ±15% and ±30% and re-run.", "90% of neighbours profitable"],
            ["6", "Does it work elsewhere?", "Run the same rules, untouched, on other markets.", "profitable on most"],
            ["7", "Does it beat random entries?", "Keep its exits, stops and trade frequency; enter at random 100 times.", "real entries beat 95% of random ones"],
            ["8", "Does it beat shuffled markets?", "Shuffle the market's own moves 200 times and trade each.", "p < 0.01 (fails at p ≥ 0.05)"],
            ["9", "Does it survive the number of tries?", "Deflate the Sharpe ratio by every configuration tested.", "95% probability the Sharpe is real"],
          ]}
        />
        <P>The pass marks can be changed in the playground&apos;s settings, but any change is printed next to the verdict, because making a test easier does not make a strategy better.</P>

        <H2>Why each test works</H2>
        <Ul>
          <Li><Strong>The audit.</Strong> A value computed at 10:00 cannot depend on what happened at 11:00. So the tool deletes the future and recomputes. If any past value moves, the strategy was reading ahead.</Li>
          <Li><Strong>Tests 1 to 3</Strong> remove the easy failures. A few dozen trades cannot separate skill from luck, real costs are always a little worse than assumed, and a result that rests on one lucky period or three enormous trades is an anecdote.</Li>
          <Li><Strong>Test 4</Strong> removes the market. If daily profit is explained by the asset&apos;s own move, the trader could have bought and held <Ref n="9" />.</Li>
          <Li><Strong>Test 5</Strong> looks for a plateau. A real effect does not care whether an average uses 19, 20 or 21 bars. A tall, narrow peak surrounded by poor results is the signature of fitting to noise.</Li>
          <Li><Strong>Test 6</Strong> asks for the same thing in another place. A rule that captures real behaviour usually shows up, at least faintly, in related markets.</Li>
          <Li><Strong>Test 7</Strong> is the one most traders have never run. Many strategies make money because of how they exit. So we build twins that keep the exits, stop sizes, long/short mix and trade frequency, and enter at random. If the real entries do no better, the entry signal is decoration.</Li>
          <Li><Strong>Test 8</Strong> shuffles the market&apos;s bar-to-bar moves, which keeps their sizes and drift but destroys their order. A strategy that reads real structure should do far better on the true market than on the shuffled ones. No bell curve is assumed <Ref n="10" /> <Ref n="11" />.</Li>
          <Li><Strong>Test 9</Strong> charges for the search. The best of N tries with no skill shows a Sharpe of roughly σ·√(2 ln N), where σ is the ordinary uncertainty of a Sharpe ratio over that much data. The deflated Sharpe ratio subtracts that bar and reports the probability that what remains is above zero <Ref n="2" />. The playground counts tries automatically, in a ledger that cannot be edited.</Li>
          <Li><Strong>The sealed year</Strong> is the same idea as registering a study before running it <Ref n="12" />: the most recent year is hidden from the first moment, for every market, and can be opened once per strategy.</Li>
        </Ul>

        <H2>Does the gauntlet itself work?</H2>
        <P>A test should be tested, and the only way to do that is on markets where the truth is known. We simulated 300 markets of 8,000 four-hour bars each (about 3.7 years). Sixty are pure random walks. The other 240 contain a planted trend at four strengths, from faint to strong. On every market a developer tries twenty random settings of a textbook channel breakout, keeps the one with the best Sharpe ratio, and submits it to the gauntlet with the default pass marks and default costs. The gauntlet is told about all the tries.</P>
        <Fig src="verdicts.png" n={4} alt="Stacked bars: all noise strategies killed, 95% of strong-edge strategies survive.">Verdicts on 300 simulated markets, sixty per column, by the strength of the edge that was really there.</Fig>
        <Table
          head={["", "no edge", "faint", "weak", "clear", "strong"]}
          rows={[
            ["Median backtest Sharpe of the chosen setting", "−0.1", "0.5", "1.1", "1.8", "3.3"],
            ["Backtests showing a profit after costs", "37%", "87%", "100%", "100%", "100%"],
            ["Killed", <Strong key="k">100%</Strong>, "98%", "92%", "35%", "0%"],
            ["Unproven", "0%", "2%", "7%", "30%", "5%"],
            ["Survived", <Strong key="s">0%</Strong>, "0%", "2%", "35%", <Strong key="t">95%</Strong>],
          ]}
        />
        <Ul>
          <Li><Strong>No false passes.</Strong> On pure noise, 37% of the chosen backtests still showed a profit after costs. The gauntlet killed all sixty.</Li>
          <Li><Strong>Strong edges get through.</Strong> When the planted edge was strong, 95% survived every test and none was killed.</Li>
          <Li><Strong>The middle is honest.</Strong> With a clear but smaller edge the verdicts split three ways. With a weak edge (Sharpe near 1) almost everything was killed, although the edge was real.</Li>
        </Ul>
        <P>That last point deserves a plain statement. A strategy with a true Sharpe ratio near 1, 3.7 years of data and more than forty configurations tried cannot be told apart from a lucky search. The gauntlet says so. That is not a flaw in the test; it is the amount of evidence that exists, and no method can create more. The remedy is more data, more markets, or fewer tries.</P>
        <Fig src="gates.png" n={5} alt="Heat map of the share of strategies failing each test by edge strength." wide>Share of strategies failing each test, by true edge strength. The audit and the trade-count test never fire here because the simulated strategies are honest and trade often.</Fig>
        <P>No single test is enough and none is wasted. On noise, seven different tests each reject 60% to 100% of strategies. Without test 9, 8% of the noise strategies are no longer killed, and they are exactly the ones a lucky search produces. As the edge becomes real, the cheap tests fall silent one after another and only the question of evidence remains.</P>

        <H2>What the gauntlet cannot do</H2>
        <Ul>
          <Li><Strong>It is strict, and strictness has a price.</Strong> It will reject some real but modest edges. We think that is the right trade for someone risking their own money: a missed opportunity costs nothing, a false one costs capital.</Li>
          <Li><Strong>It cannot see the future either.</Strong> Markets change. The gauntlet reduces the chance of trading noise; it does not promise profit.</Li>
          <Li><Strong>The evidence above is simulated.</Strong> Truth is only known in a simulation, but real markets have fat tails, gaps and regime changes that these simple markets lack.</Li>
          <Li><Strong>It tests one strategy on one market at a time,</Strong> with a simple cost model and one position.</Li>
          <Li><Strong>The count of tries can be gamed</Strong> by testing ideas elsewhere and bringing only the winner.</Li>
        </Ul>

        <H2>The playground</H2>
        <P>The gauntlet is part of edgekit, an open-source Python library (Apache-2.0), and of the <A href="/playground">edgekit playground</A>, a free strategy lab that runs entirely in the browser.</P>
        <Fig src="playground.png" n={6} alt="The edgekit playground: chart with trades, the gauntlet panel, and the assistant." wide>The playground. A strategy is traded on the chart, and the gauntlet reports each test in plain words. The strategy can be written by hand or described in ordinary language to an AI model of your choice.</Fig>
        <Ul>
          <Li><Strong>It runs on your own computer.</Strong> Python runs inside the browser tab. Backtests, the gauntlet and the charts are computed on your processor. No server does the work, there is no account, and strategies and data are not uploaded.</Li>
          <Li><Strong>Describe a strategy in words.</Strong> An optional AI assistant, using your own key, turns a sentence into exact rules, writes the code and tests it. It is held to the same discipline: a hypothesis and a kill criterion before any backtest, a small budget of tries, and every try counted.</Li>
          <Li><Strong>Fills that cannot cheat.</Strong> The engine owns the stop, fills orders only at prices the bar really reached, and marks open positions to market every bar.</Li>
          <Li><Strong>Tools a research desk uses.</Strong> A regime report shows where a strategy earns and where it bleeds. A change test compares any filter with removing the same number of trades at random. A portfolio check shows whether two strategies lose at the same time.</Li>
          <Li><Strong>Free data.</Strong> Crypto prices, order flow and the live order book come from public exchange feeds; stocks and forex load with your own free data key; any CSV can be dropped in.</Li>
          <Li><Strong>Practice and planning.</Strong> Replay the market bar by bar, simulate a funded-account challenge, run Monte Carlo on the trade list, and export a written trade plan.</Li>
        </Ul>

        <H2>Reproduce it</H2>
        <P>The simulations and figures are in the <A href="https://github.com/Atul-Ranjan12/edgekit/tree/main/paper">paper folder of the repository</A>. Run <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em]">python paper/experiments.py</code> and then <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em]">python paper/figures.py</code>; it takes about seven minutes on a laptop.</P>

        <H2 id="references">References</H2>
        <ol className="mt-4 list-decimal space-y-2 pl-6 text-[14px] leading-6 text-fg-soft">
          <li>D. H. Bailey, J. M. Borwein, M. López de Prado and Q. J. Zhu. Pseudo-mathematics and financial charlatanism: the effects of backtest overfitting on out-of-sample performance. <em>Notices of the American Mathematical Society</em>, 61(5):458–471, 2014.</li>
          <li>D. H. Bailey and M. López de Prado. The deflated Sharpe ratio: correcting for selection bias, backtest overfitting, and non-normality. <em>Journal of Portfolio Management</em>, 40(5):94–107, 2014.</li>
          <li>C. R. Harvey, Y. Liu and H. Zhu. … and the cross-section of expected returns. <em>Review of Financial Studies</em>, 29(1):5–68, 2016.</li>
          <li>H. White. A reality check for data snooping. <em>Econometrica</em>, 68(5):1097–1126, 2000.</li>
          <li>R. Sullivan, A. Timmermann and H. White. Data-snooping, technical trading rule performance, and the bootstrap. <em>Journal of Finance</em>, 54(5):1647–1691, 1999.</li>
          <li>A. W. Lo and A. C. MacKinlay. Data-snooping biases in tests of financial asset pricing models. <em>Review of Financial Studies</em>, 3(3):431–467, 1990.</li>
          <li>A. W. Lo. The statistics of Sharpe ratios. <em>Financial Analysts Journal</em>, 58(4):36–52, 2002.</li>
          <li>R. D. McLean and J. Pontiff. Does academic research destroy stock return predictability? <em>Journal of Finance</em>, 71(1):5–32, 2016.</li>
          <li>W. K. Newey and K. D. West. A simple, positive semi-definite, heteroskedasticity and autocorrelation consistent covariance matrix. <em>Econometrica</em>, 55(3):703–708, 1987.</li>
          <li>T. Masters. <em>Permutation and Randomization Tests for Trading System Development: Algorithms in C++</em>. 2020.</li>
          <li>D. R. Aronson. <em>Evidence-Based Technical Analysis</em>. Wiley, 2006.</li>
          <li>B. A. Nosek, C. R. Ebersole, A. C. DeHaven and D. T. Mellor. The preregistration revolution. <em>Proceedings of the National Academy of Sciences</em>, 115(11):2600–2606, 2018.</li>
        </ol>
        <p className="eyebrow mt-12 normal-case tracking-normal">This paper is for education. It is not investment advice, and nothing in it is a recommendation to trade any instrument or strategy. Trading involves the risk of loss.</p>
      </article>
    </main>
  );
}
