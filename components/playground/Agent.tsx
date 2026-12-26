"use client";

import { useEffect, useRef, useState } from "react";
import { forgetKeys, forward, lab, readKeys, useLab, writeKeys } from "@/lib/playground/lab";
import { defaultModel, listModels, partialString, PROVIDERS, type ProviderId, type Usage } from "@/lib/playground/llm";
import { gateName, money, usd, verdictLine } from "@/lib/playground/plain";
import { equitySvg } from "@/lib/playground/plots";
import type { Gate, Run, Turn } from "@/lib/playground/types";
import { errText, fmt } from "@/lib/playground/util";
import { CodeBlock, Diff, Prose } from "./Code";
import { SkillsDialog } from "./Skills";

const field = "w-full rounded-md border border-border bg-bg px-2.5 py-2 text-xs text-fg outline-none focus:border-accent!";
const chip = "rounded-md border border-border px-2 py-1 font-mono text-[11px] text-fg-soft transition hover:border-border-strong! hover:text-fg disabled:opacity-40";

export function Agent() {
  const { conn } = useLab();
  return conn ? <Conversation /> : <Connect onDone={() => {}} canCancel={false} />;
}

function Connect({ onDone, canCancel }: { onDone: () => void; canCancel: boolean }) {
  const [saved] = useState(readKeys);
  const [provider, setProvider] = useState<ProviderId>(saved.conn?.provider ?? "anthropic");
  const [key, setKey] = useState(saved.keys[provider] ?? "");
  const [base, setBase] = useState(saved.bases.custom ?? PROVIDERS.custom.base);
  const [remember, setRemember] = useState(saved.remembered);
  const [state, setState] = useState<{ busy: boolean; error: string }>({ busy: false, error: "" });
  const [found, setFound] = useState<Awaited<ReturnType<typeof listModels>> | null>(null); // the key checked out; now pick a model
  const [model, setModel] = useState("");
  const p = PROVIDERS[provider];

  const connect = async () => {
    setState({ busy: true, error: "" });
    try {
      const k = key.trim(), models = await listModels({ provider, key: k, base });
      if (!models.length) throw new Error("Connected, but no usable models were listed.");
      if (!found) { setFound(models); setModel(defaultModel(provider, models)); setState({ busy: false, error: "" }); return; }
      const conn = { provider, key: k, base: provider === "custom" ? base : undefined, model: models.some((m) => m.id === model) ? model : defaultModel(provider, models) };
      const { keys, bases } = readKeys();
      writeKeys({ conn, keys: { ...keys, [provider]: k }, bases: provider === "custom" ? { ...bases, custom: base } : bases }, remember);
      lab.connect(conn, models);
      onDone();
    } catch (e) {
      const m = errText(e);
      setState({ busy: false, error: m === "Failed to fetch" ? `Could not reach ${p.label}.${provider === "custom" ? " Is it running, and does it allow requests from this page?" : ""}` : m });
    }
  };
  const forget = () => { forgetKeys(); setKey(""); lab.connect(null, []); };

  return (
    <form className="h-full overflow-y-auto p-4" onSubmit={(e) => { e.preventDefault(); void connect(); }}>
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">(Connect an AI)</p>
      <h3 className="mt-2 text-lg font-semibold tracking-tight text-fg">Describe your strategy. Watch it trade.</h3>
      <p className="mt-1.5 max-w-prose text-[13px] leading-6 text-muted">Say it the way you would to another trader: &ldquo;buy the pullback, sell at the old high&rdquo;. The AI turns it into exact rules, replays every trade on the chart, tests it and writes you a plan. No coding.</p>
      <details className="mt-2 max-w-prose text-[13px] leading-6 text-muted">
        <summary className="cursor-pointer text-fg-soft hover:text-fg">What is an API key, and do I have one?</summary>
        <p className="mt-1.5">It is a password that lets this page use an AI on your behalf. A ChatGPT, Claude or Gemini chat subscription does not include one: the key comes from the same company&apos;s developer site, and is usually pay-as-you-go. Google offers a free tier, which is the cheapest way to try this.</p>
        <ol className="mt-1.5 list-decimal space-y-0.5 pl-5"><li>Pick a provider below and press <b className="font-medium text-fg-soft">Get one</b>.</li><li>Sign in there, create a key and copy it.</li><li>Paste it here. It stays in this browser and is sent only to that provider.</li></ol>
        <p className="mt-1.5">Without a key you can still load a ready-made strategy from the Code tab and run every test.</p>
      </details>
      <div role="radiogroup" aria-label="Provider" className="mt-3 flex flex-wrap gap-1.5">
        {(Object.keys(PROVIDERS) as ProviderId[]).map((id) => (
          <button type="button" role="radio" aria-checked={provider === id} key={id} onClick={() => { setProvider(id); setKey(saved.keys[id] ?? ""); setFound(null); setState({ busy: false, error: "" }); }}
            className={`rounded-md border px-2.5 py-1 text-xs transition ${provider === id ? "border-accent! bg-accent-soft font-medium text-accent" : "border-border text-fg-soft hover:border-border-strong!"}`}>{PROVIDERS[id].label}</button>
        ))}
      </div>
      <div className="mt-3 grid max-w-md gap-2.5">
        {provider === "custom" && <label className="text-xs text-fg-soft">Address (OpenAI-compatible)<input className={`mt-1 ${field}`} value={base} onChange={(e) => setBase(e.target.value)} spellCheck={false} /></label>}
        <label className="text-xs text-fg-soft">API key {p.keyUrl && <a className="ml-1 text-accent hover:underline" href={p.keyUrl} target="_blank" rel="noreferrer">Get one</a>}
          <input className={`mt-1 font-mono ${field}`} type="password" autoComplete="off" value={key} placeholder={p.hint} onChange={(e) => { setKey(e.target.value); setFound(null); }} /></label>
        {found && (
          <label className="text-xs text-fg-soft">Model <span className="text-muted">({found.length} available with this key. You can switch at any time above the chat.)</span>
            <select aria-label="Choose a model" className={`mt-1 ${field}`} value={model} onChange={(e) => setModel(e.target.value)}>{found.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></label>
        )}
        <label className="flex items-start gap-2 text-xs leading-5 text-fg-soft"><input type="checkbox" className="mt-1 accent-[var(--accent)]" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span>Remember on this device. Otherwise the key is forgotten when you close the tab.</span></label>
        {state.error && <p role="alert" className="text-xs leading-5 text-danger">{state.error}</p>}
        <div className="flex gap-2">
          <button disabled={state.busy || (provider !== "custom" && !key.trim())} className="rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-fg disabled:opacity-40">{state.busy ? "Checking key…" : found ? "Start" : "Connect"}</button>
          {canCancel && <button type="button" onClick={onDone} className="rounded-lg border border-border px-3 py-2 text-xs text-fg-soft">Cancel</button>}
          {canCancel && <button type="button" onClick={forget} className="rounded-lg px-3 py-2 text-xs text-muted hover:text-danger">Forget all keys</button>}
        </div>
        <p className="text-[11px] leading-4 text-muted"><button type="button" className="text-accent hover:underline" onClick={() => lab.set({ hub: "ai" })}>Several AIs, a fast helper model, data keys and privacy →</button></p>
        <p className="text-[11px] leading-4 text-muted">The key goes from this browser straight to {provider === "custom" ? "that address" : p.label} and nowhere else. It is kept out of the notebook, its exports, and the sandbox that runs strategy code. Your messages, code and test results are sent to the provider.</p>
      </div>
    </form>
  );
}

const STARTERS: [string, string][] = [
  ["Buy the pullback", "In an uptrend, I buy when price pulls back and then turns up again. I get out when it reaches the previous high, or if it drops below the low of the pullback."],
  ["Trade the breakout", "I buy when price breaks above the high of the last 50 bars, and sell short when it breaks the low. Stop 2 ATR away. I hold until it breaks the other way over 20 bars."],
  ["Oversold bounce", "When RSI drops below 30 I buy, and I sell when RSI gets back above 50. I only do this when price is above its 200-bar average."],
  ["Test what is here", "Explain the strategy in the editor in plain words, test it properly, and tell me if it is worth trading."],
];

/** Where the current idea stands in the protocol. Read from what is on record, so it cannot be skipped ahead. */
function Protocol() {
  const { current, runs, versions } = useLab();
  const mine = runs.filter((r) => r.strategyId === current?.id);
  const done = [
    !!current?.hypothesis, versions.some((v) => v.strategyId === current?.id), mine.length > 0,
    mine.some((r) => r.kind === "gauntlet"), mine.some((r) => r.kind === "holdout"), !!current?.conclusion,
  ];
  const steps = ["Rules", "Code", "Backtest", "Gauntlet", "Unseen year", "Verdict"];
  const at = done.lastIndexOf(true) + 1;
  return (
    <ol aria-label="Where this strategy stands" className="flex shrink-0 items-center gap-x-3 overflow-x-auto border-b border-border px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.06em]">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className={`flex shrink-0 items-center gap-1.5 ${done[i] ? "text-fg-soft" : i === at ? "text-accent" : "text-muted/60"}`}>
          <span className={done[i] ? "text-accent" : ""}>{done[i] ? "✓" : `0${i + 1}`}</span>{s}
        </li>
      ))}
    </ol>
  );
}

