import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/CodeBlock";
import { H1, H2, H3, P, Lead, Ul, Li, A, Strong, Callout, Table } from "@/components/prose";

export const metadata: Metadata = {
  title: "Use it from Claude Code",
  description: "edgekit ships an MCP server with 58 tools, so Claude Code or any MCP client can run the whole research loop on your own machine, with fewer tokens per session.",
};

const INSTALL = `pip install "edgekit[mcp] @ git+https://github.com/Atul-Ranjan12/edgekit.git"
claude mcp add --transport stdio edgekit -- edgekit-mcp --workspace .edgekit`;

const PLUGIN = `git clone https://github.com/Atul-Ranjan12/edgekit.git
cd edgekit
claude --plugin-dir ./claude-plugin`;

const PROMPTS = `Call the edgekit guide tool and research a trend strategy on BTCUSDT 4h.
/edgekit:mission a trend strategy on BTCUSDT 4h under a 10% drawdown limit
Read the journal and tell me what this workspace has already tried, and what each attempt taught.
Size the survivor in a book with a 10% total drawdown and a 4% daily loss limit, then read the sealed year once.
Write the report, and export what survived for the browser playground.`;

const SHELL = `edgekit-mcp tools                                             # the 58 tools, one line each (--json for full schemas)
edgekit-mcp call guide                                        # how to work with it: start here
edgekit-mcp call data_fetch '{"symbol": "BTCUSDT", "timeframe": "4h"}'
edgekit-mcp call strategy_save '{"name": "trend", "path": "trend.py"}'
edgekit-mcp call evaluate '{"strategy": "trend", "symbol": "BTCUSDT", "timeframe": "4h"}'   # backtest, gauntlet and confidence in one verdict
edgekit-mcp call describe '{"tool": "book_define"}'           # every argument, allowed values, an example
edgekit-mcp batch calls.json --out results.json               # many calls in one server process; full results to a file
edgekit-mcp shell                                             # stay running: one JSON call per line in, one JSON line out`;

const PROFILES = `# lean is the default. To get the old, longer output everywhere:
claude mcp add --transport stdio edgekit -- edgekit-mcp --workspace .edgekit --profile full

# to list 14 core tools and load the rest on demand (find_tools, call_tool):
claude mcp add --transport stdio edgekit -- edgekit-mcp --workspace .edgekit --tools core

# from a shell, for one call:
edgekit-mcp --profile full call backtest '{"strategy": "trend", "symbol": "BTCUSDT", "timeframe": "4h"}'`;

const STAGES: [string, string[]][] = [
  ["Orientation", ["guide", "list_skills", "use_skill", "knowledge", "settings", "describe", "result", "explain", "usage", "find_tools", "call_tool"]],
  ["Data", ["data_list", "data_fetch", "data_import_csv", "market_anatomy"]],
  ["Strategies and ideas", ["strategy_save", "strategy_read", "strategy_list", "hypothesis", "conclude", "journal_read", "journal_archive", "trials"]],
  ["Backtest and diagnose", ["backtest", "inspect_trades", "regime_report", "compare_change", "sweep", "walk_forward", "signal_study"]],
  ["Validate", ["evaluate", "gauntlet", "edge_confidence", "breakeven_cost", "execution_stress", "overfit_check", "ensemble"]],
  ["Across markets", ["pooled_backtest", "hedged_backtest", "cross_section", "correlate"]],
  ["Size and account", ["vol_target", "book_define", "evaluate_book", "book_run", "book_weights", "simulate_account", "account_starts", "worst_days", "compare_books"]],
  ["Sealed data", ["seal_status", "seal_read"]],
  ["Hand over", ["report", "export_playground"]],
];
const N_TOOLS = STAGES.reduce((a, [, t]) => a + t.length, 0);

