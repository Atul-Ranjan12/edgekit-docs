import "server-only";
import { FieldPath, FieldValue, type DocumentData, type Query } from "firebase-admin/firestore";
import { randomBytes } from "node:crypto";
import { mailReady, plainHash, sendMail } from "./core";
import { ApiError, burnTime, checkPassword, db, dropFile, fail, fileUrl, hashPassword, keyOfUrl, limit, newId, newestFirstId, oldestFirstId, ownKey, putFile, readFile } from "./core";
import { EMAIL, FOLLOW_BOOST, LIMITS, RESERVED, USERNAME, cleanUsername, hotScore, mentionsIn, tagsIn, type Attachment, type Author, type Comment, type Feed, type Me, type Notice, type Post, type PublicUser, type VerifyState } from "../shared";

export type Viewer = { id: string; username: string; name: string; avatar: string | null; createdAt: number; admin: boolean; data: DocumentData };
const GONE: Author = { id: "", username: "deleted", name: "Deleted account", avatar: null };
const admins = () => (process.env.EDGEKIT_ADMINS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

const users = () => db().collection("users"), logins = () => db().collection("logins"), posts = () => db().collection("posts"), follows = () => db().collection("follows");
const emails = () => db().collection("emails"), resets = () => db().collection("resets"), verifies = () => db().collection("verifies");
const cleanEmail = (s: unknown) => String(s ?? "").trim().toLowerCase().slice(0, 254);
const SITE_URL = "https://www.edgekit.pro";
const siteOf = (origin: string) => (process.env.NODE_ENV === "production" ? SITE_URL : origin);
function strong(password: string, username: string) {
  if (password.length < 8 || password.length > 200) fail(400, "A password needs at least 8 characters.");
  if (password.toLowerCase() === username || /^(.)\1+$/.test(password) || ["password", "12345678", "qwertyui", "123456789", "password1"].includes(password.toLowerCase())) fail(400, "Choose a password that is harder to guess.");
}
const byName = FieldPath.documentId();
const ID = /^[a-z0-9]{12,30}$/;

// ---- text ---------------------------------------------------------------------
// control characters and the invisible ones that reorder or hide text are dropped
const clean = (s: unknown, max: number) => String(s ?? "").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u{200b}-\u{200f}\u{202a}-\u{202e}\u{2066}-\u{2069}]/gu, "").replace(/\r\n?/g, "\n").replace(/\n{4,}/g, "\n\n\n").trim().slice(0, max);
const line = (s: unknown, max: number) => clean(s, max).replace(/\s+/g, " ");
const num = (x: unknown, lo = -1e15, hi = 1e15) => { const n = Number(x); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : 0; };
const curve = (x: unknown) => (Array.isArray(x) ? x.slice(0, 160).map((v) => Number(num(v).toFixed(3))) : undefined);

// ---- people ---------------------------------------------------------------------
const seen = new Map<string, { at: number; d: DocumentData | null }>();
async function userDocs(ids: string[]): Promise<Map<string, DocumentData | null>> {
  const out = new Map<string, DocumentData | null>(), need: string[] = [], now = Date.now();
  for (const id of new Set(ids.filter(Boolean))) { const c = seen.get(id); if (c && now - c.at < 30_000) out.set(id, c.d); else need.push(id); }
  if (need.length) {
    const got = await db().getAll(...need.map((id) => users().doc(id)));
    got.forEach((s, i) => { const d = s.exists && !s.data()!.deleted ? s.data()! : null; seen.set(need[i], { at: now, d }); out.set(need[i], d); });
    if (seen.size > 5000) seen.clear();
  }
  return out;
}
const author = (id: string, d: DocumentData | null | undefined): Author => (d ? { id, username: d.username, name: d.name || d.username, avatar: d.avatar ?? null } : GONE);
const profile = (id: string, d: DocumentData): PublicUser => ({ ...author(id, d), bio: d.bio ?? "", interests: d.interests ?? [], createdAt: d.createdAt, followers: Math.max(0, d.followers ?? 0), following: Math.max(0, d.following ?? 0), posts: Math.max(0, d.posts ?? 0) });

export async function viewerOf(session: { uid: string; version: number } | null): Promise<Viewer | null> {
  if (!session) return null;
  const s = await users().doc(session.uid).get(), d = s.data();
  if (!d || d.deleted || (d.sv ?? 0) !== session.version) return null;
  seen.set(session.uid, { at: Date.now(), d });
  return { id: session.uid, username: d.username, name: d.name || d.username, avatar: d.avatar ?? null, createdAt: d.createdAt, admin: admins().includes(d.username), data: d };
}
export const meOf = (v: Viewer): Me => ({ ...profile(v.id, v.data), isMe: true, unread: Math.max(0, v.data.unread ?? 0), admin: v.admin, sync: v.data.sync ?? "ask", email: v.data.email ?? null,
  emailVerified: !!v.data.email && v.data.emailVerified === true, emailLegacy: !!v.data.email && !v.data.emailAt });

const following = new Map<string, { at: number; ids: Set<string> }>();
async function followingOf(uid: string): Promise<Set<string>> {
  const c = following.get(uid);
  if (c && Date.now() - c.at < 20_000) return c.ids;
  const q = await follows().where("from", "==", uid).limit(600).get();
  const ids = new Set(q.docs.map((d) => d.data().to as string));
  following.set(uid, { at: Date.now(), ids });
  if (following.size > 3000) following.clear();
  return ids;
}

