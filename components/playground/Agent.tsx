"use client";

import { useEffect, useRef, useState } from "react";
import { forward, lab, readKeys, useLab } from "@/lib/playground/lab";
import { defaultModel, listModels, partialString, PROVIDERS, type ProviderId } from "@/lib/playground/llm";
import { equitySvg } from "@/lib/playground/plots";
import type { Gate, Run, Turn } from "@/lib/playground/types";
import { errText, fmt } from "@/lib/playground/util";
import { CodeBlock, Diff, Prose } from "./Code";

const KEYS = "edgekit-playground-llm";
const field = "w-full rounded-md border border-border bg-bg px-2.5 py-2 text-xs text-fg outline-none focus:border-accent!";
const chip = "rounded-md border border-border px-2 py-1 font-mono text-[11px] text-fg-soft transition hover:border-border-strong! hover:text-fg disabled:opacity-40";

export function Agent() {
  const { conn } = useLab();
  const [setup, setSetup] = useState(false);
  return !conn || setup ? <Connect onDone={() => setSetup(false)} canCancel={!!conn} /> : <Conversation onSetup={() => setSetup(true)} />;
}

function Connect({ onDone, canCancel }: { onDone: () => void; canCancel: boolean }) {
  const [saved] = useState(readKeys);
  const [provider, setProvider] = useState<ProviderId>(saved.conn?.provider ?? "anthropic");
  const [key, setKey] = useState(saved.keys[provider] ?? "");
  const [base, setBase] = useState(saved.bases.custom ?? PROVIDERS.custom.base);
  const [remember, setRemember] = useState(saved.remembered);
  const [state, setState] = useState<{ busy: boolean; error: string }>({ busy: false, error: "" });
  const p = PROVIDERS[provider];

  const connect = async () => {
    setState({ busy: true, error: "" });
    try {
      const k = key.trim(), models = await listModels({ provider, key: k, base });
      if (!models.length) throw new Error("Connected, but no usable models were listed.");
      const conn = { provider, key: k, base: provider === "custom" ? base : undefined, model: defaultModel(provider, models) };
      const { keys, bases } = readKeys();
      const next = JSON.stringify({ conn, keys: { ...keys, [provider]: k }, bases: provider === "custom" ? { ...bases, custom: base } : bases });
      localStorage.removeItem(KEYS);
      sessionStorage.removeItem(KEYS);
      (remember ? localStorage : sessionStorage).setItem(KEYS, next);
      lab.connect(conn, models);
      onDone();
    } catch (e) {
      const m = errText(e);
      setState({ busy: false, error: m === "Failed to fetch" ? `Could not reach ${p.label}.${provider === "custom" ? " Is it running, and does it allow requests from this page?" : ""}` : m });
    }
  };
  const forget = () => { localStorage.removeItem(KEYS); sessionStorage.removeItem(KEYS); setKey(""); lab.connect(null, []); };

  return (
    <form className="h-full overflow-y-auto p-4" onSubmit={(e) => { e.preventDefault(); void connect(); }}>
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">(Connect a model)</p>
      <h3 className="mt-2 text-lg font-semibold tracking-tight text-fg">Describe a strategy. Watch it trade.</h3>
      <p className="mt-1.5 max-w-prose text-[13px] leading-6 text-muted">The agent writes the code, backtests it, replays every trade on the chart and then tries to break it. It uses your own API key, billed by your provider. The code editor, backtests and gauntlet all work without one.</p>
      <div role="radiogroup" aria-label="Provider" className="mt-3 flex flex-wrap gap-1.5">
        {(Object.keys(PROVIDERS) as ProviderId[]).map((id) => (
          <button type="button" role="radio" aria-checked={provider === id} key={id} onClick={() => { setProvider(id); setKey(saved.keys[id] ?? ""); setState({ busy: false, error: "" }); }}
            className={`rounded-md border px-2.5 py-1 text-xs transition ${provider === id ? "border-accent! bg-accent-soft font-medium text-accent" : "border-border text-fg-soft hover:border-border-strong!"}`}>{PROVIDERS[id].label}</button>
        ))}
      </div>
      <div className="mt-3 grid max-w-md gap-2.5">
        {provider === "custom" && <label className="text-xs text-fg-soft">Address (OpenAI-compatible)<input className={`mt-1 ${field}`} value={base} onChange={(e) => setBase(e.target.value)} spellCheck={false} /></label>}
        <label className="text-xs text-fg-soft">API key {p.keyUrl && <a className="ml-1 text-accent hover:underline" href={p.keyUrl} target="_blank" rel="noreferrer">Get one</a>}
          <input className={`mt-1 font-mono ${field}`} type="password" autoComplete="off" value={key} placeholder={p.hint} onChange={(e) => setKey(e.target.value)} /></label>
        <label className="flex items-start gap-2 text-xs leading-5 text-fg-soft"><input type="checkbox" className="mt-1 accent-[var(--accent)]" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span>Remember on this device. Otherwise the key is forgotten when you close the tab.</span></label>
        {state.error && <p role="alert" className="text-xs leading-5 text-danger">{state.error}</p>}
        <div className="flex gap-2">
          <button disabled={state.busy || (provider !== "custom" && !key.trim())} className="rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-fg disabled:opacity-40">{state.busy ? "Checking key…" : "Connect"}</button>
          {canCancel && <button type="button" onClick={onDone} className="rounded-lg border border-border px-3 py-2 text-xs text-fg-soft">Cancel</button>}
          {canCancel && <button type="button" onClick={forget} className="rounded-lg px-3 py-2 text-xs text-muted hover:text-danger">Forget all keys</button>}
        </div>
        <p className="text-[11px] leading-4 text-muted">The key goes from this browser straight to {provider === "custom" ? "that address" : p.label} and nowhere else. It is kept out of the notebook, its exports, and the sandbox that runs strategy code. Your messages, code and test results are sent to the provider.</p>
      </div>
    </form>
  );
}

