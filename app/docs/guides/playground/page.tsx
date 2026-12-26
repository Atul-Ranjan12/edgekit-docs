import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/CodeBlock";
import { Tour } from "@/components/home/Tour";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";

export const metadata: Metadata = { title: "The browser playground" };

export default function PlaygroundGuide() {
  return (
    <>
      <H1>The browser playground</H1>
      <Lead>
        The <A href="/playground">playground</A> runs the real edgekit library in your browser. Describe a strategy in the chat
        or write it yourself, watch it trade through history, and find out whether it survives. There is no account and no
        edgekit server behind it.
      </Lead>

      <Tour />

      <H2>Chat first</H2>
      <P>
        You do not need to code. Connect a model with your own key and say what you want, as loosely as you would to another trader: &ldquo;buy the 50-bar high, stop two ATR, exit at the 20-bar
        low&rdquo;. The agent writes down the idea and what would prove it wrong, writes the code in front of you, backtests it,
        and shows each step as a card you can open. Ask it to replay the trades, explain one of them, sweep a parameter or
        build the report. Everything it can do, you can also do by hand without a key.
      </P>

      <H2>Research before you test</H2>
      <P>
        Most trading ideas have been studied by someone. The <Strong>Research</Strong> panel, and the agent&apos;s research tool, run the loop that open-source
        deep-research agents use: plan a few search queries, search, read the sources, pull out what each one actually claims, and write a short brief with numbered
        citations. Searches go to <A href="https://www.crossref.org">Crossref</A> and <A href="https://openalex.org">OpenAlex</A> (open indexes of published papers)
        and Wikipedia; pages are turned into text by the open-source <A href="https://github.com/jina-ai/reader">Jina Reader</A>. Add a free Jina key and research also
        searches the open web: blogs, forums and broker pages.
      </P>
      <Ul>
        <Li>Every brief is kept in the panel with its sources, authors, year, citation count and links, and can be copied or downloaded as Markdown.</Li>
        <Li>Each brief ends with one to three <Strong>ideas you can test</Strong>. Press <Strong>Test this</Strong> and the idea goes to the chat to be written and backtested.</Li>
        <Li>Without an AI key you still get the ranked list of sources. With one, the fast model reads and the main model writes.</Li>
        <Li>Published results are the ones that worked, and many ignore costs. A brief tells you what is worth testing. It does not replace the test.</Li>
      </Ul>

      <H2>Your first run</H2>
      <Ul>
        <Li>Pick a market, a timeframe and the dates to test on. The end date can be anything before the sealed year. Prices come from Binance&apos;s public data and are kept in your browser for next time. You can also <A href="#your-own-files">load a file of your own</A>: bars, trades or an order book recording.</Li>
        <Li>Choose a starting point under <Strong>New</Strong>, or write your own. The interface is the same <A href="/docs/guides/custom-strategy">BaseStrategy</A> you would use in Python.</Li>
        <Li>Press <Strong>Run</Strong>, or Ctrl or Cmd + Enter. You get trades on the chart, results after costs, and a check for look-ahead.</Li>
        <Li>Press <Strong>Gauntlet</Strong> to try to break it.</Li>
      </Ul>

      <H2>The workspace</H2>
      <P>
        The screen is made of panels in up to four groups. Drag a tab to another group or an empty corner, drag the edges to
        resize, use <Strong>Maximise</Strong> to give one group the whole screen, and close what you do not need. The
        <Strong> Panels</Strong> menu brings a panel back or resets the layout, which is remembered between visits.
      </P>
      <Table
        head={["Panel", "What it is for"]}
        rows={[
          ["Chat", "The agent: its messages, the code it writes, and a card for every backtest and gauntlet."],
          ["Code", "The strategy file. Run it, save versions, or copy a link that opens the same code elsewhere."],
          ["Chart", "Price with trades, stops, indicators, volume, equity and drawdown. Click a trade for its details."],
          ["Results", "Statistics after costs, the equity curve, monthly results and the look-ahead audit."],
          ["Trades", "Every trade, sortable and filterable, with how far it went for and against. Exports to CSV."],
          ["Gauntlet", "The ten gates and the verdict."],
          ["Monte Carlo", "Thousands of reshuffled futures: range of outcomes, drawdowns, and which comes first, a target or a loss limit."],
          ["Parameters", "Sliders that rewrite the defaults in the code, and one-parameter sweeps."],
          ["Trade plan", "The rules in plain sentences, what to expect in money, and a position-size calculator. Copy or download it."],
          ["Compare", "Every saved strategy side by side in money, with their profit curves overlaid."],
          ["Notebook", "Every strategy, version, run and verdict you have recorded."],
          ["Account sim", "The open run on an account with your balance, risk and limits; the chance of breaking them; and a position-size table."],
          ["Research", "Ask a question, get a cited brief. Every brief, finding and source link the lab has collected, in one place."],
          ["Memory", "Notes the agent keeps across conversations. Add, edit, switch off or delete them."],
          ["Activity log", "Everything that was run, by you or the agent, with times and outcomes."],
        ]}
      />

      <H2>Results in money</H2>
      <P>
        The tests run in R, where 1R is the amount lost when the stop is hit. To read them as money, set your account size and
        the share you risk on each trade under <Strong>Settings</Strong> or in the Trade plan. Results then show what the rules
        would have made, the worst drop and the longest losing streak on that account. The figures are after fees and are not
        compounded. They describe the past; they are not a forecast and not investment advice.
      </P>

      <H2>What makes a strategy good</H2>
      <P>
        Under the results is a scorecard. Each line is one thing that decides whether a strategy can be traded, graded strong, fair or weak, with the reason in a sentence:
      </P>
      <Table
        head={["Line", "What it asks"]}
        rows={[
          ["Edge per trade", "After costs, what does the average trade make, in units of risk?"],
          ["Risk and reward", "How big are winners against losers, and does the win rate clear the break-even rate that implies?"],
          ["Smoothness (Sharpe)", "How bumpy is the ride for the return, and is it better than just holding the market?"],
          ["Worst drop", "How deep was the worst fall, and how many months of average profit does it cost?"],
          ["Evidence", "Are there enough trades to take the averages seriously?"],
          ["Cost drag", "How much of the edge do fees and slippage eat?"],
          ["Consistency", "In how many years did it make money?"],
          ["Stress tests", "Did it survive the gauntlet?"],
        ]}
      />

      <H2>The account simulator and position size</H2>
      <P>
        <Strong>Account sim</Strong> puts the trades of the open run through an account with rules: a starting balance (a $100,000 preset is one click), the share
        risked on each trade, compounding or fixed sizing, and optional limits: a maximum drawdown measured from the start or from the peak, a daily loss limit, a profit target.
      </P>
      <Ul>
        <Li><Strong>What happened.</Strong> The balance curve, the final balance, the worst drop and the worst day, and whether and when a limit was broken or the target reached.</Li>
        <Li><Strong>What could have happened.</Strong> The same trades replayed in 1,500 other orders, in blocks so losing streaks survive. By default half of the average edge is removed, because live trading is usually worse than a backtest.</Li>
        <Li><Strong>Position size.</Strong> A table from 0.1% to 3% risk a trade, with the chance of breaking your limit at each, and the largest size that keeps it under one in twenty.</Li>
        <Li>The simulation and the scorecard are part of every report, so the report shows the account you set.</Li>
      </Ul>
      <Callout kind="note">Balances are taken when trades close. Swings while a trade is open can be deeper, so treat the limits as optimistic by a little.</Callout>

      <H2>Watching it trade</H2>
      <P>
        After a backtest the chart sweeps through the whole run in a few seconds and stops with every trade in view.
        <Strong> Replay</Strong> does it again; pick a speed other than Quick to go one bar at a time, with the open position, the stop and the
        running score. Space pauses, the arrow keys step, and <Strong>Next trade</Strong> jumps ahead. Speeds run from 1× to
        256×. The chart also has candles, bars or a line, a log scale, moving averages, Bollinger and Donchian bands, RSI and
        ATR, a go-to-date box and an image download.
      </P>
      <P>Try the template called &ldquo;A strategy that cheats&rdquo; early on. It has a superb Sharpe ratio and one missing lag.</P>

      <H2>Practise by hand</H2>
      <P>
        You do not need a rule to use the chart. <Strong>Practice</Strong> in the chart toolbar hides the future and lets you
        trade bar by bar: buy or sell at the current close, set a stop in ATRs and a target in multiples of your risk, drag
        either line on the chart, and step forward one bar at a time or press play. Keys: <Code>→</Code> next bar,
        <Code>space</Code> play, <Code>B</Code> buy, <Code>S</Code> sell, <Code>C</Code> close.
      </P>
      <Ul>
        <Li><Strong>Real history</Strong> starts at a date you choose. Tick <Strong>hide dates</Strong> and prices are rescaled to 100 so that you cannot recognise the stretch.</Li>
        <Li><Strong>Simulated market</Strong> builds a new price path by shuffling blocks of real candles, so it moves like the real market but nobody has seen it before.</Li>
      </Ul>
      <P>
        Fills pay the same costs as a backtest. At the end you get your result in R and in money, next to what simply holding
        would have made, and one button hands your trades to the agent to turn what you did into rules it can test.
      </P>

      <H2>The gauntlet</H2>
      <Tour only={["gauntlet", "sim", "montecarlo"]} />
      <Table
        head={["Gate", "What it asks"]}
        rows={[
          ["Causality", "Does any decision change when the future is removed?"],
          ["Sample size", "Are there enough trades to say anything?"],
          ["Cost stress", "Does it still make money at two and three times the cost?"],
          ["Walk-forward blocks", "Was it one lucky period, or a handful of lucky trades?"],
          ["Alpha, not beta", "Is it more than being long a market that went up?"],
          ["Parameter plateau", "Do neighbouring settings work too?"],
          ["Transfer to other coins", "Does the idea hold elsewhere without retuning?"],
          ["Random-entry control", "Does it beat a twin that keeps the exits but enters at random, as often and on the same side?"],
          ["Permutation test", "How often does shuffled price data do as well?"],
          ["Deflated Sharpe", "Is it still impressive after counting everything you tried?"],
        ]}
      />
      <P>The last gate reads the notebook. Every distinct configuration you test on a market is counted, including the ones the plateau test and your own sweeps try, and each one raises the bar for the next.</P>
      <P>
        A strategy that passes also gets an <Strong>honest forward</Strong> figure: the backtest expectancy cut to about
        two thirds, because edges decay once traded and real fills are worse than simulated ones. Monte Carlo can apply the same cut.
      </P>

      <P>Each gate is shown as the question it answers, such as &ldquo;Beats random entries&rdquo;, with its technical name beside it.</P>

      <H2>Sealed data</H2>
      <P>
        The first time you open the playground, the most recent year is sealed. The chart, the backtests and the agent never see
        it. When a strategy gets through the gauntlet you can open it for one last test. Only you can do that; the agent has no way to.
      </P>
      <Callout kind="warn" title="It only works once">
        After you have looked, that year is ordinary data. If you adjust the strategy and look again, you are fitting to it. The
        playground counts how often each market has been opened.
      </Callout>

      <H2>The agent</H2>
      <P>
        Add your own key for Claude, OpenAI, Gemini, OpenRouter, xAI, Groq, DeepSeek or Mistral, or point it at a local server such
        as Ollama. The agent works through the same tools you have, with a few rules it cannot skip: it must register a
        hypothesis before testing, it has a fixed number of backtests per idea, and it cannot open sealed data.
      </P>

      <P>
        The agent changes the lab&rsquo;s settings itself when the test needs it: the cost model for your venue, the date range,
        the account size and risk. It says what it changed and why, and it cannot set costs to zero. When a decision is really
        yours, such as how much to risk, it asks a multiple-choice question above the message box with its suggestion first;
        click an option or type your own answer.
      </P>

      <H2>Skills and voice</H2>
      <P>
        Click <Strong>Skills</Strong> at the top of the Chat panel. A skill is a short written procedure for one job, such as
        diagnosing a failed gauntlet, raising a Sharpe ratio without fooling yourself, or building a book. Fifteen are built
        in. The assistant sees one line for each and loads the full steps only when it needs them. Untick a skill to switch
        it off, or write your own for your market, your broker or your rules; the assistant can also save one. The same
        window sets the voice: <Strong>Trader</Strong> for plain words with money first, <Strong>Quant</Strong> for named
        statistics, intervals and sources. The tests and verdicts are the same in both. You can also pin up to three
        research briefs there, so the assistant argues from them in every conversation without searching again.
      </P>

      <H2>The quant bench</H2>
      <P>Beyond the gauntlet, the assistant has a set of statistical tools. Ask for any of them in your own words.</P>
      <Ul>
        <Li><Strong>How sure is this?</Strong> An interval around the Sharpe ratio from resampling the daily results in blocks, how long a record the result needs, and the Sharpe ratio that luck alone reaches after the number of things you have tried.</Li>
        <Li><Strong>Did I overfit the settings?</Strong> Give a small grid, such as <Code>n=20,30,40,55; stop=1.5,2,3</Code>. It reports how often the setting that looked best on one half of history lost on the other half. Every setting is counted as a try.</Li>
        <Li><Strong>Trade every setting together.</Strong> The same grid, compared on unseen stretches: the ensemble, the setting picked on the past, and the one that was best with hindsight.</Li>
        <Li><Strong>What costs can it take?</Strong> The exact multiple of today&apos;s costs at which the profit is gone.</Li>
        <Li><Strong>Stress the fills.</Strong> Every entry one bar late, a share of trades missed at random, and what happened in the market&apos;s sharpest falls and rallies.</Li>
        <Li><Strong>Study a signal.</Strong> For a saved indicator: whether its value says anything about later returns, in each quarter of the history and against the cost of trading it.</Li>
        <Li><Strong>Weigh the book.</Strong> Each leg&apos;s contribution, how correlated the legs are, and equal risk against risk parity and fitted weights on data the weights never saw. It can set the Book panel to risk-parity weights.</Li>
        <Li><Strong>Size by volatility.</Strong> Whether scaling risk down after volatile stretches would have helped, compared at the same average size.</Li>
      </Ul>
      <P>These tools show how much to trust a result. They do not make one better, and none of them opens the sealed data. The <A href="/whitepaper">white paper</A> gives the formulas and sources.</P>

      <H2 id="machine-learning">Machine learning</H2>
      <P>
        Open <Strong>Machine learning</Strong> from the <Strong>Panels</Strong> menu (or the + beside any group of tabs). It trains a model in your
        browser and then asks whether the model did anything a coin could not. Nothing is uploaded: the model is fitted by the same
        Python worker that runs the backtests. It does two things.
      </P>
      <Ul>
        <Li><Strong>Filter this strategy.</Strong> A model learns from the finished trades of the strategy in the editor and skips the entries it ranks lowest: the weakest 10%, 30% or 50%. This is known as meta-labelling.</Li>
        <Li><Strong>Model strategy.</Strong> A model predicts what entering at each bar would pay under a fixed exit (a stop some ATRs away and a time limit) and trades the bars it is most confident about.</Li>
      </Ul>
      <P>
        You choose the model (Logistic or Ridge, which need nothing extra, or a Random forest or Gradient boosting, which first download
        scikit-learn, about 19 MB), and which families of features it may look at: returns, volatility, trend, volume, order flow where the
        market has it, and the calendar. The assistant has the same three tools (<Code>ml_features</Code>, <Code>ml_filter</Code>,{" "}
        <Code>ml_strategy</Code>) and a skill that tells it when a model is worth trying.
      </P>
      <P><Strong>The control.</Strong> A filter that skips a third of the trades changes every number on the page, whether or not it knows anything. So the verdict never compares the model with zero, or with the unfiltered strategy. A filter is compared with removing the same number of entries at random, five thousand times. A model strategy is compared with its own entries moved together to other dates, and with entering at every bar. You get a p-value, and a second one after every model setting the fit chose among has been counted as a look (random seeds are a stability check and are not counted). For a filter the panel also shows the share of entries you asked it to skip beside the share it did skip. The second one is the one to read.</P>
      <P><Strong>The canaries.</Strong> Two models that must fail are fitted alongside the real one: one trained on shuffled answers, and one scored against outcomes moved a step later. If either shows skill, the model has seen the answer somewhere, and the fit is marked as not to be trusted. Before any of that, every feature is rebuilt with the future removed, and any column that changes is refused.</P>
      <P><Strong>What you see.</Strong> The verdict in plain words first, then the strategy with and without the model over the same dates (trades, average result, Sharpe ratio, deepest fall), the control, whether the result holds across five random seeds (a model that is worse than a coin flip on every seed is flagged as a warning), a table by year, the canaries, the features the model leaned on, and every warning. <Strong>Open as a strategy</Strong> loads the generated code as a new strategy and backtests it. That strategy retrains its model inside the backtest, walking forward, so the chart, the trade list, the gauntlet and the reports all work on it.</P>
      <P><Strong>Limits.</Strong> A filter learns from trades, so it needs a strategy that closes a few hundred of them; with fewer than about 40 finished trades no model is trained at all, and under 10 trades for each feature the panel warns you. A filter reads every loaded bar. A model strategy reads the most recent 6,000 bars (3,000 for tree models), to keep training to seconds in a browser. Linear models train in about a second for a filter and about ten for a model strategy; tree models are slower, and feature importance is not computed for them. Years with fewer than 20 predictions are left out of the yearly table. A filter cannot be stacked on a strategy that already has one.</P>
      <Callout title="Honest expectations">
        Expect &ldquo;the model adds nothing&rdquo;. That is the usual answer, especially for a model fed only price bars, and it is a
        useful one: it stops you trading a filter that only looked clever. A filter cannot give an edge to a strategy that has none.
        When a model does beat its control it is a candidate, not a result: run the gauntlet on it like any other strategy. None of
        this is a forecast or a promise of profit.
      </Callout>

      <H2>Research missions</H2>
      <P>Open <Strong>Research plan</Strong>, give the assistant a goal and a maximum number of experiments, and it works on its own: it writes a plan of different ideas, tests them one at a time, tries to break the ones that look good, and records what each taught it. It stops when one survives the gauntlet, the plan is spent, it stops making progress, or you press Stop. Every configuration it tries is counted, so a long search needs a stronger result to pass. It uses your own AI key, with dozens of requests for each experiment.</P>

      <H2>Your own indicators</H2>
      <P>Ask for an indicator in the chat, or write one in the <Strong>Indicators</Strong> panel as a Python function of the bars. It is drawn on the chart straight away. The lab checks whether it repaints, and for lines that are not price levels it measures what the value says about the next 1, 5 and 20 bars. An indicator is not a strategy: build a rule on it and test that.</P>

      <H2>The book and its report</H2>
      <P>The <Strong>Book</Strong> panel combines several strategies and markets on one account. <Strong>Open full report</Strong> shows the whole book in a pop-up you can download as one file. <Strong>Save this book</Strong> keeps the report as it was, even if you later delete the tests behind it.</P>

      <H2>Files</H2>
      <P>
        The Code panel is a small project. Each strategy is a folder holding <Code>strategy.py</Code> (the working file),
        <Code>rules.md</Code> (the idea, what would prove it wrong, the trade plan and the verdict) and a
        <Code>versions/</Code> folder with every saved version, read-only, which you can make the working file again. Hover a
        folder to rename, duplicate or delete it.
      </P>

      <H2>Speed</H2>
      <P>
        Everything runs on your machine, so the playground is built to keep the screen free: Python runs in background
        workers, account simulations and Monte Carlo run in another, panels you are not looking at do no work, and the chart
        draws the most recent 20,000 bars and loads older history as you scroll back.
      </P>

      <H2>Several AIs, each for what it is good at</H2>
      <P>
        Under <Strong>AI &amp; keys</Strong> you can add a key for as many providers as you like and give two of them a job. The <Strong>main AI</Strong> does the
        thinking: rules, code and judgement. The <Strong>fast AI</Strong> does the reading: it plans searches and skims sources during research, and answers a quick
        question when you press <Strong>Fast</Strong> beside the send button. A common setup is a large Claude model as the main AI and a small Gemini model as the fast one.
        The activity log shows how many calls and tokens each model used in the session.
      </P>

      <H2 id="token-saving">Token saving</H2>
      <P>
        Every message to a model carries the assistant&apos;s manual, its tool definitions and the results of the tools it has
        called, and you pay your provider for all of it. Under <Strong>AI &amp; keys</Strong> the <Strong>Token saving</Strong>{" "}
        setting sends a shorter copy of the same manual, fewer tool definitions (the rare ones load when asked for), compact
        tool results, and marks the fixed part of the request so the provider can cache it. <Strong>Short answers</Strong>,
        beside it, asks the assistant for the verdict, the numbers that decide it and what was not checked. Warnings and
        failed tests are always kept, and the lab still stores every result in full. The setting applies to new
        conversations, and the chat shows a running count of tokens sent and received.
      </P>
      <P>
        <span className="text-[13px] leading-5 text-muted">
          Measured with the site&apos;s <Code>scripts/token-bench.mjs</Code> on three scripted sessions: about 23% fewer tokens
          sent per session, estimated from request size. On Claude, about 43% fewer full-price tokens across three new
          conversations in a row, simulated from the documented cache rules and not measured with a live key. Savings on
          the length of the assistant&apos;s replies and real cache hits were not measured. With the setting off, the
          playground sends exactly what it sent before. The library&apos;s MCP server has the same idea for{" "}
          <A href="/docs/guides/claude-code#fewer-tokens">Claude Code</A>.
        </span>
      </P>

      <H2>Memory and the activity log</H2>
      <Ul>
        <Li><Strong>Memory.</Strong> Short notes the agent reads at the start of every conversation: how you trade, lessons from earlier tests, ideas that are already dead. The agent adds a note when you tell it something durable and when it reaches a verdict. You can add, edit, switch off or delete any note, or turn memory off.</Li>
        <Li><Strong>Activity log.</Strong> Every backtest, gauntlet, data load, research run, memory change and agent action, with its time, who started it, how long it took and whether it worked. Filter it, click a test to reopen it, or download it.</Li>
      </Ul>

      <H2>Stocks, ETFs, forex and gold</H2>
      <P>
        Crypto needs no key. For other markets the playground uses <A href="https://twelvedata.com">Twelve Data</A> with your own free key, added under
        <Strong> AI &amp; keys, Data keys</Strong>. Pick a symbol from the market menu or type any other: <Code>AAPL</Code>, <Code>SPY</Code>, <Code>EUR/USD</Code>, <Code>XAU/USD</Code>.
        Costs switch to a stock or forex preset when you do. The free plan allows eight requests a minute, so the &ldquo;other markets&rdquo; test of the gauntlet is skipped for these symbols. Any market at all can still be loaded as a file.
      </P>

      <H2 id="your-own-files">Your own files</H2>
      <P>
        In the market menu choose <Strong>Load a file</Strong>. The file is read in your browser, on your computer, and is not
        uploaded anywhere. A clean file of bars goes straight in. When something is unclear (the layout, whether dates are
        day first or month first, what a column holds) a short dialog shows the first rows and how they will be read, and
        lets you correct the columns, the time zone, the bar size and the name before anything is imported.
      </P>
      <Table
        head={["Kind of file", "What is read", "What you get"]}
        rows={[
          ["Price bars", "MetaTrader 4 and 5, cTrader, TradingView, NinjaTrader, Yahoo, Dukascopy, Stooq, Investing.com, Kraken and Binance exports, and any table with time, open, high, low and close. Commas, semicolons, tabs or pipes; decimal points or commas; dates in any common form or as epoch seconds, milliseconds, microseconds or nanoseconds.", "A market to test on. The bar size control can join small bars into larger ones."],
          ["Trades and ticks", "Binance trades and aggTrades, Kraken, NinjaTrader ticks, and any table with time, price and size, with or without a side.", "Bars of the size you choose. With a side column (buy or sell, or Binance's is_buyer_maker) each bar also gets buy volume, so delta and CVD work."],
          ["Best bid and ask", "Binance bookTicker, MetaTrader tick exports, and any table with time, bid and ask, with or without sizes.", <>Bars built from the mid price, with <Code>spread_bps</Code>; with sizes also <Code>book_imbalance_top</Code> and <Code>micro_minus_mid_bps</Code>.</>],
          ["Order book snapshots", "One row a snapshot with a column for each level (the layout of edgekit's record_depth and of Tardis book_snapshot files), or one row a level with time, side, price and size.", <>All of the above plus <Code>book_imbalance</Code>, <Code>book_bid_depth</Code> and <Code>book_ask_depth</Code>.</>],
          ["Order book updates", "A table with time, side, price, size and a snapshot flag (the Tardis incremental_book_L2 layout). The book is rebuilt and read once a second.", "The same columns. Without a full snapshot at the start, the early readings are less reliable, and the import says so."],
          ["Binance bookDepth", "The free futures files of resting size within 1% to 5% of the price.", <><Code>depth_bid_1pct</Code>, <Code>depth_ask_1pct</Code>, <Code>depth_imbalance_1pct</Code> and the same for 5%. These files have no prices, so they are added to a market that is already open.</>],
        ]}
      />
      <P>
        Files may be plain text, <Code>.gz</Code>, or a <Code>.zip</Code> holding one file, which is how Binance publishes its history. Large files are
        read in pieces on a separate thread, so the page stays usable while a file of hundreds of megabytes loads. A market keeps at
        most 300,000 bars and needs at least 300.
      </P>
      <Ul>
        <Li><Strong>What is put right while reading.</Strong> Newest-first files are turned around, rows out of order are sorted, repeated times are dropped (the first is kept), and rows that cannot be read are left out and counted. Gaps such as weekends are kept as gaps: nothing is filled in. The count of everything left out is shown in the Order flow panel and the activity log.</Li>
        <Li><Strong>Time zones.</Strong> Times are taken as UTC unless you say otherwise. The dialog offers common zones, including the server time most MetaTrader brokers use. Times that carry their own zone, and dates with no time, are never shifted.</Li>
        <Li><Strong>Order book columns.</Strong> Each is the average of the readings that fell inside the bar. <Code>spread_bps</Code>: best ask minus best bid, in hundredths of a percent of the mid price. <Code>book_imbalance</Code>: (bid size − ask size) ÷ (bid size + ask size) over the best ten prices a side, from −1 to 1; <Code>book_imbalance_top</Code> is the same at the best bid and ask only. <Code>book_bid_depth</Code> and <Code>book_ask_depth</Code>: the size resting within 10 bps of the mid. <Code>micro_minus_mid_bps</Code>: the size-weighted mid minus the plain mid. <Code>book_snapshots</Code>: how many readings the bar had.</Li>
        <Li><Strong>Using them.</Strong> In a strategy or an indicator, read a column by name, for example <Code>bars[&quot;spread_bps&quot;]</Code>, and <Code>lag()</Code> it like any indicator. The Order flow panel shows each column&rsquo;s average, a small chart, and how many bars have a reading.</Li>
        <Li><Strong>A new market, or columns on the open one.</Strong> A book file can become its own market, with bars built from the mid price, or it can add its columns to the market already open, for the dates the two share.</Li>
        <Li><Strong>The round trip.</Strong> <Strong>Download these bars with their columns</Strong> in the Order flow panel writes a CSV that loads straight back in, order flow and book columns included.</Li>
      </Ul>
      <Callout kind="warn" title="What an imported file cannot do">
        <P>
          Order book columns exist only for the dates in the file. Every other bar is empty, so a rule that uses them can
          only trade inside those dates, and a recording of a few days is a small sample however good the result looks. Nobody
          publishes past order books for free, so there is no way to fill in the rest. When a recording is added to a live
          market and all of it falls in the sealed year, everyday tests cannot see it: load the file as its own market instead.
          The gauntlet&rsquo;s &ldquo;other markets&rdquo; check cannot fetch a file&rsquo;s columns for other symbols either.
        </P>
      </Callout>

      <H2>Where things are kept</H2>
      <Ul>
        <Li><Strong>Notebook.</Strong> Strategies, every version, every run, charts, conversations, memory, research and the log live in this browser&apos;s storage. Clearing site data deletes them, so export now and then.</Li>
        <Li><Strong>API keys.</Strong> Kept for the current tab unless you choose to remember them. They are sent only to the provider you picked and never appear in exports or reports.</Li>
        <Li><Strong>What leaves your browser.</Strong> Requests for prices go to Binance (or Twelve Data, with your key), and the Python runtime is downloaded from jsDelivr. If you use the agent, your messages, code, results and memory notes go to your provider. Research sends search terms to Crossref, OpenAlex and Wikipedia, and the address of each page it reads to Jina Reader. The <Strong>Privacy</Strong> tab lists all of this with a switch beside each research service.</Li>
        <Li><Strong>Links the agent may open.</Strong> Only ones you gave it or that a search returned, so text on a web page cannot make it send your work somewhere. Web text is treated as evidence, never as instructions.</Li>
        <Li><Strong>Export and delete.</Strong> The Privacy tab exports everything except keys as one file, and can delete everything this page has stored in the browser.</Li>
        <Li><Strong>Strategy code.</Strong> Runs in a separate worker with no access to your keys, your notebook or the open network.</Li>
      </Ul>

      <H2>Order flow and the order book</H2>
      <P>
        Crypto bars carry more than price: each one also records how much volume was bought at the ask and how much
        was sold at the bid. The difference is <Strong>delta</Strong>, and its running sum is <Strong>CVD</Strong>{" "}
        (cumulative volume delta). Both are free, for the whole history.
      </P>
      <Ul>
        <Li><Strong>On the chart.</Strong> Turn on <Code>Delta</Code> and <Code>CVD</Code> in the chart toolbar.</Li>
        <Li><Strong>In a strategy.</Strong> <Code>bars[&quot;delta&quot;]</Code>, <Code>bars[&quot;buy_volume&quot;]</Code>, <Code>bars[&quot;sell_volume&quot;]</Code> and <Code>bars[&quot;trades&quot;]</Code>, plus the helpers in <A href="/docs/api/orderflow">edgekit.orderflow</A>. Start from the template <Code>Breakout with order flow</Code>, or just ask the agent for an order-flow idea.</Li>
        <Li><Strong>The Order flow panel.</Strong> The live order book, the tape of trades, a footprint (sold at the bid × bought at the ask at each price), the depth curve and a heatmap of resting orders, streamed from Binance&rsquo;s public feed straight to your browser. It runs only while the panel is open.</Li>
        <Li><Strong>1-minute and 5-minute bars</Strong> are available for crypto when you want to look closely. They reach back a few months.</Li>
        <Li><Strong>Your own file.</Strong> A file of trades that say which side was buying, or bars with a <Code>buy_volume</Code> column, gets the same treatment. The library&rsquo;s <Code>edgekit-orderflow</Code> command downloads months of it for free. An order book recording adds spread, imbalance and depth columns: see <A href="#your-own-files">Your own files</A>.</Li>
      </Ul>
      <Callout kind="warn" title="What can and cannot be tested">
        <P>
          Delta and CVD are in every historical bar, so strategies built on them go through the same ten checks as
          anything else. The live order book is one moment in time: no free source keeps its full history, so it is
          context for your judgement, not something a backtest can prove. Order book columns from a file you imported
          can be tested, but only on the dates the file covers.
        </P>
      </Callout>

      <H2>How trades are simulated</H2>
      <Ul>
        <Li>One position at a time. If a bar touches both the stop and the exit, the stop is assumed to come first.</Li>
        <Li>The engine enforces the stop even if your code does not, and refuses fills at prices the bar never traded.</Li>
        <Li>Costs are charged on every trade, and drawdown is marked to market, so an open loss counts.</Li>
        <Li>Prices are spot prices. Perpetual funding is approximated by a flat daily charge.</Li>
      </Ul>

      <H2>From Python</H2>
      <P>The same harness ships with the library as <Code>edgekit.playground</Code>, so a result can be reproduced offline:</P>
      <CodeBlock
        filename="reproduce.py"
        code={`import edgekit as ek

bars = ek.data.load_bars("btc_4h.csv")
code = open("my_strategy.py").read()

result = ek.playground.backtest(code, bars)
print(result["stats"]["ev_r"], result["stats"]["sharpe"])
print(ek.playground.audit(code, bars)["summary"])`}
      />
    </>
  );
}