export async function signUp(input: { username: unknown; password: unknown; name?: unknown; email?: unknown; trap?: unknown }, ip: string, origin: string) {
  const username = cleanUsername(String(input.username ?? "")), password = String(input.password ?? "");
  if (input.trap) fail(400, "Could not create the account.");
  if (!USERNAME.test(username)) fail(400, "A username is 3 to 20 letters, numbers or underscores.");
  if (RESERVED.includes(username)) fail(400, "That username is not available.");
  strong(password, username);
  const email = cleanEmail(input.email);
  if (email && !EMAIL.test(email)) fail(400, "That email address does not look right.");
  await limit("signup", ip, 6, 3600, "Too many new accounts from this network. Try again in an hour.");
  if (email && (await emails().doc(plainHash(email)).get()).exists) fail(409, "That email already has an account. Sign in, or reset the password.");
  const uid = newId(), hash = await hashPassword(password), now = Date.now();
  const user = { username, name: line(input.name, LIMITS.name) || username, bio: "", interests: [], avatar: null, createdAt: now, followers: 0, following: 0, posts: 0, unread: 0, sv: 1, sync: "ask", ...(email ? { email, emailAt: now } : {}) };
  try {
    await db().runTransaction(async (t) => { t.create(logins().doc(username), { uid, hash, at: now }); t.create(users().doc(uid), user); if (email) t.set(emails().doc(plainHash(email)), { uid, username }); });
  } catch (e) {
    if ((e as { code?: number }).code === 6) fail(409, "That username is taken.");
    throw e;
  }
  if (email) await sendVerify(uid, username, email, origin).catch(() => {}); // the account exists either way: the link can be sent again
  return { uid, version: 1 };
}

export async function signIn(input: { username: unknown; password: unknown }, ip: string) {
  let username = cleanUsername(String(input.username ?? ""));
  const password = String(input.password ?? "");
  await limit("login-ip", ip, 40, 900, "Too many attempts. Try again in a few minutes.");
  if (username.includes("@") && EMAIL.test(username)) username = ((await emails().doc(plainHash(username)).get()).data()?.username as string | undefined) ?? "";
  if (USERNAME.test(username)) await limit("login", username, 10, 900, "Too many attempts on this account. Try again in a few minutes.");
  const l = USERNAME.test(username) ? (await logins().doc(username).get()).data() : undefined;
  const ok = l?.hash ? await checkPassword(password, l.hash) : await burnTime();
  if (!l || !ok) throw new ApiError(401, "Wrong username or password.");
  const u = (await users().doc(l.uid).get()).data();
  if (!u || u.deleted) throw new ApiError(401, "Wrong username or password.");
  return { uid: l.uid as string, version: (u.sv ?? 0) as number };
}

export async function changePassword(v: Viewer, input: { current: unknown; next: unknown }) {
  const next = String(input.next ?? "");
  strong(next, v.username);
  await limit("password", v.id, 6, 3600);
  const l = (await logins().doc(v.username).get()).data();
  if (!l || !(await checkPassword(String(input.current ?? ""), l.hash))) fail(403, "The current password is not right.");
  const sv = (v.data.sv ?? 0) + 1;
  await db().batch().update(logins().doc(v.username), { hash: await hashPassword(next) }).update(users().doc(v.id), { sv }).commit();
  seen.delete(v.id);
  return { uid: v.id, version: sv }; // every other device is signed out
}

/** Every device is signed out, this one included: sessions carry the account's version, and this moves it on. */
export async function signOutAll(v: Viewer) {
  await users().doc(v.id).update({ sv: (v.data.sv ?? 0) + 1 });
  seen.delete(v.id);
}

// ---- confirming an email -----------------------------------------------------------
const VERIFY_HOURS = 24;
/** Mail a link that confirms the address on an account. Only a hash of the link's key is stored, and it is tied to
 *  the address it was made for: once the address changes, the link no longer matches. */
async function sendVerify(uid: string, username: string, email: string, origin: string) {
  if (!mailReady()) return;
  const token = randomBytes(32).toString("base64url");
  await verifies().doc(plainHash(token)).set({ uid, eh: plainHash(email), exp: Date.now() + VERIFY_HOURS * 3600_000 });
  const link = siteOf(origin) + "/community/verify?token=" + token;
  await sendMail(email, "Confirm your email for edgekit", "This address was added to the account @" + username + " on edgekit.\n\nOpen this link within 24 hours and press the button to confirm it is yours:\n" + link + "\n\nIf that was not you, ignore this message. The address stays unconfirmed and is never used.").catch((e) => console.error("community mail", e instanceof Error ? e.message : e));
  if (Math.random() < 0.1) void verifies().where("exp", "<", Date.now()).limit(50).get().then((q) => Promise.all(q.docs.map((d) => d.ref.delete()))).catch(() => {});
}

export async function resendVerify(v: Viewer, ip: string, origin: string) {
  if (!mailReady()) fail(503, "Email is not switched on yet.");
  await limit("verify-send-ip", ip, 10, 3600, "Too many requests. Try again in an hour.");
  if (!v.data.email) fail(400, "There is no email on this account.");
  if (v.data.emailVerified === true) fail(400, "This email is already confirmed.");
  await limit("verify-send", v.id, 3, 3600, "A link was sent a short while ago. Check your inbox and spam folder, or try again in an hour.");
  await sendVerify(v.id, v.username, v.data.email, origin);
}

