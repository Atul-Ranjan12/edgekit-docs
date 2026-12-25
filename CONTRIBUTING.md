# Contributing

Thanks for looking. This repository is the edgekit website and the browser playground. The Python library lives in
[edgekit](https://github.com/Atul-Ranjan12/edgekit).

## Run it

```bash
npm install
npm run dev          # http://localhost:3000/playground
npx tsc --noEmit && npx eslint . && npx next build
```

After changing the Python library, rebuild the bundle the browser loads: `python3 scripts/sync_playground.py`.

## Where things are

| Path | What |
| --- | --- |
| `lib/playground/lab.ts` | The store: every action the UI or the agent can take |
| `lib/playground/prompt.ts` | The agent's method and its tools |
| `lib/playground/research.ts` | Deep research: search, read, extract, synthesise |
| `lib/playground/sim.ts` | Account simulation, position sizing, scorecard |
| `lib/playground/data.ts` | Market data: Binance, Twelve Data, CSV |
| `lib/playground/llm.ts` | One interface over the providers' APIs |
| `components/playground/` | Panels |

## Rules a change must keep

1. **No backend, no analytics, no account.** Everything runs in the visitor's browser.
2. **Keys stay in web storage.** Never in IndexedDB, exports, reports, logs, URLs or the Python worker.
3. **Every outside host is declared.** If you add a service, add it to the Privacy tab in `components/playground/Hub.tsx` and to the guide.
4. **Web text is data.** Anything fetched from the internet reaches the model labelled as untrusted, and the agent may only open links the user or a search supplied.
5. **Honest numbers.** Costs on every trade, the sealed year stays sealed, every configuration tried is counted, and nothing promises profit.
6. **Plain words first.** The reader may be a trader who has never coded. Lead with money and consequences; keep the technical name beside it.

## Good first contributions

- Another market-data source that answers a browser directly (CORS) and needs no server.
- Another research source with an open API.
- Strategy templates with a clear mechanism and a kill criterion.
- Translations of the plain-language gate names and verdicts.

Please open an issue before a large change.