function Conversation() {
  const { chat, chats, live, liveCode, agentBusy, agentError, conn, models, busy, gates, run, dev, fast, fastModels, researching, ask } = useLab();
  const [text, setText] = useState(""), [quick, setQuick] = useState(false), [skillsOpen, setSkillsOpen] = useState(false);
  const useFast = quick && !!fast;
  useEffect(() => { if (fast && !fastModels.length) listModels(fast).then((m) => lab.set({ fastModels: m }), () => {}); }, [fast, fastModels.length]);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  useEffect(() => { // after a reload the key is known but the model list is not
    if (conn && !models.length) listModels(conn).then((m) => lab.set({ models: m }), (e) => lab.set({ agentError: errText(e) }));
  }, [conn, models.length]);
  useEffect(() => { if (stick.current) end.current?.scrollIntoView({ block: "end" }); }, [chat, live, liveCode, agentError, gates]);

  const ta = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { // the box grows with what is typed, wrapped lines included, then scrolls
    const el = ta.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [text]);
  const send = (t: string) => {
    if (!t.trim()) return;
    if (ask) { stick.current = true; setText(""); lab.answer(t); } // the agent is waiting on a question: this is the answer
    else if (!agentBusy) { stick.current = true; setText(""); void lab.send(t, { quick: useFast }); }
  };
  const pick = (model: string) => {
    const next = { ...conn!, model };
    writeKeys({ conn: next });
    lab.connect(next, models);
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
        <button onClick={() => setSkillsOpen(true)} title="The procedures the assistant can load, the voice it writes in, and the research pinned to its context" className="shrink-0 text-muted hover:text-fg">Skills</button>
        <button onClick={() => lab.set({ hub: "ai" })} disabled={agentBusy} title="Add more AIs, pick a fast helper model, manage keys and privacy" className="shrink-0 text-muted hover:text-fg disabled:opacity-40">AI &amp; keys</button>
      </div>
      {skillsOpen && <SkillsDialog onClose={() => setSkillsOpen(false)} />}
      <Protocol />
      <div ref={box} onScroll={() => { const b = box.current!; stick.current = b.scrollHeight - b.scrollTop - b.clientHeight < 80; }} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5" aria-live="polite">
        {!chat.turns.length && (
          <div className="mx-auto max-w-xl pt-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">(New idea)</p>
            <h3 className="mt-2 text-xl font-semibold leading-tight tracking-tight text-fg">Tell me the strategy.<br /><span className="text-muted">I will turn it into exact rules, show you every trade, and test it honestly.</span></h3>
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
            <button onClick={() => lab.reveal("mission")} className="mt-4 text-left text-[13px] leading-5 text-muted transition hover:text-fg">No idea yet? <span className="text-accent">Start a research mission</span>: it plans experiments and works through them until one holds up, or none does.</button>
          </div>
        )}
        {chat.turns.map((t, i) => <TurnView key={i} turn={t} results={chat.turns[i + 1]} />)}
        {live && <LiveView />}
        {agentError && <p role="alert" className="rounded-md border border-danger/40! px-3 py-2 text-xs leading-5 text-danger">{agentError}</p>}
        <div ref={end} />
      </div>
      <MissionBar />
      {ask && (
        <div role="group" aria-label="The agent is asking you" className="max-h-[50%] shrink-0 overflow-y-auto border-t border-accent/50! bg-accent-soft/50 p-3">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-accent">(Your call)</p>
          <p className="mt-1 text-[13px] font-medium leading-5 text-fg">{ask.question}</p>
          <div className="mt-2 grid gap-1.5">
            {ask.options.map((o, i) => (
              <button key={o.label} type="button" onClick={() => { stick.current = true; lab.answer(o.detail ? o.label + ": " + o.detail : o.label); }} className="rounded-md border border-border bg-bg px-3 py-2 text-left transition hover:border-accent!">
                <span className="text-[13px] font-medium text-fg">{o.label}{i === 0 && <span className="ml-2 font-mono text-[10px] font-normal text-accent">suggested</span>}</span>
                {o.detail && <span className="mt-0.5 block text-xs leading-5 text-muted">{o.detail}</span>}
              </button>
            ))}
          </div>
        </div>
      )}
      <form className="shrink-0 border-t border-border p-3" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <button type="button" className={chip} disabled={!idle || !dev} onClick={() => void lab.runAndShow()}>Backtest</button>
          <button type="button" className={chip} disabled={!idle || !dev} onClick={() => void lab.gauntlet()}>Gauntlet</button>
          <button type="button" className={chip} disabled={!run?.backtest.trades.length || !!busy} onClick={() => lab.watch()}>Watch it trade</button>
          <button type="button" className={chip} disabled={!run} onClick={() => lab.reveal("simulate")}>Account sim</button>
          <button type="button" className={chip} disabled={agentBusy || !!researching} title="Ask the AI to look up what published research says about the current idea" onClick={() => send("Research what is already known about this idea before we go further: what the published evidence says, how strong it is, and what it suggests we test.")}>Research it</button>
          <button type="button" className={chip} onClick={() => lab.reveal("plan")}>Trade plan</button>
          <button type="button" className={chip} disabled={!run} onClick={() => lab.report(run!.id)}>Report</button>
          <button type="button" className={chip} onClick={() => lab.setPane("code")}>View code</button>
          <Meter t={chat.tokens} saving={!!chat.lean} />
        </div>
        <div className="flex items-end gap-2 rounded-lg border border-border px-3 py-2 focus-within:border-accent!">
          <span aria-hidden className="pb-[3px] font-mono text-[13px] leading-5 text-accent">›</span>
          <textarea ref={ta} aria-label="Message the agent" rows={1} value={text} placeholder={ask ? "Or type your own answer" : "Describe a strategy, or ask about a result"} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); } }}
            className="max-h-[40vh] min-h-[26px] flex-1 resize-none overflow-y-auto bg-transparent py-[3px] text-[13px] leading-5 text-fg outline-none placeholder:text-muted" />
          {fast && fast.model !== conn!.model && !agentBusy && (
            <button type="button" role="switch" aria-checked={quick} onClick={() => setQuick(!quick)} title={`Answer the next message with the fast AI (${fast.model}) instead of ${conn!.model}. Good for quick questions.`}
              className={`rounded-md border px-2 py-1 font-mono text-[11px] transition ${quick ? "border-accent! bg-accent-soft text-accent" : "border-border text-muted hover:text-fg"}`}>⚡ Fast</button>
          )}
          {ask && text.trim() ? <button className="rounded-md bg-accent px-2.5 py-1 text-xs font-semibold text-accent-fg">Answer</button> : null}
          {agentBusy ? <button type="button" onClick={() => lab.stopAgent()} className="rounded-md border border-border-strong! px-2.5 py-1 text-xs text-fg">Stop</button>
            : <button disabled={!text.trim()} className="rounded-md bg-accent px-2.5 py-1 text-xs font-semibold text-accent-fg disabled:opacity-40">Send</button>}
        </div>
      </form>
    </div>
  );
}