/** A link confirms once. It says so when it is opened again, and stops working when it is a day old or the address has changed since. */
export async function confirmEmail(input: { token?: unknown }, ip: string): Promise<{ state: VerifyState; verified?: boolean; uid?: string }> {
  await limit("verify-ip", ip, 30, 3600, "Too many attempts. Try again later.");
  const token = String(input.token ?? "");
  if (!/^[A-Za-z0-9_-]{40,64}$/.test(token)) return { state: "invalid" };
  const ref = verifies().doc(plainHash(token));
  const out = await db().runTransaction(async (t): Promise<{ state: VerifyState; verified?: boolean; uid?: string }> => {
    const r = (await t.get(ref)).data();
    if (!r) return { state: "invalid" };
    const uref = users().doc(r.uid as string), u = (await t.get(uref)).data();
    if (!u || u.deleted) return { state: "invalid" };
    const same = !!u.email && plainHash(u.email) === r.eh;
    if (r.used) return { state: "used", verified: same && u.emailVerified === true };
    if (r.exp < Date.now() || !same) return { state: "expired" };
    t.update(ref, { used: true }); t.update(uref, { emailVerified: true });
    return { state: "confirmed", uid: r.uid as string };
  });
  if (out.uid) seen.delete(out.uid);
  return out;
}

/** Add, change or remove the address a reset link is sent to. It is never shown to anyone else. A new address starts out unconfirmed. */
export async function setEmail(v: Viewer, input: { email?: unknown; password?: unknown }, origin: string) {
  const email = cleanEmail(input.email), old = (v.data.email as string | undefined) ?? "", now = Date.now();
  if (email && !EMAIL.test(email)) fail(400, "That email address does not look right.");
  await limit("email", v.id, 8, 3600);
  const l = (await logins().doc(v.username).get()).data();
  if (!l || !(await checkPassword(String(input.password ?? ""), l.hash))) fail(403, "The password is not right.");
  if (email !== old) {
    await db().runTransaction(async (t) => {
      if (email) { const ref = emails().doc(plainHash(email)), cur = (await t.get(ref)).data(); if (cur && cur.uid !== v.id) fail(409, "That email is used by another account."); t.set(ref, { uid: v.id, username: v.username }); }
      if (old) t.delete(emails().doc(plainHash(old)));
      t.update(users().doc(v.id), { email: email || FieldValue.delete(), emailAt: email ? now : FieldValue.delete(), emailVerified: FieldValue.delete() });
    });
    if (email) await sendVerify(v.id, v.username, email, origin).catch(() => {});
  }
  seen.delete(v.id);
  const data = { ...v.data };
  if (email !== old) { delete data.emailVerified; if (email) { data.email = email; data.emailAt = now; } else { delete data.email; delete data.emailAt; } }
  return meOf({ ...v, data });
}

/** Always answers the same way, so nobody can learn which names or addresses have accounts. */
export async function forgotPassword(input: { id?: unknown }, ip: string, origin: string) {
  if (!mailReady()) fail(503, "Password reset by email is not switched on yet.");
  await limit("forgot-ip", ip, 6, 3600, "Too many requests. Try again in an hour.");
  const id = cleanUsername(String(input.id ?? ""));
  let uid = "";
  if (id.includes("@")) uid = EMAIL.test(id) ? (((await emails().doc(plainHash(id)).get()).data()?.uid as string | undefined) ?? "") : "";
  else if (USERNAME.test(id)) uid = ((await logins().doc(id).get()).data()?.uid as string | undefined) ?? "";
  const u = uid ? (await users().doc(uid).get()).data() : undefined;
  if (!u || u.deleted || !u.email) return;
  // a link is mailed only to an address its owner confirmed, so a mistyped one cannot hand the account to a stranger;
  // addresses that were here before confirmation existed (no emailAt) keep working, so nobody is locked out by the change
  if (u.emailAt && u.emailVerified !== true) return;
  try { await limit("forgot", uid, 3, 3600); } catch { return; }
  const token = randomBytes(32).toString("base64url");
  await resets().doc(plainHash(token)).set({ uid, exp: Date.now() + 3600_000 });
  const link = siteOf(origin) + "/community/reset#t=" + token;
  await sendMail(u.email, "Reset your edgekit password", "Someone asked to reset the password for @" + u.username + " on edgekit.\n\nOpen this link within one hour to choose a new one:\n" + link + "\n\nIf that was not you, ignore this message. Nothing changes until the link is used.").catch((e) => console.error("community mail", e instanceof Error ? e.message : e));
  if (Math.random() < 0.1) void resets().where("exp", "<", Date.now()).limit(50).get().then((q) => Promise.all(q.docs.map((d) => d.ref.delete()))).catch(() => {});
}

export async function resetPassword(input: { token?: unknown; password?: unknown }, ip: string) {
  await limit("reset-ip", ip, 20, 3600, "Too many attempts. Try again later.");
  const token = String(input.token ?? ""), password = String(input.password ?? "");
  const ref = resets().doc(plainHash(token)), r = token.length >= 20 ? (await ref.get()).data() : undefined;
  if (!r || r.exp < Date.now()) throw new ApiError(400, "That link has expired or was already used. Ask for a new one.");
  const u = (await users().doc(r.uid).get()).data();
  if (!u || u.deleted) throw new ApiError(400, "That link has expired or was already used. Ask for a new one.");
  strong(password, u.username);
  const sv = (u.sv ?? 0) + 1;
  await db().batch().update(logins().doc(u.username), { hash: await hashPassword(password) }).update(users().doc(r.uid), { sv }).delete(ref).commit();
  seen.delete(r.uid);
  return { uid: r.uid as string, version: sv };
}

