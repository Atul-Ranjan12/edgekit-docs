// Shapes and text rules shared by the community's server and its pages.
export type Author = { id: string; username: string; name: string; avatar: string | null };
export type PublicUser = Author & { bio: string; interests: string[]; createdAt: number; followers: number; following: number; posts: number; isFollowing?: boolean; isMe?: boolean; followsYou?: boolean };
export type Me = PublicUser & { unread: number; admin: boolean; sync: "on" | "off" | "ask"; email: string | null;
  /** The address was confirmed through a link mailed to it. */ emailVerified: boolean;
  /** The address was on the account before confirmation existed: a reset link still goes to it. */ emailLegacy: boolean };
export type VerifyState = "confirmed" | "used" | "expired" | "invalid";
export const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
/** An address as it is shown on a screen somebody else might see: a***@example.com. */
export const maskEmail = (e: string) => { const at = e.lastIndexOf("@"); return at < 1 ? "***" : e.slice(0, 1) + "***" + e.slice(at); };

export type RunCard = {
  kind: "run"; title: string; market: string; tf: string; from: number; to: number; costName: string;
  stats: { n: number; winRate: number; evR: number; totalR: number; sharpe: number; maxDdR: number; pf: number | null; perYear: number };
  verdict?: { label: "killed" | "unproven" | "survived"; headline: string };
  gates?: { name: string; status: string }[]; equity?: number[]; reportKey?: string; codeKey?: string;
};
export type BookCard = {
  kind: "book"; title: string; from: number; to: number;
  legs: { name: string; symbol: string; tf: string; risk: number }[];
  stats: { cagrPct: number; maxDdPct: number; sharpe: number; n: number; winRate: number };
  years: { year: number; retPct: number }[]; equity?: number[]; reportKey?: string;
};
export type CodeCard = { kind: "code"; title: string; what: "strategy" | "indicator"; lines: number; codeKey: string };
export type Attachment = RunCard | BookCard | CodeCard;

export type Post = {
  id: string; author: Author; text: string; images: string[]; attachment?: Attachment; tags: string[]; mentions: string[];
  likes: number; comments: number; createdAt: number; liked?: boolean; mine?: boolean; followed?: boolean; hidden?: boolean;
};
export type Comment = { id: string; postId: string; author: Author; text: string; parentId: string | null; likes: number; createdAt: number; liked?: boolean; mine?: boolean; deleted?: boolean };
export type Notice = { id: string; kind: "like" | "comment" | "reply" | "mention" | "follow"; from: Author; postId?: string; snippet?: string; at: number; read: boolean };
export type Feed = { posts: Post[]; next: string | null };

export const LIMITS = { post: 4000, comment: 1500, bio: 280, name: 40, images: 4, interests: 8, imageBytes: 2_500_000, blobBytes: 1_500_000, labBytes: 900_000 };
export const INTERESTS = ["Crypto", "Stocks", "Forex", "Futures", "Options", "Commodities", "Trend following", "Mean reversion", "Breakouts", "Order flow", "Market making", "Stat arb", "Machine learning", "Risk management", "Prop firms", "Macro", "Volatility", "Portfolio construction", "Python", "Data"];
export const RESERVED = ["admin", "administrator", "edgekit", "support", "help", "moderator", "mod", "staff", "official", "system", "root", "null", "undefined", "me", "you", "everyone", "all", "here", "community", "settings", "signin", "join", "api", "deleted", "anonymous"];

export const USERNAME = /^[a-z0-9_]{3,20}$/;
export const cleanUsername = (s: string) => s.trim().replace(/^@/, "").toLowerCase();
/** @names in a text, lower case, each once. */
export function mentionsIn(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/(^|[^\w@/.])@([A-Za-z0-9_]{3,20})\b/g)) out.add(m[2].toLowerCase());
  return [...out].slice(0, 20);
}
/** #topics and $TICKERS in a text: "momentum", "$btc". */
export function tagsIn(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/(^|[^\w&/])#([A-Za-z][A-Za-z0-9_]{1,29})\b/g)) out.add(m[2].toLowerCase());
  for (const m of text.matchAll(/(^|[^\w$/])\$([A-Za-z]{1,10}(?:[./][A-Za-z]{1,6})?)(?![\w])/g)) out.add("$" + m[2].toLowerCase());
  return [...out].slice(0, 12);
}
export const tagLabel = (t: string) => (t.startsWith("$") ? "$" + t.slice(1).toUpperCase() : "#" + t);
export const tagPath = (t: string) => "/community/tag/" + encodeURIComponent(t.startsWith("$") ? "$" + t.slice(1) : t);

/** Ranking. Engagement counts on a log scale, so the tenth like matters more than the thousandth, and every 12.5 hours
 *  of age costs as much as a tenfold drop in engagement. The value only grows with time, so it can be stored and sorted. */
export function hotScore(p: { likes: number; comments: number; createdAt: number; hasCard?: boolean }) {
  const points = p.likes + 2 * p.comments + (p.hasCard ? 1 : 0);
  return Math.log10(1 + Math.max(0, points)) + p.createdAt / 45_000_000;
}
/** Posts by people you follow are treated as if they were about four hours younger. */
export const FOLLOW_BOOST = 0.32;

export function ago(ms: number, now = Date.now()) {
  const s = Math.max(0, (now - ms) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return Math.floor(s / 60) + "m";
  if (s < 86400) return Math.floor(s / 3600) + "h";
  if (s < 7 * 86400) return Math.floor(s / 86400) + "d";
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: now - ms > 300 * 86400_000 ? "numeric" : undefined });
}
