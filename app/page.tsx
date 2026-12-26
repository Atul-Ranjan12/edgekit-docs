import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { HeroVideo } from "@/components/home/HeroVideo";
import { Reveal } from "@/components/home/Reveal";
import { Showcase, type Show } from "@/components/home/Showcase";
import { CommunityTeaser } from "@/components/home/CommunityTeaser";
import { FreeData } from "@/components/home/FreeData";
import { Walkthrough } from "@/components/home/Walkthrough";
import { ClaudeCode } from "@/components/home/ClaudeCode";
import { MODULES, PROBSTATS_PARTS, TUTORIAL_PARTS } from "@/lib/nav";

const GITHUB = "https://github.com/Atul-Ranjan12/edgekit";
const TESTS = 438;

const CODE = `import edgekit as ek

bars   = ek.data.load_bars("US100_M1.csv")
rth    = bars[ek.data.rth_mask(bars.index)]            # Nasdaq cash session
trades = ek.strategy.ORB(or_bars=30, target_r=2.0).backtest(rth)
stats  = ek.trade_stats(trades.r, dates=trades.date)   # PF 0.71, EV -0.21R

p = ek.validation.mcpt(trades.r.sum(), null_stat, n=1000)
print("REAL EDGE" if p < 0.01 else "rejected")         # rejected: dead after costs`;