export async function updateProfile(v: Viewer, input: { name?: unknown; bio?: unknown; interests?: unknown; avatar?: unknown; sync?: unknown }) {
  const patch: DocumentData = {};
  if (input.name !== undefined) patch.name = line(input.name, LIMITS.name) || v.username;
  if (input.bio !== undefined) patch.bio = clean(input.bio, LIMITS.bio);
  if (input.interests !== undefined) patch.interests = [...new Set((Array.isArray(input.interests) ? input.interests : []).map((x) => line(x, 28)).filter(Boolean))].slice(0, LIMITS.interests);
  if (input.sync !== undefined) patch.sync = input.sync === "on" ? "on" : "off";
  if (input.avatar !== undefined) {
    if (input.avatar === null) patch.avatar = null;
    else { const key = keyOfUrl(String(input.avatar)); if (!key || !ownKey(key, v.id, "img")) fail(400, "That picture was not uploaded by you."); patch.avatar = String(input.avatar); }
    const old = v.data.avatar && keyOfUrl(v.data.avatar);
    if (old && v.data.avatar !== patch.avatar) void dropFile(old);
  }
  if (Object.keys(patch).length) await users().doc(v.id).update(patch);
  seen.delete(v.id);
  return meOf({ ...v, data: { ...v.data, ...patch } });
}

export async function getProfile(username: string, v: Viewer | null): Promise<PublicUser> {
  const l = (await logins().doc(cleanUsername(username)).get()).data();
  const d = l ? (await userDocs([l.uid])).get(l.uid) : null;
  if (!l || !d) throw new ApiError(404, "Nobody here goes by that name.");
  const p = profile(l.uid, d);
  if (v && v.id !== l.uid) {
    const [a, b] = await db().getAll(follows().doc(v.id + "_" + l.uid), follows().doc(l.uid + "_" + v.id));
    p.isFollowing = a.exists; p.followsYou = b.exists;
  }
  if (v?.id === l.uid) p.isMe = true;
  return p;
}

export async function findPeople(q: string): Promise<Author[]> {
  const s = cleanUsername(q).replace(/[^a-z0-9_]/g, "").slice(0, 20);
  if (!s) return [];
  const got = await logins().where(byName, ">=", s).where(byName, "<", s + "\u{f8ff}").limit(6).get();
  const ids = got.docs.map((d) => d.data().uid as string), docs = await userDocs(ids);
  return ids.filter((id) => docs.get(id)).map((id) => author(id, docs.get(id)));
}

let top: { at: number; list: PublicUser[] } | null = null;
export async function suggestPeople(v: Viewer | null): Promise<PublicUser[]> {
  if (!top || Date.now() - top.at > 120_000) {
    const [a, b] = await Promise.all([users().orderBy("followers", "desc").limit(20).get(), users().orderBy("createdAt", "desc").limit(10).get()]);
    const m = new Map<string, PublicUser>();
    for (const d of [...a.docs, ...b.docs]) if (!d.data().deleted) m.set(d.id, profile(d.id, d.data()));
    top = { at: Date.now(), list: [...m.values()].sort((x, y) => y.followers + y.posts - (x.followers + x.posts)) };
  }
  const mine = v ? await followingOf(v.id) : new Set<string>();
  return top.list.filter((u) => u.id !== v?.id && !mine.has(u.id)).slice(0, 5);
}

export async function setFollow(v: Viewer, username: string, on: boolean) {
  const l = (await logins().doc(cleanUsername(username)).get()).data();
  if (!l || l.closed) throw new ApiError(404, "Nobody here goes by that name.");
  if (l.uid === v.id) fail(400, "You cannot follow yourself.");
  await limit("follow", v.id, 120, 3600);
  const ref = follows().doc(v.id + "_" + l.uid);
  const changed = await db().runTransaction(async (t) => {
    const has = (await t.get(ref)).exists;
    if (has === on) return false;
    if (on) t.create(ref, { from: v.id, to: l.uid, at: Date.now() }); else t.delete(ref);
    t.update(users().doc(v.id), { following: FieldValue.increment(on ? 1 : -1) });
    t.update(users().doc(l.uid), { followers: FieldValue.increment(on ? 1 : -1) });
    return true;
  });
  following.delete(v.id); seen.delete(v.id); seen.delete(l.uid);
  if (changed && on) await notify(l.uid, v.id, { kind: "follow" }, "follow_" + v.id);
  return { following: on };
}

export async function listFollows(username: string, which: "followers" | "following"): Promise<Author[]> {
  const l = (await logins().doc(cleanUsername(username)).get()).data();
  if (!l) throw new ApiError(404, "Nobody here goes by that name.");
  const q = await follows().where(which === "followers" ? "to" : "from", "==", l.uid).limit(200).get();
  const ids = q.docs.sort((a, b) => b.data().at - a.data().at).map((d) => d.data()[which === "followers" ? "from" : "to"] as string), docs = await userDocs(ids);
  return ids.filter((id) => docs.get(id)).map((id) => author(id, docs.get(id)));
}

// ---- notices --------------------------------------------------------------------
async function notify(to: string, from: string, n: { kind: Notice["kind"]; postId?: string; snippet?: string }, id?: string) {
  if (!to || to === from) return;
  try {
    const ref = users().doc(to).collection("notices").doc(id ?? newId());
    const fresh = !(id && (await ref.get()).exists); // a like taken back and given again is one notice, not two
    await ref.set({ ...n, from, at: Date.now(), read: false });
    if (fresh) await users().doc(to).update({ unread: FieldValue.increment(1) });
    seen.delete(to);
  } catch { /* a notice is never worth failing the action for */ }
}
export async function listNotices(v: Viewer): Promise<Notice[]> {
  const q = await users().doc(v.id).collection("notices").orderBy("at", "desc").limit(60).get();
  const docs = await userDocs(q.docs.map((d) => d.data().from));
  const out = q.docs.map((d) => ({ id: d.id, kind: d.data().kind, from: author(d.data().from, docs.get(d.data().from)), postId: d.data().postId, snippet: d.data().snippet, at: d.data().at, read: !!d.data().read }));
  if (out.some((n) => !n.read) || (v.data.unread ?? 0) > 0) {
    const b = db().batch();
    q.docs.filter((d) => !d.data().read).forEach((d) => b.update(d.ref, { read: true }));
    b.update(users().doc(v.id), { unread: 0 });
    await b.commit();
    seen.delete(v.id);
  }
  return out;
}

