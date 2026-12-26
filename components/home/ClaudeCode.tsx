import Link from "next/link";

// Every figure here is copied from the library README ("Fewer tokens", measured with scripts/token_bench.py) and from
// this site's scripts/token-bench.mjs. The session on the left is an illustration of the order of calls, with real
// tool names and no results: it is not a recording.
const GUIDE = "/docs/guides/claude-code";

type Step = { tool: string; arg?: string; note: string };
const STEPS: Step[] = [
  { tool: "guide", note: "the loop and the rules" },
  { tool: "journal_read", note: "what this workspace already tried" },
  { tool: "data_fetch", arg: "BTCUSDT 4h", note: "bars cached, latest 365 days sealed" },
  { tool: "hypothesis", note: "rule and kill criterion, before any test" },
  { tool: "strategy_save", arg: "trend.py", note: "saved and loaded" },
  { tool: "evaluate", note: "backtest, gauntlet and confidence in one call" },
  { tool: "conclude", note: "recorded dead, with the lesson" },
];

type Bar = { what: string; full: number; lean: number; saved: number; note?: string };
const BARS: Bar[] = [
  { what: "Tool definitions and instructions", full: 21771, lean: 10082, saved: 54, note: "84% with the 14-tool core set" },
  { what: "Guide, start page", full: 3382, lean: 773, saved: 77 },
  { what: "One strategy verdict", full: 1594, lean: 290, saved: 82, note: "evaluate in place of three calls" },
  { what: "One book verdict", full: 4206, lean: 352, saved: 92, note: "evaluate_book in place of three calls" },
  { what: "A replayed 334-call session, in all", full: 344114, lean: 202004, saved: 41 },
];
const n = (x: number) => x.toLocaleString("en-US");

