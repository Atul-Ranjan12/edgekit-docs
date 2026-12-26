import "server-only";
import { createHmac, randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";

export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }
export const fail = (status: number, message: string): never => { throw new ApiError(status, message); };

const env = (k: string) => process.env[k] ?? "";
export const configured = () => !!(env("EDGEKIT_FIREBASE_SA_B64") && env("EDGEKIT_SESSION_SECRET"));

let store: Firestore | null = null;
export function db(): Firestore {
  if (store) return store;
  if (!configured()) fail(503, "The community is not set up on this server.");
  const app = getApps()[0] ?? initializeApp({ credential: cert(JSON.parse(Buffer.from(env("EDGEKIT_FIREBASE_SA_B64"), "base64").toString("utf8"))) });
  store = getFirestore(app);
  try { store.settings({ ignoreUndefinedProperties: true }); } catch { /* already set by an earlier bundle */ }
  return store;
}

// ---- files -----------------------------------------------------------------
// One shared bucket: everything this site writes lives under edgekit/, and keys are made here, never taken from a request.
const BUCKET = () => env("EDGEKIT_S3_BUCKET"), REGION = () => env("EDGEKIT_S3_REGION") || "us-east-1";
export const PREFIX = "edgekit/";
let s3c: S3Client | null = null;
const s3 = () => (s3c ??= new S3Client({ region: REGION(), credentials: { accessKeyId: env("EDGEKIT_S3_KEY_ID"), secretAccessKey: env("EDGEKIT_S3_SECRET") } }));
export const filesReady = () => !!(BUCKET() && env("EDGEKIT_S3_KEY_ID") && env("EDGEKIT_S3_SECRET"));
export const fileUrl = (key: string) => `https://${BUCKET()}.s3.${REGION()}.amazonaws.com/${key}`;
export const ownKey = (key: string, uid: string, folder: "img" | "doc") => new RegExp(`^${PREFIX}${folder}/${uid}/[a-z0-9]{16,40}\\.[a-z]{3,4}$`).test(key);
export const keyOfUrl = (url: string) => (url.startsWith(fileUrl(PREFIX)) ? url.slice(fileUrl("").length) : null);
export async function putFile(folder: "img" | "doc", uid: string, ext: string, body: Buffer, contentType: string) {
  if (!filesReady()) fail(503, "File storage is not set up on this server.");
  if (!/^[A-Za-z0-9]{6,40}$/.test(uid)) fail(400, "Bad owner.");
  const key = `${PREFIX}${folder}/${uid}/${randomBytes(12).toString("hex")}.${ext}`;
  // documents are stored as plain text and as a download, so the bucket never serves a page somebody wrote
  await s3().send(new PutObjectCommand({ Bucket: BUCKET(), Key: key, Body: body, ContentType: contentType, CacheControl: "public, max-age=31536000, immutable",
    ...(folder === "doc" ? { ContentDisposition: "attachment" } : {}) }));
  return key;
}
export async function readFile(key: string): Promise<string> {
  if (!key.startsWith(PREFIX + "doc/")) fail(400, "Bad key.");
  const r = await s3().send(new GetObjectCommand({ Bucket: BUCKET(), Key: key }));
  return (await r.Body?.transformToString("utf8")) ?? "";
}
export async function dropFile(key: string) {
  if (!key.startsWith(PREFIX) || key.includes("..")) return;
  try { await s3().send(new DeleteObjectCommand({ Bucket: BUCKET(), Key: key })); } catch { /* already gone */ }
}

// ---- passwords and sessions --------------------------------------------------
const SCRYPT = { N: 16384, r: 8, p: 1, len: 64 };
const derive = (password: string, salt: Buffer) => new Promise<Buffer>((res, rej) => scrypt(password.normalize("NFKC"), salt, SCRYPT.len, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p }, (e, k) => (e ? rej(e) : res(k))));
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `s1$${salt.toString("base64")}$${(await derive(password, salt)).toString("base64")}`;
}
export async function checkPassword(password: string, stored: string) {
  const [v, salt, hash] = stored.split("$");
  if (v !== "s1" || !salt || !hash) return false;
  const want = Buffer.from(hash, "base64"), got = await derive(password, Buffer.from(salt, "base64"));
  return want.length === got.length && timingSafeEqual(want, got);
}
/** Spend the same time as a real check, so a missing account cannot be told from a wrong password by timing. */
export const burnTime = () => derive("x", Buffer.alloc(16)).then(() => false);