// ---- posts ----------------------------------------------------------------------
function card(a: unknown, uid: string): Attachment | undefined {
  if (!a || typeof a !== "object") return undefined;
  const x = a as Record<string, unknown>, key = (k: unknown) => (typeof k === "string" && ownKey(k, uid, "doc") ? k : undefined);
  const s = (x.stats ?? {}) as Record<string, unknown>;
  if (x.kind === "run") {
    const v = x.verdict as Record<string, unknown> | undefined;
    return { kind: "run", title: line(x.title, 80) || "Strategy", market: line(x.market, 24), tf: line(x.tf, 6), from: num(x.from), to: num(x.to), costName: line(x.costName, 40),
      stats: { n: num(s.n, 0), winRate: num(s.winRate, 0, 1), evR: num(s.evR), totalR: num(s.totalR), sharpe: num(s.sharpe), maxDdR: num(s.maxDdR), pf: s.pf == null ? null : num(s.pf), perYear: num(s.perYear, 0) },
      ...(v && ["killed", "unproven", "survived"].includes(String(v.label)) ? { verdict: { label: v.label as "killed", headline: line(v.headline, 200) } } : {}),
      ...(Array.isArray(x.gates) ? { gates: x.gates.slice(0, 14).map((g) => ({ name: line((g as Record<string, unknown>)?.name, 40), status: line((g as Record<string, unknown>)?.status, 10) })) } : {}),
      equity: curve(x.equity), reportKey: key(x.reportKey), codeKey: key(x.codeKey) };
  }
  if (x.kind === "book") {
    return { kind: "book", title: line(x.title, 80) || "Book", from: num(x.from), to: num(x.to),
      legs: (Array.isArray(x.legs) ? x.legs : []).slice(0, 24).map((l) => { const g = l as Record<string, unknown>; return { name: line(g?.name, 60), symbol: line(g?.symbol, 24), tf: line(g?.tf, 6), risk: num(g?.risk, 0, 100) }; }),
      stats: { cagrPct: num(s.cagrPct), maxDdPct: num(s.maxDdPct, 0, 100), sharpe: num(s.sharpe), n: num(s.n, 0), winRate: num(s.winRate, 0, 1) },
      years: (Array.isArray(x.years) ? x.years : []).slice(0, 30).map((y) => ({ year: num((y as Record<string, unknown>)?.year, 1900, 2200), retPct: num((y as Record<string, unknown>)?.retPct) })),
      equity: curve(x.equity), reportKey: key(x.reportKey) };
  }
  if (x.kind === "code") { const k = key(x.codeKey); return k ? { kind: "code", title: line(x.title, 80) || "Code", what: x.what === "indicator" ? "indicator" : "strategy", lines: num(x.lines, 0, 100000), codeKey: k } : undefined; }
  return undefined;
}

async function known(names: string[]): Promise<{ name: string; uid: string }[]> {
  if (!names.length) return [];
  const got = await db().getAll(...names.map((n) => logins().doc(n)));
  return got.filter((s) => s.exists && !s.data()!.closed).map((s) => ({ name: s.id, uid: s.data()!.uid as string }));
}

export async function createPost(v: Viewer, input: { text?: unknown; images?: unknown; attachment?: unknown }) {
  const text = clean(input.text, LIMITS.post + 200);
  if (text.length > LIMITS.post) fail(400, "A post can be up to " + LIMITS.post.toLocaleString("en-US") + " characters.");
  const images = (Array.isArray(input.images) ? input.images : []).slice(0, LIMITS.images).map(String);
  for (const u of images) { const k = keyOfUrl(u); if (!k || !ownKey(k, v.id, "img")) fail(400, "A picture in this post was not uploaded by you."); }
  const attachment = card(input.attachment, v.id);
  if (!text && !images.length && !attachment) fail(400, "Write something first.");
  await limit("post", v.id, 12, 3600, "That is a lot of posts in an hour. Take a break and come back.");
  if (Date.now() - v.createdAt < 86_400_000) await limit("post-new", v.id, 8, 86_400, "New accounts can post 8 times on their first day.");
  const who = await known(mentionsIn(text)), now = Date.now(), id = newestFirstId(now);
  const doc = { uid: v.id, text, images, attachment, tags: tagsIn(text), mentions: who.map((w) => w.name), likes: 0, comments: 0, createdAt: now, hot: hotScore({ likes: 0, comments: 0, createdAt: now, hasCard: !!attachment }), reports: 0, hidden: false };
  await db().batch().create(posts().doc(id), doc).update(users().doc(v.id), { posts: FieldValue.increment(1) }).commit();
  hotCache = null; seen.delete(v.id);
  await Promise.all(who.map((w) => notify(w.uid, v.id, { kind: "mention", postId: id, snippet: text.slice(0, 140) })));
  return (await hydrate([{ id, d: doc }], v))[0];
}