export function ClaudeCode() {
  return (
    <section id="claude-code" className="scroll-mt-16 border-t border-border bg-surface">
      <div className="mx-auto w-full max-w-[84rem] px-5 py-24 sm:px-8 sm:py-32">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <p className="eyebrow" data-reveal>(For Claude Code · library 0.5.1)</p>
            <h2 className="display mt-5 max-w-[17ch] text-[clamp(2rem,4.2vw,3.25rem)] font-semibold text-fg" data-reveal>Works inside Claude Code. Spends fewer tokens.</h2>
          </div>
          <div className="max-w-[46ch]">
            <p className="text-[15.5px] leading-6 text-fg-soft" data-reveal>
              The library ships an MCP server, <code className="font-mono text-[0.92em] text-fg">edgekit-mcp</code>, with 58 tools. Claude Code, or any MCP client, can run the whole research loop on your machine: data, strategies, the audit and nine tests, books under account rules, a sealed final year, a report. It is built to say no, and it mostly does.
            </p>
            <Link href={GUIDE} data-reveal className="group mt-6 inline-flex cursor-pointer items-center gap-3 rounded-full border border-fg py-2.5 pl-5 pr-4 text-[14px] font-medium text-fg transition-colors duration-300 hover:bg-fg hover:text-bg">
              <span className="roll"><span>Set it up</span></span><span aria-hidden className="transition-transform duration-500 ease-[var(--ease-hover)] group-hover:translate-x-1 motion-reduce:transition-none">→</span>
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-x-12 gap-y-12 lg:grid-cols-[1.1fr_1fr]">
          {/* a session, as a terminal */}
          <div className="min-w-0">
          <figure data-reveal>
            <div className="overflow-hidden rounded-[6px] border border-border-strong bg-code-bg">
              <div className="flex items-center gap-2 border-b border-border px-4 py-2 text-[11px] font-medium text-muted">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-danger/60" />
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-warn/60" />
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-accent/60" />
                <span className="ml-2 font-mono">claude · edgekit</span>
              </div>
              <div className="px-4 py-4 font-mono text-[12px] leading-[1.7] sm:text-[12.5px]">
                <p className="break-words text-fg"><span className="select-none text-accent">&gt; </span>/edgekit:mission a trend strategy on BTCUSDT 4h under a 10% drawdown limit</p>
                <ul className="mt-3 space-y-1.5">
                  {STEPS.map((s) => (
                    <li key={s.tool} className="grid gap-x-3 sm:grid-cols-[15rem_1fr]">
                      <span className="text-fg"><span className="select-none text-accent">● </span>{s.tool}{s.arg && <span className="text-muted"> {s.arg}</span>}</span>
                      <span className="pl-[1.1em] text-muted sm:pl-0">{s.note}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-4 space-y-1 border-t border-border pt-3 font-sans text-[13px] leading-6">
                  <div className="grid gap-x-3 sm:grid-cols-[8.5rem_1fr]"><dt className="text-muted">Verdict</dt><dd className="text-fg"><span className="font-medium text-danger">Killed.</span> The reason is the test that failed, named.</dd></div>
                  <div className="grid gap-x-3 sm:grid-cols-[8.5rem_1fr]"><dt className="text-muted">Deciding numbers</dt><dd className="text-fg-soft">Only those the verdict rests on, each with its unit and the count of tries.</dd></div>
                  <div className="grid gap-x-3 sm:grid-cols-[8.5rem_1fr]"><dt className="text-muted">Not checked</dt><dd className="text-fg-soft">The sealed year, which stays unread for a dead idea.</dd></div>
                </dl>
              </div>
            </div>
            <figcaption className="mt-3 max-w-[70ch] text-[12px] leading-5 text-muted">
              The shape of a mission, with the real tool names. An illustration, not a recording: no results are shown because none are claimed. The last three lines are the reply format of the plugin&rsquo;s <code className="font-mono">/edgekit:terse</code> style.
            </figcaption>
          </figure>
          <div data-reveal className="mt-8 border-t border-border pt-5">
            <p className="eyebrow">In the browser playground · the Token saving setting</p>
            <dl className="mt-4 grid gap-x-10 gap-y-5 sm:grid-cols-2">
              <div><dt className="font-mono text-[clamp(1.6rem,2.6vw,2.1rem)] leading-none tracking-[-0.02em] text-accent">−23%</dt><dd className="mt-2 text-[14px] leading-6 text-fg-soft">tokens sent per session, about. An estimate from request size.</dd></div>
              <div><dt className="font-mono text-[clamp(1.6rem,2.6vw,2.1rem)] leading-none tracking-[-0.02em] text-accent">−43%</dt><dd className="mt-2 text-[14px] leading-6 text-fg-soft">full-price tokens on Claude, about, across three new conversations in a row. Simulated, not measured.</dd></div>
            </dl>
          </div>
          </div>

          {/* what the lean profile saves */}
          <div className="min-w-0" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <p className="eyebrow">What the model has to read · approximate tokens</p>
            <ul className="mt-4 border-t border-border">
              {BARS.map((b) => (
                <li key={b.what} className="border-b border-border py-3.5">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-[15px] font-medium leading-6 tracking-[-0.01em] text-fg">{b.what}</h3>
                    <span className="shrink-0 font-mono text-[15px] text-accent">−{b.saved}%</span>
                  </div>
                  <div className="mt-2 space-y-1" role="img" aria-label={b.what + ": " + n(b.full) + " tokens before, " + n(b.lean) + " after"}>
                    <div className="flex items-center gap-3">
                      <span className="h-1.5 flex-1 rounded-full bg-border-strong" />
                      <span className="w-[5.5rem] shrink-0 text-right font-mono text-[11.5px] text-muted">{n(b.full)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex-1"><span className="block h-1.5 rounded-full bg-accent" style={{ width: Math.max(2, (b.lean / b.full) * 100) + "%" }} /></span>
                      <span className="w-[5.5rem] shrink-0 text-right font-mono text-[11.5px] text-fg">{n(b.lean)}</span>
                    </div>
                  </div>
                  {b.note && <p className="mt-1.5 text-[12.5px] leading-5 text-muted">{b.note}</p>}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[14px] leading-6 text-fg-soft">
              Grey is the full output, green the lean default. Numbers in lean output equal the full values to 4 significant figures, warnings and failed tests are never dropped, and the full output is one flag away.
            </p>
          </div>
        </div>

        <p className="mt-10 max-w-[110ch] text-[12px] leading-5 text-muted" data-reveal>
          How it was measured. Library figures: <code className="font-mono">scripts/token_bench.py</code> on synthetic markets, counting characters and estimating tokens as characters divided by 4. Playground figures: <code className="font-mono">scripts/token-bench.mjs</code>, an estimate from request size; the Claude figure is simulated from the documented cache rules, not measured with a live key. Not measured anywhere: savings on the length of the model&rsquo;s own replies, and real cache hits. Your sessions will differ.
          {" "}The ideas come from the open-source <a href="https://github.com/JuliusBrussee/caveman" target="_blank" rel="noreferrer" className="wipe cursor-pointer pb-0.5 text-fg-soft">caveman</a> skill, tool-output filters such as <a href="https://github.com/rtk-ai/rtk" target="_blank" rel="noreferrer" className="wipe cursor-pointer pb-0.5 text-fg-soft">rtk</a>, and Anthropic&rsquo;s note on <a href="https://www.anthropic.com/engineering/code-execution-with-mcp" target="_blank" rel="noreferrer" className="wipe cursor-pointer pb-0.5 text-fg-soft">code execution with MCP</a>.
          {" "}<Link href={GUIDE + "#fewer-tokens"} className="wipe cursor-pointer pb-0.5 text-fg-soft">The full table</Link>
        </p>
      </div>
    </section>
  );
}