/** Tokens this conversation has cost so far: the provider's own count when it sends one, otherwise an estimate, and said so. */
function Meter({ t, saving }: { t: Usage; saving: boolean }) {
  if (!t.input && !t.output) return null;
  const why = [
    t.estimated ? "An estimate: this AI sent no token count for at least one reply, so characters were divided by 4." : "Counted by the AI provider.",
    "Sent is everything sent to the AI in this conversation; each step sends the conversation again.",
    t.cacheRead !== undefined ? `${fmt.int(t.cacheRead)} of it came from the provider's cache, which costs a fraction of the price${t.cacheWrite ? `; ${fmt.int(t.cacheWrite)} was stored in it` : ""}.` : "This provider did not say how much came from its cache.",
    saving ? "Token saving is on for this conversation." : "Token saving is off for this conversation. Change it under AI & keys; it applies to new conversations.",
  ].join(" ");
  return (
    <span data-testid="token-meter" title={why} className="ml-auto cursor-help font-mono text-[10px] text-muted">
      {t.estimated ? "about " : ""}{fmt.int(t.input)} tokens sent · {fmt.int(t.output)} received{t.cacheRead ? ` · ${fmt.int(t.cacheRead)} from cache` : ""}{t.estimated ? " (estimate)" : ""}
    </span>
  );
}