type Raw = { id: string; d: DocumentData };
async function hydrate(raw: Raw[], v: Viewer | null): Promise<Post[]> {
  if (!raw.length) return [];
  const [docs, liked, mine] = await Promise.all([
    userDocs(raw.map((r) => r.d.uid)),
    v ? db().getAll(...raw.map((r) => posts().doc(r.id).collection("likes").doc(v.id))) : Promise.resolve([]),
    v ? followingOf(v.id) : Promise.resolve(new Set<string>()),
  ]);
  return raw.map((r, i) => ({ id: r.id, author: author(r.d.uid, docs.get(r.d.uid)), text: r.d.text ?? "", images: r.d.images ?? [], attachment: r.d.attachment, tags: r.d.tags ?? [], mentions: r.d.mentions ?? [],
    likes: Math.max(0, r.d.likes ?? 0), comments: Math.max(0, r.d.comments ?? 0), createdAt: r.d.createdAt, ...(r.d.hidden ? { hidden: true } : {}), ...(v ? { liked: !!liked[i]?.exists, mine: r.d.uid === v.id, followed: mine.has(r.d.uid) } : {}) }));
}
const visible = (r: Raw, v: Viewer | null) => !r.d.hidden || r.d.uid === v?.id || !!v?.admin;
const rows = (q: FirebaseFirestore.QuerySnapshot): Raw[] => q.docs.map((d) => ({ id: d.id, d: d.data() }));

let hotCache: { at: number; rows: Raw[] } | null = null;
async function hotRows(): Promise<Raw[]> {
  if (!hotCache || Date.now() - hotCache.at > 15_000) hotCache = { at: Date.now(), rows: rows(await posts().orderBy("hot", "desc").limit(120).get()) };
  return hotCache.rows;
}

const PAGE = 15;
async function page(q: Query, cursor: string | null, v: Viewer | null): Promise<Feed> {
  let query = q.orderBy(byName).limit(PAGE + 1);
  if (cursor && ID.test(cursor)) query = query.startAfter(cursor);
  const got = rows(await query.get()), more = got.length > PAGE, cut = got.slice(0, PAGE);
  return { posts: await hydrate(cut.filter((r) => visible(r, v)), v), next: more ? cut[cut.length - 1].id : null };
}

export async function feed(o: { tab: string; cursor: string | null; tag?: string; username?: string }, v: Viewer | null): Promise<Feed> {
  if (o.username) {
    const l = (await logins().doc(cleanUsername(o.username)).get()).data();
    if (!l) throw new ApiError(404, "Nobody here goes by that name.");
    return page(posts().where("uid", "==", l.uid), o.cursor, v);
  }
  if (o.tag) return page(posts().where("tags", "array-contains", o.tag.toLowerCase().slice(0, 32)), o.cursor, v);
  if (o.tab === "latest") return page(posts(), o.cursor, v);
  if (o.tab === "following") {
    if (!v) return { posts: [], next: null };
    const ids = [...(await followingOf(v.id)), v.id].slice(0, 300), chunks: string[][] = [];
    for (let i = 0; i < ids.length; i += 30) chunks.push(ids.slice(i, i + 30));
    const start = o.cursor && ID.test(o.cursor) ? o.cursor : null;
    const parts = await Promise.all(chunks.map((c) => { let q = posts().where("uid", "in", c).orderBy(byName).limit(PAGE + 1); if (start) q = q.startAfter(start); return q.get(); }));
    const all = parts.flatMap(rows).sort((a, b) => (a.id < b.id ? -1 : 1)), cut = all.slice(0, PAGE);
    return { posts: await hydrate(cut.filter((r) => visible(r, v)), v), next: all.length > PAGE ? cut[cut.length - 1].id : null };
  }
  // trending: the stored score, with a head start for people the reader follows
  const mine = v ? await followingOf(v.id) : new Set<string>();
  const ranked = (await hotRows()).filter((r) => visible(r, v)).map((r) => ({ r, s: (r.d.hot ?? 0) + (mine.has(r.d.uid) ? FOLLOW_BOOST : 0) })).sort((a, b) => b.s - a.s).map((x) => x.r);
  const at = Math.max(0, Math.min(ranked.length, Number(o.cursor) || 0)), cut = ranked.slice(at, at + PAGE);
  return { posts: await hydrate(cut, v), next: at + PAGE < ranked.length ? String(at + PAGE) : null };
}

let tagCache: { at: number; tags: { tag: string; n: number }[] } | null = null;
export async function trendingTags() {
  if (tagCache && Date.now() - tagCache.at < 120_000) return tagCache.tags;
  const week = Date.now() - 7 * 86_400_000, count = new Map<string, number>();
  for (const r of await hotRows()) if (!r.d.hidden && r.d.createdAt > week) for (const t of r.d.tags ?? []) count.set(t, (count.get(t) ?? 0) + 1 + Math.log10(1 + (r.d.likes ?? 0) + (r.d.comments ?? 0)));
  tagCache = { at: Date.now(), tags: [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([tag, n]) => ({ tag, n: Math.round(n) })) };
  return tagCache.tags;
}

export async function getPost(id: string, v: Viewer | null): Promise<Post> {
  const s = ID.test(id) ? await posts().doc(id).get() : null;
  if (!s?.exists || !visible({ id, d: s.data()! }, v)) throw new ApiError(404, "That post is gone.");
  return (await hydrate([{ id, d: s.data()! }], v))[0];
}

async function purge(id: string, d: DocumentData) {
  await db().recursiveDelete(posts().doc(id));
  const keys = [...(d.images ?? []).map((u: string) => keyOfUrl(u)), d.attachment?.reportKey, d.attachment?.codeKey].filter(Boolean) as string[];
  await Promise.all(keys.map(dropFile));
}
export async function deletePost(v: Viewer, id: string) {
  if (!ID.test(id)) return;
  const ref = posts().doc(id), d = (await ref.get()).data();
  if (!d) return;
  if (d.uid !== v.id && !v.admin) fail(403, "Only its author can delete a post.");
  await purge(id, d);
  await users().doc(d.uid).update({ posts: FieldValue.increment(-1) }).catch(() => {});
  hotCache = null; seen.delete(d.uid);
}

