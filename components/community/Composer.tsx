"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, uploadImage, useSession } from "@/lib/community/client";
import { LIMITS, type Attachment, type Author, type Post } from "@/lib/community/shared";
import { Avatar, Note, btn, card, primary } from "./bits";
import { AttachmentCard } from "./Cards";

/** A text box that offers people to tag while an @name is being typed. */
export function MentionBox({ value, onChange, placeholder, rows = 3, max, autoFocus, onSubmit }: { value: string; onChange: (v: string) => void; placeholder: string; rows?: number; max: number; autoFocus?: boolean; onSubmit?: () => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [people, setPeople] = useState<Author[]>([]), [pick, setPick] = useState(0), [word, setWord] = useState<{ at: number; q: string } | null>(null);
  useEffect(() => { const t = ref.current; if (t && autoFocus) t.setSelectionRange(t.value.length, t.value.length); }, [autoFocus]);
  useEffect(() => { const t = ref.current; if (t) { t.style.height = "auto"; t.style.height = Math.min(420, t.scrollHeight + 2) + "px"; } }, [value]);
  useEffect(() => {
    if (!word || word.q.length < 2) { setPeople([]); return; }
    let live = true;
    const t = setTimeout(() => { api<{ people: Author[] }>("people?q=" + encodeURIComponent(word.q)).then((r) => { if (live) { setPeople(r.people); setPick(0); } }).catch(() => {}); }, 160);
    return () => { live = false; clearTimeout(t); };
  }, [word]);
  const look = (text: string, caret: number) => { const m = /(^|[^\w@])@([A-Za-z0-9_]{0,20})$/.exec(text.slice(0, caret)); setWord(m ? { at: caret - m[2].length, q: m[2] } : null); };
  const take = (u: Author) => {
    if (!word) return;
    const end = word.at + word.q.length, next = value.slice(0, word.at) + u.username + " " + value.slice(end);
    onChange(next); setWord(null); setPeople([]);
    requestAnimationFrame(() => { const p = word.at + u.username.length + 1; ref.current?.focus(); ref.current?.setSelectionRange(p, p); });
  };
  return (
    <div className="relative">
      <textarea ref={ref} value={value} rows={rows} maxLength={max + 200} autoFocus={autoFocus} placeholder={placeholder} aria-label={placeholder}
        onChange={(e) => { onChange(e.target.value); look(e.target.value, e.target.selectionStart); }}
        onKeyDown={(e) => {
          if (people.length) {
            if (e.key === "ArrowDown") { e.preventDefault(); setPick((p) => (p + 1) % people.length); return; }
            if (e.key === "ArrowUp") { e.preventDefault(); setPick((p) => (p + people.length - 1) % people.length); return; }
            if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); take(people[pick]); return; }
            if (e.key === "Escape") { e.preventDefault(); setPeople([]); return; }
          }
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); onSubmit?.(); }
        }}
        onBlur={() => setTimeout(() => setPeople([]), 150)}
        className="block w-full resize-none bg-transparent text-[15px] leading-6 text-fg outline-none placeholder:text-muted" />
      {people.length > 0 && (
        <ul role="listbox" className="absolute left-0 top-full z-20 mt-1 w-64 overflow-hidden rounded-lg border border-border bg-bg shadow-lg">
          {people.map((u, i) => <li key={u.id} role="option" aria-selected={i === pick}><button type="button" onMouseDown={(e) => { e.preventDefault(); take(u); }} className={"flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left " + (i === pick ? "bg-surface-2" : "hover:bg-surface")}>
            <Avatar user={u} size={24} /><span className="min-w-0 flex-1 truncate text-sm">{u.name} <span className="text-muted">@{u.username}</span></span></button></li>)}
        </ul>
      )}
    </div>
  );
}

export function Composer({ onPosted, attachment, autoFocus, start = "", prepare }: { onPosted: (p: Post) => void; attachment?: Attachment; autoFocus?: boolean; start?: string;
  /** Runs just before posting: lets the playground upload a report and hand back the finished card. */ prepare?: () => Promise<Attachment | undefined> }) {
  const { me, loaded } = useSession();
  const [text, setText] = useState(start), [images, setImages] = useState<string[]>([]), [busy, setBusy] = useState(""), [err, setErr] = useState("");
  const input = useRef<HTMLInputElement>(null);
  if (loaded && !me) return (
    <div className={card + " flex flex-wrap items-center gap-3 p-4"}>
      <p className="mr-auto text-sm text-fg-soft">Join to post, comment and follow people.</p>
      <Link href="/community/signin" className={btn}>Sign in</Link><Link href="/community/join" className={primary}>Create an account</Link>
    </div>
  );
  if (!me) return <div className={card + " h-28 animate-pulse bg-surface"} />;
  const add = async (files: FileList | File[] | null) => {
    const list = [...(files ?? [])].filter((f) => f.type.startsWith("image/")).slice(0, LIMITS.images - images.length);
    if (!list.length) return;
    setErr(""); setBusy("Adding pictures…");
    try { const urls: string[] = []; for (const f of list) urls.push(await uploadImage(f)); setImages((x) => [...x, ...urls].slice(0, LIMITS.images)); }
    catch (e) { setErr((e as Error).message); }
    setBusy("");
  };
  const left = LIMITS.post - text.length, empty = !text.trim() && !images.length && !attachment && !prepare;
  const send = async () => {
    if (busy || empty || left < 0) return;
    setErr(""); setBusy("Posting…");
    try {
      const card = prepare ? await prepare() : attachment;
      const r = await api<{ post: Post }>("posts", { json: { text, images, attachment: card } });
      setText(""); setImages([]); onPosted(r.post);
    } catch (e) { setErr((e as Error).message); }
    setBusy("");
  };
  return (
    <div className={card + " p-4"} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void add(e.dataTransfer.files); }}>
      <div className="flex gap-3">
        <Avatar user={me} size={40} />
        <div className="min-w-0 flex-1 pt-1.5">
          <MentionBox value={text} onChange={setText} max={LIMITS.post} autoFocus={autoFocus} onSubmit={send} rows={2}
            placeholder={attachment || prepare ? "Say what you tested and what you make of it" : "Share an idea, a chart or a result. Use @ to tag someone, # for a topic, $ for a ticker."} />
          {images.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {images.map((u) => <div key={u} className="group relative aspect-square overflow-hidden rounded-lg border border-border">
                { }
                <img src={u} alt="" className="h-full w-full object-cover" />
                <button aria-label="Remove picture" onClick={() => setImages((x) => x.filter((y) => y !== u))} className="absolute right-1 top-1 grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-black/70 text-xs text-white">✕</button>
              </div>)}
            </div>
          )}
          {attachment && <div className="mt-3"><AttachmentCard a={attachment} /></div>}
        </div>
      </div>
      {err && <div className="mt-2 pl-[52px]"><Note tone="danger">{err}</Note></div>}
      <div className="mt-3 flex items-center gap-2 border-t border-border pt-3 pl-[52px]">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
        <button type="button" disabled={!!busy || images.length >= LIMITS.images} onClick={() => input.current?.click()} title="Add up to four pictures" className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] text-fg-soft transition hover:bg-surface hover:text-fg disabled:opacity-40">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="m21 15-4.5-4.5L7 20" /></svg>Picture
        </button>
        <span className="ml-auto text-xs text-muted" aria-live="polite">{busy || (left < 200 ? <span className={left < 0 ? "text-danger" : ""}>{left}</span> : "")}</span>
        <button disabled={!!busy || empty || left < 0} onClick={send} className={primary}>Post</button>
      </div>
    </div>
  );
}