export default function ClaudeCodeGuide() {
  return (
    <>
      <H1>Use it from Claude Code</H1>
      <Lead>
        The library ships an <A href="https://modelcontextprotocol.io">MCP</A> server, <Code>edgekit-mcp</Code>, with {N_TOOLS} tools.
        Claude Code, or any other MCP client, can use it to run the whole research loop on your own machine: get data, write a
        strategy, try to break it, size it for an account, and write up what happened. It is built to say no, and most ideas
        that go through it are recorded as dead.
      </Lead>

      <H2>What it does</H2>
      <P>
        The server is the research harness behind the <A href="/docs/guides/playground">browser playground</A>, with the
        browser removed. The model calls tools; the tools do the arithmetic and keep the records. One session can:
      </P>
      <Ul>
        <Li>fetch public Binance bars or import your own CSV files;</Li>
        <Li>write strategies and indicators as ordinary Python files, and backtest them with a look-ahead audit;</Li>
        <Li>run the <A href="/docs/concepts/gauntlet">audit and nine tests</A>, sweep a parameter, and study whether an indicator predicts anything;</Li>
        <Li>build a book of several strategies, size it under account rules, and compare two books at matched risk;</Li>
        <Li>keep a journal of hypotheses and lessons, and a count of everything tried;</Li>
        <Li>hold back a sealed final year, and read it once for a finished candidate;</Li>
        <Li>write a report, and export what survived to the browser playground.</Li>
      </Ul>
      <Callout kind="note" title="What it is not">
        It does not find profitable strategies for you, and nothing here is investment advice. It tests the rules you or the
        model write and reports what the history says. A backtest is not a promise.
      </Callout>

      <H2>Install</H2>
      <P>
        edgekit is not on PyPI yet. Install it from GitHub (Python 3.10 or newer) with the <Code>mcp</Code> extra, then
        register the server with Claude Code:
      </P>
      <CodeBlock code={INSTALL} lang="bash" filename="terminal" />
      <P>
        The first line puts the <Code>edgekit-mcp</Code> command on your PATH. The second tells Claude Code to start it
        over stdio with its state in a folder named <Code>.edgekit</Code> in the current project. Add{" "}
        <Code>--scope project</Code> to share the server with everyone who opens the repository; that writes a{" "}
        <Code>.mcp.json</Code> file.
      </P>

      <H3>The plugin</H3>
      <P>
        A Claude Code plugin in the repository adds, on top of the tools, a <Code>research</Code> skill, a{" "}
        <Code>/edgekit:mission</Code> command and a terse reply style, <Code>/edgekit:terse</Code>. Load it from a checkout.
        It needs <Code>edgekit-mcp</Code> on your PATH, so run the install line above first.
      </P>
      <CodeBlock code={PLUGIN} lang="bash" filename="terminal" />

      <H2>A first mission</H2>
      <P>
        Start Claude Code in an empty folder and ask in plain words. These prompts work as written; the second needs the
        plugin.
      </P>
      <CodeBlock code={PROMPTS} lang="text" filename="prompts" />
      <P>
        A mission follows the loop the <Code>guide</Code> tool describes. The model reads the journal to see what was
        already tried, fetches data, registers a hypothesis with the result that would kill it, saves one strategy file and
        calls <Code>evaluate</Code>. It changes one thing at a time, concludes every idea whether dead or alive, and only
        sizes a book and reads the sealed year if something survives. Expect most missions to end with every idea
        recorded as killed, each with its reason. That is the tool working.
      </P>

      <H3>Without a client</H3>
      <P>The same server works from a shell. Each <Code>call</Code> starts it and makes a real MCP round trip.</P>
      <CodeBlock code={SHELL} lang="bash" filename="terminal" />

      <H2>What stays on disk</H2>
      <P>
        Everything is kept in the workspace folder (<Code>--workspace DIR</Code>, or the <Code>EDGEKIT_WORKSPACE</Code>{" "}
        variable, default <Code>./.edgekit</Code>):
      </P>
      <Ul>
        <Li>strategy and indicator files, and the cached market data;</Li>
        <Li>every run and every book;</Li>
        <Li><Code>journal.jsonl</Code>: hypotheses, verdicts, sealed reads and conclusions with their lessons;</Li>
        <Li>the count of configurations tried for each idea;</Li>
        <Li><Code>log.jsonl</Code>: every tool call with its arguments, how long it took and how it ended.</Li>
      </Ul>
      <P>
        Nothing is sent to an edgekit server, because there is none. Market data comes from Binance&apos;s public API or from
        your own files. Your prompts and the tool results go to the model provider of the client you use, as with any
        Claude Code session.
      </P>

      <H2>What keeps it honest</H2>
      <P>
        A model can fool itself in the same ways a person can, and faster. The harness has a rule for each of the usual
        ways.
      </P>
      <Ul>
        <Li><Strong>The last year is sealed.</Strong> The most recent 365 days of every dataset are cut off from every tool. <Code>seal_read</Code> evaluates one finished run or book on them. Each read is logged, counted and printed on every later result.</Li>
        <Li><Strong>Everything tried is counted.</Strong> Each distinct configuration tested raises the bar of the deflated Sharpe test, and the count is kept by idea family, so a renamed variant does not start from zero. The same count appears wherever a result is shown.</Li>
        <Li><Strong>Hypotheses come first, or are labelled.</Strong> A hypothesis written after its strategy was already tested is recorded as written after tests.</Li>
        <Li><Strong>Overlays must beat a control.</Strong> A volatility target, CPPI or a daily-loss guard is compared with a constant size of the same average and with a placebo, and pays its own trading costs.</Li>
        <Li><Strong>Account rules are judged on fresh accounts.</Strong> Whether a book breaks a drawdown or daily-loss limit is read from accounts opened on every month-start and from resampled one-year futures, not from one compounded history.</Li>
        <Li><Strong>Comparisons are made at matched risk.</Strong> <Code>compare_books</Code> sizes both books to the same chance of breaking a limit. A book that only earns more by running larger is not better.</Li>
        <Li><Strong>Strategy files are ordinary Python.</Strong> They run on your machine with your permissions. Read what you run.</Li>
      </Ul>
      <P>
        These rules were tightened over four rounds in which independent AI researchers used the harness for real work and
        reported everything that was wrong, misleading or missing. About 90 fixes followed. Typical ones: one count of tries
        that every tool agrees on, hypotheses written after the fact labelled as such, overlay costs charged in full,
        account rules judged on fresh accounts, comparisons at matched risk with a check that one event does not decide the
        result, and cut points that use only past data. The <A href="/whitepaper#an-interface-for-ai-agents">white paper</A>{" "}
        describes the design.
      </P>

      <H2 id="fewer-tokens">Fewer tokens</H2>
      <P>
        Every character a tool returns is read, and paid for, by the model driving it. From version 0.4.0 the server
        returns less by default, without changing a number beyond rounding it.
      </P>
      <Ul>
        <Li><Strong>Lean results, the default profile.</Strong> Numbers at 4 significant figures. Tables sent as column names once and one short row per item. Units and method notes sent the first time in a session, then only on request (<Code>explain</Code>). Long per-leg tables cut to their best and worst three. Warnings, verdicts and failed tests are never dropped.</Li>
        <Li><Strong>Smaller tool definitions.</Strong> Arguments many tools share are described once. With <Code>--tools core</Code> the client lists 14 tools, and <Code>find_tools</Code> and <Code>call_tool</Code> reach the rest on demand.</Li>
        <Li><Strong>One call in place of three.</Strong> <Code>evaluate</Code> runs backtest, gauntlet and confidence and returns one verdict block of at most 1,500 characters. <Code>evaluate_book</Code> does the same for a book run, the fresh-account check and a comparison with a baseline.</Li>
        <Li><Strong>Short documents.</Strong> <Code>guide</Code> opens on a page of about 3,000 characters with a topic index, and <Code>journal_read</Code> is a digest.</Li>
        <Li><Strong>A meter.</Strong> <Code>usage</Code> adds up what each tool has returned in the workspace, per tool and per day.</Li>
        <Li><Strong>A reply style.</Strong> <Code>/edgekit:terse</Code> asks the model for the verdict, the deciding numbers and what was not checked, in plain sentences, and never to drop a caveat, a unit or a failed test.</Li>
      </Ul>

      <H3>What was measured</H3>
      <P>
        The repository&apos;s <Code>scripts/token_bench.py</Code> replays two sessions on synthetic markets in both profiles:
        a scripted session that calls each tool once, and the tool calls of one real research campaign (334 calls, names
        and order from its log, synthetic arguments).
      </P>
      <Table
        head={["What the model reads", "Full, ~tokens", "Lean, ~tokens", "Saved"]}
        rows={[
          ["Tool definitions and instructions, all tools", "21,771", "10,082", "54%"],
          [<>The same with <Code>--tools core</Code> (14 tools listed)</>, "21,771", "3,424", "84%"],
          ["Guide, start page", "3,382", "773", "77%"],
          ["Results, scripted session (45 calls)", "23,769", "17,290", "27%"],
          ["Results, logged session (334 calls)", "322,343", "191,922", "40%"],
          ["Logged session in all: definitions and results", "344,114", "202,004", "41%"],
          [<>One strategy: three calls (full) or <Code>evaluate</Code> (lean)</>, "1,594", "290", "82%"],
          [<>One book: three calls (full) or <Code>evaluate_book</Code> (lean)</>, "4,206", "352", "92%"],
        ]}
      />
      <P>
        <span className="text-[13px] leading-5 text-muted">
          Tokens are characters divided by 4: an estimate, not a tokenizer count. Results come from small synthetic books. The
          logged session is replayed call for call, so it does not show what a model saves by calling <Code>evaluate</Code> in
          place of three tools, nor what it spends on an extra <Code>explain</Code>. Not measured: the saving on the
          model&apos;s own reply length from the terse style.
        </span>
      </P>

      <H3>The same numbers, guaranteed</H3>
      <P>
        Lean output is tested against full output: every number in a lean result equals the full value to 4 significant
        figures. The stored result keeps full precision, and <Code>result</Code> with a call id returns it without
        running anything again.
      </P>

      <H3>Switching profiles</H3>
      <Ul>
        <Li><Strong>One call in full:</Strong> pass <Code>detail: true</Code>.</Li>
        <Li><Strong>Only some fields:</Strong> pass <Code>{'fields: ["sharpe", "limits.verdict"]'}</Code>.</Li>
        <Li><Strong>The whole workspace:</Strong> call <Code>settings</Code> with <Code>profile: full</Code>, or back to <Code>lean</Code>.</Li>
        <Li><Strong>The whole server:</Strong> start it with <Code>--profile full</Code>, which overrides the workspace setting.</Li>
      </Ul>
      <CodeBlock code={PROFILES} lang="bash" filename="terminal" />

      <H3>In the browser playground</H3>
      <P>
        The playground&apos;s assistant has the same idea as a setting, <Strong>Token saving</Strong>, with{" "}
        <Strong>Short answers</Strong> beside it. Measured on three scripted sessions, it sends about 23% fewer tokens per
        session. On Claude, across three new conversations in a row, about 43% fewer full-price tokens are billed, because
        the manual and the tools are read from the provider&apos;s cache.
      </P>
      <P>
        <span className="text-[13px] leading-5 text-muted">
          The 23% is an estimate from request size. The 43% is simulated from the provider&apos;s documented cache rules,
          not measured with a live key. With the setting off, the playground sends exactly what it sent before. See{" "}
          <A href="/docs/guides/playground#token-saving">the playground guide</A>.
        </span>
      </P>

      <H3>Where the ideas come from</H3>
      <P>
        The ideas are not ours. Terse replies come from the open-source{" "}
        <A href="https://github.com/JuliusBrussee/caveman">caveman</A> skill. Filtering tool output before the model reads
        it comes from <A href="https://github.com/rtk-ai/rtk">rtk</A>. Loading definitions on demand and returning
        conclusions in place of raw data come from Anthropic&apos;s engineering note on{" "}
        <A href="https://www.anthropic.com/engineering/code-execution-with-mcp">code execution with MCP</A>. The
        implementation here is our own.
      </P>

      <H2>The tools</H2>
      <P>
        <Code>edgekit-mcp tools</Code> prints all {N_TOOLS} with a line each, and <Code>describe</Code> gives the arguments
        of one with a worked example.
      </P>
      <details className="group my-6 rounded-xl border border-border">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-fg hover:bg-surface [&::-webkit-details-marker]:hidden">
          <span>All {N_TOOLS} tools, by job</span>
          <span aria-hidden className="font-mono text-muted transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
        </summary>
        <div className="border-t border-border">
          {STAGES.map(([stage, tools]) => (
            <div key={stage} className="grid gap-x-6 gap-y-1.5 border-b border-border px-4 py-3 last:border-0 sm:grid-cols-[11rem_1fr]">
              <p className="text-sm font-medium text-fg">{stage}</p>
              <p className="flex flex-wrap gap-1.5">
                {tools.map((t) => <code key={t} className="rounded-md border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[12px] text-fg-soft">{t}</code>)}
              </p>
            </div>
          ))}
        </div>
      </details>

      <H2>Limits, and what is not verified</H2>
      <Ul>
        <Li><Strong>It tests rules. It does not predict.</Strong> A strategy that survives every test on history can still lose money. Nothing here is a recommendation to trade.</Li>
        <Li><Strong>Bar data only.</Strong> Fills are simulated from price bars with a cost model. Real spreads, queues and outages are not in a bar.</Li>
        <Li><Strong>Built-in data is Binance spot.</Strong> Other markets come from your own CSV files, and their quality is yours to check.</Li>
        <Li><Strong>The rules bind the tools, not the model.</Strong> The harness counts, seals and labels. It cannot stop a model from describing a result more warmly than the numbers allow. Read the verdict the tool returned.</Li>
        <Li><Strong>Strategy code is not sandboxed.</Strong> It runs as ordinary Python with your permissions.</Li>
        <Li><Strong>Token figures are estimates.</Strong> Characters divided by 4, on synthetic data. Savings on the model&apos;s reply length and real cache hits have not been measured.</Li>
        <Li><Strong>Built for Claude Code.</Strong> Any MCP client that speaks stdio should work, but we have not tested others ourselves.</Li>
      </Ul>
    </>
  );
}
