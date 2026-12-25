import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { HeroDemo } from "@/components/home/HeroDemo";
import { Reveal } from "@/components/home/Reveal";
import { MODULES, PROBSTATS_PARTS, TUTORIAL_PARTS } from "@/lib/nav";

const GITHUB = "https://github.com/Atul-Ranjan12/edgekit";
const TESTS = 332;

const CODE = `import edgekit as ek

bars   = ek.data.load_bars("US100_M1.csv")
rth    = bars[ek.data.rth_mask(bars.index)]            # Nasdaq cash session
trades = ek.strategy.ORB(or_bars=30, target_r=2.0).backtest(rth)
stats  = ek.trade_stats(trades.r, dates=trades.date)   # PF 0.71, EV -0.21R

p = ek.validation.mcpt(trades.r.sum(), null_stat, n=1000)
print("REAL EDGE" if p < 0.01 else "rejected")         # rejected: dead after costs`;

const STEPS = [
  { t: "Describe", d: "Say the rule the way you would to a colleague. The agent pre-registers it, with what would prove it wrong, before a single number exists.", k: "Chat" },
  { t: "Watch", d: "The code appears as it is written. Then the chart replays history bar by bar: every entry, stop and exit, with the running score.", k: "Replay" },
  { t: "Break", d: "Ten tests, cheapest first. Look-ahead, costs, shuffled markets, random entries with the same exits. One failure kills it.", k: "Gauntlet" },
  { t: "Seal", d: "The most recent year is hidden from you, the agent and every test. You may open it once, at the end.", k: "Sealed year" },
  { t: "Record", d: "Every version, run, trade and verdict is kept in your browser. Dead ideas are filed as carefully as live ones.", k: "Notebook" },
];
const PANELS = [
  ["Chat", "Talk to Claude, GPT, Gemini or a local model with your own key. It writes, edits and tests in front of you."],
  ["Chart", "Candles, volume, indicators, trade lines with stops, and a card for any trade you click."],
  ["Code", "One Python file, one class. Edit it yourself, or let the agent. Every tested version is pinned."],
  ["Trades", "Each trade with entry, exit, reason, cost and how far it went for and against."],
  ["Monte Carlo", "Two thousand futures from the same trades: range of outcomes, drawdowns, target before limit."],
  ["Parameters", "Sliders that rewrite the code, and sweeps that show a plateau or a lucky spike. Every try is counted."],
];
const FACTS = ["10 validation gates", "Sealed final year", "Every trial counted", "Look-ahead audit on every run", "Bar-by-bar replay", "Monte Carlo", "Parameter sweeps",
  "9 model providers", `${TESTS} library tests`, "No account", "Open source"];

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

      {/* hero: the product is the picture */}
      <section className={`${wrap} pb-16 pt-14 sm:pt-20`}>
        <p className="eyebrow soft-in">(Open source · runs in your browser)</p>
        <h1 className="display mt-5 max-w-[15ch] text-[clamp(2.75rem,8.4vw,7.25rem)] font-semibold text-fg">
          <span className="line-mask"><span style={{ "--i": 0 } as React.CSSProperties}>Describe a strategy.</span></span>
          <span className="line-mask"><span style={{ "--i": 1 } as React.CSSProperties}>Watch it trade.</span></span>
          <span className="line-mask"><span style={{ "--i": 2 } as React.CSSProperties} className="font-serif-accent text-accent">Then try to kill it.</span></span>
        </h1>
        <div className="mt-8 grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <p className="soft-in max-w-[52ch] text-[17px] leading-7 text-fg-soft" style={{ "--i": 3 } as React.CSSProperties}>
            edgekit is a research toolkit for systematic trading, and a playground that runs it in your browser. Tell it an idea in plain words. It writes the code,
            trades it through years of real prices, and runs ten tests built to prove it wrong.
          </p>
          <div className="soft-in flex flex-wrap items-center gap-x-6 gap-y-3" style={{ "--i": 4 } as React.CSSProperties}>
            <Link href="/playground" className="group inline-flex items-center gap-3 rounded-full bg-fg py-3 pl-6 pr-5 text-[15px] font-medium text-bg transition-transform duration-300 active:scale-[0.97]">
              <span className="roll"><span>Open the playground</span></span><Arrow />
            </Link>
            <Link href="/docs" className="wipe pb-0.5 text-[15px] text-fg">Read the docs</Link>
          </div>
        </div>
        <div className="soft-in mt-12" style={{ "--i": 5 } as React.CSSProperties}>
          <HeroDemo />
          <p className="eyebrow mt-3">(A simplified recording. The numbers are from a real run of this rule.)</p>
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
          <p className="display mt-6 max-w-[22ch] text-[clamp(2rem,5vw,4.25rem)] font-medium" data-reveal>
            A good backtest is where doubt <span className="font-serif-accent text-accent">starts.</span>
          </p>
          <div className="mt-12 grid gap-8 text-[17px] leading-7 text-fg-soft md:grid-cols-3">
            <p data-reveal style={{ "--i": 0 } as React.CSSProperties}>Most edges are one of three things: the market drifting up, a peek at tomorrow&apos;s price, or noise that was tuned until it looked like skill.</p>
            <p data-reveal style={{ "--i": 1 } as React.CSSProperties}>A language model makes this worse. It can try a hundred variations in an hour and will happily report the one that worked.</p>
            <p data-reveal style={{ "--i": 2 } as React.CSSProperties}>So the playground counts every variation, hides the last year, and makes the idea beat a twin that enters at random. What survives is worth your time.</p>
          </div>
        </div>
      </section>

      {/* how it goes */}
      <section className={`${wrap} py-24 sm:py-32`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="display max-w-[14ch] text-[clamp(2rem,4.6vw,3.75rem)] font-semibold text-fg" data-reveal>From a sentence to a verdict.</h2>
          <p className="eyebrow" data-reveal>(Five steps, in order)</p>
        </div>
        <ol className="mt-12 border-t border-border">
          {STEPS.map((s, i) => (
            <li key={s.t} data-reveal className="group grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 gap-y-2 border-b border-border py-6 transition-colors duration-500 hover:bg-surface sm:grid-cols-[4rem_14rem_1fr_auto] sm:px-3 sm:py-7">
              <span className="font-mono text-[12px] text-muted">({String(i + 1).padStart(2, "0")})</span>
              <h3 className="text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium leading-none tracking-[-0.03em] text-fg transition-transform duration-500 ease-[var(--ease-hover)] group-hover:translate-x-1.5">{s.t}</h3>
              <p className="col-start-2 max-w-[58ch] text-[15.5px] leading-6 text-fg-soft sm:col-start-3">{s.d}</p>
              <span className="eyebrow col-start-2 sm:col-start-4">[ {s.k} ]</span>
            </li>
          ))}
        </ol>
      </section>

      {/* the workspace */}
      <section className="border-y border-border bg-surface">
        <div className={`${wrap} grid gap-x-16 gap-y-10 py-24 lg:grid-cols-[1fr_1.4fr]`}>
          <div>
            <p className="eyebrow" data-reveal>(The workspace)</p>
            <h2 className="display mt-5 max-w-[12ch] text-[clamp(2rem,4.2vw,3.25rem)] font-semibold text-fg" data-reveal>Nine panels. Arrange them your way.</h2>
            <p className="mt-6 max-w-[44ch] text-[15.5px] leading-6 text-fg-soft" data-reveal>Drag a tab to another corner, resize any edge, fill the screen with one panel, close what you do not need. The layout is remembered.</p>
            <Link href="/playground" data-reveal className="group mt-8 inline-flex items-center gap-3 rounded-full border border-fg py-2.5 pl-5 pr-4 text-[14px] font-medium text-fg transition-colors duration-300 hover:bg-fg hover:text-bg">
              <span className="roll"><span>Try it now</span></span><Arrow />
            </Link>
          </div>
          <dl className="grid gap-x-10 sm:grid-cols-2">
            {PANELS.map(([k, d], i) => (
              <div key={k} data-reveal style={{ "--i": i % 2 } as React.CSSProperties} className="border-t border-border py-5">
                <dt className="flex items-baseline gap-3 text-[17px] font-medium tracking-[-0.01em] text-fg"><span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</span>{k}</dt>
                <dd className="mt-2 pl-[1.9rem] text-[14.5px] leading-6 text-muted">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* the library underneath */}
      <section className={`${wrap} py-24 sm:py-32`}>
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="eyebrow" data-reveal>(The library)</p>
            <h2 className="display mt-5 max-w-[13ch] text-[clamp(2rem,4.2vw,3.25rem)] font-semibold text-fg" data-reveal>The same engine, in <span className="font-serif-accent">your</span> Python.</h2>
            <p className="mt-6 max-w-[46ch] text-[15.5px] leading-6 text-fg-soft" data-reveal>
              The playground is the edgekit library running in a sandbox. Install it and you get the rest: data loading, sizing, prop-firm simulation, reports and export to a live bot.
              {" "}{MODULES.length} modules, {TESTS} tests, numpy and pandas at the core.
            </p>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[15px]" data-reveal>
              <Link href="/docs/quickstart" className="wipe pb-0.5 text-fg">Quickstart</Link>
              <Link href="/docs/concepts/gauntlet" className="wipe pb-0.5 text-fg">The gauntlet</Link>
              <Link href="/docs/api" className="wipe pb-0.5 text-fg">API reference</Link>
              <a href={GITHUB} target="_blank" rel="noreferrer" className="wipe pb-0.5 text-fg">GitHub ↗</a>
            </div>
          </div>
          <div data-reveal><CodeBlock code={CODE} filename="orb_gauntlet.py" /></div>
        </div>
        <ul className="mt-16 grid border-t border-border sm:grid-cols-2 lg:grid-cols-3" data-reveal>
          {MODULES.map((m) => (
            <li key={m.slug} className="border-b border-border">
              <Link href={`/docs/api/${m.slug}`} className="group flex items-baseline gap-3 py-3 pr-4 transition-colors hover:text-accent">
                <code className="w-28 shrink-0 font-mono text-[12.5px] text-fg group-hover:text-accent">{m.title}</code>
                <span className="min-w-0 truncate text-[13.5px] text-muted">{m.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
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
              Bring an idea.<br />Leave knowing<br /><span className="font-serif-accent text-accent">if it is real</span> <span aria-hidden className="inline-block transition-transform duration-700 ease-[var(--ease-hover)] group-hover:translate-x-4">→</span>
            </p>
          </Link>
          <footer className="mt-28 grid gap-10 border-t border-border pt-8 text-[14px] sm:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div><p className="text-[22px] font-semibold tracking-[-0.03em]">edgekit</p><p className="eyebrow mt-3 max-w-[28ch] normal-case tracking-normal">『Assume every edge is fake until proven otherwise.』</p></div>
            {[
              ["Product", [["Playground", "/playground"], ["Playground guide", "/docs/guides/playground"], ["Quickstart", "/docs/quickstart"]]],
              ["Reference", [["Docs", "/docs"], ["API", "/docs/api"], ["The gauntlet", "/docs/concepts/gauntlet"], ["Gallery", "/docs/gallery"]]],
              ["Learn", [["Tutorials", "/tutorials"], ["Prob & Stats", "/probstats"], ["GitHub ↗", GITHUB]]],
            ].map(([h, links]) => (
              <div key={h as string}><p className="eyebrow">{h as string}</p>
                <ul className="mt-3 space-y-2">{(links as string[][]).map(([l, href]) => <li key={l}><Link href={href} className="wipe pb-0.5 text-fg-soft hover:text-fg">{l}</Link></li>)}</ul></div>
            ))}
          </footer>
          <p className="eyebrow mt-12">Research software. Not investment advice. Backtests are not promises.</p>
        </div>
      </section>
    </div>
  );
}
