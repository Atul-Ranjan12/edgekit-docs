"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api, loadMe, setMe, tellTabs, useSession } from "@/lib/community/client";
import { maskEmail, type Me, type VerifyState } from "@/lib/community/shared";
import { Note, btn, card, primary } from "./bits";

/** Ask for a fresh confirmation link. */
export function useResend() {
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error">("idle"), [text, setText] = useState("");
  const send = async () => {
    if (state === "busy") return;
    setState("busy"); setText("");
    try { await api("verify/send", { method: "POST" }); setState("sent"); setText("Sent. Check your inbox, and your spam folder too."); } catch (e) { setState("error"); setText((e as Error).message); }
  };
  return { state, text, send };
}

/** A slim line above the page for someone whose address is not confirmed yet. Nothing shows when the server cannot send mail. */
export function VerifyNotice() {
  const { me, mail } = useSession(), path = usePathname(), r = useResend();
  const [hidden, setHidden] = useState(false);
  const who = me?.id ?? "", pending = mail && !!me?.email && !me.emailVerified;
  useEffect(() => { try { setHidden(!!who && sessionStorage.getItem("ek_verify_hide") === who); } catch { /* storage is off */ } }, [who]);
  // the link is often opened somewhere else: on coming back to this tab, look again
  useEffect(() => {
    if (!pending) return;
    let last = Date.now();
    const look = () => { if (document.visibilityState === "visible" && Date.now() - last > 15_000) { last = Date.now(); void loadMe(true); } };
    addEventListener("focus", look); document.addEventListener("visibilitychange", look);
    return () => { removeEventListener("focus", look); document.removeEventListener("visibilitychange", look); };
  }, [pending]);
  if (!me?.email || !pending || hidden || path.startsWith("/community/verify")) return null;
  const link = "cursor-pointer font-medium text-accent underline-offset-2 hover:underline disabled:cursor-default disabled:opacity-50";
  return (
    <div role="status" className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-warn/40 bg-warn-soft px-4 py-2.5 text-[13px] leading-5">
      <p className="min-w-0 flex-1 basis-full sm:basis-56"><b className="font-semibold">Confirm your email.</b>{" "}
        {r.state === "sent" ? <>A new link is on its way to <span className="font-mono text-[12px]">{maskEmail(me.email)}</span>. Check your spam folder too.</>
          : r.state === "error" ? <span className="text-danger">{r.text}</span>
          : me.emailLegacy ? <>We can send a link to <span className="font-mono text-[12px]">{maskEmail(me.email)}</span> to check that it reaches you.</>
          : <>We sent a link to <span className="font-mono text-[12px]">{maskEmail(me.email)}</span>. Until it is confirmed, a lost password cannot be reset.</>}</p>
      {r.state !== "sent" && <button className={link} disabled={r.state === "busy"} onClick={() => void r.send()}>{r.state === "busy" ? "Sending…" : me.emailLegacy ? "Send the link" : "Send again"}</button>}
      <Link href="/community/settings#email" className={link}>Change</Link>
      <button aria-label="Hide this notice" title="Hide for now" className="-mr-1.5 ml-auto grid h-6 w-6 cursor-pointer place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg sm:ml-0" onClick={() => { try { sessionStorage.setItem("ek_verify_hide", me.id); } catch { /* storage is off */ } setHidden(true); }}>✕</button>
    </div>
  );
}

/** The page a confirmation link opens. Opening it changes nothing: programs that scan mail open every link, so the address is confirmed only when the button is pressed. */
export function VerifyEmail() {
  const { me, loaded, mail } = useSession(), r = useResend();
  const [token, setToken] = useState<string | null>(null), [state, setState] = useState<"ask" | "busy" | VerifyState>("ask"), [verified, setVerified] = useState(false), [err, setErr] = useState("");
  useEffect(() => { const t = new URLSearchParams(location.search).get("token") ?? ""; setToken(t); if (t) history.replaceState(null, "", location.pathname); }, []);
  const confirm = async () => {
    if (state !== "ask" || !token) return;
    setState("busy"); setErr("");
    try {
      const res = await api<{ state: VerifyState; verified?: boolean; me?: Me }>("verify", { json: { token } });
      if (res.me) setMe(res.me);
      if (res.state === "confirmed") tellTabs();
      setVerified(!!res.verified); setState(res.state);
    } catch (e) { setErr((e as Error).message); setState("ask"); }
  };
  if (token === null) return <div className={card + " h-48 animate-pulse bg-surface"} />;
  const done = state === "confirmed" || (state === "used" && verified) || (!token && !!me?.emailVerified);
  const canResend = mail && !!me?.email && !me.emailVerified && !done;
  const title = !token ? "Confirm your email" : state === "confirmed" ? "Your email is confirmed" : state === "used" ? "This link was already used" : state === "expired" ? "This link no longer works" : state === "invalid" ? "This link is not valid" : "Confirm your email";
  const text = !token ? (me?.emailVerified ? "The email on your account is already confirmed." : "This page needs the link from a confirmation email.")
    : state === "confirmed" ? "Thank you. If you ever lose your password, a reset link can now be sent to this address."
    : state === "used" ? (verified ? "Nothing more to do: the email on the account is confirmed." : "A link confirms an address once. If your email still shows as not confirmed, send a new link.")
    : state === "expired" ? "A link works for 24 hours, and stops working when the address on the account changes. Send a new one and use it within a day."
    : state === "invalid" ? "Part of it may have been cut off. Open the whole link from the email, or send a new one."
    : "Press the button to confirm that this address is yours.";
  return (
    <div className={card + " mx-auto max-w-md space-y-4 p-6"}>
      <div><h1 className="text-xl font-semibold tracking-tight">{title}</h1><p className="mt-1 text-sm leading-6 text-fg-soft" aria-live="polite">{text}</p></div>
      {token && (state === "ask" || state === "busy") && <button className={primary + " w-full py-2.5 text-sm"} disabled={state === "busy"} onClick={() => void confirm()}>{state === "busy" ? "One moment…" : "Confirm my email"}</button>}
      {err && <Note tone="danger">{err}</Note>}
      {state !== "ask" && state !== "busy" || !token ? (
        <div className="flex flex-wrap items-center gap-3">
          {canResend && r.state !== "sent" && <button className={btn} disabled={r.state === "busy"} onClick={() => void r.send()}>{r.state === "busy" ? "Sending…" : "Send a new link"}</button>}
          {!done && loaded && !me && <Link href="/community/signin?next=/community/settings%23email" className={btn}>Sign in to send a new link</Link>}
          <Link href="/community" className="text-sm text-accent hover:underline">{done ? "Go to the community" : "Back to the community"}</Link>
        </div>
      ) : null}
      {r.text && <Note tone={r.state === "error" ? "danger" : "ok"}>{r.text}</Note>}
    </div>
  );
}
