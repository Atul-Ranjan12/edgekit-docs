<p align="center">
  <a href="https://www.edgekit.pro">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/readme/logo-dark.svg">
      <img src=".github/readme/logo-light.svg" alt="edgekit" width="190">
    </picture>
  </a>
</p>

<p align="center">
  The edgekit website and browser playground: describe a trading strategy, watch it trade on years of real prices,<br>
  and find out honestly whether the result holds up. It runs on your own computer, in the browser.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-Apache--2.0-0a7039" alt="Licence: Apache 2.0"></a>
  <img src="https://img.shields.io/badge/Next.js-16-0a7039" alt="Next.js 16">
  <img src="https://img.shields.io/badge/node-20%2B-0a7039" alt="Node 20 or newer">
  <img src="https://img.shields.io/badge/import%20checks-993%20passing-0a7039" alt="993 import checks passing">
  <a href="https://www.edgekit.pro"><img src="https://img.shields.io/badge/live-edgekit.pro-0a7039" alt="Live at edgekit.pro"></a>
</p>

<p align="center">
  <a href="https://www.edgekit.pro/playground">Playground</a> ·
  <a href="https://www.edgekit.pro/docs">Docs</a> ·
  <a href="https://www.edgekit.pro/whitepaper">White paper</a> ·
  <a href="https://www.edgekit.pro/community">Community</a> ·
  <a href="https://github.com/Atul-Ranjan12/edgekit">The Python library</a>
</p>

<a href="https://www.edgekit.pro/playground">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/playground-dark.webp">
  <img src=".github/readme/playground-light.webp" alt="The playground: a price chart with every trade marked, the gauntlet verdict underneath, and the chat panel on the right" width="100%">
</picture>
</a>

<p align="center"><sub>The playground after one run and the gauntlet, on the built-in moving-average example. A real screen, not a mock-up.</sub></p>

## What this is

