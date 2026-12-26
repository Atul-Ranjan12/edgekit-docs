import "server-only";
import { configured } from "./core";
import * as S from "./store";

/** What a page shows before anyone signs in. A page still renders if the database cannot be reached: it then loads in the browser instead. */
async function quiet<T>(f: () => Promise<T>): Promise<T | null> {
  if (!configured()) return null;
  try { return await f(); } catch { return null; }
}
export const firstFeed = (o: { tab?: string; tag?: string; username?: string }) => quiet(() => S.feed({ tab: o.tab ?? "trending", cursor: null, tag: o.tag, username: o.username }, null));
export const publicPost = (id: string) => quiet(() => S.getPost(id, null));
export const publicComments = (id: string) => quiet(() => S.listComments(id, null));
export const publicProfile = (username: string) => quiet(() => S.getProfile(username, null));
export const SITE = "https://www.edgekit.pro";
