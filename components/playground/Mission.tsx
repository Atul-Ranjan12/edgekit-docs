"use client";

import { useState } from "react";
import { lab, useLab } from "@/lib/playground/lab";
import type { Experiment, Mission } from "@/lib/playground/types";
import { fmt } from "@/lib/playground/util";

const btn = "rounded-md border border-border px-2.5 py-1.5 text-xs text-fg-soft transition hover:border-border-strong! hover:text-fg disabled:opacity-40";
const eyebrow = "font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted";
const field = "w-full rounded-md border border-border bg-bg px-2.5 py-1.5 text-xs text-fg outline-none focus:border-accent!";
const TONE: Record<Experiment["status"], string> = { planned: "text-muted", dead: "text-danger", promising: "text-warn", survived: "text-accent", skipped: "text-muted" };
const WORD: Record<Experiment["status"], string> = { planned: "Planned", dead: "Dead", promising: "Promising", survived: "Survived", skipped: "Skipped" };
const IDEAS = [
  "Find a trend-following strategy on this market that survives the gauntlet.",
  "I trade breakouts by hand. Find the version of that idea that holds up best, or tell me none does.",
  "Look for something that makes money when trend strategies lose, to trade next to a moving-average cross.",
];

function Plan({ m, live }: { m: Mission; live: boolean }) {
  const { strategies, agentBusy } = useLab();
  const settled = m.experiments.filter((e) => e.status !== "planned").length, next = m.experiments.find((e) => e.status === "planned");
  return (
    <div className="rounded-lg border border-border">
      <div className="border-b border-border px-3.5 py-3">
        <p className="text-sm font-semibold text-fg">{m.goal}</p>
        <p className="mt-1 font-mono text-[11px] text-muted">
          <span className={m.status === "running" ? "text-accent" : m.status === "paused" ? "text-warn" : "text-fg-soft"}>{m.status === "running" ? "Running" : m.status === "paused" ? "Paused" : m.outcome === "found" ? "Finished: found something" : m.outcome === "nothing survived" ? "Finished: nothing survived" : "Ended"}</span>
          {" · "}{settled} of {m.experiments.length} settled · up to {m.max} experiments · stops when one {m.stopOn === "survived" ? "survives the gauntlet" : "is promising or better"} · started {fmt.time(m.at)}
        </p>
        {m.note && m.status !== "done" && <p className="mt-1.5 text-xs leading-5 text-fg-soft">{m.note}</p>}
        {m.summary && <p className="mt-2 max-w-prose text-[13px] leading-6 text-fg-soft">{m.summary}</p>}
        {live && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {m.status === "running" && agentBusy && <button className={btn} onClick={() => lab.stopMission()}>Stop</button>}
            {(m.status === "paused" || (m.status === "running" && !agentBusy)) && <button className="rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg disabled:opacity-40" disabled={agentBusy} onClick={() => void lab.resumeMission()}>Resume{next ? " at experiment " + next.n : ""}</button>}
            {!agentBusy && <button className={btn} onClick={() => lab.endMission()}>End the mission</button>}
          </div>)}
      </div>
      <ol>
        {m.experiments.map((e) => (
          <li key={e.n} className="flex gap-3 border-b border-border px-3.5 py-2.5 last:border-b-0">
            <span className="w-5 shrink-0 pt-0.5 font-mono text-[11px] text-muted">{String(e.n).padStart(2, "0")}</span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-2 text-[13px] font-medium text-fg">{e.title}
                <span className={`font-mono text-[10.5px] font-normal uppercase tracking-[0.06em] ${TONE[e.status]}`}>{live && m.status === "running" && e === next ? "Working on it" : WORD[e.status]}</span>
                {e.strategyId && strategies.some((s) => s.id === e.strategyId) && <button className="font-mono text-[11px] font-normal text-fg-soft underline-offset-2 hover:text-accent hover:underline" onClick={() => { lab.selectStrategy(e.strategyId!); lab.reveal("notebook"); }}>Open strategy</button>}
              </p>
              <p className="mt-0.5 text-xs leading-5 text-fg-soft">{e.idea}</p>
              {e.status === "planned" && (e.why || e.kill) && <p className="mt-0.5 text-[11px] leading-4 text-muted">{e.why}{e.why && e.kill ? " · " : ""}{e.kill && "Killed by: " + e.kill}</p>}
              {e.result && <p className="mt-1 text-xs leading-5 text-fg-soft"><span className="text-muted">Result: </span>{e.result}</p>}
              {e.lesson && <p className="text-xs leading-5 text-fg-soft"><span className="text-muted">Lesson: </span>{e.lesson}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A research mission: the assistant plans experiments and works through them on its own until one holds up or the plan runs out. */
export function MissionView() {
  const { missions, chat, conn, agentBusy } = useLab();
  const m = missions.find((x) => x.chatId === chat.id && x.status !== "done") ?? null;
  const last = m ? null : missions.find((x) => x.chatId === chat.id) ?? null; // this conversation's finished mission stays in view
  const past = missions.filter((x) => x !== m && x !== last);
  const [goal, setGoal] = useState(""), [max, setMax] = useState(6), [stopOn, setStopOn] = useState<Mission["stopOn"]>("survived");
  return (
    <div className="p-4">
      <p className={eyebrow}>(Research plan) · the assistant runs experiments until one holds up</p>
      <p className="mt-2 max-w-prose text-xs leading-5 text-muted">Give it a goal. It writes a plan of different ideas, then builds, tests and tries to break each one without waiting for you, learning from each result. Everything it tries is counted, so the more it searches, the stronger a result must be to pass. Most missions end with nothing that survives, and that is an answer too.</p>
      {last && <div className="mt-4"><Plan m={last} live={false} /></div>}
      {m ? <div className="mt-4"><Plan m={m} live /></div> : (
        <form className={`${last ? "mt-6" : "mt-4"} rounded-lg border border-border p-3.5`} onSubmit={(e) => { e.preventDefault(); void lab.startMission(goal, max, stopOn); setGoal(""); }}>
          <label className="block text-[11px] text-muted">{last ? "Start another: what should it look for?" : "What should it look for?"}
            <textarea className={`mt-1 ${field} leading-5`} rows={2} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder={IDEAS[0]} />
          </label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">{IDEAS.map((s) => <button type="button" key={s} className="rounded-md border border-border px-2 py-1 text-left text-[11px] leading-4 text-muted transition hover:border-border-strong! hover:text-fg" onClick={() => setGoal(s)}>{s}</button>)}</div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <label className="block text-[11px] text-muted">Experiments, at most<input type="number" min={2} max={12} className={`mt-1 ${field}`} value={max} onChange={(e) => setMax(Number(e.target.value))} /></label>
            <label className="block text-[11px] text-muted">Stop when one<select className={`mt-1 ${field}`} value={stopOn} onChange={(e) => setStopOn(e.target.value as Mission["stopOn"])}><option value="survived">Survives the gauntlet</option><option value="promising">Is promising or better</option></select></label>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button className="rounded-md bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-fg disabled:opacity-40" disabled={!conn || agentBusy || !goal.trim()}>Start the mission</button>
            <span className="text-[11px] leading-4 text-muted">{conn ? "It runs in a new conversation and uses your AI key: expect dozens of requests for each experiment. You can stop it at any moment." : "Connect an AI in the Chat panel first."}</span>
          </div>
        </form>)}
      {past.length > 0 && (
        <div className="mt-6">
          <p className={eyebrow}>(Earlier missions)</p>
          <div className="mt-2 space-y-3">{past.slice(0, 8).map((x) => <details key={x.id} className="group"><summary className="cursor-pointer list-none text-xs text-fg-soft hover:text-fg"><span className="font-mono text-[11px] text-muted">{fmt.time(x.at)}</span> · {x.goal.slice(0, 90)} · <span className={x.outcome === "found" ? "text-accent" : "text-muted"}>{x.status !== "done" ? "paused in another conversation" : x.outcome}</span></summary><div className="mt-2"><Plan m={x} live={false} /></div></details>)}</div>
        </div>)}
    </div>
  );
}
