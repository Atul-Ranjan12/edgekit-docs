"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, setMe, signOut, tellTabs, uploadImage, useSession } from "@/lib/community/client";
import { INTERESTS, LIMITS, maskEmail, type Me } from "@/lib/community/shared";
import { useResend } from "./Verify";
import { Avatar, Note, btn, card, eyebrow, field, primary } from "./bits";

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) { return <section id={id} className={card + " scroll-mt-20 space-y-4 p-5"}><p className={eyebrow}>({title})</p>{children}</section>; }

export function Settings() {
  const { me, loaded, mail: canMail } = useSession(), resend = useResend();
  const [editMail, setEditMail] = useState(false), [outBusy, setOutBusy] = useState(false);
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

      <Section title="Email" id="email">
        <p className="text-sm leading-6 text-fg-soft">Used only to send you a link when you forget your password{canMail ? ", and one to confirm the address is yours" : ""}. It is never shown to anyone and never used for anything else. {me.email ? "" : "You have not added one, so a lost password cannot be reset."}</p>
        {me.email && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-border px-3.5 py-2.5">
            <span className="min-w-0 truncate font-mono text-[13px]">{maskEmail(me.email)}</span>
            {canMail && (me.emailVerified
              ? <span className="rounded-full border border-accent/40 bg-accent-soft px-2 py-px text-[11px] font-medium text-accent">Verified</span>
              : <span className="rounded-full border border-warn/50 bg-warn-soft px-2 py-px text-[11px] font-medium text-warn">Not verified</span>)}
            <span className="ml-auto flex gap-2">
              {canMail && !me.emailVerified && <button type="button" className={btn} disabled={resend.state === "busy" || resend.state === "sent"} onClick={() => void resend.send()}>{resend.state === "busy" ? "Sending…" : resend.state === "sent" ? "Sent" : me.emailLegacy ? "Send the link" : "Send again"}</button>}
              <button type="button" className={btn} aria-expanded={editMail} onClick={() => { setEditMail(!editMail); setMailSaid(null); }}>{editMail ? "Cancel" : "Change"}</button>
            </span>
          </div>
        )}
        {me.email && canMail && !me.emailVerified && <Note>{me.emailLegacy
          ? "This address was added before confirmation existed, so a reset link still goes to it. Confirm it to be sure it reaches you."
          : "Until you confirm this address, a reset link is not sent to it: that keeps a mistyped address from handing your account to a stranger. The link in the message works for 24 hours."}</Note>}
        {resend.text && <Note tone={resend.state === "error" ? "danger" : "ok"}>{resend.text}</Note>}
        {me.email && !editMail && mailSaid && <Note tone={mailSaid.ok ? "ok" : "danger"}>{mailSaid.text}</Note>}
        {(!me.email || editMail) && <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); setMailSaid(null); try { const to = mail.trim(), changed = to.toLowerCase() !== (me.email ?? ""); const r = await api<{ me: Me }>("email", { json: { email: to, password: mailPw } }); setMe({ ...r.me, unread: me.unread }); tellTabs(); setMailPw(""); setEditMail(false); setMailSaid({ ok: true, text: !to ? "Email removed." : changed && canMail ? "Email saved. We sent a link to it: open it to confirm the address." : "Email saved." }); } catch (e2) { setMailSaid({ ok: false, text: (e2 as Error).message }); } }}>
          <input className={field} type="email" placeholder="you@example.com (leave empty to remove)" autoComplete="email" maxLength={254} value={mail} onChange={(e) => setMail(e.target.value)} />
          <input className={field} type="password" placeholder="Your password, to confirm" autoComplete="current-password" value={mailPw} onChange={(e) => setMailPw(e.target.value)} required />
          <div className="flex items-center gap-3"><button className={btn}>Save email</button>{mailSaid && <Note tone={mailSaid.ok ? "ok" : "danger"}>{mailSaid.text}</Note>}</div>
        </form>}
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
          <button className={btn} disabled={outBusy} onClick={() => { setOutBusy(true); void signOut(); }}>Sign out</button>
          <button className={btn} disabled={outBusy} title="Signs out this device and every other one where this account is open" onClick={() => { setOutBusy(true); void signOut(true); }}>Sign out of all devices</button>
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