export const COOKIE = "ek_session";
const DAYS = 30;
const sign = (body: string) => createHmac("sha256", env("EDGEKIT_SESSION_SECRET")).update(body).digest("base64url");
export function makeSession(uid: string, version: number) {
  const body = Buffer.from(JSON.stringify({ u: uid, v: version, e: Date.now() + DAYS * 86_400_000 })).toString("base64url");
  return `${body}.${sign(body)}`;
}
export function readSession(token: string | undefined): { uid: string; version: number } | null {
  if (!token || !env("EDGEKIT_SESSION_SECRET")) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const want = Buffer.from(sign(body)), got = Buffer.from(mac);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const j = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as { u?: unknown; v?: unknown; e?: unknown };
    if (typeof j.u !== "string" || typeof j.v !== "number" || typeof j.e !== "number" || j.e < Date.now()) return null;
    return { uid: j.u, version: j.v };
  } catch { return null; }
}
export const cookieLine = (token: string | null) =>
  `${COOKIE}=${token ?? ""}; Path=/; HttpOnly; SameSite=Lax${process.env.NODE_ENV === "production" ? "; Secure" : ""}; Max-Age=${token ? DAYS * 86400 : 0}`;

// ---- rate limits -------------------------------------------------------------
export const digest = (s: string) => createHash("sha256").update(env("EDGEKIT_SESSION_SECRET") + "|" + s).digest("hex").slice(0, 32);
/** At most max actions per window. Addresses are stored only as a keyed hash. */
export async function limit(what: string, who: string, max: number, seconds: number, message = "Slow down a little, then try again.") {
  if (process.env.NODE_ENV !== "production" && (what === "signup" || what === "login-ip")) return; // a developer's own machine, where every request has the same address
  const window = Math.floor(Date.now() / 1000 / seconds), ref = db().collection("rl").doc(digest(`${what}|${who}|${window}`));
  const n = await db().runTransaction(async (t) => {
    const c = ((await t.get(ref)).data()?.n ?? 0) + 1;
    t.set(ref, { n: c, what, exp: new Date((window + 2) * seconds * 1000) });
    return c;
  });
  // nobody else tidies this collection: now and then, a call sweeps out counters whose window has passed
  if (Math.random() < 0.02) void db().collection("rl").where("exp", "<", new Date()).limit(100).get().then((q) => Promise.all(q.docs.map((d) => d.ref.delete()))).catch(() => {});
  if (n > max) fail(429, message);
}

/** Newest first when sorted by name: lets a query filter on one field and still page by time without a composite index. */
export const newestFirstId = (at = Date.now()) => (9_000_000_000_000 - at).toString(36).padStart(9, "0") + randomBytes(5).toString("hex");
export const oldestFirstId = (at = Date.now()) => at.toString(36).padStart(9, "0") + randomBytes(5).toString("hex");
export const newId = () => randomBytes(10).toString("hex");

// ---- mail --------------------------------------------------------------------
const mailKey = () => env("EDGEKIT_RESEND_KEY") || env("RESEND_API_KEY");
export const mailReady = () => !!(mailKey() && env("EDGEKIT_MAIL_FROM"));
/** The domains set aside for examples and tests have no mailboxes: nothing is sent to them. */
const nowhere = (to: string) => /@(example\.(com|org|net)|([^@]+\.)?(test|example|invalid|localhost))$/i.test(to);
export async function sendMail(to: string, subject: string, text: string) {
  if (nowhere(to)) return;
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + mailKey(), "content-type": "application/json" }, body: JSON.stringify({ from: env("EDGEKIT_MAIL_FROM"), to: [to], subject, text }) });
  if (!r.ok) throw new Error("mail " + r.status);
}
/** Not keyed: the same address or link must give the same name on every server. */
export const plainHash = (s: string) => createHash("sha256").update("edgekit|" + s).digest("hex").slice(0, 40);
