"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, setMe, signOut, uploadImage, useSession } from "@/lib/community/client";
import { INTERESTS, LIMITS, type Me } from "@/lib/community/shared";
import { Avatar, Note, btn, card, eyebrow, field, primary } from "./bits";

function Section({ title, children }: { title: string; children: React.ReactNode }) { return <section className={card + " space-y-4 p-5"}><p className={eyebrow}>({title})</p>{children}</section>; }

export function Settings() {
  const { me, loaded } = useSession();
  const [name, setName] = useState(""), [bio, setBio] = useState(""), [interests, setInterests] = useState<string[]>([]), [avatar, setAvatar] = useState<string | null>(null);
  const [busy, setBusy] = useState(""), [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null), [welcome, setWelcome] = useState(false);
  const [cur, setCur] = useState(""), [next, setNext] = useState(""), [pwSaid, setPwSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const [mail, setMail] = useState(""), [mailPw, setMailPw] = useState(""), [mailSaid, setMailSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const [del, setDel] = useState(false), [delPw, setDelPw] = useState(""), [delErr, setDelErr] = useState("");
  const [lab, setLab] = useState<{ at: number; size: number } | null | undefined>(undefined);
  const file = useRef<HTMLInputElement>(null), seeded = useRef(false);
  useEffect(() => { setWelcome(new URLSearchParams(location.search).has("welcome")); }, []);
  useEffect(() => { if (me && !seeded.current) { seeded.current = true; setName(me.name); setBio(me.bio); setInterests(me.interests); setAvatar(me.avatar); setMail(me.email ?? ""); api<{ lab: { at: number; size: number } | null }>("lab/info").then((r) => setLab(r.lab)).catch(() => setLab(null)); } }, [me]);
  if (loaded && !me) return <div className={card + " p-8 text-center text-sm"}><Link href="/community/signin?next=/community/settings" className="text-accent hover:underline">Sign in</Link> to change your settings.</div>;
  if (!me) return <div className={card + " h-64 animate-pulse bg-surface"} />;
  const save = async (patch: Record<string, unknown>, done = "Saved.") => {
    setBusy("save"); setSaid(null);
    try { const r = await api<{ me: Me }>("profile", { json: patch }); setMe({ ...r.me, unread: me.unread }); setSaid({ ok: true, text: done }); } catch (e) { setSaid({ ok: false, text: (e as Error).message }); }
    setBusy("");
  };
  const pick = async (f: File | undefined) => {
    if (!f) return;
    setBusy("pic"); setSaid(null);
    try { const url = await uploadImage(f, 400, true); setAvatar(url); const r = await api<{ me: Me }>("profile", { json: { avatar: url } }); setMe({ ...r.me, unread: me.unread }); } catch (e) { setSaid({ ok: false, text: (e as Error).message }); }
    setBusy("");
  };
  return (
    <div className="space-y-3">
      {welcome && <div className="rounded-xl border border-accent/40 bg-accent-soft p-4 text-sm leading-6"><b>Welcome, @{me.username}.</b> Add a picture, a line about yourself and what you trade, then <Link href="/community" className="font-medium text-accent underline">head to the feed</Link>.</div>}
      <Section title="Profile">
        <div className="flex items-center gap-4">
          <Avatar user={{ ...me, avatar }} size={72} />
          <div className="space-x-2">
            <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
            <button className={btn} disabled={!!busy} onClick={() => file.current?.click()}>{busy === "pic" ? "Uploading…" : avatar ? "Change picture" : "Add a picture"}</button>
            {avatar && <button className={btn} disabled={!!busy} onClick={() => { setAvatar(null); void save({ avatar: null }, "Picture removed."); }}>Remove</button>}
          </div>
        </div>
        <label className="block"><span className="mb-1 block text-[13px] font-medium">Display name</span><input className={field} value={name} maxLength={LIMITS.name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="block"><span className="mb-1 flex justify-between text-[13px] font-medium">Bio<span className="font-normal text-muted">{LIMITS.bio - bio.length}</span></span>
          <textarea className={field + " resize-none"} rows={3} value={bio} maxLength={LIMITS.bio} onChange={(e) => setBio(e.target.value)} placeholder="What you trade, how you test it, what you are working on" /></label>
        <div><span className="mb-2 block text-[13px] font-medium">Interests <span className="font-normal text-muted">(up to {LIMITS.interests})</span></span>
          <div className="flex flex-wrap gap-1.5">{INTERESTS.map((i) => { const on = interests.includes(i); return <button key={i} type="button" aria-pressed={on} disabled={!on && interests.length >= LIMITS.interests}
            onClick={() => setInterests(on ? interests.filter((x) => x !== i) : [...interests, i])} className={"cursor-pointer rounded-full border px-3 py-1 text-xs transition disabled:cursor-default disabled:opacity-40 " + (on ? "border-accent bg-accent-soft font-medium text-accent" : "border-border text-fg-soft hover:border-border-strong")}>{i}</button>; })}</div></div>
        <div className="flex items-center gap-3"><button className={primary} disabled={!!busy} onClick={() => void save({ name, bio, interests })}>Save profile</button>{said && <Note tone={said.ok ? "ok" : "danger"}>{said.text}</Note>}</div>
      </Section>

      <Section title="Playground backup">
        <p className="text-sm leading-6 text-fg-soft">The playground keeps your work in this browser. With backup on, a compact copy is also kept with your account, so it survives a cleared browser and follows you to another device: your conversations as text, your strategies, memory notes, research and recent runs. <b className="text-fg">Never your API keys</b>, and never your price data.</p>
        <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={me.sync === "on"} onChange={(e) => void save({ sync: e.target.checked ? "on" : "off" }, e.target.checked ? "Backup is on. It runs while the playground is open." : "Backup is off.")} /><span className="text-sm font-medium">Back up my playground to my account</span></label>
        <p className="text-[13px] text-muted" suppressHydrationWarning>{lab === undefined ? "" : lab ? "Last backup " + new Date(lab.at).toLocaleString() + ", " + Math.max(1, Math.round(lab.size / 1024)) + " KB." : "No backup stored."}
          {lab && <> <button className="cursor-pointer underline hover:text-danger" onClick={async () => { await api("lab", { method: "DELETE" }).catch(() => {}); setLab(null); }}>Delete the stored copy</button></>}</p>
        <p className="text-[13px] text-muted">Restore it from the playground: Account, then Restore.</p>
      </Section>

      <Section title="Email">
        <p className="text-sm leading-6 text-fg-soft">Used only to send you a link when you forget your password. It is never shown to anyone and never used for anything else. {me.email ? "" : "You have not added one, so a lost password cannot be reset."}</p>
        <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); setMailSaid(null); try { const r = await api<{ me: Me }>("email", { json: { email: mail.trim(), password: mailPw } }); setMe({ ...r.me, unread: me.unread }); setMailPw(""); setMailSaid({ ok: true, text: mail.trim() ? "Email saved." : "Email removed." }); } catch (e2) { setMailSaid({ ok: false, text: (e2 as Error).message }); } }}>
          <input className={field} type="email" placeholder="you@example.com (leave empty to remove)" autoComplete="email" maxLength={254} value={mail} onChange={(e) => setMail(e.target.value)} />
          <input className={field} type="password" placeholder="Your password, to confirm" autoComplete="current-password" value={mailPw} onChange={(e) => setMailPw(e.target.value)} required />
          <div className="flex items-center gap-3"><button className={btn}>Save email</button>{mailSaid && <Note tone={mailSaid.ok ? "ok" : "danger"}>{mailSaid.text}</Note>}</div>
        </form>
      </Section>

      <Section title="Password">
        <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); setPwSaid(null); try { await api("password", { json: { current: cur, next } }); setCur(""); setNext(""); setPwSaid({ ok: true, text: "Password changed. Other devices were signed out." }); } catch (e2) { setPwSaid({ ok: false, text: (e2 as Error).message }); } }}>
          <input className={field} type="password" placeholder="Current password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} required />
          <input className={field} type="password" placeholder="New password, at least 8 characters" autoComplete="new-password" minLength={8} value={next} onChange={(e) => setNext(e.target.value)} required />
          <div className="flex items-center gap-3"><button className={btn}>Change password</button>{pwSaid && <Note tone={pwSaid.ok ? "ok" : "danger"}>{pwSaid.text}</Note>}</div>
        </form>
      </Section>

      <Section title="Account">
        <div className="flex flex-wrap gap-2">
          <button className={btn} onClick={async () => { await signOut(); location.assign("/community"); }}>Sign out</button>
          {!del && <button className={btn + " hover:border-danger hover:text-danger"} onClick={() => setDel(true)}>Delete my account…</button>}
        </div>
        {del && <form className="space-y-3 rounded-lg border border-danger/40 p-4" onSubmit={async (e) => { e.preventDefault(); setDelErr(""); try { await api("account/delete", { json: { password: delPw } }); setMe(null); location.assign("/community"); } catch (e2) { setDelErr((e2 as Error).message); } }}>
          <p className="text-sm leading-6">This removes your profile, your posts with their pictures and reports, your follows and your playground backup. Comments you wrote stay in their threads without your name. It cannot be undone.</p>
          <input className={field} type="password" placeholder="Your password" autoComplete="current-password" value={delPw} onChange={(e) => setDelPw(e.target.value)} required />
          {delErr && <Note tone="danger">{delErr}</Note>}
          <div className="flex gap-2"><button className="cursor-pointer rounded-lg bg-danger px-4 py-1.5 text-[13px] font-semibold text-white">Delete everything</button><button type="button" className={btn} onClick={() => setDel(false)}>Cancel</button></div>
        </form>}
      </Section>
    </div>
  );
}
