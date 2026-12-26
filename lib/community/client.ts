"use client";
import { useEffect, useSyncExternalStore } from "react";
import type { Me } from "./shared";

export class ApiFail extends Error { constructor(public status: number, message: string) { super(message); } }

/** Every call to the community server. The custom header is what marks a request as coming from this site's own pages. */
export async function api<T = unknown>(path: string, opts: { method?: string; json?: unknown; body?: BodyInit; type?: string } = {}): Promise<T> {
  const method = opts.method ?? (opts.json !== undefined || opts.body ? "POST" : "GET");
  let r: Response;
  try {
    r = await fetch("/api/community/" + path, { method, credentials: "same-origin", body: opts.json !== undefined ? JSON.stringify(opts.json) : opts.body,
      headers: { "x-ek": "1", ...(opts.json !== undefined ? { "content-type": "application/json" } : opts.type ? { "content-type": opts.type } : {}) } });
  } catch { throw new ApiFail(0, "No connection. Check the network and try again."); }
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new ApiFail(r.status, j?.error ?? "Something went wrong. Try again.");
  return j as T;
}

// ---- who is signed in ----------------------------------------------------------
type Session = { me: Me | null; loaded: boolean; ready: boolean; /** the server can send mail */ mail: boolean };
let session: Session = { me: null, loaded: false, ready: true, mail: false };
const subs = new Set<() => void>();
let asked: Promise<void> | null = null;
function put(s: Partial<Session>) { session = { ...session, ...s }; subs.forEach((f) => f()); }
export const setMe = (me: Me | null) => put({ me, loaded: true });
export function loadMe(force = false) {
  if (!asked || force) asked = api<{ me: Me | null; ready: boolean; mail?: boolean }>("me").then((r) => put({ me: r.me, ready: r.ready, mail: !!r.mail, loaded: true })).catch(() => put({ loaded: true }));
  return asked;
}
export const currentMe = () => session.me;
const blank: Session = { me: null, loaded: false, ready: true, mail: false };
// other tabs of this browser hear about signing in, signing out and a confirmed email, and ask again who is signed in
const tabs = typeof window !== "undefined" && typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("ek-session") : null;
if (tabs) tabs.onmessage = () => { void loadMe(true); };
export const tellTabs = () => { try { tabs?.postMessage(1); } catch { /* the channel is closed */ } };
export function useSession(): Session {
  const s = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => session, () => blank);
  useEffect(() => { void loadMe(); }, []);
  return s;
}
/** Pages that show nothing to a visitor who is not signed in. */
const PRIVATE = /^\/community\/(settings|notifications)(\/|$)/;
/** Sign out here, or on every device. Every component on the page hears it; the visitor stays where they are unless the page needs an account. */
export async function signOut(everywhere = false) {
  await api(everywhere ? "signout/all" : "signout", { method: "POST" }).catch(() => {});
  setMe(null); tellTabs();
  if (PRIVATE.test(location.pathname)) location.assign("/community");
}

// ---- pictures ------------------------------------------------------------------
/** Redraw a picture smaller before it leaves the device. Redrawing also drops what cameras hide in a file: location, device, time. */
export async function shrink(file: Blob, max: number, square = false): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp|gif|avif|bmp)$/.test(file.type)) throw new Error("That file is not a picture.");
  if (file.size > 25_000_000) throw new Error("That picture is too large.");
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); } catch { throw new Error("That picture could not be read."); }
  const side = Math.min(bmp.width, bmp.height), sx = square ? (bmp.width - side) / 2 : 0, sy = square ? (bmp.height - side) / 2 : 0, sw = square ? side : bmp.width, sh = square ? side : bmp.height;
  const k = Math.min(1, max / Math.max(sw, sh)), w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = "high";
  g.drawImage(bmp, sx, sy, sw, sh, 0, 0, w, h); bmp.close();
  for (const q of [0.86, 0.72, 0.55]) {
    const b = await new Promise<Blob | null>((res) => c.toBlob(res, "image/jpeg", q));
    if (b && b.size <= 2_400_000) return b;
  }
  throw new Error("That picture is too large.");
}
export async function uploadImage(file: Blob, max = 1600, square = false) {
  const b = await shrink(file, max, square);
  return (await api<{ url: string }>("upload/image", { body: b, type: "image/jpeg" })).url;
}
export const uploadDoc = async (text: string) => (await api<{ key: string }>("upload/doc", { body: text, type: "text/plain" })).key;
