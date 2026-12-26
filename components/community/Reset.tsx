"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, setMe } from "@/lib/community/client";
import type { Me } from "@/lib/community/shared";
import { Note, card, field, primary } from "./bits";

export function ForgotForm() {
  const [id, setId] = useState(""), [busy, setBusy] = useState(false), [sent, setSent] = useState(false), [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (busy || !id.trim()) return;
    setBusy(true); setErr("");
    try { await api("forgot", { json: { id: id.trim() } }); setSent(true); } catch (e2) { setErr((e2 as Error).message); }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className={card + " space-y-4 p-6"}>
      <div><h1 className="text-xl font-semibold tracking-tight">Reset your password</h1>
        <p className="mt-1 text-sm text-fg-soft">Enter your username or the email on your account. If the account has a confirmed email, a link is sent to it. The link works for one hour.</p></div>
      {sent ? <Note tone="ok">If that account exists and has a confirmed email, the link is on its way. Check your spam folder too.</Note> : <>
        <input className={field} value={id} onChange={(e) => setId(e.target.value)} placeholder="Username or email" autoCapitalize="none" spellCheck={false} maxLength={254} autoComplete="username" required autoFocus />
        {err && <Note tone="danger">{err}</Note>}
        <button disabled={busy || !id.trim()} className={primary + " w-full py-2.5 text-sm"}>{busy ? "One moment…" : "Send the link"}</button>
      </>}
      <p className="text-sm text-fg-soft">Accounts without a confirmed email cannot be reset. <Link href="/community/signin" className="text-accent hover:underline">Back to sign in</Link></p>
    </form>
  );
}

export function ResetForm() {
  const [token, setToken] = useState<string | null>(null), [password, setPassword] = useState(""), [show, setShow] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  // the link carries its key after the # sign, which browsers never send to a server or write to its logs
  useEffect(() => { const t = new URLSearchParams(location.hash.slice(1)).get("t") ?? ""; setToken(t); if (t) history.replaceState(null, "", location.pathname); }, []);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (busy || password.length < 8 || !token) return;
    setBusy(true); setErr("");
    try { const r = await api<{ me: Me }>("reset", { json: { token, password } }); setMe(r.me); location.assign("/community/settings"); } catch (e2) { setErr((e2 as Error).message); setBusy(false); }
  };
  if (token === null) return <div className={card + " h-48 animate-pulse bg-surface"} />;
  if (!token) return <div className={card + " space-y-3 p-6 text-sm"}><p>This page needs the link from a reset email.</p><Link href="/community/forgot" className="text-accent hover:underline">Ask for a link</Link></div>;
  return (
    <form onSubmit={submit} className={card + " space-y-4 p-6"}>
      <div><h1 className="text-xl font-semibold tracking-tight">Choose a password</h1><p className="mt-1 text-sm text-fg-soft">At least 8 characters. Every other device is signed out.</p></div>
      <div className="relative"><input className={field + " pr-16"} type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={8} maxLength={200} placeholder="New password" required autoFocus />
        <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded px-1.5 py-0.5 text-xs text-muted hover:text-fg">{show ? "Hide" : "Show"}</button></div>
      {err && <Note tone="danger">{err}</Note>}
      <button disabled={busy || password.length < 8} className={primary + " w-full py-2.5 text-sm"}>{busy ? "One moment…" : "Save and sign in"}</button>
    </form>
  );
}
