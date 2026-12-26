"use client";

import { useState } from "react";
import { lab, useLab } from "@/lib/playground/lab";
import { SKILLS, type Skill } from "@/lib/playground/skills";
import { Dialog } from "./Dialog";

const btn = "rounded-md border border-border px-2.5 py-1.5 text-xs text-fg-soft transition hover:border-border-strong! hover:text-fg disabled:opacity-40";
const eyebrow = "font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted";
const field = "w-full rounded-md border border-border bg-bg px-2.5 py-1.5 text-xs text-fg outline-none focus:border-accent!";
const BLANK = { id: "", name: "", when: "", body: "" };

function Row({ s, builtin, onEdit }: { s: Skill; builtin: boolean; onEdit: () => void }) {
  return (
    <li className="border-b border-border py-2 last:border-b-0">
      <details className="group">
        <summary className="flex cursor-pointer list-none items-start gap-2.5">
          <input type="checkbox" aria-label={"Use the skill " + s.title} title="Let the assistant use this skill" className="mt-1 accent-[var(--accent)]" checked={s.on !== false} onClick={(e) => e.stopPropagation()} onChange={() => lab.toggleSkill(s.id)} />
          <span className="min-w-0 flex-1">
            <span className="text-[13px] font-medium text-fg">{s.title}</span>
            <span className="ml-2 font-mono text-[10.5px] text-muted">{builtin ? "built in" : s.by === "agent" ? "saved by the AI" : "yours"}</span>
            <span className="block text-xs leading-5 text-muted">Used {s.when}.</span>
          </span>
          <span aria-hidden className="pt-0.5 font-mono text-[11px] text-muted group-open:hidden">Read</span>
        </summary>
        <pre className="ml-6 mt-2 whitespace-pre-wrap break-words rounded-md bg-code-bg p-3 font-sans text-xs leading-5 text-fg-soft">{s.body}</pre>
        {!builtin && (
          <div className="ml-6 mt-2 flex gap-1.5">
            <button className={btn} onClick={onEdit}>Edit</button>
            <button className={btn} onClick={() => lab.removeSkill(s.id)}>Delete</button>
          </div>)}
      </details>
    </li>
  );
}

/** What shapes the assistant beyond its fixed instructions: how it talks, the procedures it can load, and the research kept in front of it. */
export function SkillsDialog({ onClose }: { onClose: () => void }) {
  const { settings, skills, research } = useLab();
  const [draft, setDraft] = useState<typeof BLANK | null>(null), [error, setError] = useState("");
  const off = new Set(settings.skillsOff ?? []), pins = settings.pins ?? [], voice = settings.voice === "quant" ? "quant" : "trader";
  const save = () => {
    try { lab.saveSkill({ id: draft!.id || undefined, name: draft!.name, when: draft!.when, body: draft!.body }, "you"); setDraft(null); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };
  return (
    <Dialog title="Skills and voice" onClose={onClose} wide>
      <div className="space-y-6 p-4">
        <section>
          <p className={eyebrow}>(Voice) · how the assistant words things</p>
          <div role="radiogroup" aria-label="Voice" className="mt-2 grid gap-2 sm:grid-cols-2">
            {([["trader", "Trader", "Plain words, money first, every term explained. The default."], ["quant", "Quant", "Statistics named, formulas where they help, intervals and sample sizes, sources cited."]] as const).map(([id, name, note]) => (
              <button key={id} role="radio" aria-checked={voice === id} onClick={() => lab.setVoice(id)} className={`rounded-md border px-3 py-2 text-left transition ${voice === id ? "border-accent! bg-accent-soft/50" : "border-border hover:border-border-strong!"}`}>
                <span className="text-[13px] font-medium text-fg">{name}</span>
                <span className="mt-0.5 block text-xs leading-5 text-muted">{note}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-4 text-muted">The tests and the verdicts are the same in both. Only the wording changes, from your next message.</p>
        </section>
        <section>
          <div className="flex items-center gap-2">
            <p className={`${eyebrow} mr-auto`}>(Skills) · procedures the assistant loads when the work calls for them</p>
            {!draft && <button className={btn} onClick={() => setDraft(BLANK)}>New skill</button>}
          </div>
          <p className="mt-2 max-w-prose text-xs leading-5 text-muted">A skill is a short checklist written the way a research desk would write it. The assistant sees one line for each and loads the full steps only when it needs them, so they cost almost nothing until used. Untick one to keep the assistant from using it. Write your own for your market, your broker or your rules; the assistant can also save one when it works out a procedure worth keeping.</p>
          {draft && (
            <form className="mt-3 space-y-2 rounded-lg border border-border p-3" onSubmit={(e) => { e.preventDefault(); save(); }}>
              <input aria-label="Skill name" className={field} maxLength={60} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Name, such as: Gold CFD checklist" />
              <input aria-label="When to use it" className={field} maxLength={160} value={draft.when} onChange={(e) => setDraft({ ...draft, when: e.target.value })} placeholder="When to use it, such as: before testing anything on gold CFDs" />
              <textarea aria-label="Steps" className={`${field} leading-5`} rows={8} maxLength={4000} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} placeholder={"1. Set costs to what my broker charges.\n2. …"} />
              {error && <p role="alert" className="text-xs text-danger">{error}</p>}
              <div className="flex items-center gap-2">
                <button className="rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg disabled:opacity-40" disabled={!draft.name.trim() || draft.body.trim().length < 20}>Save skill</button>
                <button type="button" className={btn} onClick={() => { setDraft(null); setError(""); }}>Cancel</button>
                <span className="text-[11px] leading-4 text-muted">Kept in this browser and sent to your AI when used. No keys or account numbers.</span>
              </div>
            </form>)}
          {skills.length > 0 && <ul className="mt-3 rounded-lg border border-border px-3">{skills.map((s) => <Row key={s.id} s={s} builtin={false} onEdit={() => setDraft({ id: s.id, name: s.title, when: s.when, body: s.body })} />)}</ul>}
          <ul className="mt-3 rounded-lg border border-border px-3">{SKILLS.map((s) => <Row key={s.id} s={{ ...s, on: !off.has(s.id) }} builtin onEdit={() => {}} />)}</ul>
        </section>
        <section>
          <p className={eyebrow}>(Pinned research) · briefs kept in front of the assistant</p>
          <p className="mt-2 max-w-prose text-xs leading-5 text-muted">Pin up to three research briefs and their summary and sources travel with every conversation, so the assistant argues from them without searching again. Unpin what you no longer need: pinned text is sent to your AI each time it changes.</p>
          {!research.length ? <p className="mt-2 text-xs text-muted">No research yet. Ask the assistant to research an idea, or use the Research panel.</p> : (
            <ul className="mt-2 rounded-lg border border-border px-3">
              {research.slice(0, 20).map((b) => (
                <li key={b.id} className="flex items-start gap-2.5 border-b border-border py-2 last:border-b-0">
                  <input type="checkbox" aria-label={"Pin: " + b.question} className="mt-1 accent-[var(--accent)]" checked={pins.includes(b.id)} disabled={!pins.includes(b.id) && pins.length >= 3} onChange={() => lab.pinBrief(b.id)} />
                  <span className="min-w-0 flex-1 text-xs leading-5 text-fg-soft">{b.question}<span className="ml-2 font-mono text-[10.5px] text-muted">{b.sources.length} sources</span></span>
                </li>
              ))}
            </ul>)}
        </section>
      </div>
    </Dialog>
  );
}
