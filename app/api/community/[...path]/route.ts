import type { NextRequest } from "next/server";
import { ApiError, COOKIE, configured, cookieLine, mailReady, makeSession, readSession } from "@/lib/community/server/core";
import * as S from "@/lib/community/server/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

type Ctx = { params: Promise<{ path: string[] }> };
const json = (body: unknown, init: { status?: number; cookie?: string; cache?: string } = {}) =>
  new Response(JSON.stringify(body), { status: init.status ?? 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": init.cache ?? "no-store", ...(init.cookie ? { "set-cookie": init.cookie } : {}) } });
const ipOf = (req: NextRequest) => (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";

/** A change must come from this site's own pages: a custom header no plain form can send, and a matching origin when the browser gives one. */
function sameSite(req: NextRequest) {
  if (req.headers.get("x-ek") !== "1") throw new ApiError(403, "That request did not come from this site.");
  const origin = req.headers.get("origin");
  if (origin) { let host = ""; try { host = new URL(origin).host; } catch { /* not a URL */ } if (host !== req.headers.get("host")) throw new ApiError(403, "That request did not come from this site."); }
}
async function body(req: NextRequest): Promise<Record<string, unknown>> {
  if (Number(req.headers.get("content-length") ?? 0) > 300_000) throw new ApiError(413, "That is too much text.");
  try { const j = await req.json(); return j && typeof j === "object" ? (j as Record<string, unknown>) : {}; } catch { return {}; }
}
async function bytes(req: NextRequest, max: number) {
  if (Number(req.headers.get("content-length") ?? 0) > max) throw new ApiError(413, "That file is too large.");
  const b = Buffer.from(await req.arrayBuffer());
  if (b.length > max) throw new ApiError(413, "That file is too large.");
  return b;
}

async function handle(req: NextRequest, ctx: Ctx): Promise<Response> {
  const p = (await ctx.params).path, m = req.method, q = req.nextUrl.searchParams, route = m + " " + p.join("/");
  if (!configured()) return route === "GET me" ? json({ me: null, ready: false }) : json({ error: "The community is not set up on this server." }, { status: 503 });
  if (m !== "GET") sameSite(req);
  const viewer = await S.viewerOf(readSession(req.cookies.get(COOKIE)?.value));
  const me = () => { if (!viewer) throw new ApiError(401, "Sign in to do that."); return viewer; };
  const on = (b: Record<string, unknown>) => b.on !== false;

  switch (route) {
    case "GET me": return json({ me: viewer ? S.meOf(viewer) : null, ready: true, mail: mailReady() });
    case "POST forgot": await S.forgotPassword(await body(req), ipOf(req), req.nextUrl.origin); return json({ ok: true });
    case "POST reset": { const s = await S.resetPassword(await body(req), ipOf(req)); const v = await S.viewerOf(s); return json({ me: v ? S.meOf(v) : null }, { cookie: cookieLine(makeSession(s.uid, s.version)) }); }
    case "POST email": return json({ me: await S.setEmail(me(), await body(req), req.nextUrl.origin) });
    case "POST verify/send": await S.resendVerify(me(), ipOf(req), req.nextUrl.origin); return json({ ok: true });
    case "POST verify": { // works signed out too, and never signs anyone in: the link proves the address, not the person
      const r = await S.confirmEmail(await body(req), ipOf(req)), v = r.uid && viewer?.id === r.uid ? await S.viewerOf(readSession(req.cookies.get(COOKIE)?.value)) : null;
      return json({ state: r.state, verified: r.verified, ...(v ? { me: S.meOf(v) } : {}) });
    }
    case "POST signup": { const b = await body(req), s = await S.signUp(b as never, ipOf(req), req.nextUrl.origin); const v = await S.viewerOf(s); return json({ me: v ? S.meOf(v) : null }, { cookie: cookieLine(makeSession(s.uid, s.version)) }); }
    case "POST signin": { const b = await body(req), s = await S.signIn(b as never, ipOf(req)); const v = await S.viewerOf(s); return json({ me: v ? S.meOf(v) : null }, { cookie: cookieLine(makeSession(s.uid, s.version)) }); }
    case "POST signout": return json({ ok: true }, { cookie: cookieLine(null) });
    case "POST signout/all": await S.signOutAll(me()); return json({ ok: true }, { cookie: cookieLine(null) });
    case "POST password": { const s = await S.changePassword(me(), (await body(req)) as never); return json({ ok: true }, { cookie: cookieLine(makeSession(s.uid, s.version)) }); }
    case "POST profile": return json({ me: await S.updateProfile(me(), await body(req)) });
    case "POST account/delete": await S.deleteAccount(me(), (await body(req)).password); return json({ ok: true }, { cookie: cookieLine(null) });
    case "GET people": return json({ people: await S.findPeople(q.get("q") ?? "") });
    case "GET suggest": { const [people, tags] = await Promise.all([S.suggestPeople(viewer), S.trendingTags()]); return json({ people, tags }); }
    case "GET feed": return json(await S.feed({ tab: q.get("tab") ?? "trending", cursor: q.get("cursor"), tag: q.get("tag") ?? undefined, username: q.get("u") ?? undefined }, viewer));
    case "POST posts": return json({ post: await S.createPost(me(), await body(req)) });
    case "GET notices": return json({ notices: await S.listNotices(me()) });
    case "POST upload/image": return json(await S.saveImage(me(), await bytes(req, 2_600_000)));
    case "POST upload/doc": return json(await S.saveDoc(me(), (await bytes(req, 1_600_000)).toString("utf8")));
    case "GET lab/info": return json({ lab: await S.labInfo(me()) });
    case "GET lab": { const l = await S.loadLab(me()); if (!l) throw new ApiError(404, "There is no backup yet."); return new Response(new Uint8Array(l.data), { headers: { "content-type": "application/gzip", "cache-control": "no-store", "x-ek-at": String(l.at) } }); }
    case "PUT lab": return json(await S.saveLab(me(), await bytes(req, 950_000)));
    case "DELETE lab": await S.dropLab(me()); return json({ ok: true });
  }
  if (p[0] === "u" && p[1]) {
    if (m === "GET" && p.length === 2) return json({ user: await S.getProfile(p[1], viewer) });
    if (m === "GET" && (p[2] === "followers" || p[2] === "following")) return json({ people: await S.listFollows(p[1], p[2]) });
    if (m === "POST" && p[2] === "follow") return json(await S.setFollow(me(), p[1], on(await body(req))));
  }
  if (p[0] === "posts" && p[1]) {
    const id = p[1];
    if (p.length === 2 && m === "GET") return json({ post: await S.getPost(id, viewer) });
    if (p.length === 2 && m === "DELETE") { await S.deletePost(me(), id); return json({ ok: true }); }
    if (p[2] === "like" && m === "POST") return json(await S.setLike(me(), id, on(await body(req))));
    if (p[2] === "report" && m === "POST") { await S.reportPost(me(), id, (await body(req)).why); return json({ ok: true }); }
    if (p[2] === "hidden" && m === "POST") { await S.setHidden(me(), id, (await body(req)).hidden !== false); return json({ ok: true }); }
    if ((p[2] === "report-doc" || p[2] === "code") && m === "GET") return json({ text: await S.readDoc(id, p[2] === "code" ? "code" : "report") }, { cache: "public, max-age=600" });
    if (p[2] === "comments") {
      if (p.length === 3 && m === "GET") return json({ comments: await S.listComments(id, viewer) });
      if (p.length === 3 && m === "POST") return json({ comment: await S.addComment(me(), id, await body(req)) });
      if (p[3] && p.length === 4 && m === "DELETE") { await S.deleteComment(me(), id, p[3]); return json({ ok: true }); }
      if (p[3] && p[4] === "like" && m === "POST") return json(await S.likeComment(me(), id, p[3], on(await body(req))));
    }
  }
  return json({ error: "Not found." }, { status: 404 });
}

async function safe(req: NextRequest, ctx: Ctx) {
  try { return await handle(req, ctx); } catch (e) {
    if (e instanceof ApiError) return json({ error: e.message }, { status: e.status });
    console.error("community", req.method, req.nextUrl.pathname, e instanceof Error ? e.message : e);
    return json({ error: "Something went wrong on our side. Try again." }, { status: 500 });
  }
}
export { safe as GET, safe as POST, safe as PUT, safe as DELETE };
