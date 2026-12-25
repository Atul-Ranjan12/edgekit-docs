// Deep research, in the browser. The loop is the one open-source research agents use (plan queries, search, read,
// extract per source, synthesise with citations), built on services that answer a browser directly:
//   Crossref and OpenAlex (open scholarly indexes), Wikipedia, and Jina Reader (open source) to turn any page into text.
// Nothing here sees the strategy code, the notebook or any key except the optional search key the person supplied.

export type Source = {
  id: string; kind: "paper" | "web" | "wiki"; title: string; url: string; authors?: string; year?: number; venue?: string;
  cited?: number; abstract?: string; finding?: string; relevance?: number; read?: boolean; via: string;
};
export type Idea = { rule: string; evidence: string; caveat: string };
export type Brief = {
  id: string; at: number; question: string; depth: "quick" | "deep" | "sources"; summary: string; ideas: Idea[]; sources: Source[];
  by: "you" | "agent"; strategyId?: string; models?: string; queries: string[];
};
export type Services = { crossref: boolean; openalex: boolean; wiki: boolean; reader: boolean };
export type Ask = (role: "fast" | "deep", system: string, user: string) => Promise<string>;

const clean = (s: unknown) => String(s ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const get = async (url: string, signal?: AbortSignal, headers: Record<string, string> = {}) => {
  const r = await fetch(url, { signal, headers });
  if (!r.ok) throw new Error(`${new URL(url).hostname} returned ${r.status}`);
  return r;
};
const uid = () => Math.random().toString(36).slice(2, 10);

type J = Record<string, unknown>;
export async function searchCrossref(q: string, n: number, signal?: AbortSignal): Promise<Source[]> {
  const u = `https://api.crossref.org/works?query=${encodeURIComponent(q)}&rows=${n}&select=DOI,title,author,issued,container-title,is-referenced-by-count,abstract,URL,type`;
  const j = (await (await get(u, signal)).json()) as { message?: { items?: J[] } };
  return (j.message?.items ?? []).filter((w) => Array.isArray(w.title) && w.title[0]).map((w) => ({
    id: uid(), kind: "paper" as const, via: "Crossref", title: clean((w.title as string[])[0]), url: w.DOI ? `https://doi.org/${w.DOI}` : String(w.URL ?? ""),
    authors: ((w.author as { family?: string }[] | undefined) ?? []).slice(0, 3).map((a) => a.family).filter(Boolean).join(", ") || undefined,
    year: (w.issued as { "date-parts"?: number[][] } | undefined)?.["date-parts"]?.[0]?.[0], venue: clean((w["container-title"] as string[] | undefined)?.[0]) || undefined,
    cited: Number(w["is-referenced-by-count"]) || 0, abstract: clean(w.abstract).slice(0, 2500) || undefined,
  }));
}
export async function searchOpenAlex(q: string, n: number, signal?: AbortSignal, key?: string): Promise<Source[]> {
  const u = `https://api.openalex.org/works?search=${encodeURIComponent(q)}&per-page=${n}&filter=language:en&select=id,title,publication_year,cited_by_count,doi,primary_location,authorships,abstract_inverted_index${key ? `&api_key=${encodeURIComponent(key)}` : ""}`;
  const j = (await (await get(u, signal)).json()) as { results?: J[] };
  return (j.results ?? []).filter((w) => w.title).map((w) => {
    const inv = w.abstract_inverted_index as Record<string, number[]> | null, words: string[] = [];
    if (inv) for (const [word, at] of Object.entries(inv)) for (const i of at) words[i] = word;
    const loc = w.primary_location as { landing_page_url?: string; source?: { display_name?: string } } | null;
    return {
      id: uid(), kind: "paper" as const, via: "OpenAlex", title: clean(w.title), url: String(w.doi ?? loc?.landing_page_url ?? w.id),
      authors: ((w.authorships as { author?: { display_name?: string } }[] | undefined) ?? []).slice(0, 3).map((a) => a.author?.display_name?.split(" ").pop()).filter(Boolean).join(", ") || undefined,
      year: Number(w.publication_year) || undefined, venue: loc?.source?.display_name, cited: Number(w.cited_by_count) || 0, abstract: words.join(" ").slice(0, 2500) || undefined,
    };
  });
}
export async function searchWiki(q: string, n: number, signal?: AbortSignal): Promise<Source[]> {
  const u = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&origin=*&srlimit=${n}`;
  const j = (await (await get(u, signal)).json()) as { query?: { search?: { title: string; snippet: string }[] } };
  return (j.query?.search ?? []).map((w) => ({ id: uid(), kind: "wiki" as const, via: "Wikipedia", title: w.title, url: `https://en.wikipedia.org/wiki/${encodeURIComponent(w.title.replace(/ /g, "_"))}`, abstract: clean(w.snippet) }));
}
/** Open-web search through Jina. It needs the person's own (free) key; without one this source is simply skipped. */
export async function searchWeb(q: string, n: number, key: string, signal?: AbortSignal): Promise<Source[]> {
  const r = await get(`https://s.jina.ai/?q=${encodeURIComponent(q)}`, signal, { accept: "application/json", authorization: `Bearer ${key}`, "x-respond-with": "no-content" });
  const j = (await r.json()) as { data?: { title?: string; url?: string; description?: string }[] };
  return (j.data ?? []).filter((w) => w.url && w.title).slice(0, n).map((w) => ({ id: uid(), kind: "web" as const, via: "Web search", title: clean(w.title), url: w.url!, abstract: clean(w.description).slice(0, 600) || undefined }));
}
/** Any public page as plain text, through Jina Reader. The page address is sent to that service; nothing else is. */
export async function readUrl(url: string, signal?: AbortSignal, key?: string): Promise<{ title: string; text: string; url: string }> {
  if (!/^https?:\/\/[^\s]+$/i.test(url)) throw new Error("That is not a web address.");
  const host = new URL(url).hostname;
  if (/^(localhost|127\.|10\.|192\.168\.|\[?::1)/.test(host) || !host.includes(".")) throw new Error("Only public web pages can be read.");
  const r = await get(`https://r.jina.ai/${url}`, signal, { accept: "application/json", ...(key ? { authorization: `Bearer ${key}` } : {}) });
  const j = (await r.json()) as { data?: { title?: string; content?: string; url?: string } };
  const text = String(j.data?.content ?? "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\n{3,}/g, "\n\n").trim();
  if (text.length < 200) throw new Error("The page had no readable text. It may need a login.");
  return { title: clean(j.data?.title) || host, text, url: j.data?.url ?? url };
}

/** Models wrap JSON in prose and code fences. Take the outermost object or array and parse that. */
export function looseJson<T>(s: string): T | null {
  const a = s.indexOf("{"), b = s.indexOf("["), start = a < 0 ? b : b < 0 ? a : Math.min(a, b);
  if (start < 0) return null;
  const end = Math.max(s.lastIndexOf("}"), s.lastIndexOf("]"));
  try { return JSON.parse(s.slice(start, end + 1)) as T; } catch { return null; }
}
const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().slice(0, 80);
const score = (s: Source, pos: number) => Math.log10((s.cited ?? 0) + 1) * 2 + (s.year ? Math.max(0, 1.2 - (new Date().getFullYear() - s.year) * 0.04) : 0.4) + (s.abstract ? 1 : 0) + (s.kind === "web" ? 1.2 : 0) - pos * 0.12;

const Q_SYS = `You plan literature searches about trading strategies. Given a question, reply with only a JSON array of short search queries (3 to 8 words each) for academic indexes and the web. Use the standard names researchers use (for example "time series momentum", "short-term reversal", "volatility breakout"). Cover the idea itself, the evidence against it, and transaction costs or out-of-sample decay. Never include personal details, account sizes or exact parameter values.`;
const X_SYS = `You read sources for a trader who wants to know whether a trading idea has evidence behind it. For each numbered source, say what it actually claims that bears on the question: the rule tested, the market and period, the size of the effect, and whether costs or out-of-sample data were considered. Use only what the text says. Reply with only a JSON array: [{"n": 1, "relevance": 0-3, "finding": "one or two plain sentences"}]. relevance 0 means unrelated, 3 means it tests this idea directly.`;
const S_SYS = `You write a research brief for a trader, who may not be technical. Use only the numbered findings given; cite them as [1], [2]. Be honest about strength: published results are the ones that worked (publication bias), effects shrink after publication, and many papers ignore trading costs. Reply with only JSON: {"summary": "markdown, at most 320 words: what the evidence says, where sources disagree, and how much weight it can bear", "ideas": [{"rule": "a concrete rule that could be backtested on price bars, in plain words", "evidence": "which sources support it, with [n]", "caveat": "the main reason it may not hold"}]}. Give one to three ideas, fewer if the evidence is thin. Never promise profit.`;

export async function research(o: {
  question: string; depth: "quick" | "deep"; ask?: Ask; services: Services; webKey?: string; openalexKey?: string; by: "you" | "agent";
  onStep: (s: string, sources?: Source[]) => void; signal?: AbortSignal;
}): Promise<Brief> {
  const deep = o.depth === "deep", per = deep ? 7 : 5;
  let queries = [o.question.slice(0, 120)];
  if (o.ask) {
    o.onStep("Planning the search");
    const q = looseJson<string[]>(await o.ask("fast", Q_SYS, `Question: ${o.question}\nGive ${deep ? 5 : 3} queries.`).catch(() => ""));
    if (Array.isArray(q) && q.length) queries = q.filter((x) => typeof x === "string" && x.trim()).slice(0, deep ? 5 : 3).map((x) => x.slice(0, 120));
  }
  o.onStep(`Searching ${queries.length} ${queries.length === 1 ? "query" : "queries"}`);
  const found = new Map<string, { s: Source; score: number }>(), failed = new Set<string>();
  const add = (list: Source[]) => list.forEach((s, pos) => {
    const k = norm(s.title), sc = score(s, pos), old = found.get(k);
    if (!old) found.set(k, { s, score: sc }); else { old.score += 0.6; if (!old.s.abstract && s.abstract) old.s.abstract = s.abstract; }
  });
  const run = (name: string, f: () => Promise<Source[]>) => f().then(add, (e) => { if (!o.signal?.aborted) failed.add(`${name}: ${e instanceof Error ? e.message : e}`); });
  await Promise.all(queries.flatMap((q) => [
    ...(o.services.crossref ? [run("Crossref", () => searchCrossref(q, per, o.signal))] : []),
    ...(o.services.openalex ? [run("OpenAlex", () => searchOpenAlex(q, per, o.signal, o.openalexKey))] : []),
    ...(o.webKey ? [run("Web search", () => searchWeb(q, per, o.webKey!, o.signal))] : []),
  ]));
  if (o.services.wiki) await run("Wikipedia", () => searchWiki(queries[0], 2, o.signal));
  if (o.signal?.aborted) throw new DOMException("Stopped", "AbortError");
  let sources = [...found.values()].sort((a, b) => b.score - a.score).slice(0, deep ? 16 : 8).map((x) => x.s);
  if (!sources.length) throw new Error(`No sources were found. ${[...failed].join(" ")}`.trim());
  o.onStep(`Found ${sources.length} sources`, sources);

  if (o.services.reader && o.ask) { // read the pages that came without a usable summary; a few, because each one is a request
    const need = sources.filter((s) => (s.kind !== "paper" || !s.abstract) && /^https?:/.test(s.url)).slice(0, deep ? 5 : 2);
    let k = 0;
    await Promise.all(need.map(async (s) => {
      try { const p = await readUrl(s.url, o.signal, o.webKey); s.abstract = p.text.slice(0, 5000); s.read = true; } catch { /* unreadable pages keep their snippet */ }
      o.onStep(`Reading pages (${++k}/${need.length})`);
    }));
  }
  let summary = "", ideas: Idea[] = [];
  if (o.ask) {
    const usable = sources.filter((s) => s.abstract);
    for (let i = 0; i < usable.length; i += 5) {
      o.onStep(`Reading sources (${Math.min(i + 5, usable.length)}/${usable.length})`);
      const batch = usable.slice(i, i + 5);
      const text = batch.map((s, k) => `[${k + 1}] ${s.title} (${[s.authors, s.year, s.venue].filter(Boolean).join(", ")})\n${s.abstract!.slice(0, s.read ? 4000 : 1800)}`).join("\n\n");
      const out = looseJson<{ n: number; relevance: number; finding: string }[]>(await o.ask("fast", X_SYS, `Question: ${o.question}\n\nSources:\n${text}`).catch(() => ""));
      for (const x of Array.isArray(out) ? out : []) { const s = batch[Number(x.n) - 1]; if (s) { s.relevance = Math.max(0, Math.min(3, Number(x.relevance) || 0)); s.finding = clean(x.finding).slice(0, 500); } }
      if (o.signal?.aborted) throw new DOMException("Stopped", "AbortError");
    }
    const judged = sources.some((s) => s.relevance !== undefined);
    if (judged) sources = sources.filter((s) => s.relevance === undefined || s.relevance > 0).sort((a, b) => (b.relevance ?? 0.5) - (a.relevance ?? 0.5));
    const cited = sources.filter((s) => s.finding);
    if (cited.length) {
      o.onStep("Writing the brief");
      sources = [...cited, ...sources.filter((s) => !s.finding)];
      const body = cited.map((s, k) => `[${k + 1}] ${s.title} (${[s.authors, s.year].filter(Boolean).join(", ")}; ${s.kind === "paper" ? `cited ${s.cited ?? 0} times` : s.via}): ${s.finding}`).join("\n");
      const j = looseJson<{ summary?: string; ideas?: Idea[] }>(await o.ask("deep", S_SYS, `Question: ${o.question}\n\nFindings:\n${body}`));
      summary = String(j?.summary ?? "").trim();
      ideas = (Array.isArray(j?.ideas) ? j!.ideas! : []).filter((x) => x && typeof x.rule === "string").slice(0, 3).map((x) => ({ rule: clean(x.rule), evidence: clean(x.evidence), caveat: clean(x.caveat) }));
    }
  }
  return { id: uid(), at: Date.now(), question: o.question, depth: o.ask ? o.depth : "sources", summary, ideas, sources, by: o.by, queries };
}
