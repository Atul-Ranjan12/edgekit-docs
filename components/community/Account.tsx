"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, setMe, signOut, useSession } from "@/lib/community/client";
import { backupNow, dismissOffer, restoreNow, startSync, useSync } from "@/lib/community/sync";
import type { Me } from "@/lib/community/shared";
import { Dialog } from "@/components/playground/Dialog";
import { AccountMenu } from "./AccountMenu";
import { AuthForm } from "./Auth";
import { Avatar, Note, btn, eyebrow, primary } from "./bits";

function Backup({ me }: { me: Me }) {
  const sync = useSync();
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null), [busy, setBusy] = useState(false);
  const turn = async (on: boolean) => { try { const r = await api<{ me: Me }>("profile", { json: { sync: on ? "on" : "off" } }); setMe({ ...r.me, unread: me.unread }); if (on) setTimeout(() => void backupNow(), 500); } catch (e) { setSaid({ ok: false, text: (e as Error).message }); } };
  const stored = sync.remote;
  return (
    <div className="space-y-3">
      <p className={eyebrow}>(Backup)</p>
      {me.sync === "ask" ? (
        <div className="rounded-lg border border-accent/40 bg-accent-soft p-3.5">
          <p className="text-sm font-semibold">Keep a backup of your lab with your account?</p>
          <p className="mt-1 text-[13px] leading-5 text-fg-soft">Your work lives in this browser, and a browser can clear it. A backup keeps a compact copy on edgekit&apos;s server: conversations as text, strategies, memory notes, research, recent runs. Never API keys, never price data. You can switch it off or delete the copy at any time.</p>
          <div className="mt-3 flex gap-2"><button className={primary} onClick={() => void turn(true)}>Turn backup on</button><button className={btn} onClick={() => void turn(false)}>No, keep it only here</button></div>
        </div>
      ) : (
        <label className="flex cursor-pointer items-start gap-3"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--accent)]" checked={me.sync === "on"} onChange={(e) => void turn(e.target.checked)} />
          <span className="text-sm leading-5"><b className="font-medium">Back up my lab to my account</b><span className="block text-[13px] text-muted">A compact copy: conversations as text, strategies, notes, research, recent runs. Never API keys.</span></span></label>
      )}
      <p className="text-[13px] text-muted" aria-live="polite">{sync.state === "saving" ? "Saving…" : sync.state === "error" ? <span className="text-danger">{sync.error}</span> : stored ? "Stored copy: " + new Date(stored.at).toLocaleString() + ", " + Math.max(1, Math.round(stored.size / 1024)) + " KB." : me.sync === "on" ? "No copy stored yet. The first one is made once you have a run or a conversation." : ""}</p>
      <div className="flex flex-wrap gap-2">
        {me.sync === "on" && <button className={btn} disabled={sync.state === "saving"} onClick={() => void backupNow()}>Back up now</button>}
        <button className={btn} disabled={busy} onClick={async () => { setBusy(true); setSaid(null); try { await restoreNow(); setSaid({ ok: true, text: "Restored. It was added to what is already here." }); } catch (e) { setSaid({ ok: false, text: (e as Error).message }); } setBusy(false); }}>{busy ? "Restoring…" : "Restore from backup"}</button>
      </div>
      {said && <Note tone={said.ok ? "ok" : "danger"}>{said.text}</Note>}
    </div>
  );
}

export function AccountDialog({ onClose }: { onClose: () => void }) {
  const { me, loaded } = useSession();
  return (
    <Dialog title={me ? "Your account" : "Sign in to edgekit"} onClose={onClose}>
      <div className="space-y-5 p-5">
        {!loaded ? <p className="text-sm text-muted">Loading…</p> : !me ? (
          <>
            <p className="text-[13px] leading-5 text-fg-soft">An account is optional. The playground works without one, and everything stays in this browser. Signing in adds two things: you can share reports to the community, and you can keep a backup of your lab.</p>
            <AuthForm mode="signin" embedded onDone={() => {}} />
          </>
        ) : (
          <>
            <div className="flex items-center gap-3"><Avatar user={me} size={44} />
              <div className="min-w-0 flex-1 leading-tight"><p className="truncate text-sm font-semibold">{me.name}</p><p className="truncate text-xs text-muted">@{me.username}</p></div>
              <button className={btn} onClick={() => void signOut()}>Sign out</button></div>
            <Backup me={me} />
            <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-border pt-4 text-[13px]">
              <Link href="/community" target="_blank" className="text-accent hover:underline">Open the community ↗</Link>
              <Link href={"/community/u/" + me.username} target="_blank" className="text-accent hover:underline">Your profile ↗</Link>
              <Link href="/community/settings" target="_blank" className="text-accent hover:underline">Account settings ↗</Link>
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}

/** The small account control in the playground's toolbar. */
export function AccountButton() {
  const { me, loaded } = useSession(), sync = useSync();
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => { startSync(); }, []);
  if (!loaded) return <span className="h-8 w-8 shrink-0" />; // holds the place, so the toolbar does not move when the answer arrives
  return (
    <>
      <span className="relative">
        {me ? <AccountMenu me={me} variant="icon" newTab extra={[{ label: "Backup and restore…", dot: me.sync === "ask" || sync.offer, onSelect: () => setOpen(true) }]} />
          : <button onClick={() => setOpen(true)} className="h-8 cursor-pointer rounded-md px-2 text-xs text-muted hover:text-fg">Sign in</button>}
        {sync.offer && !open && sync.remote && (
          <div role="status" className="absolute right-0 top-10 z-30 w-72 rounded-lg border border-border bg-bg p-3.5 text-left shadow-lg">
            <p className="text-[13px] font-semibold">Restore your lab?</p>
            <p className="mt-1 text-xs leading-5 text-fg-soft">This browser is empty, and your account holds a backup from {new Date(sync.remote.at).toLocaleDateString()}.</p>
            <div className="mt-2.5 flex gap-2"><button disabled={busy} className={primary + " px-3! py-1! text-xs!"} onClick={async () => { setBusy(true); await restoreNow().catch(() => {}); setBusy(false); }}>{busy ? "Restoring…" : "Restore"}</button><button className={btn + " py-1! text-xs!"} onClick={dismissOffer}>Not now</button></div>
          </div>
        )}
      </span>
      {open && <AccountDialog onClose={() => setOpen(false)} />}
    </>
  );
}

/** The same control for the site's top bar. */
export function NavAccount() {
  const { me, loaded } = useSession();
  // the slot keeps one width whoever is or is not signed in, so nothing beside it moves while the session loads;
  // the handle is spelled out where the bar has room for it, and is always the first line of the menu
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-end sm:w-[4.5rem] xl:w-32">
      {!loaded ? null : me ? <AccountMenu me={me} /> : (
        <>
          <Link href="/community/signin" className="hidden h-9 items-center rounded-lg border border-border px-3 text-sm text-fg-soft transition hover:border-border-strong hover:text-fg sm:flex">Sign in</Link>
          <Link href="/community/signin" aria-label="Sign in" title="Sign in" className="grid h-9 w-9 place-items-center rounded-lg border border-border text-muted transition hover:border-border-strong hover:text-fg sm:hidden">
            <svg aria-hidden width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 12.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20a7.500 7.500 0 0 1 15 0" /></svg></Link>
        </>
      )}
    </div>
  );
}