const STEPS: Show[] = [
  { t: "Describe", d: "Say it the way you would to another trader: “buy the pullback in an uptrend, sell at the old high”. The AI turns it into exact rules and shows you every assumption it made.", k: "Chat", img: "workspace", alt: "The playground: a price chart with trades on the left, the chat with the AI on the right, results underneath" },
  { t: "Research", d: "See who has tested it before you. The AI searches published papers and the web, reads the sources and brings back a short brief with every link, plus the ideas worth testing.", k: "Research", img: "research", alt: "The research panel, with a question box and example questions" },
  { t: "Watch", d: "The chart replays years of real prices bar by bar, taking your trades as it goes: every entry, stop and exit, with the running score.", k: "Replay", img: "chart", alt: "Eight years of Bitcoin candles with every trade marked, and the running result under the chart" },
  { t: "Test", d: "Ten checks that separate a real edge from a lucky stretch: higher fees, different years, other coins, random entries. You get a straight answer in plain words.", k: "Gauntlet", img: "gauntlet", alt: "The gauntlet: a verdict in plain words, then each check with its result and a small chart" },
  { t: "Size it", d: "Put the trades through an account like yours: a $100,000 balance, a 10% drawdown limit, a daily loss limit. See the chance of breaking your rules, and the position size that keeps you inside them.", k: "Account sim", img: "sim", alt: "The account simulator: balance, risk per trade and loss limits, with the account balance drawn over time" },
  { t: "Trade it", d: "Leave with a plan you can follow by hand and a report you can keep: when to enter, where the stop goes, how big to trade, and how bad the worst losing streak was.", k: "Trade plan", img: "plan", alt: "The trade plan: the verdict, what to expect, and a position-size calculator" },
];
const PANELS: Show[] = [
  { t: "Chat and chart, side by side", d: "Describe the idea and ask anything about the result. It works with your own keys from Claude, OpenAI, Google and others: one model for the thinking, a faster one for the reading.", k: "Workspace", img: "workspace", alt: "The whole workspace: chart, chat and results in one window" },
  { t: "Chart", d: "Your trades on real candles, with stops, indicators and a card for any trade you click. Replay it bar by bar at any speed.", img: "chart", alt: "The chart filling the window, with trades, volume and the result curve" },
  { t: "Results in money", d: "What it made on your account size, the worst drop, the longest losing streak, and whether the code peeked at the future.", k: "Results", img: "results", alt: "Results: a summary in dollars, six headline numbers and the result over time" },
  { t: "Every trade", d: "Entry, exit, why it closed, and how far it went for and against you. Click one to see it on the chart.", k: "Trades", img: "trades", alt: "A table of every trade with entry, exit, reason and result" },
  { t: "The ten checks", d: "Higher fees, other years, other markets, random entries, and how many versions you tried. Each one graded and explained.", k: "Gauntlet", img: "gauntlet", alt: "The list of checks, each with a pass, warning or fail" },
  { t: "Account simulator", d: "Your balance, your risk per trade, your drawdown and daily limits. What would have happened, and how often it breaks.", k: "Account sim", img: "sim", alt: "The account simulator with its settings and the balance curve" },
  { t: "What could come next", d: "Thousands of reshuffled futures drawn from the same trades: the middle path, the bad ones, and the chance of hitting your loss limit before your target.", k: "Monte Carlo", img: "montecarlo", alt: "A fan of possible outcomes, with the median and the range around it" },
  { t: "Trade plan", d: "The rules in plain sentences, a position-size calculator, and what to expect month to month.", img: "plan", alt: "The trade plan with expectations and a position-size calculator" },
  { t: "Research", d: "Everything the AI has read for you in one place: briefs, findings and source links, ready to turn into a test.", img: "research", alt: "The research panel" },
  { t: "The code, if you want it", d: "The strategy is ordinary Python you can read and edit, with every version kept. You never have to open it.", k: "Code", img: "code", alt: "The strategy's Python code with a file list and versions" },
];
const FAQ = [
  ["Do I need to code?", "No. You describe the strategy and the AI writes the code. You can read and edit it if you want to."],
  ["What does it cost?", "edgekit is free and open source. The AI chat runs on your own API key, which you get from Anthropic, OpenAI or Google and pay them for by use. A ChatGPT or Claude chat subscription does not include a key. Google has a free tier."],
  ["Which markets?", "Twenty major crypto pairs with no key at all, from 1-minute to daily bars. Stocks, ETFs, forex and gold through a free Twelve Data key that stays in your browser. Anything else as a file of your own: bars, trades or an order book recording."],
  ["Does it really run on my computer?", "Yes. The backtests, the ten checks, the simulations and the charts are all computed in your browser, on your processor. The site only hands over the page and the open-source library; there is no edgekit server doing the work, and no account is needed. Once the page and a market have loaded, you can switch the network off and keep testing."],
  ["Is there order flow?", "Yes, free. Crypto bars carry buy and sell volume, so delta and CVD are on the chart and usable in strategies for the whole history. The Order flow panel shows the live order book, tape, footprint and depth heatmap, streamed from Binance's public feed straight to your browser. The library can download months of trade-by-trade history to your disk."],
  ["Where does my strategy go?", "Nowhere, unless you send it. It runs in your browser and is stored there. Your chat goes to the AI provider you chose, and research sends search terms to public indexes. The Privacy tab lists every service the page talks to, with a switch beside each. Two things are optional and need a free account: sharing a report to the community, which makes that report public, and a backup of your lab, which is off until you switch it on and never includes your API keys."],
  ["Is there a community?", "Yes. A public feed where traders and quants post analysis, charts and reports straight from the playground. Anyone can read it. A free account, just a username and a password, lets you post, comment, follow people and tag them."],
  ["Does it do machine learning?", "Yes, in your browser, and nothing is uploaded. A model can learn to skip a strategy's weakest entries, or trade on its own. It is then judged against the right control: the same number of trades removed at random. Most of the time the honest answer is that the model adds nothing, and the playground says so."],
  ["Can I use more than one AI?", "Yes. Add a key for each provider you like, then pick a main model for the thinking and a fast, cheap one for reading sources and quick questions."],
  ["Can I use it from Claude Code?", "Yes. The library ships an MCP server, edgekit-mcp, with 58 tools, so Claude Code or any MCP client can run the whole research loop on your own machine. Everything stays on disk in a workspace folder and every call is logged. Its output is lean by default, so a session costs fewer tokens; the docs guide has the measured table and its caveats."],
  ["Will it tell me what to trade?", "No. It tests your rules and tells you what the history says. It is not investment advice, and a backtest is never a promise."],
];
const FACTS = ["No coding", "Results in dollars", "Crypto, stocks and forex", "Research with sources", "Bar-by-bar replay", "10 honesty checks", "A year of prices held back", "$100k account simulator",
  "Position sizing", "Machine learning with a control", "Live order book and tape", "Delta and CVD", "Reports you can keep", "Several AIs at once", "Works in Claude Code", "Token saving", "Memory you can edit", "Runs 100% on your machine", "No account needed", "A community to share results", "Free and open source"];

function Shot({ id, label }: { id: string; label: string }) {
  return (
    <figure className="overflow-hidden rounded-[6px] border border-border bg-surface">
      <div className="bg-white p-2 dark:bg-[#0d1117]">
        <img src={`/charts/${id}.light.png`} alt={label} loading="lazy" className="block h-auto w-full dark:hidden" />
        <img src={`/charts/${id}.dark.png`} alt={label} loading="lazy" className="hidden h-auto w-full dark:block" />
      </div>
      <figcaption className="eyebrow border-t border-border px-3 py-2">{label}</figcaption>
    </figure>
  );
}
const Arrow = () => <span aria-hidden className="transition-transform duration-500 ease-[var(--ease-hover)] group-hover:translate-x-1">→</span>;
const wrap = "mx-auto w-full max-w-[84rem] px-5 sm:px-8";