export async function setLike(v: Viewer, id: string, on: boolean) {
  if (!ID.test(id)) throw new ApiError(404, "That post is gone.");
  await limit("like", v.id, 400, 3600);
  const ref = posts().doc(id), mark = ref.collection("likes").doc(v.id);
  const r = await db().runTransaction(async (t) => {
    const [p, m] = await Promise.all([t.get(ref), t.get(mark)]);
    const d = p.data();
    if (!d) throw new ApiError(404, "That post is gone.");
    if (m.exists === on) return { likes: d.likes ?? 0, owner: d.uid as string, changed: false, text: "" };
    const likes = Math.max(0, (d.likes ?? 0) + (on ? 1 : -1));
    if (on) t.create(mark, { at: Date.now() }); else t.delete(mark);
    t.update(ref, { likes, hot: hotScore({ likes, comments: d.comments ?? 0, createdAt: d.createdAt, hasCard: !!d.attachment }) });
    return { likes, owner: d.uid as string, changed: true, text: String(d.text ?? "").slice(0, 100) };
  });
  if (r.changed && on) await notify(r.owner, v.id, { kind: "like", postId: id, snippet: r.text }, "like_" + id + "_" + v.id);
  return { likes: r.likes, liked: on };
}

export async function reportPost(v: Viewer, id: string, why: unknown) {
  if (!ID.test(id)) return;
  await limit("report", v.id, 20, 86_400);
  const ref = posts().doc(id), flag = db().collection("reports").doc(id + "_" + v.id);
  await db().runTransaction(async (t) => {
    const [p, f] = await Promise.all([t.get(ref), t.get(flag)]);
    if (!p.exists || f.exists) return;
    const n = (p.data()!.reports ?? 0) + 1;
    t.create(flag, { postId: id, by: v.id, why: line(why, 300), at: Date.now() });
    t.update(ref, { reports: n, ...(n >= 4 ? { hidden: true } : {}) }); // four different people hide a post until someone looks at it
  });
  hotCache = null;
}
/** An admin's answer to reports: put the post back, or leave it hidden. */
export async function setHidden(v: Viewer, id: string, hidden: boolean) {
  if (!v.admin) fail(403, "Only a moderator can do that.");
  if (ID.test(id)) await posts().doc(id).update({ hidden, ...(hidden ? {} : { reports: 0 }) });
  hotCache = null;
}

// ---- comments -------------------------------------------------------------------
export async function listComments(postId: string, v: Viewer | null): Promise<Comment[]> {
  if (!ID.test(postId)) return [];
  const q = await posts().doc(postId).collection("comments").orderBy(byName).limit(400).get();
  const docs = await userDocs(q.docs.map((d) => d.data().uid));
  const liked = v && q.size ? await db().getAll(...q.docs.map((d) => d.ref.collection("likes").doc(v.id))) : [];
  return q.docs.map((d, i) => { const c = d.data(); return { id: d.id, postId, author: c.deleted ? GONE : author(c.uid, docs.get(c.uid)), text: c.deleted ? "" : c.text, parentId: c.parentId ?? null, likes: Math.max(0, c.likes ?? 0), createdAt: c.createdAt, deleted: !!c.deleted, ...(v ? { liked: !!liked[i]?.exists, mine: c.uid === v.id && !c.deleted } : {}) }; });
}

export async function addComment(v: Viewer, postId: string, input: { text?: unknown; parentId?: unknown }): Promise<Comment> {
  if (!ID.test(postId)) throw new ApiError(404, "That post is gone.");
  const text = clean(input.text, LIMITS.comment + 100);
  if (!text) fail(400, "Write something first.");
  if (text.length > LIMITS.comment) fail(400, "A comment can be up to " + LIMITS.comment.toLocaleString("en-US") + " characters.");
  await limit("comment", v.id, 40, 3600);
  const ref = posts().doc(postId), id = oldestFirstId(), now = Date.now(), who = await known(mentionsIn(text));
  const r = await db().runTransaction(async (t) => {
    const d = (await t.get(ref)).data();
    if (!d) throw new ApiError(404, "That post is gone.");
    let parentId: string | null = null, parentUid = "";
    if (typeof input.parentId === "string" && ID.test(input.parentId)) {
      const p = (await t.get(ref.collection("comments").doc(input.parentId))).data();
      if (p) { parentId = p.parentId ?? input.parentId; parentUid = p.deleted ? "" : p.uid; } // replies sit one level deep
    }
    const comments = (d.comments ?? 0) + 1;
    t.create(ref.collection("comments").doc(id), { uid: v.id, text, parentId, likes: 0, createdAt: now, mentions: who.map((w) => w.name) });
    t.update(ref, { comments, hot: hotScore({ likes: d.likes ?? 0, comments, createdAt: d.createdAt, hasCard: !!d.attachment }) });
    return { owner: d.uid as string, parentId, parentUid };
  });
  const told = new Set<string>([v.id]), tell = async (uid: string, kind: Notice["kind"]) => { if (uid && !told.has(uid)) { told.add(uid); await notify(uid, v.id, { kind, postId, snippet: text.slice(0, 140) }); } };
  await tell(r.parentUid, "reply"); await tell(r.owner, "comment");
  for (const w of who) await tell(w.uid, "mention");
  return { id, postId, author: author(v.id, v.data), text, parentId: r.parentId, likes: 0, createdAt: now, liked: false, mine: true };
}

export async function deleteComment(v: Viewer, postId: string, id: string) {
  if (!ID.test(postId) || !ID.test(id)) return;
  const ref = posts().doc(postId), c = ref.collection("comments").doc(id);
  await db().runTransaction(async (t) => {
    const [p, d] = await Promise.all([t.get(ref), t.get(c)]);
    if (!d.exists || d.data()!.deleted) return;
    if (d.data()!.uid !== v.id && !v.admin && p.data()?.uid !== v.id) fail(403, "You cannot delete this comment.");
    t.update(c, { deleted: true, text: "" }); // the thread keeps its shape
    if (p.exists) { const comments = Math.max(0, (p.data()!.comments ?? 0) - 1); t.update(ref, { comments, hot: hotScore({ likes: p.data()!.likes ?? 0, comments, createdAt: p.data()!.createdAt, hasCard: !!p.data()!.attachment }) }); }
  });
}