This repository is the site at [edgekit.pro](https://www.edgekit.pro). It holds three things:

- **The playground** at `/playground`: a strategy lab that runs the open-source
  [edgekit](https://github.com/Atul-Ranjan12/edgekit) Python library inside your browser. It is written for traders
  who do not code. Results are shown in money for your account size, each test is named as a plain question, and the
  work ends with a trade plan.
- **The documentation**: guides, concepts, an API page for every module of the library, two tutorial tracks
  (algorithmic trading end to end, and probability and statistics for quants) and the
  [white paper](https://www.edgekit.pro/whitepaper).
- **The community** at `/community`: an optional public feed where people post analysis and share reports from
  the playground.

It tests your rules and tells you what the history says. It does not tell you what to trade.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/home-dark.webp">
  <img src=".github/readme/home-light.webp" alt="The home page of edgekit.pro, with a recording of the playground under the headline" width="100%">
</picture>

## A tour of the playground

### Run a strategy and test it

Pick a built-in example or describe your own. One click backtests it after costs and replays every trade on the
chart. A second click runs the gauntlet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/demo-dark.webp">
  <img src=".github/readme/demo-light.webp" alt="A short clip: the built-in example is run, its trades are replayed on the chart, then the gauntlet runs and gives its verdict" width="100%">
</picture>

<p align="center"><sub>Run, replay, gauntlet, with the built-in example. Waits longer than five seconds are shortened.</sub></p>

### AI chat, on your own key

The workspace is chat-first. An agent on your own API key turns a sentence into exact rules, writes the code,
backtests it, replays it, stress-tests it and ends with a plan. Every step is a card in the conversation. It works
with keys from Claude, OpenAI, Gemini, OpenRouter, xAI, Groq, DeepSeek and Mistral, or a local model through Ollama.
You can add several and give them roles: a main model for the reasoning and a fast one for reading sources and
quick answers.

<table>
  <tr>
    <td width="44%">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/chat-dark.webp">
  <img src=".github/readme/chat-light.webp" alt="The chat panel before a key is added: a list of AI providers and a field for the key" width="100%">
</picture>
    </td>
    <td width="56%">

The key goes from your browser straight to the provider you chose and nowhere else. It is kept in web storage
(session storage, or local storage if you ask to be remembered) and out of the notebook, exports, reports and the
sandbox that runs strategy code.

No key is needed for anything else on this page: the built-in examples, the chart, the gauntlet, the account
simulator, reports and file import all work without one.

  </td>
  </tr>
</table>

Beside the chat:

- **Deep research** (`lib/playground/research.ts`): plan, search, read, extract, then a brief with every source
  linked, using Crossref, OpenAlex, Wikipedia and Jina Reader, all called straight from the browser.
- **Agent settings and questions:** the tools `set_costs`, `set_dates`, `set_account` and `ask_user` (a
  multiple-choice card) let the agent act instead of asking you to click.
- **Memory and an activity log**, both stored locally and editable by you.

### The chart, with every trade

Your trades on real candles, with stops, indicators, volume, delta and CVD, and a card for any trade you click.
Replay it bar by bar at any speed. **Practice trading** (`lib/playground/practice.ts`) lets you trade by hand on
real history, optionally with the dates hidden, or on a block-bootstrapped simulated market, with the same costs as
a backtest.

<table>
  <tr>
    <td width="50%">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/chart-dark.webp">
  <img src=".github/readme/chart-light.webp" alt="Eight years of Bitcoin candles with every trade marked and the running result under the chart" width="100%">
</picture>
    </td>
    <td width="50%">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/trades-dark.webp">
  <img src=".github/readme/trades-light.webp" alt="A table of every trade: entry, exit, why it closed, bars held, best and worst excursion, result" width="100%">
</picture>
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Every entry, stop and exit on real candles</sub></td>
    <td align="center"><sub>Every trade, with why it closed and how far it went each way</sub></td>
  </tr>
</table>

### The gauntlet: an audit and nine tests

One good backtest proves little, so the playground tries to break it. Ten checks in all, each graded and explained:
did the code peek at the future, are there enough trades, does it survive higher fees, does it work in different
years, is it more than riding the market, does it depend on exact settings, does it work on other markets, does it
beat random entries, is it better than luck, and is it still good after every version you tried. The most recent
year of data stays sealed until you choose to open it, once.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/gauntlet-dark.webp">
  <img src=".github/readme/gauntlet-light.webp" alt="The gauntlet: a verdict in plain words, then each of the ten checks with its result and a small chart" width="100%">
</picture>

<p align="center"><sub>The built-in example passes nine checks and is held at "Promising, not proven" by the last one. The method is set out in the <a href="https://www.edgekit.pro/whitepaper">white paper</a>.</sub></p>

### Results and reports

Results are shown in money for your account size: what it made, the worst drop, the longest losing streak, and
whether the code peeked at the future. A report is a self-contained HTML file, with a policy that blocks scripts and
network requests, that you can download or share.

<table>
  <tr>
    <td width="50%">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/results-dark.webp">
  <img src=".github/readme/results-light.webp" alt="Results: a summary in dollars, six headline numbers and the result over time" width="100%">
</picture>
    </td>
    <td width="50%">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/report-dark.webp">
  <img src=".github/readme/report-light.webp" alt="A report: the verdict, eight headline numbers and a scorecard in plain words" width="100%">
</picture>
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Results, in dollars and in units of risk</sub></td>
    <td align="center"><sub>The report</sub></td>
  </tr>
</table>

### Account simulator, Monte Carlo and the trade plan

Put the trades through an account like yours: a balance, a risk per trade, a drawdown limit, a daily loss limit, a
profit target. See how often it breaks your rules and the position size that keeps you inside them
(`lib/playground/sim.ts`).

<table>
  <tr>
    <td width="33%">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/account-dark.webp">
  <img src=".github/readme/account-light.webp" alt="The account simulator: balance, risk per trade and loss limits, with the balance drawn over time" width="100%">
</picture>
    </td>
    <td width="33%">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/montecarlo-dark.webp">
  <img src=".github/readme/montecarlo-light.webp" alt="A fan of possible outcomes drawn from the same trades, with the median and the range around it" width="100%">
</picture>
    </td>
    <td width="33%">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/plan-dark.webp">
  <img src=".github/readme/plan-light.webp" alt="The trade plan: the verdict, what to expect, and a position-size calculator" width="100%">
</picture>
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Account simulator</sub></td>
    <td align="center"><sub>Thousands of reshuffled futures</sub></td>
    <td align="center"><sub>A trade plan you can follow by hand</sub></td>
  </tr>
</table>

The other panels: code (the strategy is ordinary Python you can read and edit, with every version kept), custom
indicators, parameters, compare, a multi-strategy book, notebook, research plan, memory and the activity log. Panels
dock, resize, maximise and move between groups, and the layout is remembered.

### Bring your own data: prices, order flow and order books

Choose "Load a file" in the market menu. The importer (`lib/playground/importer.ts`) reads exports from MetaTrader, cTrader,
TradingView, NinjaTrader, Yahoo, Dukascopy, Stooq, Kraken and Binance, as CSV or text, zipped or not. It reads bars
as they are, or builds bars from trades and ticks. Trades that say who was buying give delta and CVD. A recording of
the order book (snapshots, updates, best bid and ask, or depth by percent) gives spread, imbalance and depth as
columns a strategy can read. When a layout is not recognised, a dialog shows the first rows and lets you say what
each column holds. Files are read in your browser and are never uploaded. Up to 300,000 bars a market.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/import-dark.webp">
  <img src=".github/readme/import-light.webp" alt="The import dialog for an order book depth file: the detected format, a choice for each column, and a summary of what will be imported" width="100%">
</picture>

### Live order flow

The Order flow panel shows the live order book, the tape, a footprint, the depth curve and a heatmap of resting
orders for any pair listed on Binance, streamed from Binance's public feed straight to your browser
(`lib/playground/flow.ts`). It is live only: it starts when you open the panel and nothing is kept, so it cannot
be backtested.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/orderflow-dark.webp">
  <img src=".github/readme/orderflow-light.webp" alt="The Order flow panel: spread and imbalance figures, the order book, a heatmap of resting orders, the depth curve and the tape" width="100%">
</picture>

### Free data

| | Source | What you get | Limit |
|---|---|---|---|
| No key | Crypto price history | Twenty major pairs in the menu and any other Binance spot pair by name, from 1-minute to daily bars | Up to 150,000 bars at a time |
| No key | Buy and sell volume in every bar | Delta and CVD on the chart and in strategies, for the whole history | One figure a bar, not every trade. Spot markets |
| No key | Live order book and tape | Book, trades, footprint, depth curve and heatmap | Live only, nothing is kept |
| Free key | Stocks, ETFs, forex and gold | Through Twelve Data, with a key you create yourself. Bars from 15 minutes to 1 day | Their free plan allows 8 requests a minute. No order flow |
| Your file | Prices, trades, ticks, order books | See the section above | 300,000 bars a market |
| Needs Python | Months of trade-by-trade history | The library's `edgekit-orderflow` command downloads Binance's published trade files to your disk and packs them into bars the playground can load | Runs on your computer, not in the browser |

Free data can have gaps and mistakes, and the playground shows how many bars are missing.

### Community

A public feed for people who test their ideas. Post market analysis and charts, or share a report from the
playground in two clicks: the numbers, the checks it passed and the ones it did not. Reading is open to everyone. A
free account (a username and a password) lets you post, comment, follow people and tag them, and can keep an
optional backup of your lab, which is off until you switch it on and never includes your API keys.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/community-dark.webp">
  <img src=".github/readme/community-light.webp" alt="The community feed: a welcome post from the maintainer, trending tags and people to follow" width="100%">
</picture>

## How it runs: locally, in your browser

- **The library runs in the page.** `public/playground/py-worker.mjs` loads [Pyodide](https://pyodide.org) (Python
  compiled to WebAssembly) from the jsDelivr CDN and unpacks `public/playground/edgekit.zip`, a bundle of the real
  edgekit source. Backtests, the gauntlet, simulations and charts are computed on your processor. Once the page and
  a market have loaded, you can switch the network off and keep testing.
- **Strategy code is sandboxed.** It runs in a module worker whose Content-Security-Policy allows connections only
  to this site and the Python CDN. It cannot read keys or the notebook. The policy is set in `next.config.ts`; a
  host that ignores Next headers must set it itself.
- **Nothing is uploaded.** Strategies, results, chats, memory, research and prices are stored in your browser
  (IndexedDB). Your own files are read on your computer.
- **Keys stay in the browser.** API keys live in web storage only: never in IndexedDB, exports, reports, the
  activity log, URLs or the Python sandbox.
- **Every outside host is declared.** The Privacy tab lists each service the page talks to, with a switch beside
  each: your AI provider, Binance's public data API, Twelve Data, Crossref, OpenAlex, Wikipedia, Jina Reader and
  jsDelivr. The agent can open only links that you typed or that a search returned, and text fetched from the web
  reaches the model marked as untrusted.
- **Two things leave the browser only if you ask:** sharing a report to the community, which makes that report
  public, and the optional backup of your lab.
- **Speed:** a small pool of Pyodide workers (`lib/playground/engine.ts`), simulations in `calc.worker.ts`, a
  store that re-renders a component only when a field it read changes (`useLab` in `lab.ts`), hidden panels
  unmounted, and a chart that windows history to 20,000 bars and prepends older bars on scroll.

The full table of what goes where is in [SECURITY.md](SECURITY.md).

## Run it yourself

Needs Node 20 or newer.

```bash
git clone https://github.com/Atul-Ranjan12/edgekit-docs.git
cd edgekit-docs
npm install
npm run dev      # http://localhost:3000, the playground is at /playground
```

That is all the playground and the docs need: no database, no account and no environment variable.

### Optional: the community backend

The community pages, sign-in and lab backup talk to `app/api/community`, which needs your own Firebase project
(Firestore) and, for pictures and shared reports, an S3 bucket. Without them the rest of the site works as before
and the community API answers "The community is not set up on this server." Set these in `.env.local`, which is
ignored by git:

| Variable | What it is for |
|---|---|
| `EDGEKIT_FIREBASE_SA_B64` | A Firebase service-account JSON, base64-encoded. Required for the community |
| `EDGEKIT_SESSION_SECRET` | Signs the session cookie. Required for the community |
| `EDGEKIT_S3_BUCKET`, `EDGEKIT_S3_KEY_ID`, `EDGEKIT_S3_SECRET` | File storage for uploaded pictures and shared reports |
| `EDGEKIT_S3_REGION` | Region of the bucket. Defaults to `us-east-1` |
| `EDGEKIT_RESEND_KEY` (or `RESEND_API_KEY`), `EDGEKIT_MAIL_FROM` | Password-reset email through Resend |
| `EDGEKIT_ADMINS` | Comma-separated usernames that are marked as admins |
| `NEXT_PUBLIC_SITE_URL` | The public address of the site. Defaults to `https://www.edgekit.pro` |

## Project layout

```text
app/
  page.tsx                home page
  playground/             the playground route
  community/              feed, posts, profiles, sign-in, settings, guidelines
  api/community/          the community API (the only server code)
  docs/                   installation, quickstart, concepts, guides, api (a page per module), gallery
  tutorials/ probstats/   the two tutorial tracks
  whitepaper/             the white paper
components/
  playground/             panels: Chart, Agent, Results, Flow, Book, ImportDialog, ReportDialog, ...
  community/              feed, post cards, composer, share dialog
  home/                   home page sections
  CodeBlock, ChartFigure, prose primitives, TopNav, Search, Toc, ThemeToggle
lib/
  playground/             lab.ts (the store), prompt.ts (the agent), engine.ts (worker pool), gauntlet.ts,
                          importer.ts, flow.ts, research.ts, sim.ts, data.ts, llm.ts, report.ts
  community/              client, shared types, server/ (Firestore, S3, sessions)
  nav.ts shiki.ts         navigation tree, syntax highlighter
public/
  playground/             py-worker.mjs and edgekit.zip (built from the edgekit repository)
  home/ charts/           recordings, screenshots and library charts used on the site
scripts/                  see below
```

Built with Next.js 16 (App Router), TypeScript and Tailwind v4, with [Shiki](https://shiki.style) for syntax
highlighting. Content is written as typed TSX pages (no MDX) with a small set of prose primitives. Light and dark
themes switch through a class on `<html>` with no flash on load, semantic design tokens in `app/globals.css`,
and a client-side `⌘K` search over the navigation tree. Docs content is kept accurate against the edgekit source.

## Scripts

| Script | What it does |
|---|---|
| `python3 scripts/sync_playground.py [path/to/edgekit]` | Bundles the edgekit source into `public/playground/edgekit.zip`. Run it after changing the library. Default path: `../edgekit` |
| `node scripts/test-import.mjs` | Checks the file importer against every format it claims to read (993 checks over 50 formats). `--write <folder>` also saves the sample files, to try them by hand |
| `node scripts/export_skills.mjs [path/to/edgekit]` | Exports the playground's skills, knowledge shelf, method text and tool list to the library's MCP server, so both serve the same text |
| `node scripts/readme_shots.mjs --fixtures <folder>` | Retakes the screenshots on this page from a running dev server, in both themes. Needs Playwright and `cwebp`; `--only demo` makes the clip |
| `scripts/gen_*.py` | Draw the figures of the tutorials and the social card |

Before a pull request: `npx tsc --noEmit && npx eslint . && npx next build`.

## Deploy

The live site runs on [Vercel](https://vercel.com) and any host that runs Next.js will do. `npm run build` then
`npm start`. Two things to carry over: the Content-Security-Policy header on `/playground/py-worker.mjs` (from
`next.config.ts`), and, only if you want the community, the environment variables above.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for where things are and the rules a change must keep: honest numbers, plain
words first, keys in web storage, every outside host declared. Security reports: [SECURITY.md](SECURITY.md).

## Licence

[Apache 2.0](LICENSE), copyright 2026 Atul Ranjan. The playground and docs are free to use, change and self-host;
keep the licence and the [NOTICE](NOTICE) file with copies you pass on.

edgekit tests trading rules on past prices. A backtest is not a forecast, nothing here is investment advice, and
trading can lose money.