export default function Home() {
  return (
    <div className="overflow-x-clip">
      <Reveal />

      {/* hero: the recording is the main thing, the words are short */}
      <section className={`${wrap} pb-14 pt-8 sm:pt-12`}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div>
            <p className="eyebrow soft-in">(For traders · free · runs on your own computer)</p>
            <h1 className="display mt-3 text-[clamp(1.75rem,3.6vw,3rem)] font-semibold text-fg">
              <span className="line-mask"><span style={{ "--i": 0 } as React.CSSProperties}>Describe your strategy. Watch it trade. <span className="text-accent">Then trade it.</span></span></span>
            </h1>
            <p className="soft-in mt-3 max-w-[68ch] text-[15.5px] leading-6 text-fg-soft" style={{ "--i": 1 } as React.CSSProperties}>
              Type a trading idea in plain words. edgekit turns it into exact rules, replays it on years of real prices and tells you honestly whether it would have made money. Or practise it by hand, bar by bar. All of it runs locally, in your browser: your strategies, data and results stay on your computer unless you choose to share a post or back up your account.
            </p>
          </div>
          <div className="soft-in flex flex-wrap items-center gap-x-6 gap-y-3" style={{ "--i": 2 } as React.CSSProperties}>
            <Link href="/playground" className="group inline-flex items-center gap-3 rounded-full bg-fg py-3 pl-6 pr-5 text-[15px] font-medium text-bg transition-transform duration-300 active:scale-[0.97]">
              <span className="roll"><span>Test my strategy</span></span><Arrow />
            </Link>
            <a href="#how" className="wipe pb-0.5 text-[15px] text-fg">How it works</a>
            <Link href="/whitepaper" className="wipe pb-0.5 text-[15px] text-fg">Read the white paper</Link>
          </div>
        </div>
        <div className="soft-in mt-8" style={{ "--i": 3 } as React.CSSProperties}>
          <HeroVideo />
          <p className="eyebrow mt-3">(A recording of the playground itself. The AI&rsquo;s replies were scripted for the recording; the code, trades and tests ran for real.)</p>
        </div>
      </section>

      {/* facts, as a slow ticker */}
      <div className="border-y border-border py-3.5" aria-label="At a glance">
        <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <ul className="marquee flex shrink-0 items-center font-mono text-[12px] uppercase tracking-[0.08em] text-fg-soft">
            {[...FACTS, ...FACTS].map((f, i) => <li key={i} aria-hidden={i >= FACTS.length} className="flex items-center whitespace-nowrap"><span className="px-6">{f}</span><span className="text-accent">/</span></li>)}
          </ul>
        </div>
      </div>

      {/* the belief, on ink */}
      <section className="ink grain relative">
        <div className={`${wrap} relative z-10 py-24 sm:py-36`}>
          <p className="eyebrow" data-reveal>(Why it exists)</p>
          <p className="display mt-6 max-w-[20ch] text-[clamp(2rem,5vw,4.25rem)] font-medium" data-reveal>
            Every strategy works <span className="text-accent">in your head.</span>
          </p>
          <div className="mt-12 grid gap-8 text-[17px] leading-7 text-fg-soft md:grid-cols-3">
            <p data-reveal style={{ "--i": 0 } as React.CSSProperties}>You remember the pullbacks that bounced. You forget the ones that kept falling, the fees, and the six losses in a row that would have made you quit.</p>
            <p data-reveal style={{ "--i": 1 } as React.CSSProperties}>The honest way to find out is to write the rule down exactly and run it on every bar of the last few years. That used to take a programmer.</p>
            <p data-reveal style={{ "--i": 2 } as React.CSSProperties}>Now it takes a sentence. And because one good backtest proves little, edgekit also checks whether the result is skill or luck before you trust it.</p>
          </div>
        </div>
      </section>

      {/* how it goes */}
      <section id="how" className={`${wrap} scroll-mt-16 py-24 sm:py-32`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="display max-w-[14ch] text-[clamp(2rem,4.6vw,3.75rem)] font-semibold text-fg" data-reveal>From an idea to a plan.</h2>
          <p className="eyebrow" data-reveal>(Six steps, in order)</p>
        </div>
        <div className="mt-12" data-reveal><Showcase variant="steps" items={STEPS} /></div>
      </section>

      {/* the workspace */}
      <section className="border-y border-border bg-surface">
        <div className={`${wrap} py-24`}>
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div>
              <p className="eyebrow" data-reveal>(The workspace)</p>
              <h2 className="display mt-5 max-w-[14ch] text-[clamp(2rem,4.2vw,3.25rem)] font-semibold text-fg" data-reveal>Everything on one screen.</h2>
            </div>
            <div className="max-w-[46ch]">
              <p className="text-[15.5px] leading-6 text-fg-soft" data-reveal>Chat on one side, your trades on the chart on the other. Drag panels around, resize them, or fill the screen with one. It remembers how you left it. These are real screens from the playground, not mock-ups.</p>
              <Link href="/playground" data-reveal className="group mt-6 inline-flex items-center gap-3 rounded-full border border-fg py-2.5 pl-5 pr-4 text-[14px] font-medium text-fg transition-colors duration-300 hover:bg-fg hover:text-bg">
                <span className="roll"><span>Try it now</span></span><Arrow />
              </Link>
            </div>
          </div>
          <div className="mt-12" data-reveal><Showcase variant="panels" items={PANELS} /></div>
        </div>
      </section>

      <Walkthrough />

      <div className="border-t border-border"><FreeData /></div>

      <div className="border-t border-border"><CommunityTeaser /></div>

      {/* the library underneath */}
      <div className="border-t border-border">
      <section className={`${wrap} py-24 sm:py-32`}>
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="eyebrow" data-reveal>(For coders)</p>
            <h2 className="display mt-5 max-w-[13ch] text-[clamp(2rem,4.2vw,3.25rem)] font-semibold text-fg" data-reveal>The same engine, in your Python.</h2>
            <p className="mt-6 max-w-[46ch] text-[15.5px] leading-6 text-fg-soft" data-reveal>
              The playground is the edgekit library running in a sandbox. Install it and you get the rest: data loading, sizing, prop-firm simulation, reports and export to a live bot.
              {" "}{MODULES.length} modules, {TESTS} tests, numpy and pandas at the core.
            </p>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[15px]" data-reveal>
              <Link href="/docs/quickstart" className="wipe pb-0.5 text-fg">Quickstart</Link>
              <Link href="/docs/concepts/gauntlet" className="wipe pb-0.5 text-fg">The gauntlet</Link>
              <Link href="/whitepaper" className="wipe pb-0.5 text-fg">White paper</Link>
              <Link href="/docs/api" className="wipe pb-0.5 text-fg">API reference</Link>
              <a href={GITHUB} target="_blank" rel="noreferrer" className="wipe pb-0.5 text-fg">GitHub ↗</a>
            </div>
          </div>
          <div data-reveal><CodeBlock code={CODE} filename="orb_gauntlet.py" /></div>
        </div>
        <ul className="mt-16 grid border-t border-border sm:grid-cols-2 lg:grid-cols-3" data-reveal>
          {MODULES.map((m) => (
            <li key={m.slug} className="min-w-0 border-b border-border">
              <Link href={`/docs/api/${m.slug}`} className="group flex items-baseline gap-3 py-3 pr-4 transition-colors hover:text-accent">
                <code className="w-28 shrink-0 font-mono text-[12.5px] text-fg group-hover:text-accent">{m.title}</code>
                <span className="min-w-0 truncate text-[13.5px] text-muted">{m.blurb}</span>
              </Link>
            </li>
          ))}
          {/* empty cells finish the last row, so its rule runs the full width */}
          {MODULES.length % 3 !== 0 && Array.from({ length: 3 - (MODULES.length % 3) }, (_, i) => <li key={"fill" + i} aria-hidden className="hidden border-b border-border lg:block" />)}
          {MODULES.length % 2 !== 0 && <li aria-hidden className="hidden border-b border-border sm:block lg:hidden" />}
        </ul>
      </section>
      </div>

      <ClaudeCode />

      {/* questions a trader asks first */}
      <section className="border-t border-border">
        <div className={`${wrap} grid gap-x-16 gap-y-8 py-24 lg:grid-cols-[1fr_1.6fr]`}>
          <div><p className="eyebrow" data-reveal>(Before you start)</p><h2 className="display mt-5 max-w-[10ch] text-[clamp(2rem,4.2vw,3.25rem)] font-semibold text-fg" data-reveal>Fair questions.</h2></div>
          <dl className="border-t border-border">
            {FAQ.map(([q, a]) => (
              <div key={q} data-reveal className="grid gap-x-8 gap-y-1.5 border-b border-border py-5 sm:grid-cols-[14rem_1fr]">
                <dt className="text-[17px] font-medium tracking-[-0.01em] text-fg">{q}</dt><dd className="text-[15px] leading-6 text-fg-soft">{a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* learn */}
      <section className="border-t border-border">
        <div className={`${wrap} py-24`}>
          <p className="eyebrow" data-reveal>(Learn)</p>
          <div className="mt-6 border-t border-border">
            {[
              { href: "/tutorials", n: TUTORIAL_PARTS.reduce((a, p) => a + p.chapters.length, 0), t: "Algorithmic trading, end to end", d: "From what a market is to shipping a strategy, with the maths that decides whether an edge is real." },
              { href: "/probstats", n: PROBSTATS_PARTS.reduce((a, p) => a + p.chapters.length, 0), t: "Probability and statistics for quants", d: "Definitions, proofs, worked examples and the classic problems, from combinatorics to martingales." },
            ].map((c) => (
              <Link key={c.href} href={c.href} data-reveal className="group grid items-baseline gap-x-8 gap-y-2 border-b border-border py-8 transition-colors duration-500 hover:bg-surface sm:grid-cols-[7rem_1fr_auto] sm:px-3">
                <span className="display text-[clamp(2.5rem,5vw,4rem)] font-medium text-fg">{c.n}</span>
                <span><span className="block text-[clamp(1.25rem,2.2vw,1.75rem)] font-medium tracking-[-0.02em] text-fg">{c.t}</span><span className="mt-1.5 block max-w-[60ch] text-[15px] leading-6 text-muted">{c.d}</span></span>
                <span className="eyebrow flex items-center gap-2">chapters <Arrow /></span>
              </Link>
            ))}
          </div>
          <div className="mt-16 grid items-start gap-4 md:grid-cols-3" data-reveal>
            <Shot id="equity_with_drawdown" label="equity_with_drawdown" /><Shot id="permutation_hist" label="permutation_hist" /><Shot id="monthly_heatmap" label="monthly_heatmap" />
          </div>
          <p className="mt-4 text-[14px] text-muted" data-reveal>Charts from the library&apos;s report module. <Link href="/docs/gallery" className="wipe pb-0.5 text-fg">See the gallery</Link></p>
        </div>
      </section>

      {/* the ask, then the footer as a destination */}
      <section className="ink grain relative">
        <div className={`${wrap} relative z-10 pb-10 pt-28 sm:pt-40`}>
          <Link href="/playground" className="group block" data-reveal>
            <p className="eyebrow">(Start)</p>
            <p className="display mt-6 text-[clamp(2.75rem,9vw,8.5rem)] font-semibold">
              Bring your idea.<br />Leave with<br /><span className="text-accent">a plan</span> <span aria-hidden className="inline-block transition-transform duration-700 ease-[var(--ease-hover)] group-hover:translate-x-4">→</span>
            </p>
          </Link>
          <footer className="mt-28 grid gap-10 border-t border-border pt-8 text-[14px] sm:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div><p className="text-[22px] font-semibold tracking-[-0.03em]">edgekit</p><p className="eyebrow mt-3 max-w-[28ch] normal-case tracking-normal">『Assume every edge is fake until proven otherwise.』</p></div>
            {[
              ["Product", [["Playground", "/playground"], ["Community", "/community"], ["Playground guide", "/docs/guides/playground"], ["Claude Code guide", "/docs/guides/claude-code"], ["Quickstart", "/docs/quickstart"]]],
              ["Reference", [["Docs", "/docs"], ["API", "/docs/api"], ["The gauntlet", "/docs/concepts/gauntlet"], ["White paper", "/whitepaper"], ["Gallery", "/docs/gallery"]]],
              ["Learn", [["Tutorials", "/tutorials"], ["Prob & Stats", "/probstats"], ["GitHub ↗", GITHUB]]],
            ].map(([h, links]) => (
              <div key={h as string}><p className="eyebrow">{h as string}</p>
                <ul className="mt-3 space-y-2">{(links as string[][]).map(([l, href]) => <li key={l}><Link href={href} className="wipe pb-0.5 text-fg-soft hover:text-fg">{l}</Link></li>)}</ul></div>
            ))}
          </footer>
          <p className="eyebrow mt-12">edgekit tests trading rules. It is not investment advice, and a backtest is not a promise. Trading can lose money.</p>
        </div>
      </section>
    </div>
  );
}
