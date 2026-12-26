import Link from "next/link";

// Everything listed here is checked against the code: lib/playground/data.ts (Binance bars, Twelve Data),
// lib/playground/flow.ts (live book and tape), lib/playground/importer.ts (files) and edgekit.orderflow (downloads).
type Row = { tag: string; name: string; what: React.ReactNode; limit: string };
const ROWS: Row[] = [
  { tag: "No key", name: "Crypto price history",
    what: "Twenty major pairs in the menu, and any other Binance spot pair by its name. Bars from 1 minute to 1 day.",
    limit: "Up to 150,000 bars at a time. That is about 100 days of 1-minute bars, 4 years of 15-minute bars, and the full history on 1-hour bars and longer." },
  { tag: "No key", name: "Buy and sell volume in every bar",
    what: "Each crypto bar also says how much of its volume was bought at the ask and how many trades it held. Delta and CVD are on the chart and usable in a strategy, for the whole history.",
    limit: "One figure a bar, not every trade. Spot markets." },
  { tag: "No key", name: "Live order book and tape",
    what: "The order book, trades as they happen, a footprint, the depth curve and a heatmap of resting orders, for any pair listed on Binance.",
    limit: "Live only. It starts when you open the panel and nothing is kept, so it cannot be backtested." },
  { tag: "Free key", name: "Stocks, ETFs, forex and gold",
    what: "Through Twelve Data, with a free key you create yourself and paste in once. Bars from 15 minutes to 1 day.",
    limit: "Their free plan allows 8 requests a minute, and how far back it goes is theirs to decide. No order flow." },
  { tag: "Your file", name: "Your own price files",
    what: "Exports from MetaTrader, cTrader, TradingView, NinjaTrader, Yahoo, Dukascopy, Stooq, Kraken and Binance, as CSV or text, zipped or not. Bars as they are, or trades and ticks built into bars.",
    limit: "Up to 300,000 bars a market. Read in your browser, never uploaded." },
  { tag: "Your file", name: "Your own order flow and order book",
    what: "Trades that say who was buying give delta and CVD. A recording of the order book (snapshots, or best bid and ask) gives spread, imbalance and depth as columns a strategy can read.",
    limit: "Nobody publishes past order books for free. These columns exist only for the dates in a file you recorded or bought." },
  { tag: "Needs Python", name: "Months of trade-by-trade history",
    what: <>The open-source library&rsquo;s <code className="font-mono text-[0.92em] text-fg">edgekit-orderflow</code> command downloads Binance&rsquo;s published trade files to your disk and packs them into bars with order flow. The result loads into the playground like any other file.</>,
    limit: "Runs on your computer, not in the browser. A single day of trades is tens of megabytes before it is packed." },
];

export function FreeData() {
  return (
    <section id="data" className="scroll-mt-16 border-t border-border">
      <div className="mx-auto w-full max-w-[84rem] px-5 py-24 sm:px-8 sm:py-32">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <p className="eyebrow" data-reveal>(Data · free)</p>
            <h2 className="display mt-5 max-w-[15ch] text-[clamp(2rem,4.2vw,3.25rem)] font-semibold text-fg" data-reveal>Free data, ready to test on.</h2>
          </div>
          <div className="max-w-[46ch]">
            <p className="text-[15.5px] leading-6 text-fg-soft" data-reveal>Open the playground and there is already a market on the chart. This is everything you can test on today, what each source gives, and where it stops.</p>
            <Link href="/playground" data-reveal className="group mt-6 inline-flex cursor-pointer items-center gap-3 rounded-full border border-fg py-2.5 pl-5 pr-4 text-[14px] font-medium text-fg transition-colors duration-300 hover:bg-fg hover:text-bg">
              <span className="roll"><span>Open a market</span></span><span aria-hidden className="transition-transform duration-500 ease-[var(--ease-hover)] group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </div>

        <ul className="mt-12 border-t border-border">
          {ROWS.map((r, i) => (
            <li key={r.name} data-reveal style={{ "--i": i % 4 } as React.CSSProperties} className="grid gap-x-10 gap-y-2 border-b border-border py-6 md:grid-cols-[15rem_1fr] lg:grid-cols-[17rem_1.15fr_1fr]">
              <div>
                <span className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.08em] ${r.tag === "No key" ? "border-accent/50 text-accent" : "border-border-strong text-fg-soft"}`}>{r.tag}</span>
                <h3 className="mt-2.5 text-[17px] font-medium leading-6 tracking-[-0.01em] text-fg">{r.name}</h3>
              </div>
              <p className="text-[15px] leading-6 text-fg-soft">{r.what}</p>
              <p className="text-[14px] leading-6 text-muted md:col-start-2 lg:col-start-3"><span className="eyebrow mr-2">Limit</span>{r.limit}</p>
            </li>
          ))}
        </ul>

        <p className="mt-6 max-w-[110ch] text-[12px] leading-5 text-muted" data-reveal>
          Where it comes from. Crypto bars, buy volume, trade counts, the live order book and the tape: Binance&rsquo;s public market-data service (data-api.binance.vision and its live stream), which needs no key. Trade history files: data.binance.vision, downloaded by you with the library. Stocks, ETFs, forex and gold: Twelve Data, with your own key.
          {" "}All of it travels from the provider straight to your browser. edgekit has no server in between and keeps no copy. Your own files are read on your computer and are not sent anywhere. Free data can have gaps and mistakes, and the playground shows how many bars are missing.
          {" "}<Link href="/docs/guides/playground#your-own-files" className="wipe cursor-pointer pb-0.5 text-fg-soft">How files are read</Link>
        </p>
      </div>
    </section>
  );
}
