import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/CodeBlock";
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

      <H2>Chat first</H2>
      <P>
        You do not need to code. Connect a model with your own key and say what you want, as loosely as you would to another trader: &ldquo;buy the 50-bar high, stop two ATR, exit at the 20-bar
        low&rdquo;. The agent writes down the idea and what would prove it wrong, writes the code in front of you, backtests it,
        and shows each step as a card you can open. Ask it to replay the trades, explain one of them, sweep a parameter or
        build the report. Everything it can do, you can also do by hand without a key.
      </P>

      <H2>Your first run</H2>
      <Ul>
        <Li>Pick a market, a timeframe and the dates to test on. The end date can be anything before the sealed year. Prices come from Binance&apos;s public data and are kept in your browser for next time. You can also load a CSV.</Li>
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
        ]}
      />

      <H2>Results in money</H2>
      <P>
        The tests run in R, where 1R is the amount lost when the stop is hit. To read them as money, set your account size and
        the share you risk on each trade under <Strong>Settings</Strong> or in the Trade plan. Results then show what the rules
        would have made, the worst drop and the longest losing streak on that account. The figures are after fees and are not
        compounded. They describe the past; they are not a forecast and not investment advice.
      </P>

      <H2>Watching it trade</H2>
      <P>
        After a backtest the chart sweeps through the whole run in a few seconds and stops with every trade in view.
        <Strong> Replay</Strong> does it again; pick a speed other than Quick to go one bar at a time, with the open position, the stop and the
        running score. Space pauses, the arrow keys step, and <Strong>Next trade</Strong> jumps ahead. Speeds run from 1× to
        256×. The chart also has candles, bars or a line, a log scale, moving averages, Bollinger and Donchian bands, RSI and
        ATR, a go-to-date box and an image download.
      </P>
      <P>Try the template called &ldquo;A strategy that cheats&rdquo; early on. It has a superb Sharpe ratio and one missing lag.</P>

      <H2>The gauntlet</H2>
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

      <H2>Where things are kept</H2>
      <Ul>
        <Li><Strong>Notebook.</Strong> Strategies, every version, every run, charts and conversations live in this browser&apos;s storage. Clearing site data deletes them, so export now and then.</Li>
        <Li><Strong>API keys.</Strong> Kept for the current tab unless you choose to remember them. They are sent only to the provider you picked and never appear in exports or reports.</Li>
        <Li><Strong>What leaves your browser.</Strong> Requests for prices go to Binance, and the Python runtime is downloaded from jsDelivr. If you use the agent, your messages, code and results go to your provider.</Li>
        <Li><Strong>Strategy code.</Strong> Runs in a separate worker with no access to your keys, your notebook or the open network.</Li>
      </Ul>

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