const STARTERS: [string, string][] = [
  ["Breakout", "Buy when price breaks the 50-bar high and sell short at the 50-bar low. Stop 2 ATR away, exit at the opposite 20-bar extreme. Build it and show me the trades."],
  ["Pullback", "In an uptrend (close above the 200-bar average), buy when RSI(2) drops below 10 and exit when it crosses 60. Stop 3 ATR."],
  ["Find one", "Look at this market and test one idea you think has a real mechanism behind it."],
  ["Break it", "Try to break the strategy in the editor. Run the gauntlet and tell me what kills it."],
];

/** Where the current idea stands in the protocol. Read from what is on record, so it cannot be skipped ahead. */
function Protocol() {
  const { current, runs, versions } = useLab();
  const mine = runs.filter((r) => r.strategyId === current?.id);
  const done = [
    !!current?.hypothesis, versions.some((v) => v.strategyId === current?.id), mine.length > 0,
    mine.some((r) => r.kind === "gauntlet"), mine.some((r) => r.kind === "holdout"), !!current?.conclusion,
  ];
  const steps = ["Pre-register", "Build", "Backtest", "Gauntlet", "Sealed", "Verdict"];
  const at = done.lastIndexOf(true) + 1;
  return (
    <ol aria-label="Research protocol" className="flex shrink-0 items-center gap-x-3 overflow-x-auto border-b border-border px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.06em]">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className={`flex shrink-0 items-center gap-1.5 ${done[i] ? "text-fg-soft" : i === at ? "text-accent" : "text-muted/60"}`}>
          <span className={done[i] ? "text-accent" : ""}>{done[i] ? "✓" : `0${i + 1}`}</span>{s}
        </li>
      ))}
    </ol>
  );
}