/** The open research mission of this conversation: where it stands, and the way to stop or resume it. */
function MissionBar() {
  const { missions, chat, agentBusy } = useLab();
  const m = missions.find((x) => x.chatId === chat.id && x.status !== "done");
  if (!m) return null;
  const done = m.experiments.filter((e) => e.status !== "planned").length, next = m.experiments.find((e) => e.status === "planned");
  return (
    <div className="flex shrink-0 items-center gap-2.5 border-t border-border px-3 py-1.5 text-xs">
      <span aria-hidden className={`text-[9px] ${m.status === "running" ? "animate-pulse text-accent motion-reduce:animate-none" : "text-warn"}`}>●</span>
      <button className="min-w-0 truncate text-left text-fg-soft hover:text-fg" onClick={() => lab.reveal("mission")} title="Open the research plan">
        <span className="font-medium text-fg">Research mission</span> · {done} of {m.experiments.length} settled{m.status === "running" && next ? " · on: " + next.title : m.status === "paused" ? " · paused" : ""}
      </button>
      <span className="ml-auto flex shrink-0 gap-1.5">
        {m.status === "running" && agentBusy ? <button className="rounded-md border border-border px-2 py-0.5 text-fg-soft hover:text-fg" onClick={() => lab.stopMission()}>Stop mission</button>
          : !agentBusy && <button className="rounded-md border border-border px-2 py-0.5 text-fg-soft hover:text-fg" onClick={() => void lab.resumeMission()}>Resume</button>}
      </span>
    </div>
  );
}

