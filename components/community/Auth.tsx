"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, setMe, tellTabs, useSession } from "@/lib/community/client";
import { RESERVED, USERNAME, cleanUsername, type Me } from "@/lib/community/shared";
import { Note, card, field, primary } from "./bits";

// after signing in, only ever go to a page of this site
const safeNext = (n: string | null, fallback: string) => (n && /^\/(?!\/)[\w\-./?=&#%@$]*$/.test(n) ? n : fallback);

export function AuthForm({ mode, onDone, embedded }: { mode: "join" | "signin"; onDone?: (me: Me) => void; embedded?: boolean }) {
  const [kind, setKind] = useState(mode), [username, setUsername] = useState(""), [name, setName] = useState(""), [email, setEmail] = useState(""), [password, setPassword] = useState(""), [show, setShow] = useState(false), [trap, setTrap] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const { me, loaded, ready, mail } = useSession();
  useEffect(() => { if (!embedded && loaded && me && !busy) location.replace(safeNext(new URLSearchParams(location.search).get("next"), "/community")); }, [embedded, loaded, me, busy]);
  const u = cleanUsername(username), join = kind === "join";
  const hint = !join || !u ? "" : !USERNAME.test(u) ? "3 to 20 letters, numbers or underscores." : RESERVED.includes(u) ? "That username is not available." : "";
  const weak = join && password.length > 0 && password.length < 8;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || hint || weak || !u || !password) return;
    setBusy(true); setErr("");
    try {
      const r = await api<{ me: Me }>(join ? "signup" : "signin", { json: join ? { username: u, password, name, email: email.trim(), trap } : { username: u, password } });
      setMe(r.me); tellTabs();
      if (onDone) onDone(r.me); else location.assign(join ? "/community/settings?welcome=1" : safeNext(new URLSearchParams(location.search).get("next"), "/community"));
    } catch (e2) { setErr((e2 as Error).message); setBusy(false); }
  };
  const swap = (k: "join" | "signin") => embedded
    ? <button type="button" onClick={() => { setKind(k); setErr(""); }} className="cursor-pointer text-accent hover:underline">{k === "join" ? "Create an account" : "Sign in"}</button>
    : <Link href={"/community/" + k} className="text-accent hover:underline">{k === "join" ? "Create an account" : "Sign in"}</Link>;
  return (
    <form onSubmit={submit} className={embedded ? "space-y-4" : card + " space-y-4 p-6"}>
      {!embedded && <div><h1 className="text-xl font-semibold tracking-tight">{join ? "Join the edgekit community" : "Welcome back"}</h1>
        <p className="mt-1 text-sm text-fg-soft">{join ? "A username and a password. Email is optional." : "Sign in to post, comment and follow."}</p></div>}
      {!ready && <Note tone="danger">Accounts are not switched on for this copy of the site.</Note>}
      <label className="block"><span className="mb-1 block text-[13px] font-medium">{join ? "Username" : "Username or email"}</span>
        <div className="relative">{join && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">@</span>}
          <input className={field + (join ? " pl-7" : "")} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={join ? 21 : 254} required autoFocus={!embedded} /></div>
        {hint && <span className="mt-1 block text-xs text-danger">{hint}</span>}</label>
      {join && <label className="block"><span className="mb-1 block text-[13px] font-medium">Display name <span className="font-normal text-muted">(optional)</span></span>
        <input className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="nickname" /></label>}
      {join && <label className="block"><span className="mb-1 block text-[13px] font-medium">Email <span className="font-normal text-muted">(optional, only for resetting a lost password)</span></span>
        <input className={field} type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} autoComplete="email" autoCapitalize="none" spellCheck={false} /></label>}
      <label className="block"><span className="mb-1 block text-[13px] font-medium">Password{!join && <Link href="/community/forgot" target={embedded ? "_blank" : undefined} className="float-right font-normal text-muted hover:text-accent">Forgot it?</Link>}</span>
        <div className="relative"><input className={field + " pr-16"} type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={join ? "new-password" : "current-password"} minLength={join ? 8 : 1} maxLength={200} required />
          <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded px-1.5 py-0.5 text-xs text-muted hover:text-fg">{show ? "Hide" : "Show"}</button></div>
        {weak && <span className="mt-1 block text-xs text-danger">At least 8 characters.</span>}</label>
      {/* people never see this field; programs that fill in every box give themselves away */}
      <input tabIndex={-1} aria-hidden autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} name="website" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      {err && <Note tone="danger">{err}</Note>}
      <button disabled={busy || !!hint || weak || !u || !password || !ready} className={primary + " w-full py-2.5 text-sm"}>{busy ? "One moment…" : join ? "Create account" : "Sign in"}</button>
      {join && <p className="text-xs leading-5 text-muted">Your email is never shown to anyone. Without one, a lost password cannot be reset.{mail ? " If you add one, we send a link to confirm it is yours." : ""} By joining you agree to the <Link href="/community/terms" target={embedded ? "_blank" : undefined} className="underline">terms</Link>, the <Link href="/community/privacy" target={embedded ? "_blank" : undefined} className="underline">privacy notice</Link> and the <Link href="/community/guidelines" target={embedded ? "_blank" : undefined} className="underline">community guidelines</Link>.</p>}
      <p className="text-sm text-fg-soft">{join ? "Already have an account? " : "New here? "}{swap(join ? "signin" : "join")}</p>
    </form>
  );
}
