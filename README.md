# edgekit-docs

The documentation website for [edgekit](../edgekit) — a systematic-trading research toolkit.

Built with **Next.js 16 (App Router)** + **TypeScript** + **Tailwind v4**, with
[Shiki](https://shiki.style) for build-time syntax highlighting. Content is authored as
typed TSX pages (no MDX) using a small set of prose primitives — see [`AUTHORING.md`](./AUTHORING.md).

## Develop

Needs Node 20 or newer. Nothing else: there is no backend, database or environment variable.

```bash
git clone https://github.com/Atul-Ranjan12/edgekit-docs.git
cd edgekit-docs
npm install
npm run dev      # http://localhost:3000, the playground is at /playground
```

## Build

```bash
npm run build
npm start
```

## Structure

```
app/
  page.tsx              landing page
  docs/
    layout.tsx          sidebar + content + table-of-contents
    page.tsx            Introduction
    installation/ quickstart/ pipeline/
    concepts/           r-multiples · causality · ohlc · gauntlet
    guides/             first-backtest · proving-an-edge · prop-firm · custom-strategy · ml-meta-labeling · reports
    api/                overview + one page per module (core, data, …, ml)
    examples/orb-gauntlet/  · gallery/  · roadmap/
components/             CodeBlock, ChartFigure, prose primitives, TopNav, Search, Toc, ThemeToggle
lib/                    nav.ts (navigation tree), shiki.ts (highlighter)
```

## Playground

`/playground` runs the edgekit library in the browser through Pyodide, in a sandboxed worker. It has no backend.
It is chat-first: an agent on the user's own API key writes, backtests, replays and stress-tests a strategy, and every
step is a card in the conversation. It is written for traders who do not code: results are shown in money for the user's account size, gates are named as plain
questions, and the agent ends with a trade plan. The workspace is dockable panels (chat, code, chart, results with a scorecard, trades, trade plan, account simulator, compare, gauntlet,
Monte Carlo, parameters, notebook, research, memory, activity log). The gauntlet has ten gates and the most recent year of data stays sealed.

What the harness can do beyond backtesting:

- **Practice trading** (`lib/playground/practice.ts`, in `Chart.tsx`): bar-by-bar manual trading on real history (optionally with dates hidden) or on a block-bootstrapped simulated market, with the same costs as a backtest.
- **Agent settings and questions**: tools `set_costs`, `set_dates`, `set_account` and `ask_user` (a multiple-choice card) let the agent act instead of asking the user to click.
- **Speed**: the store re-renders a component only when a field it read changes (`useLab` in `lab.ts`), hidden panels are unmounted, simulations run in `calc.worker.ts`, the chart windows history to 20,000 bars and prepends older bars on scroll.
- **Home page recording**: `public/home/playground-{light,dark}.mp4` are Playwright recordings of the playground with scripted AI replies.

- **Deep research** (`lib/playground/research.ts`): plan, search, read, extract, cited brief, on Crossref, OpenAlex, Wikipedia and Jina Reader, all called straight from the browser.
- **Several AIs with roles** (`lib/playground/llm.ts`, `lab.ts`): a main model for reasoning and a fast model for reading sources and quick answers.
- **Memory and an activity log**, both stored locally and editable by the user.
- **Account simulation and position sizing** (`lib/playground/sim.ts`): balance, risk per trade, drawdown and daily limits, profit target, reshuffled futures.
- **More markets**: Binance for crypto with no key; Twelve Data for stocks, ETFs, forex and metals with the user's own key; CSV for anything else.

Privacy rules the code keeps to, and that changes must keep to: no backend and no analytics; API keys live in web storage only (never IndexedDB, exports,
reports or the Python sandbox); every outside host the page calls is listed in the Privacy tab; the agent can only open links the user or a search supplied.
See [CONTRIBUTING.md](./CONTRIBUTING.md) and [SECURITY.md](./SECURITY.md).

```
app/playground/           route
components/playground/    UI
lib/playground/           data, storage, engine pool, gauntlet, LLM providers, agent
public/playground/        Python worker + edgekit.zip (built from ../edgekit)
```

After changing edgekit, rebuild the bundle: `python3 scripts/sync_playground.py`.
The worker's Content-Security-Policy is set in `next.config.ts`; a host that ignores Next headers must set it itself.

## Design

- Theme-aware (light/dark) via a class toggled on `<html>`, no flash on load.
- Semantic design tokens in `app/globals.css` flip with `.dark`; Shiki dual-theme.
- Client-side `⌘K` search over the navigation tree.
- Every doc page is statically prerendered.

Content is kept accurate against the edgekit source — signatures and examples mirror
`edgekit/docs/API_REFERENCE.md` and the real modules.

## Licence

[Apache 2.0](LICENSE), copyright 2026 Atul Ranjan. The playground and docs are free to use, change and self-host; keep the licence and the [NOTICE](NOTICE) file with copies you pass on. Nothing here is investment advice.