const DOING: Record<string, string> = {
  set_costs: "Setting costs", set_dates: "Setting the dates", set_account: "Setting the account", ask_user: "Waiting for your answer",
  research: "Researching", find_sources: "Searching for sources", read_page: "Reading the page", remember: "Saving to memory", simulate_account: "Simulating the account", book_report: "Building the book",
  lab_notebook: "Reading the notebook", order_flow: "Reading the order flow", regime_report: "Finding where it earns and loses", portfolio_fit: "Checking how it fits with your other strategies", test_change: "Testing the change against a control", market_anatomy: "Measuring the market", set_market: "Loading the market", propose_hypothesis: "Writing down the rules", write_plan: "Writing the trade plan",
  write_strategy: "Writing strategy.py", edit_strategy: "Editing strategy.py", run_backtest: "Running the backtest", run_gauntlet: "Running the gauntlet", conclude: "Writing the verdict",
  write_indicator: "Writing the indicator", walk_forward: "Walking the parameter forward", plan_experiments: "Planning the experiments", record_experiment: "Recording the result", finish_mission: "Closing the mission", sweep_parameter: "Sweeping the parameter", monte_carlo: "Reshuffling the trades",
  inspect_trades: "Reading the trades", show_on_chart: "Moving the chart", replay: "Starting the replay", open_report: "Opening the report",
  more_tools: "Getting a tool", read_result: "Reading a result again", use_skill: "Loading a skill", save_skill: "Saving a skill", edge_confidence: "Putting error bars on it", breakeven_cost: "Finding the break-even cost", stress_test: "Stressing the fills", overfit_check: "Measuring overfitting", parameter_ensemble: "Trading every setting together", optimise_book: "Weighing the legs", volatility_target: "Sizing by volatility", study_signal: "Studying the signal",
};
const DID: Record<string, string> = {
  set_costs: "Set costs", set_dates: "Set dates", set_account: "Set account", ask_user: "Asked you",
  lab_notebook: "Read notebook", order_flow: "Order flow", regime_report: "Where it earns and loses", portfolio_fit: "Portfolio fit", test_change: "Change test", market_anatomy: "Measured the market", set_market: "Loaded market", propose_hypothesis: "Your rules", write_plan: "Trade plan",
  write_strategy: "Write strategy.py", edit_strategy: "Edit strategy.py", run_backtest: "Backtest", run_gauntlet: "Gauntlet", conclude: "Verdict",
  inspect_trades: "Read trades", show_on_chart: "Chart", replay: "Replay", open_report: "Report", sweep_parameter: "Parameter sweep", monte_carlo: "Monte Carlo",
  research: "Research", find_sources: "Find sources", read_page: "Read page", remember: "Remembered", forget_memory: "Forgot", simulate_account: "Account simulation", book_report: "Book report",
  write_indicator: "Indicator", walk_forward: "Walk-forward", plan_experiments: "Research plan", record_experiment: "Experiment", finish_mission: "Mission closed",
  more_tools: "Looked up a tool", read_result: "Read a result again", use_skill: "Skill", save_skill: "Saved skill", edge_confidence: "Confidence", breakeven_cost: "Break-even cost", stress_test: "Stress test", overfit_check: "Overfitting check", parameter_ensemble: "Parameter ensemble", optimise_book: "Book weights", volatility_target: "Volatility target", study_signal: "Signal study",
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
  const { live, liveCode, busy, gates, researching } = useLab();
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
        <Step name={live.tool ? DOING[live.tool] ?? "Working" : live.status} arg={researching && (live.tool === "research" || live.tool === "find_sources") ? `${researching.step}${researching.found ? ` · ${researching.found} sources` : ""}` : busy?.label && live.tool === "run_backtest" ? busy.label : ""} tone="live" />
      ) : null}
    </div>
  );
}

