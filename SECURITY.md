# Security and privacy

## The model

The playground has no server side. The site serves static files; strategies, results, chats, memory, research and prices are stored in the visitor's
browser (IndexedDB), and API keys in web storage (session storage by default, local storage if the visitor asks to be remembered).

| Goes to | What | When |
| --- | --- | --- |
| The visitor's AI provider(s) | Messages, strategy code, test results, memory notes, research text | Chat and research, with the visitor's key |
| Binance public data API | Symbol, timeframe, dates | Loading crypto prices |
| Twelve Data | Symbol, timeframe, dates, the visitor's data key | Loading stocks or forex |
| Crossref, OpenAlex, Wikipedia | Search terms | Research (each can be switched off) |
| Jina Reader | The address of a page to read; search terms if a Jina key is set | Research (can be switched off) |
| jsDelivr | Nothing from the visitor | Downloading the Python runtime |

## Boundaries the code enforces

- Strategy code runs in a module worker whose Content-Security-Policy allows connections only to this site and the Python CDN. It cannot read keys or the notebook.
- Keys are never written to IndexedDB, exports, reports, the activity log or URLs.
- The agent has no tool for sealed data and can open only links that the visitor typed or that a search returned.
- Text fetched from the web is passed to the model marked as untrusted information.
- Reports are self-contained HTML with a policy that blocks scripts and network requests.

## Reporting a problem

Please open a private security advisory on GitHub rather than a public issue. Include the steps and what an attacker gains.