export async function likeComment(v: Viewer, postId: string, id: string, on: boolean) {
  if (!ID.test(postId) || !ID.test(id)) throw new ApiError(404, "That comment is gone.");
  await limit("like", v.id, 400, 3600);
  const c = posts().doc(postId).collection("comments").doc(id), mark = c.collection("likes").doc(v.id);
  return db().runTransaction(async (t) => {
    const [d, m] = await Promise.all([t.get(c), t.get(mark)]);
    if (!d.exists) throw new ApiError(404, "That comment is gone.");
    if (m.exists === on) return { likes: d.data()!.likes ?? 0, liked: on };
    const likes = Math.max(0, (d.data()!.likes ?? 0) + (on ? 1 : -1));
    if (on) t.create(mark, { at: Date.now() }); else t.delete(mark);
    t.update(c, { likes });
    return { likes, liked: on };
  });
}

// ---- files ----------------------------------------------------------------------
const KINDS: [string, string, (b: Buffer) => boolean][] = [
  ["jpg", "image/jpeg", (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ["png", "image/png", (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))],
  ["webp", "image/webp", (b) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP"],
];
export async function saveImage(v: Viewer, body: Buffer) {
  if (body.length < 100 || body.length > LIMITS.imageBytes) fail(413, "That picture is too large. 2.5 MB is the most.");
  const kind = KINDS.find((k) => k[2](body));
  if (!kind) fail(415, "Only JPEG, PNG and WebP pictures can be uploaded."); // decided by the bytes, not by what the request claims
  await limit("upload", v.id, 40, 3600);
  return { url: fileUrl(await putFile("img", v.id, kind![0], body, kind![1])) };
}
export async function saveDoc(v: Viewer, text: string) {
  if (!text || Buffer.byteLength(text) > LIMITS.blobBytes) fail(413, "That report is too large to share.");
  await limit("upload", v.id, 40, 3600);
  return { key: await putFile("doc", v.id, "txt", Buffer.from(text, "utf8"), "text/plain; charset=utf-8") };
}
/** A shared report or piece of code, only if a post that still exists points at it. */
export async function readDoc(postId: string, which: "report" | "code") {
  const d = ID.test(postId) ? (await posts().doc(postId).get()).data() : null;
  const key = d && !d.hidden ? (which === "report" ? d.attachment?.reportKey : d.attachment?.codeKey) : null;
  if (!key) throw new ApiError(404, "Nothing is attached to that post.");
  return readFile(key);
}

// ---- the lab, backed up -----------------------------------------------------------
export async function saveLab(v: Viewer, body: Buffer) {
  if (body.length > LIMITS.labBytes) fail(413, "The backup is too large.");
  if (body[0] !== 0x1f || body[1] !== 0x8b) fail(400, "Bad backup.");
  await limit("lab", v.id, 40, 3600);
  await db().collection("labs").doc(v.id).set({ at: Date.now(), size: body.length, data: body });
  return { at: Date.now(), size: body.length };
}
export async function loadLab(v: Viewer): Promise<{ at: number; data: Buffer } | null> {
  const d = (await db().collection("labs").doc(v.id).get()).data();
  return d ? { at: d.at, data: Buffer.from(d.data) } : null;
}
export async function labInfo(v: Viewer) { const d = (await db().collection("labs").doc(v.id).get()).data(); return d ? { at: d.at as number, size: d.size as number } : null; }
export async function dropLab(v: Viewer) { await db().collection("labs").doc(v.id).delete(); }

// ---- leaving --------------------------------------------------------------------
export async function deleteAccount(v: Viewer, password: unknown) {
  const l = (await logins().doc(v.username).get()).data();
  if (!l || !(await checkPassword(String(password ?? ""), l.hash))) fail(403, "The password is not right.");
  for (;;) { // their posts, with the pictures and reports attached to them
    const q = await posts().where("uid", "==", v.id).limit(50).get();
    if (q.empty) break;
    for (const d of q.docs) await purge(d.id, d.data());
  }
  for (const side of ["from", "to"] as const) {
    const q = await follows().where(side, "==", v.id).limit(500).get();
    for (const d of q.docs) {
      const other = d.data()[side === "from" ? "to" : "from"] as string;
      await d.ref.delete();
      await users().doc(other).update({ [side === "from" ? "followers" : "following"]: FieldValue.increment(-1) }).catch(() => {});
    }
  }
  const avatar = v.data.avatar && keyOfUrl(v.data.avatar);
  if (avatar) await dropFile(avatar);
  if (v.data.email) await emails().doc(plainHash(v.data.email)).delete();
  await verifies().where("uid", "==", v.id).limit(200).get().then((q) => Promise.all(q.docs.map((d) => d.ref.delete())));
  await db().recursiveDelete(users().doc(v.id).collection("notices"));
  await db().collection("labs").doc(v.id).delete();
  // the name stays taken, so nobody can pose as the person who left; comments they wrote show as from a deleted account
  await db().batch().set(logins().doc(v.username), { uid: v.id, hash: "", at: Date.now(), closed: true }).set(users().doc(v.id), { deleted: true, username: v.username, createdAt: v.createdAt, sv: (v.data.sv ?? 0) + 1 }).commit();
  seen.delete(v.id); following.delete(v.id); hotCache = null;
}
