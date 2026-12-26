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
        <P>A verdict on one strategy is the end of a process, and most of the damage is done earlier: in what gets tried, how often, and what is kept. The playground applies the same rules to the steps around the gauntlet. Each of the four tools below is small. What they share is that none of them can make a result look better than it is.</P>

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

        <H2>Reproduce it</H2>
        <P>The simulations and figures are in the <A href="https://github.com/Atul-Ranjan12/edgekit/tree/main/paper">paper folder of the repository</A>. Run <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em]">python paper/experiments.py</code> and <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em]">python paper/figures.py</code>, then <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em]">experiments2.py</code> and <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em]">figures2.py</code> for the per-test evidence; about ten minutes on a laptop.</P>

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
        </ol>
        <p className="eyebrow mt-12 normal-case tracking-normal">This paper is for education. It is not investment advice, and nothing in it is a recommendation to trade any instrument or strategy. Trading involves the risk of loss.</p>
      </article>
    </main>
  );
}