function Conversation({ onSetup }: { onSetup: () => void }) {
  const { chat, chats, live, liveCode, agentBusy, agentError, conn, models, busy, gates, run, dev } = useLab();
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  useEffect(() => { // after a reload the key is known but the model list is not
    if (conn && !models.length) listModels(conn).then((m) => lab.set({ models: m }), (e) => lab.set({ agentError: errText(e) }));
  }, [conn, models.length]);
  useEffect(() => { if (stick.current) end.current?.scrollIntoView({ block: "end" }); }, [chat, live, liveCode, agentError, gates]);

  const send = (t: string) => { if (t.trim() && !agentBusy) { stick.current = true; setText(""); void lab.send(t); } };
  const pick = (model: string) => {
    const next = { ...conn!, model };
    lab.connect(next, models);
    for (const s of [localStorage, sessionStorage]) { const v = s.getItem(KEYS); if (v) s.setItem(KEYS, JSON.stringify({ ...JSON.parse(v), conn: next })); }
  };
  const idle = !agentBusy && !busy;
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-3 text-xs">
        <select aria-label="Conversation" value={chat.id} disabled={agentBusy} onChange={(e) => lab.openChat(e.target.value || null)} className="min-w-0 max-w-44 truncate bg-transparent text-fg-soft outline-none">
          {!chats.some((c) => c.id === chat.id) && <option value={chat.id}>New conversation</option>}
          {chats.map((c) => <option key={c.id} value={c.id}>{c.title || "Untitled"}</option>)}
        </select>
        <button disabled={agentBusy || !chat.turns.length} onClick={() => lab.openChat(null)} className="text-muted hover:text-fg disabled:opacity-40">New</button>
        <select aria-label="Model" value={conn!.model} onChange={(e) => pick(e.target.value)} disabled={agentBusy} className="ml-auto min-w-0 max-w-48 truncate bg-transparent text-right text-fg-soft outline-none">
          {!models.some((m) => m.id === conn!.model) && <option value={conn!.model}>{conn!.model}</option>}
          {models.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>
        <button onClick={onSetup} disabled={agentBusy} className="text-muted hover:text-fg disabled:opacity-40">Key</button>
      </div>
      <Protocol />
      <div ref={box} onScroll={() => { const b = box.current!; stick.current = b.scrollHeight - b.scrollTop - b.clientHeight < 80; }} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5" aria-live="polite">
        {!chat.turns.length && (
          <div className="mx-auto max-w-xl pt-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">(New idea)</p>
            <h3 className="mt-2 text-xl font-semibold leading-tight tracking-tight text-fg">Tell me the strategy.<br /><span className="text-muted">I will write it, trade it through history and try to kill it.</span></h3>
            <ul className="mt-6 border-t border-border">
              {STARTERS.map(([k, s], i) => (
                <li key={k} className="border-b border-border">
                  <button onClick={() => send(s)} className="group flex w-full items-baseline gap-3 py-3 text-left transition">
                    <span className="w-6 shrink-0 font-mono text-[11px] text-muted">0{i + 1}</span>
                    <span className="w-20 shrink-0 text-[13px] font-medium text-fg">{k}</span>
                    <span className="min-w-0 flex-1 text-[13px] leading-5 text-muted transition group-hover:text-fg-soft">{s}</span>
                    <span className="shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent">→</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {chat.turns.map((t, i) => <TurnView key={i} turn={t} results={chat.turns[i + 1]} />)}
        {live && <LiveView />}
        {agentError && <p role="alert" className="rounded-md border border-danger/40! px-3 py-2 text-xs leading-5 text-danger">{agentError}</p>}
        <div ref={end} />
      </div>
      <form className="shrink-0 border-t border-border p-3" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <button type="button" className={chip} disabled={!idle || !dev} onClick={() => void lab.backtest()}>Backtest</button>
          <button type="button" className={chip} disabled={!idle || !dev} onClick={() => void lab.gauntlet()}>Gauntlet</button>
          <button type="button" className={chip} disabled={!run?.backtest.trades.length || !!busy} onClick={() => lab.watch()}>Watch it trade</button>
          <button type="button" className={chip} disabled={!run} onClick={() => lab.report(run!.id)}>Report</button>
          <button type="button" className={chip} onClick={() => lab.setPane("code")}>View code</button>
          {chat.tokens.input > 0 && <span className="ml-auto font-mono text-[10px] text-muted">{fmt.int(chat.tokens.input)} in · {fmt.int(chat.tokens.output)} out</span>}
        </div>
        <div className="flex items-end gap-2 rounded-lg border border-border px-3 py-2.5 focus-within:border-accent!">
          <span aria-hidden className="pb-px font-mono text-[13px] text-accent">›</span>
          <textarea aria-label="Message the agent" rows={Math.min(8, Math.max(1, text.split("\n").length))} value={text} placeholder="Describe a strategy, or ask about a result" onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); } }}
            className="max-h-40 min-h-5 flex-1 resize-none bg-transparent text-[13px] leading-5 text-fg outline-none placeholder:text-muted" />
          {agentBusy ? <button type="button" onClick={() => lab.stopAgent()} className="rounded-md border border-border-strong! px-2.5 py-1 text-xs text-fg">Stop</button>
            : <button disabled={!text.trim()} className="rounded-md bg-accent px-2.5 py-1 text-xs font-semibold text-accent-fg disabled:opacity-40">Send</button>}
        </div>
      </form>
    </div>
  );
}

const DOING: Record<string, string> = {
  lab_notebook: "Reading the notebook", market_anatomy: "Measuring the market", set_market: "Loading the market", propose_hypothesis: "Pre-registering",
  write_strategy: "Writing strategy.py", edit_strategy: "Editing strategy.py", run_backtest: "Running the backtest", run_gauntlet: "Running the gauntlet", conclude: "Writing the verdict",
  inspect_trades: "Reading the trades", show_on_chart: "Moving the chart", replay: "Starting the replay", open_report: "Opening the report",
};
const DID: Record<string, string> = {
  lab_notebook: "Read notebook", market_anatomy: "Measured the market", set_market: "Loaded market", propose_hypothesis: "Pre-registration",
  write_strategy: "Write strategy.py", edit_strategy: "Edit strategy.py", run_backtest: "Backtest", run_gauntlet: "Gauntlet", conclude: "Verdict",
  inspect_trades: "Read trades", show_on_chart: "Chart", replay: "Replay", open_report: "Report",
};

/** One tool call, the way a terminal agent prints it: a status dot, a verb, a short argument, then the body. */
function Step({ name, arg, tone = "done", children, action }: { name: string; arg?: string; tone?: "done" | "fail" | "live"; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="text-xs">
      <div className="flex items-baseline gap-2">
        <span aria-hidden className={`shrink-0 text-[9px] ${tone === "fail" ? "text-danger" : tone === "live" ? "animate-pulse text-warn motion-reduce:animate-none" : "text-accent"}`}>●</span>
        <span className="shrink-0 font-mono font-medium text-fg">{name}</span>
        {arg && <span className="min-w-0 truncate text-muted">{arg}</span>}
        {action && <span className="ml-auto flex shrink-0 gap-2">{action}</span>}
      </div>
      {children && <div className="ml-[5px] mt-1.5 border-l border-border pl-3.5">{children}</div>}
    </div>
  );
}

function LiveView() {
  const { live, liveCode, busy, gates } = useLab();
  if (!live) return null;
  const j = live.json ?? "";
  return (
    <div className="space-y-3">
      {live.text && <Prose text={live.text} />}
      {live.tool === "write_strategy" && liveCode ? (
        <Step name="Write strategy.py" arg={partialString(j, "note") ?? ""} tone="live"><div className="overflow-hidden rounded-md border border-border"><CodeBlock code={liveCode} live /></div></Step>
      ) : live.tool === "edit_strategy" && partialString(j, "old") ? (
        <Step name="Edit strategy.py" arg={partialString(j, "note") ?? ""} tone="live"><div className="overflow-hidden rounded-md border border-border"><Diff old={partialString(j, "old") ?? ""} next={partialString(j, "new") ?? ""} /></div></Step>
      ) : live.tool === "run_gauntlet" && gates ? (
        <Step name="Gauntlet" arg="trying to break it" tone="live"><GateList gates={gates} /></Step>
      ) : (live.status || live.tool) ? (
        <Step name={live.tool ? DOING[live.tool] ?? "Working" : live.status} arg={busy?.label && live.tool === "run_backtest" ? busy.label : ""} tone="live" />
      ) : null}
    </div>
  );
}

function TurnView({ turn, results }: { turn: Turn; results?: Turn }) {
  if (turn.role === "tool") return null;
  if (turn.role === "user") return <p className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-lg bg-surface-2 px-3.5 py-2.5 text-[13px] leading-6 text-fg">{turn.text}</p>;
  return (
    <div className="space-y-3">
      {turn.text && <Prose text={turn.text} />}
      {turn.calls.map((c) => {
        const r = results?.role === "tool" ? results.results.find((x) => x.id === c.id) : undefined;
        return <Call key={c.id} name={c.name} input={c.input} result={r?.content} failed={r?.isError} runId={r?.runId} />;
      })}
    </div>
  );
}

const link = "font-mono text-[11px] text-fg-soft underline-offset-2 hover:text-accent hover:underline";

function Call({ name, input, result, failed, runId }: { name: string; input: Record<string, unknown>; result?: string; failed?: boolean; runId?: string }) {
  const { runs } = useLab();
  const s = (k: string) => (typeof input[k] === "string" ? (input[k] as string) : "");
  const title = DID[name] ?? name;
  if (failed) return <Step name={title} tone="fail"><p className="whitespace-pre-wrap break-words font-mono text-[11.5px] leading-5 text-danger">{result?.replace(/^Error: /, "")}</p></Step>;
  const run = runId ? runs.find((r) => r.id === runId) : undefined;
  const edit = <button className={link} onClick={() => lab.setPane("code")}>Open in editor</button>;
  switch (name) {
    case "write_strategy":
      return <Step name={title} arg={s("note")} action={edit}><div className="overflow-hidden rounded-md border border-border"><CodeBlock code={s("code")} /></div>{result && <p className="mt-1.5 font-mono text-[11px] text-muted">{result}</p>}</Step>;
    case "edit_strategy":
      return <Step name={title} arg={s("note")} action={edit}><div className="overflow-hidden rounded-md border border-border"><Diff old={s("old")} next={s("new")} /></div></Step>;
    case "propose_hypothesis":
      return (
        <Step name={title} arg={s("name")}>
          <dl className="grid gap-x-4 gap-y-2 text-[12.5px] leading-5 sm:grid-cols-[7rem_1fr]">
            {([["Rule", "idea"], ["Mechanism", "mechanism"], ["Expect", "prediction"], ["Parameters", "parameters"], ["Kills it", "kill_criterion"]] as const).filter(([, k]) => s(k)).map(([label, k]) => (
              <div key={k} className="contents"><dt className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted sm:pt-0.5">{label}</dt><dd className="text-fg-soft">{s(k)}</dd></div>
            ))}
          </dl>
          <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted">Frozen before the first test</p>
        </Step>
      );
    case "run_backtest": return run ? <Step name={title} arg={s("note")}><RunCard run={run} /></Step> : <Step name={title} arg={s("note") || brief(result)} />;
    case "run_gauntlet": return run ? <Step name={title} arg={`${run.gates?.length ?? 0} gates`}><GauntletCard run={run} /></Step> : <Step name={title} arg={brief(result)} />;
    case "conclude":
      return <Step name={title} arg={s("verdict")}><p className="text-[12.5px] leading-5 text-fg-soft">{s("lesson")}</p></Step>;
    case "set_market": return <Step name={title} arg={`${s("symbol")} ${s("timeframe")}`} />;
    case "show_on_chart": case "replay": case "open_report": return <Step name={title} arg={result} />;
    default:
      return (
        <Step name={title} arg={name === "inspect_trades" ? [s("filter"), s("sort")].filter(Boolean).join(", ") : ""}>
          {result && <details><summary className="cursor-pointer list-none font-mono text-[11px] text-muted hover:text-fg">Show what it read</summary><pre className="mt-1.5 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-md bg-code-bg p-2.5 font-mono text-[11px] leading-5 text-fg-soft">{pretty(result)}</pre></details>}
        </Step>
      );
  }
}

const pretty = (s: string) => { try { return JSON.stringify(JSON.parse(s), null, 1); } catch { return s; } };
const brief = (s?: string) => { try { const j = JSON.parse(s ?? ""); return j.headline ?? `${j.trades} trades, ${fmt.r(j.expectancy_net_r, 3)} each`; } catch { return ""; } };

/** A backtest in the conversation: the numbers, the curve, and the ways into it. */
function RunCard({ run }: { run: Run }) {
  const s = run.backtest.stats, leak = run.audit?.status === "fail";
  const tiles: [string, string, boolean?][] = [
    ["Trades", fmt.int(s.n)], ["Expectancy", fmt.r(s.ev_r, 3), s.ev_r > 0], ["Win rate", fmt.pct(s.win_rate)],
    ["Profit factor", fmt.n(s.pf)], ["Sharpe", fmt.n(s.sharpe)], ["Total", fmt.r(s.total_r), s.total_r > 0], ["Max drawdown", `${s.max_dd_r.toFixed(1)}R`],
  ];
  return (
    <div className="overflow-hidden rounded-md border border-border">
      {leak && <p role="alert" className="border-b border-border bg-danger/10 px-3 py-2 text-xs font-medium text-danger">This version sees the future. Ignore the numbers until it is fixed.</p>}
      <dl className={`grid grid-cols-4 gap-px bg-border sm:grid-cols-7 ${leak ? "opacity-50" : ""}`}>
        {tiles.map(([k, v, good]) => (
          <div key={k} className="bg-bg px-2.5 py-2"><dt className="truncate font-mono text-[9.5px] uppercase tracking-[0.06em] text-muted">{k}</dt>
            <dd className={`mt-0.5 font-mono text-[13px] font-semibold tabular-nums ${good === undefined ? "text-fg" : good ? "text-accent" : "text-danger"}`}>{v}</dd></div>
        ))}
      </dl>
      {s.n > 0 && <div className="border-t border-border px-2 pt-2" dangerouslySetInnerHTML={{ __html: equitySvg([{ ...run.backtest.equity, color: "var(--accent)" }], 640, 96) }} />}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-3 py-2">
        <span className="mr-auto font-mono text-[10.5px] text-muted">{run.strategyName} v{run.versionN} · {run.market.symbol} {run.market.tf} · {run.costName}</span>
        {s.n > 0 && <button className={link} onClick={() => lab.watch(run.id)}>▶ Watch it trade</button>}
        {s.n > 0 && <button className={link} onClick={() => { lab.showRun(run.id); lab.reveal("trades"); }}>Trades</button>}
        <button className={link} onClick={() => lab.report(run.id)}>Report</button>
      </div>
    </div>
  );
}

const MARK: Record<string, [string, string]> = { pass: ["✓", "text-accent"], warn: ["!", "text-warn"], fail: ["✕", "text-danger"], skip: ["–", "text-muted"], queued: ["·", "text-muted"], running: ["◌", "text-warn"] };

function GateList({ gates }: { gates: Gate[] }) {
  return (
    <ol className="font-mono text-[11.5px] leading-6">
      {gates.map((g, i) => (
        <li key={g.id} className="flex gap-2">
          <span className="w-5 shrink-0 text-right text-muted/70">{String(i + 1).padStart(2, "0")}</span>
          <span className={`w-3 shrink-0 text-center font-bold ${MARK[g.status][1]} ${g.status === "running" ? "animate-pulse motion-reduce:animate-none" : ""}`}>{MARK[g.status][0]}</span>
          <span className={`w-44 shrink-0 truncate ${g.status === "queued" || g.status === "skip" ? "text-muted" : "text-fg"}`}>{g.title}</span>
          <span className="min-w-0 flex-1 truncate font-sans text-muted" title={g.summary}>{g.status === "running" && g.progress !== undefined ? `${Math.round(g.progress * 100)}%` : g.summary}</span>
        </li>
      ))}
    </ol>
  );
}

function GauntletCard({ run }: { run: Run }) {
  const v = run.verdict!, tone = { killed: "text-danger", unproven: "text-warn", survived: "text-accent" }[v.verdict];
  const f = v.verdict === "killed" ? null : forward(run);
  return (
    <div className="overflow-hidden rounded-md border border-border">
      <p className={`border-b border-border px-3 py-2 text-sm font-semibold ${tone}`}>{v.headline}</p>
      <div className="px-3 py-2"><GateList gates={run.gates ?? []} /></div>
      {f && <p className="border-t border-border px-3 py-2 text-xs leading-5 text-fg-soft">Plan around <b className="font-mono font-semibold text-fg">{fmt.r(f.plan_around_r_per_year)}</b> a year, not the backtest&apos;s {fmt.r(f.backtest_r_per_year)}. <span className="text-muted">{f.why}</span></p>}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-3 py-2">
        <span className="mr-auto font-mono text-[10.5px] text-muted">{fmt.int(run.trials)} configurations counted on {run.market.symbol}</span>
        <button className={link} onClick={() => lab.showRun(run.id)}>Open the gauntlet</button>
        <button className={link} onClick={() => lab.report(run.id)}>Report</button>
      </div>
    </div>
  );
}