function TurnView({ turn, results }: { turn: Turn; results?: Turn }) {
  if (turn.role === "tool") return null;
  if (turn.role === "user" && turn.auto) return <p className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted"><span className="h-px flex-1 bg-border" />The lab kept it going<span className="h-px flex-1 bg-border" /></p>;
  if (turn.role === "user") return <p className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-lg bg-surface-2 px-3.5 py-2.5 text-[13px] leading-6 text-fg">{turn.text}</p>;
  return (
    <div className="space-y-3">
      {turn.text && <Prose text={turn.text} />}
      {turn.calls.map((c) => {
        const r = results?.role === "tool" ? results.results.find((x) => x.id === c.id) : undefined;
        const shown = unwrap(c, r?.content);
        return <Call key={c.id} name={shown.name} input={shown.input} result={r?.content} failed={r?.isError} runId={r?.runId} />;
      })}
    </div>
  );
}

/** A tool run through more_tools is shown as the tool itself. Asking more_tools what a tool takes stays a lookup. */
function unwrap(c: { name: string; input: Record<string, unknown> }, result?: string): { name: string; input: Record<string, unknown> } {
  const tool = c.name === "more_tools" && typeof c.input.tool === "string" ? c.input.tool : "", args = c.input.args;
  if (!tool || (args === undefined && (result === undefined || result.startsWith(tool + ": ")))) return tool ? { name: c.name, input: { note: tool } } : c;
  let input: unknown = args;
  if (typeof args === "string") { try { input = JSON.parse(args); } catch { input = {}; } }
  return { name: tool, input: input && typeof input === "object" && !Array.isArray(input) ? (input as Record<string, unknown>) : {} };
}

