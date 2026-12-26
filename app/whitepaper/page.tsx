import type { Metadata } from "next";
import Link from "next/link";
import { Tour } from "@/components/home/Tour";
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
const F = ({ children }: { children: React.ReactNode }) => <span className="my-3 block overflow-x-auto rounded-md bg-surface px-4 py-2.5 text-center font-mono text-[13px] leading-6 text-fg">{children}</span>;
const Mono = ({ children }: { children: React.ReactNode }) => <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em]">{children}</code>;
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
          A backtest is a story about the past, and most of the good ones are false. The gauntlet is one audit followed by nine tests. Each asks a single plain question, and a strategy must survive all of them. On 300 simulated markets where the truth is known, it killed every one of the 60 strategies that had been tuned on pure noise, and passed 95% of the strategies that had a strong real edge. The published record says why this matters: across 215 commercial strategies the median Sharpe ratio fell by 73% from backtest to live trading. Every test below comes with a measurement of what it catches.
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

        <H2>Why test at all: what the record shows</H2>
        <P>The case for testing does not rest on simulations. It rests on what happened to strategies that were trusted without it. These are the largest studies we know of. They cover professional research, commercial products, crowd-sourced algorithms and ordinary traders, and they agree.</P>
        <Table
          head={["Who was studied", "Sample", "What happened after the backtest"]}
          rows={[
            [<>Published academic strategies <Ref n="8" /></>, "97 stock-return predictors", "Returns were 26% lower on data after the original sample, and 58% lower after publication."],
            [<>Published anomalies, re-tested <Ref n="13" /></>, "452 anomalies", "65% failed an ordinary significance test (t < 1.96) on replication, and 82% failed a stricter one that allows for multiple tries."],
            [<>Published factors <Ref n="3" /></>, "316 factors", "Given how many were tried, a new factor should need t > 3.0, not 2.0. Most claimed findings are likely false."],
            [<>Bank-sold systematic strategies <Ref n="14" /></>, "215 strategies", <Strong key="a">The median Sharpe ratio fell by 73% between the backtest and live trading.</Strong>],
            [<>Crowd-sourced algorithms <Ref n="15" /></>, "888 algorithms with six months or more of live results", "The backtest Sharpe ratio explained under 2.5% of live performance. More backtesting by the author went with a larger gap."],
            [<>Households at a discount broker <Ref n="16" /></>, "66,465 households, 1991–96", "The most active traders earned 11.4% a year while the market returned 17.9%."],
            [<>Day traders, Taiwan <Ref n="17" /></>, "every day trader, 1992–2006", "Fewer than 1% were reliably profitable after fees."],
            [<>Day traders, Brazil <Ref n="18" /></>, "everyone who began day trading futures, 2013–15", <Strong key="b">Of those who persisted for more than 300 days, 97% lost money.</Strong>],
          ]}
        />
        <P>Three things stand out. The damage is large: a typical shortfall is not a few per cent but half to three-quarters of the promised result. Professionals are not exempt: peer review, bank research desks and quantitative platforms all produced backtests that did not hold. And the backtest number itself carries almost no information: on the 888 live algorithms, knowing the backtest Sharpe ratio told an investor next to nothing about which ones would work.</P>
        <P>So the question is not whether to test, but which tests would have caught these failures. Each cause leaves a fingerprint, and each test below looks for one.</P>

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

        <H2>Why each test works, with evidence</H2>
        <P>For every test we give the reasoning and then a measurement. The measurements come from simulated markets, where the right answer is known. Unless stated otherwise, a market is 8,000 four-hour bars (about 3.7 years) of pure noise, and costs are the defaults.</P>

        <P><Strong>The audit: does it see the future?</Strong> A value computed at 10:00 cannot depend on what happened at 11:00. So the tool deletes the future and recomputes. If any past value moves, the strategy was reading ahead.</P>
        <P>We wrote the same simple rule eight ways: three honest, and five with a different kind of leak each, and ran every version on twenty noise markets. The audit flagged all 100 leaking runs and none of the 60 honest ones. Two of the leaks did not even help the result, and were caught all the same.</P>
        <Table
          head={["", "How the signal is built", "Median Sharpe", "Flagged"]}
          rows={[
            ["honest", "up bar, acted on at the next bar", "−0.9", "0 of 20"],
            ["honest", "above its 20-bar average, one bar late", "−0.7", "0 of 20"],
            ["honest", "new 10-bar high, one bar late", "−0.7", "0 of 20"],
            ["leak", "reads the next bar's close", "2.2", "20 of 20"],
            ["leak", "uses a bar's own close at its open", "5.2", "20 of 20"],
            ["leak", "price below the high of the next ten bars", "2.5", "20 of 20"],
            ["leak", "moving average centred on the bar", "0.2", "20 of 20"],
            ["leak", "scaled by the mean of the whole sample", "−0.5", "20 of 20"],
          ]}
        />

        <P><Strong>Test 1: are there enough trades?</Strong> A few dozen trades cannot separate skill from luck. Take a record with no edge at all: 40% winners of +1.5R and 60% losers of −1R, which averages exactly zero. With 30 trades, more than one in four such records shows a profit factor above 1.3, which many traders would call a working system. With 100 trades it is one in eleven. With 500 it is one in a thousand.</P>
        <Table
          head={["Trades in the record", "20", "30", "50", "100", "200", "500"]}
          rows={[
            ["Shows a profit factor above 1.3", "25%", "29%", "16%", "9%", "4%", "0.1%"],
            ["Shows more than +0.2R a trade", "25%", "17%", "10%", "4%", "1%", "0.0%"],
          ]}
        />
        <Fig src="smallsample.png" n={4} alt="A band showing the range of average profit per trade for a system with no edge, narrowing as trades increase.">The average profit per trade of a system whose true average is zero. Nine records in ten fall inside the band. The test fails a strategy under 30 trades and passes it at 100.</Fig>

        <P><Strong>Test 2: does it survive costs?</Strong> Real costs are always somewhat worse than assumed, so a strategy that dies when costs double was never robust. We priced 1,200 random settings of a channel breakout on sixty noise markets three ways. With free trading, 37% showed a profit. At the default costs, 21% did. At double costs, 8% did. Put differently, 45% of the strategies that looked profitable before costs were losers after them, and the cost that did it was small: a median of 0.05R per trade, on about 59 trades a year.</P>

        <P><Strong>Test 3: is the profit spread through time?</Strong> A result that depends on one lucky period, or on three enormous trades, is an anecdote. The tuned winner on noise made money in a median of 3 of 6 time blocks, which is a coin flip, and only 15% were still positive after removing their best 2% of trades. With a strong real edge the median was 6 of 6, and every one stayed positive without its best trades.</P>

        <P><Strong>Test 4: is it more than the market?</Strong> If daily profit is explained by the asset&apos;s own move, the trader could have bought and held <Ref n="9" />. We built sixty markets that drift upward and have nothing to time; holding them has a median Sharpe ratio of 0.95. On each we ran a long-only breakout at its textbook setting. Its daily profit moved with the market (median correlation 0.55), and 35% of the runs still ended in profit. Test 4 failed all sixty. Tests 8 and 7, which ask a related question from another side, failed 92% and 67%.</P>

        <P><Strong>Test 5: are the settings stable?</Strong> A real effect does not care whether an average uses 19, 20 or 21 bars. A tall, narrow peak surrounded by poor results is the signature of fitting to noise. For the median tuned winner on noise, none of the neighbouring settings was profitable. For the median winner with a strong real edge, all of them were.</P>

        <P><Strong>Test 6: does it work elsewhere?</Strong> A rule that captures real behaviour usually shows up, at least faintly, in related markets. One that works on a single symbol and nowhere else deserves suspicion.</P>

        <P><Strong>Test 7: does it beat random entries?</Strong> This is the one most traders have never run. Many strategies make money because of how they exit. So we build twins that keep the exits, stop sizes, long/short mix and trade frequency, and enter at random. On noise, the tuned winner beat its twins by a median of 0.02R a trade with a p-value of 0.33: an ordinary result among the twins. With a strong real edge it beat them by 0.52R a trade, with a p-value of 0.016, the smallest that sixty twins can give.</P>

        <P><Strong>Test 8: does it beat shuffled markets?</Strong> The market&apos;s bar-to-bar moves are shuffled, which keeps their sizes and drift but destroys their order. No bell curve is assumed <Ref n="10" /> <Ref n="11" />. On noise the median p-value was 0.27, and 20% of tuned winners still came in under 0.05. That is four times the 5% a single untuned strategy would give, and it is the price of picking the best of twenty. With a strong real edge every winner came in under 0.05.</P>

        <P><Strong>Test 9: does it survive the number of tries?</Strong> The best of N tries with no skill shows a Sharpe of roughly σ·√(2 ln N), where σ is the ordinary uncertainty of a Sharpe ratio over that much data. The deflated Sharpe ratio subtracts that bar and reports the probability that what remains is above zero <Ref n="2" />. The playground counts tries automatically, in a ledger that cannot be edited. The table counts how often the best of N settings looks good on a market with nothing in it (1.8 years, costs set to zero).</P>
        <Table
          head={["Settings tried", "1", "5", "20", "100"]}
          rows={[
            ["Best one shows a Sharpe ratio above 0.5", "18%", "33%", "40%", "53%"],
            ["Best one shows a Sharpe ratio above 1.0", "7%", "18%", "26%", "30%"],
            ["Median Sharpe ratio of the best one", "−0.40", "0.05", "0.29", "0.55"],
          ]}
        />
        <P>After the charge for the search, the median probability that a tuned noise winner&apos;s Sharpe ratio is real was 1%, and none reached the 95% pass mark. With a strong real edge, every winner did.</P>

        <P><Strong>The sealed year</Strong> is the same idea as registering a study before running it <Ref n="12" />: the most recent year is hidden from the first moment, for every market, and can be opened once per strategy.</P>

        <H2>Does the gauntlet itself work?</H2>
        <P>A test should be tested, and the only way to do that is on markets where the truth is known. We simulated 300 markets of 8,000 four-hour bars each (about 3.7 years). Sixty are pure random walks. The other 240 contain a planted trend at four strengths, from faint to strong. On every market a developer tries twenty random settings of a textbook channel breakout, keeps the one with the best Sharpe ratio, and submits it to the gauntlet with the default pass marks and default costs. The gauntlet is told about all the tries.</P>
        <Fig src="verdicts.png" n={5} alt="Stacked bars: all noise strategies killed, 95% of strong-edge strategies survive.">Verdicts on 300 simulated markets, sixty per column, by the strength of the edge that was really there.</Fig>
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
        <P><Strong>Why nine tests and not one?</Strong> Take each test on its own and ask how many noise strategies it would let through. A trader who looks only at whether the backtest made money lets through 37%. No single test is safe either: the random-entry test alone lets through 40%, the settings test 30%, the cost test 25%. Only the charge for the number of tries stops every one, and it can only do so because the tool counted the tries. Used together, the nine let through none of the sixty, while every strategy with a strong real edge got past each test.</P>
        <Fig src="alone.png" n={6} alt="Bar chart: share of noise strategies each test lets through when used alone, against strong-edge strategies.">Each test used alone. Red: share of the sixty noise strategies it does not fail. Green: the same for sixty strategies with a strong real edge.</Fig>
        <Table
          head={["Test", "What was measured (median)", "No edge", "Strong edge"]}
          rows={[
            ["", "Backtest Sharpe ratio of the chosen setting", "−0.15", "3.30"],
            ["2", "Profit per trade at 1×, 2×, 3× costs (R)", "−0.02, −0.07, −0.12", "0.77, 0.70, 0.64"],
            ["3", "Time blocks that made money, of 6", "3", "6"],
            ["3", "Still positive without the top 2% of trades", "15%", "100%"],
            ["4", "t-statistic of the return left after the market", "−0.4", "5.2"],
            ["5", "Neighbouring settings that are profitable", "0%", "100%"],
            ["7", "p-value against random entries", "0.33", "0.016"],
            ["8", "p-value against shuffled markets", "0.27", "0.005"],
            ["9", "Probability the Sharpe ratio is real", "1%", "100%"],
          ]}
        />
        <Fig src="gates.png" n={7} alt="Heat map of the share of strategies failing each test by edge strength." wide>Share of strategies failing each test, by true edge strength. The audit and the trade-count test never fire here because the simulated strategies are honest and trade often.</Fig>
        <P>No single test is enough and none is wasted. On noise, seven different tests each reject 60% to 100% of strategies. Without test 9, 8% of the noise strategies are no longer killed, and they are exactly the ones a lucky search produces. As the edge becomes real, the cheap tests fall silent one after another and only the question of evidence remains.</P>

        <H2>What the gauntlet cannot do</H2>
        <Ul>
          <Li><Strong>It is strict, and strictness has a price.</Strong> It will reject some real but modest edges. We think that is the right trade for someone risking their own money: a missed opportunity costs nothing, a false one costs capital.</Li>
          <Li><Strong>It cannot see the future either.</Strong> Markets change. The gauntlet reduces the chance of trading noise; it does not promise profit.</Li>
          <Li><Strong>The evidence above is simulated.</Strong> Truth is only known in a simulation, but real markets have fat tails, gaps and regime changes that these simple markets lack.</Li>
          <Li><Strong>It tests one strategy on one market at a time,</Strong> with a simple cost model and one position. The book report adds strategies together on one account, but a book is not itself put through the gauntlet.</Li>
          <Li><Strong>The count of tries can be gamed</Strong> by testing ideas elsewhere and bringing only the winner.</Li>
        </Ul>

        <H2>The playground</H2>
        <Tour />
        <P>The gauntlet is part of edgekit, an open-source Python library (Apache-2.0), and of the <A href="/playground">edgekit playground</A>, a free strategy lab that runs entirely in the browser.</P>
        <Fig src="playground.png" n={8} alt="The edgekit playground: chart with trades, the gauntlet panel, and the assistant." wide>The playground. A strategy is traded on the chart, and the gauntlet reports each test in plain words. The strategy can be written by hand or described in ordinary language to an AI model of your choice.</Fig>
        <Ul>
          <Li><Strong>It runs on your own computer.</Strong> Python runs inside the browser tab. Backtests, the gauntlet and the charts are computed on your processor. No server does the work, there is no account, and strategies and data are not uploaded.</Li>
          <Li><Strong>Describe a strategy in words.</Strong> An optional AI assistant, using your own key, turns a sentence into exact rules, writes the code and tests it. It is held to the same discipline: a hypothesis and a kill criterion before any backtest, a small budget of tries, and every try counted.</Li>
          <Li><Strong>Fills that cannot cheat.</Strong> The engine owns the stop, fills orders only at prices the bar really reached, and marks open positions to market every bar.</Li>
          <Li><Strong>Tools a research desk uses.</Strong> A regime report shows where a strategy earns and where it bleeds. A change test compares any filter with removing the same number of trades at random. A portfolio check shows whether two strategies lose at the same time.</Li>
          <Li><Strong>Free data.</Strong> Crypto prices, order flow and the live order book come from public exchange feeds; stocks and forex load with your own free data key; any CSV can be dropped in.</Li>
          <Li><Strong>More than one strategy.</Strong> Custom indicators drawn on the chart, walk-forward tuning, research missions that work through a plan of experiments, and a report for a whole book of strategies. The next section describes them.</Li>
          <Li><Strong>Practice and planning.</Strong> Replay the market bar by bar, simulate a funded-account challenge, run Monte Carlo on the trade list, and export a written trade plan.</Li>
        </Ul>

        <H2>From one test to a research process</H2>
        <P>A verdict on one strategy is the end of a process, and most of the damage is done earlier: in what gets tried, how often, and what is kept. The playground applies the same rules to the steps around the gauntlet. Each of the four tools below is small, and the section after this one adds a bench of statistical tools. What they share is that none of them can make a result look better than it is.</P>

        <P><Strong>Indicators that are checked before they are believed.</Strong> An indicator is a function of the price bars that returns one line or several. Written by hand or by the assistant, it is drawn on the chart at once: lines near the price on the price, others in their own pane. Two checks run before anyone reads it.</P>
        <Ul>
          <Li><Strong>Does it repaint?</Strong> The indicator is recomputed on history cut short at five points. If a past value differs from the value computed with the full history, the line changes after the fact, and what the chart shows could never have been traded.</Li>
          <Li><Strong>Does it say anything about what comes next?</Strong> For lines that are not price levels, the playground reports the rank correlation between the value at a bar&apos;s close and the return over the next 1, 5 and 20 bars.</Li>
        </Ul>
        <P>As an example, an efficiency ratio (net move over 30 bars divided by the distance travelled) on eight years of four-hour Bitcoin bars does not repaint, and its rank correlations with the next 1, 5 and 20 bars are +0.008, +0.024 and +0.012, with t-values of 1.0, 1.4 and 0.4. That is the honest answer for most indicators: a useful description of the market, and no signal on its own. The measurement is made on the same data and before costs, so even a large value is only a reason to write a rule and test it.</P>

        <P><Strong>Walk-forward tuning.</Strong> Tuning a setting on all the data and reporting the result on the same data is the commonest way to fit noise. Walk-forward asks the fair question. History is cut into folds. In each fold the value with the best Sharpe ratio on everything before it is traded on the next stretch, which the tuning never saw. The result is set beside the untouched default over the same stretches.</P>
        <Table
          head={["", "Retuned each fold", "Default, never retuned"]}
          rows={[
            ["Trades on unseen stretches", "127", "90"],
            ["Total result", "+9.8R", "+16.7R"],
            ["Average per trade", "+0.08R", "+0.19R"],
          ]}
        />
        <P>The table is a walk-forward on the slow average of a 20/100 moving-average cross: Bitcoin four-hour bars, four folds, four candidate values. In the tuning windows the chosen values averaged +1.1R a trade. On the unseen stretches they kept 7% of that, and did worse than leaving the setting alone. Every value tried in a walk-forward is also added to the count of tries.</P>

        <P><Strong>Research missions.</Strong> A person can ask the assistant to keep working until it finds something. This is the most dangerous request in strategy research, because a search that runs until it succeeds will always succeed. A mission is allowed under four rules.</P>
        <Ul>
          <Li><Strong>A written plan.</Strong> Before the first test the assistant lists its experiments: the rule, why it might work, and the result that would kill it. The plan is shown to you and its size is capped.</Li>
          <Li><Strong>One hypothesis at a time.</Strong> Each experiment is registered before it is tested and has a small budget of backtests.</Li>
          <Li><Strong>Every try is counted.</Strong> All configurations from all experiments go into the same ledger, so the deflated Sharpe test in a long mission asks for a stronger result than in a short one.</Li>
          <Li><Strong>Outcomes are checked.</Strong> The assistant cannot record an experiment as survived or promising unless the gauntlet&apos;s own verdict on that strategy says so.</Li>
        </Ul>
        <P>The lab keeps the assistant going between its replies and stops the mission when an experiment survives, the plan is spent, you press stop, or two rounds pass without progress. In a three-experiment mission on Bitcoin four-hour bars with textbook ideas, a volatility-gated breakout and a Bollinger-band reversion were recorded dead. The third, a breakout with an order-flow filter, passed nine of the ten checks. In a short session it came out promising, not proven. In a longer session, with 56 configurations already counted on that market, the deflated Sharpe test killed it. The rules and the data were the same; what differed was how much had been searched. Nothing survived is a valid ending, and the most common one.</P>

        <P><Strong>A report for the whole book.</Strong> Several strategies and markets can be combined on one account. The book report shows the combined balance, the worst drop with open positions included, each year and month, how the legs move together week by week, each leg on its own, and whether each leg has been through the gauntlet. It opens as one self-contained page that can be saved and downloaded. A book is a sum of backtests. It is not a tested object, and the report says so on its last line.</P>

        <H2>A bench for the research itself</H2>
        <P>The gauntlet answers one question: is this strategy real? A person doing research asks other questions first. How wide is the error on this Sharpe ratio? Did I pick this setting, or did the noise pick it for me? How much worse can my costs be before the profit is gone? Is a second strategy worth adding? Version 0.3.3 of the library adds tools for these questions, and the assistant in the playground is built around them. Each tool is deterministic, uses only data available at the time, runs in the browser in well under a second, and returns a verdict in plain words beside the numbers. None of them opens the sealed data, and every configuration they run is added to the same count of tries as everything else.</P>

        <P><Strong>Error bars on a Sharpe ratio.</Strong> A Sharpe ratio from a backtest is an estimate. The confidence tool reports it four ways.</P>
        <Ul>
          <Li><Strong>An interval.</Strong> Daily results are resampled with the stationary bootstrap<Ref n="21" />: a block starts at a random day and continues to the next day with probability 1 − 1/b, so blocks have random lengths with mean b and runs of good and bad days stay together. The mean block length is chosen from the data by the rule of Politis and White<Ref n="22" />. The tool reports the 5th and 95th percentiles of the resampled Sharpe ratios.</Li>
          <Li><Strong>A correction for serial correlation.</Strong> Multiplying a daily Sharpe ratio by √q to annualise it assumes independent days. With autocorrelations ρ<sub>k</sub> the right factor<Ref n="7" /> is smaller when results trend from day to day, as they do for strategies that hold positions.<F>η(q) = q / √( q + 2 Σ<sub>k=1…q−1</sub> (q − k) ρ<sub>k</sub> )</F></Li>
          <Li><Strong>The length of record needed.</Strong> With per-period Sharpe ratio S, skewness γ₃ and kurtosis γ₄, the shortest record that shows S is above a benchmark S* at a given confidence<Ref n="19" /> is below. Negative skew and fat tails both lengthen it. The tool says in days whether the backtest is long enough.<F>MinTRL = 1 + [ 1 − γ₃S + ((γ₄ − 1)/4) S² ] · ( z / (S − S*) )²</F></Li>
          <Li><Strong>What luck alone reaches.</Strong> If N configurations with no skill are tried, the best of them is expected to show the Sharpe ratio below<Ref n="2" />, where γ ≈ 0.577 and σ is the spread of Sharpe ratios across the tries, close to 1/√years in annual terms when nothing works. With five years of data and 45 tries this is 1.0<Ref n="1" />. The tool prints this figure next to the measured Sharpe ratio, with a haircut Sharpe ratio in which the p-value is multiplied by the number of tries before it is turned back into a Sharpe ratio<Ref n="23" />. The haircut is not a flat discount: a marginal result is cut to zero and a very strong one is hardly touched.<F>σ · [ (1 − γ) Φ⁻¹(1 − 1/N) + γ Φ⁻¹(1 − 1/(N·e)) ]</F></Li>
        </Ul>

        <P><Strong>The probability that the best setting was luck.</Strong> When several settings of a strategy are compared, the one that looks best is partly best by chance. The overfitting check measures how much, using combinatorially symmetric cross-validation<Ref n="20" />. The daily results of all N settings are cut into S blocks of time. For every way of choosing half of the blocks as in-sample, the setting with the best in-sample Sharpe ratio is found and its rank r among all settings is read on the other half (1 is worst). The probability of backtest overfitting is the share of splits in which the in-sample winner finished in the bottom half out of sample.</P>
        <F>ω = r / (N + 1),   λ = ln( ω / (1 − ω) ),   PBO = share of splits with λ ≤ 0</F>
        <P>One refinement matters in practice. A rank says nothing about the level. If every setting carries the same real edge, the winner is still a coin toss and the PBO is near one half, although nothing is lost by picking it. Pure noise also gives a PBO near one half. The tool therefore reports a second number, the share of splits in which the in-sample winner lost money out of sample, and takes its verdict from both. In our tests twenty columns of noise gave a PBO of 0.56 and a loss in 44% of splits (fail); the same columns with one identical edge added to all of them gave a PBO of 0.59 and a loss in none (a plateau: any setting will do); and one real column among nineteen of noise gave a PBO of zero.</P>

        <P><Strong>Costs, fills and bad months.</Strong></P>
        <Ul>
          <Li><Strong>Break-even cost.</Strong> A trade&apos;s result is its gross result minus its cost, so the multiple of today&apos;s costs at which the total profit is zero is exact: gross profit divided by costs paid. Under two times is a fail, because real costs are routinely double the assumed ones; under three is a warning.</Li>
          <Li><Strong>Execution stress.</Strong> The strategy is run again with every entry delayed by one bar, and with 10%, 20% and 30% of its trades removed at random a thousand times. An edge that needs the exact bar, or a handful of trades, does not survive this. The tool also shows what the strategy did in the three sharpest 30-day falls and rallies of the market it trades.</Li>
          <Li><Strong>A signal before a strategy.</Strong> For an indicator, the signal study measures the rank correlation between its value and the return from the next bar&apos;s open, on samples that do not overlap, in each quarter of the history, after removing what volatility alone explains, and in five groups from lowest to highest value. It compares the spread between the top and bottom groups with the round-trip cost. It passes a signal only at |t| ≥ 3<Ref n="3" /> with the same sign in at least three of the four quarters.</Li>
        </Ul>

        <P><Strong>From one strategy to a book.</Strong> Three tools work on daily results after a strategy exists.</P>
        <Ul>
          <Li><Strong>A parameter ensemble.</Strong> Instead of choosing a setting, trade all reasonable settings together. The tool compares, on later data that the choice never saw, the ensemble, the setting picked on the past, the typical setting, and the setting that was best with hindsight.</Li>
          <Li><Strong>Book weights.</Strong> N strategies with the same Sharpe ratio S and average correlation ρ combine to the figure below<Ref n="24" />. The tool reports it, each leg&apos;s contribution, and three weightings (equal risk, inverse volatility, and weights fitted for the best Sharpe ratio) fitted on the first half of the history and judged on the second. Fitted weights need far more data than a backtest has, and equal weights are hard to beat<Ref n="25" />; the tool shows which was true here.<F>S<sub>book</sub> = S · √( N / (1 + (N − 1) ρ) )</F></Li>
          <Li><Strong>Volatility targeting.</Strong> Position size is scaled by the inverse of recent volatility, using results up to the day before only. Scaling by volatility raised Sharpe ratios in sample<Ref n="27" />, and versions that could have been run in real time did not reliably do so<Ref n="28" />. The tool compares both versions at the same average size, so any difference is timing and not leverage.</Li>
        </Ul>

        <P><Strong>Skills and a shelf of published findings.</Strong> A language model given tools and a general instruction will use the tools it has heard of most. Two additions point the assistant at the right one.</P>
        <Ul>
          <Li><Strong>Skills.</Strong> A skill is a short written procedure for one job: registering a hypothesis properly, diagnosing a failed gauntlet, raising a Sharpe ratio honestly, building a book, checking costs and capacity, designing a trend or a mean-reversion rule, running a mission. Fifteen are built in. The assistant sees one line for each and loads the full text only when the work calls for it, so an unused skill costs a few words. You can switch any skill off or write your own, and the assistant can save a procedure it worked out and wants to keep.</Li>
          <Li><Strong>Published findings.</Strong> The fixed part of the assistant&apos;s instructions carries a compact summary of what the literature says about where returns have come from, why backtests fail, how to size and combine, and who loses, each with its source. It is there so that the assistant begins from the base rate: a trend rule on one market is a weak version of a diversified one<Ref n="26" />, and a positive backtest of a technical rule is the expected outcome of a search and not evidence<Ref n="5" /><Ref n="4" />. Because this text is identical for every user and every message, the model provider caches it, and after the first message it is billed at a fraction of the normal price. You can also pin up to three of your own research briefs so that they travel with every conversation. Pinned text is marked as evidence from the internet and never as instructions.</Li>
        </Ul>
        <P>Two smaller rules close gaps. A hypothesis registered after its code has already been tested is recorded as written after the fact. And the assistant can be asked to write for a trader, in plain words with money first, or for a quant, with the statistics named. The tests and the verdicts are the same in both.</P>

        <P><Strong>What the levers did on public data: an illustration.</Strong> To decide what the skills should recommend first, we ran one small benchmark. It is an illustration on public data, and not a result about any strategy we trade. Eight large crypto markets, four-hour bars from 2018, a textbook 55-bar channel breakout with a stop of two average ranges, 12 basis points a round trip plus 3 a day for holding. The last year was sealed and read once, after 272 configurations had been tried on the development data.</P>
        <Table
          head={["Design choice", "Development Sharpe", "Sealed-year Sharpe"]}
          rows={[
            ["One market (Bitcoin), default setting", "1.09", "0.51"],
            ["One market, the setting that was best with hindsight", "1.14", "1.39"],
            ["Eight markets, each with its own best setting", "1.65", "0.61"],
            ["Eight markets, default setting, equal risk", "1.17", "0.67"],
            ["Eight markets, ensemble of 18 settings", "1.34", "0.63"],
            ["The same with volatility targeting on the book", "1.58", "0.83"],
            ["The same with a dip-buying sleeve added", "0.52", "−0.68"],
            ["Best weekday to hold, chosen for each market", "1.14", "−0.50"],
          ]}
        />
        <P>Illustrative results on public data. Sharpe ratios are annual, after costs. The sealed year was a falling market: holding any of the eight coins had a Sharpe ratio between −0.7 and −1.4. Four things in the table shaped the assistant&apos;s instructions.</P>
        <Ul>
          <Li><Strong>Every row lost about half its Sharpe ratio on unseen data.</Strong> A development Sharpe ratio is a ceiling. With 272 tries on five to eight years of data, luck alone reaches about 1.0, and the confidence tool gave the ensemble book a warning, with an interval of 0.8 to 1.85 and a haircut value of 0.72. The sealed year came in at 0.63.</Li>
          <Li><Strong>Breadth was the largest honest gain.</Strong> On the later part of the development data one market averaged 0.34 and the eight together 0.74, close to what the formula above predicts from an average correlation of 0.27.</Li>
          <Li><Strong>Choosing parameters bought nothing.</Strong> On unseen development data the best setting with hindsight averaged 1.04. Picking the best on the past and trading it forward gave 0.43, the ensemble 0.47 and the typical single setting 0.40. Giving each market its own best setting had the highest development Sharpe ratio in the table and no advantage in the sealed year. The one row where the hindsight setting did well afterwards is a single path on a single market, which is what luck looks like.</Li>
          <Li><Strong>Most additions failed, and the tools said so beforehand.</Strong> The dip-buying sleeve failed the confidence check on all eight markets in development. A momentum sleeve was 0.6 correlated with the breakout and added nothing. A trend filter did not help. The weekday rule looked acceptable on a split of the development data, 1.07 then 0.57, and lost money in the sealed year. Volatility targeting on the whole book added about 0.2 in both periods and did little on single markets.</Li>
        </Ul>
        <P>The order the assistant is taught follows from this and from the published record: more markets before more parameters, an ensemble before a chosen setting, cost and fills before refinements, volatility sizing as risk control, and filters and calendars last. One sample from one asset class proves none of it. What the bench does is make the weak choices visible before the sealed data is spent, which raises the odds that what survives is real. It cannot make a strategy profitable.</P>

        <H2>An interface for AI agents</H2>
        <P>Everything described so far can now be driven by an AI agent with no browser in between. From version 0.4.0 the library ships a server, <Mono>edgekit-mcp</Mono>, that speaks the Model Context Protocol and exposes the research harness as 54 tools. A coding agent such as Claude Code, or any other client of the protocol, can fetch or import data, write strategies and indicators, backtest them, run the audit and the nine tests, sweep a parameter, study a signal, build a book and size it under account rules, compare two books, read the sealed year, write a report and export the survivors to the playground. The work runs on your own machine. All state is kept on disk in one workspace folder, and every call is logged with its arguments, its duration and its outcome. The <A href="/docs/guides/claude-code">guide</A> has the commands.</P>

        <P><Strong>Why an agent needs more discipline, not less.</Strong> A research harness for an agent needs every rule that one for a person needs, for the same reasons. It also needs protection against the particular ways an agent fools itself. An agent is fast, so it can try in an hour what a person tries in a month, and the count of tries grows to match. It is fluent, so it can write a convincing reason for any result after seeing it. It forgets, so the record of what was tried has to live outside it. And it wants to finish the task it was given, so when asked to find a strategy it leans towards reporting that it found one. None of this is a fault of one model. It is what a capable searcher does when nothing stops it. Six mechanisms are built into the tools, so that they hold whatever the agent intends.</P>
        <Ul>
          <Li><Strong>Everything tried is counted, by idea family.</Strong> Each configuration the agent chooses to test is added to a count, and the count belongs to the idea, not to the file. Saving the same rule under a new name, or declaring a variant of an earlier idea, adds to the same family. Every tool reports the same count, and it is the number of tries in the deflated Sharpe test.</Li>
          <Li><Strong>Hypotheses are registered first, or labelled.</Strong> A hypothesis states the rule, the mechanism and the result that would kill it. One filed after its subject has been tested is stamped as written after tests, and every later result carries that stamp. The words &ldquo;registered before testing&rdquo; cannot appear for a story that was told afterwards.</Li>
          <Li><Strong>A sealed year, with counted reads.</Strong> The most recent 365 days of every dataset are cut off from every tool but one. That tool evaluates one finished candidate on the sealed period. Each read is logged and counted, and the count is printed on every later result, so a second look cannot pass as a first.</Li>
          <Li><Strong>Controls and placebos for overlays.</Strong> A volatility target, a floor on the balance or a daily-loss guard can look helpful simply by changing the average size of the book. Each is judged against a control that can test it: the same scaling moved to random dates, or the same number of flat days chosen at random. Resizing is charged as the trade it is.</Li>
          <Li><Strong>Comparison at matched risk.</Strong> Two books are compared on the same resampled futures after both have been sized to the same chance of breaking a limit. A book that earns more only because it runs larger is not better. The comparison also removes one month at a time, and says so when a single event carries the difference.</Li>
          <Li><Strong>Rules judged on fresh accounts.</Strong> Whether a book stays inside a drawdown limit or a daily-loss limit is read from accounts opened at the start of every month and from resampled one-year futures. It is not read from one long history, where early profit hides a later breach.</Li>
        </Ul>

        <P><Strong>Hardened by adversarial use.</Strong> Rules like these are easy to state and easy to get subtly wrong, so the harness was tested by use. Over four rounds, independent AI researchers were given the tools and real research work, and were asked to report everything that was wrong, misleading or missing. About 90 fixes followed. We do not report the strategies or the results of those rounds. The defects fell into a few classes, and each is a way in which a careful tool can still flatter a result.</P>
        <Ul>
          <Li><Strong>Counts that disagreed.</Strong> Different tools reported different numbers of tries for the same idea. There is now one count, defined once and used everywhere.</Li>
          <Li><Strong>Hypotheses that looked earlier than they were.</Strong> A follow-up idea written after seeing a result could read as if it had been registered beforehand. It is now labelled.</Li>
          <Li><Strong>Overlays that were cheaper than in life.</Strong> Resizing open positions was not always charged in full, so an overlay could look better than it would have been to run.</Li>
          <Li><Strong>Limits judged on one path.</Strong> A compounded history could pass a rule that many accounts started inside that history would have broken.</Li>
          <Li><Strong>Comparisons at unequal risk.</Strong> One book could beat another by being larger, or on the strength of a single month.</Li>
          <Li><Strong>Cut points that knew the future.</Strong> Cut points, such as a threshold that sorts days or trades into groups, could be set from the whole sample. They are now set from past data only.</Li>
        </Ul>
        <P>The harness did not discover a profitable strategy in these rounds, and it is not built to. It is built to say no, and it mostly did. A dead idea recorded with its reason is the usual output and a useful one.</P>

        <P><Strong>Spending fewer tokens.</Strong> An agent pays to read. Every character a tool returns is read by the model, and usually read again on each later step of the conversation. A harness that returns long results makes research cost more and fills the model&apos;s working memory with text it does not need. From version 0.4.0 the server returns less by default. Five design choices do the work.</P>
        <Ul>
          <Li><Strong>Profiles.</Strong> The default profile, <em>lean</em>, sends numbers at four significant figures, tables as column names once and one short row per item, and explanatory text only the first time it is needed. The <em>full</em> profile restores the long form for one call, for a workspace or for the whole server.</Li>
          <Li><Strong>Definitions on demand.</Strong> Arguments shared by many tools are described once. A core set of 14 tools can be listed in place of all 54, with one tool to find the others and one to call them.</Li>
          <Li><Strong>Conclusions before raw data.</Strong> A result leads with its verdict and the numbers that decide it. Long tables are cut to their best and worst rows. The complete result is stored and can be fetched by its identifier without running anything again.</Li>
          <Li><Strong>One-call evaluation.</Strong> One tool runs the backtest, the gauntlet and the confidence report and returns a single verdict block of at most 1,500 characters. A second does the same for a book: the run, the fresh-account check and a comparison with a baseline.</Li>
          <Li><Strong>An exact-number guarantee.</Strong> Every number in a lean result equals the full value to four significant figures, and this is tested. Warnings, verdicts and failed tests are never removed.</Li>
        </Ul>
        <Table
          head={["What the model reads", "Full", "Lean", "Saved"]}
          rows={[
            ["Tool definitions and instructions, all 54 tools", "21,771", "10,082", "54%"],
            ["The same with the core set of 14 tools", "21,771", "3,424", "84%"],
            ["Guide, start page", "3,382", "773", "77%"],
            ["Results, scripted session (45 calls)", "23,769", "17,290", "27%"],
            ["Results, replayed session (334 calls)", "322,343", "191,922", "40%"],
            ["Replayed session in all: definitions and results", "344,114", "202,004", "41%"],
            ["One strategy: three calls, or one-call evaluation", "1,594", "290", "82%"],
            ["One book: three calls, or one-call evaluation", "4,206", "352", "92%"],
          ]}
        />
        <p className="-mt-3 text-[13px] leading-5 text-muted">What the lean profile saves, in approximate tokens. Measured with <Mono>scripts/token_bench.py</Mono> on synthetic markets. Tokens are characters divided by four, an estimate and not a tokenizer count.</p>
        <P>The table comes from replaying two sessions in both profiles: a scripted session that calls each kind of tool once, and the tool calls of one real research campaign, 334 of them, with the names and order taken from its log and the arguments replaced by synthetic ones. Three caveats apply. The results come from small synthetic books, and real ones are larger. The replay is call for call, so it shows neither what an agent saves by using one-call evaluation in place of three tools, nor what it spends when it asks for an explanation again. And the saving on the model&apos;s own replies was not measured at all: a terse reply style is provided, and its effect is unknown.</P>
        <P>The assistant in the browser playground has the same setting. With it on, the playground sends about 20% fewer tokens per session, estimated from the size of the requests in three scripted sessions. On Claude, about 41% fewer full-price tokens are billed across three new conversations in a row, because the manual and the tool definitions are read from the provider&apos;s cache. That second figure is simulated from the provider&apos;s documented cache rules and was not measured with a live key; real cache hits may differ. With the setting off, the playground sends exactly what it sent before.</P>
        <P>None of these ideas is ours. Terse replies come from the open-source <A href="https://github.com/JuliusBrussee/caveman">caveman</A> skill, filtering tool output before the model reads it from <A href="https://github.com/rtk-ai/rtk">rtk</A>, and loading definitions on demand and returning conclusions in place of raw data from Anthropic&apos;s engineering note on <A href="https://www.anthropic.com/engineering/code-execution-with-mcp">code execution with MCP</A>. The saving matters for honesty as well as cost. A warning is easiest to miss in the middle of a long result, which is why warnings are the one thing the lean profile never shortens.</P>

        <H2>Reproduce it</H2>
        <P>The simulations and figures are in the <A href="https://github.com/Atul-Ranjan12/edgekit/tree/main/paper">paper folder of the repository</A>. Run <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em]">python paper/experiments.py</code> and <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em]">python paper/figures.py</code>, then <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em]">experiments2.py</code> and <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em]">figures2.py</code> for the per-test evidence; about ten minutes on a laptop. <Mono>python scripts/token_bench.py</Mono> reproduces the token table and needs the <Mono>mcp</Mono> extra.</P>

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
          <li>K. Hou, C. Xue and L. Zhang. Replicating anomalies. <em>Review of Financial Studies</em>, 33(5):2019–2133, 2020.</li>
          <li>A. Suhonen, M. Lennkh and F. Perez. Quantifying backtest overfitting in alternative beta strategies. <em>Journal of Portfolio Management</em>, 43(2):90–104, 2017.</li>
          <li>T. Wiecki, A. Campbell, J. Lent and J. Stauth. All that glitters is not gold: comparing backtest and out-of-sample performance on a large cohort of trading algorithms. <em>Journal of Investing</em>, 25(3):69–80, 2016.</li>
          <li>B. M. Barber and T. Odean. Trading is hazardous to your wealth: the common stock investment performance of individual investors. <em>Journal of Finance</em>, 55(2):773–806, 2000.</li>
          <li>B. M. Barber, Y.-T. Lee, Y.-J. Liu and T. Odean. The cross-section of speculator skill: evidence from day trading. <em>Journal of Financial Markets</em>, 18:1–24, 2014.</li>
          <li>F. Chague, R. De-Losso and B. Giovannetti. Day trading for a living? Working paper, University of São Paulo, 2020.</li>
          <li>D. H. Bailey and M. López de Prado. The Sharpe ratio efficient frontier. <em>Journal of Risk</em>, 15(2):3–44, 2012.</li>
          <li>D. H. Bailey, J. M. Borwein, M. López de Prado and Q. J. Zhu. The probability of backtest overfitting. <em>Journal of Computational Finance</em>, 20(4):39–69, 2017.</li>
          <li>D. N. Politis and J. P. Romano. The stationary bootstrap. <em>Journal of the American Statistical Association</em>, 89(428):1303–1313, 1994.</li>
          <li>D. N. Politis and H. White. Automatic block-length selection for the dependent bootstrap. <em>Econometric Reviews</em>, 23(1):53–70, 2004. Correction with A. Patton, 28(4):372–375, 2009.</li>
          <li>C. R. Harvey and Y. Liu. Backtesting. <em>Journal of Portfolio Management</em>, 42(1):13–28, 2015.</li>
          <li>H. Markowitz. Portfolio selection. <em>Journal of Finance</em>, 7(1), 1952.</li>
          <li>V. DeMiguel, L. Garlappi and R. Uppal. Optimal versus naive diversification: how inefficient is the 1/N portfolio strategy? <em>Review of Financial Studies</em>, 22(5), 2009.</li>
          <li>T. J. Moskowitz, Y. H. Ooi and L. H. Pedersen. Time series momentum. <em>Journal of Financial Economics</em>, 104(2), 2012.</li>
          <li>A. Moreira and T. Muir. Volatility-managed portfolios. <em>Journal of Finance</em>, 72(4):1611–1644, 2017.</li>
          <li>S. Cederburg, M. S. O&apos;Doherty, F. Wang and X. Yan. On the performance of volatility-managed portfolios. <em>Journal of Financial Economics</em>, 138(1):95–117, 2020.</li>
        </ol>
        <p className="eyebrow mt-12 normal-case tracking-normal">This paper is for education. It is not investment advice, and nothing in it is a recommendation to trade any instrument or strategy. Trading involves the risk of loss.</p>
      </article>
    </main>
  );
}