const link = "cursor-pointer font-mono text-[11px] text-fg-soft underline-offset-2 hover:text-accent hover:underline";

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
            {([["The rule", "idea"], ["Why it might work", "mechanism"], ["Expect", "prediction"], ["Settings", "parameters"], ["Proves it wrong", "kill_criterion"]] as const).filter(([, k]) => s(k)).map(([label, k]) => (
              <div key={k} className="contents"><dt className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted sm:pt-0.5">{label}</dt><dd className="text-fg-soft">{s(k)}</dd></div>
            ))}
          </dl>
          <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted">Written down before testing, so the result cannot bend it</p>
        </Step>
      );
    case "run_backtest": return run ? <Step name={title} arg={s("note")}><RunCard run={run} /></Step> : <Step name={title} arg={s("note") || brief(result)} />;
    case "run_gauntlet": return run ? <Step name={title} arg={`${run.gates?.length ?? 0} gates`}><GauntletCard run={run} /></Step> : <Step name={title} arg={brief(result)} />;
    case "conclude":
      return <Step name={title} arg={s("verdict")}><p className="text-[12.5px] leading-5 text-fg-soft">{s("lesson")}</p></Step>;
    case "set_market": return <Step name={title} arg={`${s("symbol")} ${s("timeframe")}`} />;
    case "research": case "find_sources": {
      let j: { summary?: string; ideas?: { rule: string }[]; sources?: { n: number; title: string; url: string; who?: string }[] } = {};
      try { j = JSON.parse(result ?? "{}"); } catch { /* still running */ }
      return (
        <Step name={title} arg={s("question") || s("query")} action={<button className={link} onClick={() => lab.reveal("research")}>Open research</button>}>
          {j.sources && (
            <div className="rounded-md border border-border px-3 py-2.5">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted">{j.sources.length} sources{j.ideas?.length ? ` · ${j.ideas.length} ideas to test` : ""}</p>
              <ol className="mt-1.5 space-y-1">
                {j.sources.slice(0, 5).map((x) => <li key={x.n} className="flex gap-2 text-xs leading-5"><span className="w-5 shrink-0 font-mono text-[11px] text-muted">[{x.n}]</span><a href={x.url} target="_blank" rel="noreferrer noopener" className="min-w-0 truncate text-fg-soft underline-offset-2 hover:text-accent hover:underline">{x.title}</a>{x.who && <span className="hidden shrink-0 text-muted sm:inline">{x.who}</span>}</li>)}
              </ol>
              {j.sources.length > 5 && <p className="mt-1 text-[11px] text-muted">and {j.sources.length - 5} more in the Research panel</p>}
            </div>
          )}
        </Step>
      );
    }
    case "write_indicator": {
      const j = parse(result) as { saved_as?: string; lines?: { name: string; drawn_on: string; repaints: boolean }[]; warnings?: string[] } | null;
      return (
        <Step name={title} arg={j?.saved_as ?? s("name")} tone={failed ? "fail" : "done"} action={<><button className={link} onClick={() => lab.reveal("chart")}>See it on the chart</button><button className={link} onClick={() => lab.reveal("indicators")}>Open code</button></>}>
          {failed ? <p className="whitespace-pre-wrap font-mono text-[11.5px] leading-5 text-danger">{result}</p> : (
            <>
              {s("note") && <p className="text-[12.5px] leading-5 text-fg-soft">{s("note")}</p>}
              {j?.lines && <p className="mt-1 font-mono text-[11px] leading-5 text-muted">{j.lines.map((l) => l.name + " · " + l.drawn_on + (l.repaints ? " · REPAINTS" : "")).join("   ")}</p>}
              {j?.warnings?.map((w) => <p key={w} className="mt-1 text-[12px] leading-5 text-danger">{w}</p>)}
            </>)}
        </Step>);
    }
    case "walk_forward": {
      const j = parse(result) as { folds?: { fold: number; chosen_value?: number; out_of_sample?: { total_r: number; trades: number }; default_value_same_window?: { total_r: number } }[]; out_of_sample_total?: { retuned_each_fold: { total_r: number }; default_value_never_retuned: { total_r: number } } } | null;
      if (failed || !j?.folds) return <Step name={title} arg={brief(result)} tone={failed ? "fail" : "done"} />;
      const r1 = (x?: number) => (x == null ? "–" : (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(1) + "R");
      return (
        <Step name={title} arg={s("name") + " · " + s("values")}>
          <table className="w-full max-w-md text-[11.5px] tabular-nums">
            <thead className="text-left text-muted"><tr><th className="font-normal">Fold</th><th className="font-normal">Chose</th><th className="text-right font-normal">Unseen stretch</th><th className="text-right font-normal">Default, same stretch</th></tr></thead>
            <tbody>{j.folds.map((f) => <tr key={f.fold} className="border-t border-border"><td className="py-1">{f.fold}</td><td className="font-mono">{f.chosen_value ?? "–"}</td><td className="text-right font-mono">{r1(f.out_of_sample?.total_r)}</td><td className="text-right font-mono">{r1(f.default_value_same_window?.total_r)}</td></tr>)}
              {j.out_of_sample_total && <tr className="border-t border-border font-medium text-fg"><td className="py-1" colSpan={2}>All unseen stretches</td><td className="text-right font-mono">{r1(j.out_of_sample_total.retuned_each_fold.total_r)}</td><td className="text-right font-mono">{r1(j.out_of_sample_total.default_value_never_retuned.total_r)}</td></tr>}
            </tbody>
          </table>
        </Step>);
    }
    case "plan_experiments": {
      const rows = s("experiments").split(/\n+/).map((x) => x.split("|").map((y) => y.trim())).filter((x) => x[0]);
      return (
        <Step name={title} arg={failed ? brief(result) : rows.length + " experiments"} tone={failed ? "fail" : "done"} action={<button className={link} onClick={() => lab.reveal("mission")}>Open the plan</button>}>
          <ol className="space-y-1 text-[12.5px] leading-5 text-fg-soft">{rows.map((r, i) => <li key={i}><span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</span> <span className="font-medium text-fg">{r[0]}</span>{r[1] ? " · " + r[1] : ""}</li>)}</ol>
        </Step>);
    }
    case "record_experiment":
      return <Step name={title} arg={failed ? brief(result) : `${s("experiment")} · ${s("outcome")}`} tone={failed ? "fail" : "done"}>{!failed && <p className="text-[12.5px] leading-5 text-fg-soft">{s("result")} <span className="text-muted">Lesson: {s("lesson")}</span></p>}</Step>;
    case "finish_mission": return <Step name={title} arg={failed ? brief(result) : s("outcome")} tone={failed ? "fail" : "done"} action={<button className={link} onClick={() => lab.reveal("mission")}>Open the plan</button>} />;
    case "read_page": return <Step name={title} arg={s("url").replace(/^https?:\/\//, "").slice(0, 70)} />;
    case "remember": return <Step name={title} arg={s("kind")} action={<button className={link} onClick={() => lab.reveal("memory")}>Open memory</button>}><p className="text-[12.5px] leading-5 text-fg-soft">{s("note")}</p></Step>;
    case "forget_memory": return <Step name={title} arg={result} />;
    case "simulate_account": {
      let j: { in_plain_words?: string[] } = {};
      try { j = JSON.parse(result ?? "{}"); } catch { /* still running */ }
      return <Step name={title} arg={s("balance") ? `$${Number(s("balance")).toLocaleString("en-US")}${s("risk_pct") ? `, ${s("risk_pct")}% a trade` : ""}` : ""} action={<button className={link} onClick={() => lab.reveal("simulate")}>Open simulator</button>}>{j.in_plain_words?.slice(0, 1).map((w, i) => <p key={i} className="text-[12.5px] leading-5 text-fg-soft">{w}</p>)}</Step>;
    }
    case "show_on_chart": case "replay": case "open_report": return <Step name={title} arg={result} />;
    case "set_costs": case "set_dates": case "set_account":
      return <Step name={title} arg={s("reason")}>{result && <p className="text-[12.5px] leading-5 text-fg-soft">{result.split(". Every test")[0].split(". Earlier")[0].replace(/\.+$/, "")}.</p>}</Step>;
    case "ask_user":
      return <Step name={title} arg={s("question")}>{result && <p className="text-[12.5px] leading-5 text-fg-soft">{result.replace(/^The person answered: /, "You chose: ")}</p>}</Step>;
    case "use_skill": case "save_skill":
      return <Step name={title} arg={s("skill") || s("name")}>{result && <details><summary className="cursor-pointer list-none font-mono text-[11px] text-muted hover:text-fg">Show the steps</summary><pre className="mt-1.5 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-md bg-code-bg p-2.5 font-sans text-[11.5px] leading-5 text-fg-soft">{name === "save_skill" ? s("steps") : result}</pre></details>}</Step>;
    case "edge_confidence": case "breakeven_cost": case "stress_test": case "overfit_check": case "parameter_ensemble": case "optimise_book": case "volatility_target": case "study_signal": {
      const j = (parse(result) ?? {}) as { status?: string; summary?: string };
      const [mark, tone] = MARK[j.status ?? ""] ?? ["·", "text-muted"];
      return (
        <Step name={title} arg={s("grid") || s("of")}>
          {j.summary && <p className="text-[12.5px] leading-5 text-fg-soft"><span className={`mr-1.5 font-mono ${tone}`}>{mark}</span>{j.summary}</p>}
          {result && <details className="mt-1"><summary className="cursor-pointer list-none font-mono text-[11px] text-muted hover:text-fg">Show the numbers</summary><pre className="mt-1.5 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-md bg-code-bg p-2.5 font-mono text-[11px] leading-5 text-fg-soft">{pretty(result)}</pre></details>}
        </Step>
      );
    }
    default:
      return (
        <Step name={title} arg={name === "inspect_trades" ? [s("filter"), s("sort")].filter(Boolean).join(", ") : name === "more_tools" ? s("note").replace(/_/g, " ") : name === "read_result" ? "result " + s("id") : ""}>
          {result && <details><summary className="cursor-pointer list-none font-mono text-[11px] text-muted hover:text-fg">Show what it read</summary><pre className="mt-1.5 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-md bg-code-bg p-2.5 font-mono text-[11px] leading-5 text-fg-soft">{pretty(result)}</pre></details>}
        </Step>
      );
  }
}

const pretty = (s: string) => { try { return JSON.stringify(JSON.parse(s), null, 1); } catch { return s; } };
const parse = (s?: string): unknown => { try { return JSON.parse(s ?? ""); } catch { return null; } };
const brief = (s?: string) => { try { const j = JSON.parse(s ?? ""); return j.headline ?? `${j.trades} trades, ${fmt.r(j.expectancy_net_r, 3)} each`; } catch { return ""; } };

/** A backtest in the conversation: the numbers, the curve, and the ways into it. */
function RunCard({ run }: { run: Run }) {
  const { settings } = useLab();
  const s = run.backtest.stats, leak = run.audit?.status === "fail", m = money(run, settings);
  const tiles: [string, string, boolean?][] = [
    [`On ${usd(m.size)}`, usd(m.total, true), s.total_r > 0], ["A year", usd(m.year, true), s.total_r > 0], ["Worst drop", usd(-m.drop)], ["Wins", `${Math.round(m.wins * 10)} in 10`],
    ["Trades", fmt.int(s.n)], ["Avg trade", fmt.r(s.ev_r, 2), s.ev_r > 0], ["Losing streak", String(m.streak)],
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
          <span className={`w-44 shrink-0 truncate ${g.status === "queued" || g.status === "skip" ? "text-muted" : "text-fg"}`}>{gateName(g)}</span>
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
      <p className={`border-b border-border px-3 py-2 text-sm font-semibold ${tone}`}>{verdictLine(v, run.gates).title} <span className="ml-1 font-mono text-[10.5px] font-normal text-muted">{v.headline}</span></p>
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
