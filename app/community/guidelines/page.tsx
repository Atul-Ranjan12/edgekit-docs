import type { Metadata } from "next";
import { H2, Li, P, Strong, Ul } from "@/components/prose";

export const metadata: Metadata = { title: "Community guidelines", description: "How the edgekit community works: what to post, what not to, what is public, and what we keep.", alternates: { canonical: "/community/guidelines" } };
export default function Page() {
  return (
    <article className="rounded-xl border border-border p-6 sm:p-8">
      <p className="eyebrow">Community</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Guidelines</h1>
      <P>This is a place for people who test trading ideas instead of just believing them. Keep it useful, honest and kind.</P>
      <H2>Post this</H2>
      <Ul>
        <Li>Market analysis, charts, and what you think happens next, with your reasoning.</Li>
        <Li>Strategies you tested, including the ones that failed. A killed idea saves other people time.</Li>
        <Li>Reports shared from the playground. Say what you tested and what would change your mind.</Li>
        <Li>Questions. Nobody was born knowing what a walk-forward test is.</Li>
      </Ul>
      <H2>Not this</H2>
      <Ul>
        <Li><Strong>No promises of profit</Strong>, paid signal groups, account management offers, referral links or pump campaigns.</Li>
        <Li>No telling a specific person what to buy or sell. Share what you did and why, not instructions.</Li>
        <Li>No harassment, hate, threats, or posting someone's private information.</Li>
        <Li>No spam, and nothing illegal. Do not post pictures or text you have no right to share.</Li>
      </Ul>
      <H2>Nothing here is investment advice</H2>
      <P>Posts are opinions. Report cards show tests on past prices, run on the author's own computer: nobody has checked them, and past results say little about the future. Trading can lose all the money you put in. Decide for yourself.</P>
      <H2>What is public, and what we keep</H2>
      <Ul>
        <Li><Strong>Public:</Strong> your username, display name, picture, bio, interests, posts, comments, like counts and who follows whom. Anyone can read them without an account, and search engines can list them.</Li>
        <Li><Strong>Private:</Strong> your password is stored only as a salted hash, which cannot be turned back into the password. Your email, if you add one, is never shown and is used only to send a password reset link. Without one, a lost password cannot be reset.</Li>
        <Li><Strong>Pictures</Strong> are redrawn in your browser before upload, which removes hidden details such as location.</Li>
        <Li><Strong>Playground backup</Strong> is off until you switch it on. It holds your conversations as text, strategies, notes and recent runs. It never holds API keys. You can delete it in Settings.</Li>
        <Li><Strong>Sharing a report</Strong> posts its numbers, parameters and trade list. Your code is only included if you tick the box.</Li>
        <Li>One cookie keeps you signed in. There are no advertising trackers.</Li>
      </Ul>
      <H2>Moderation</H2>
      <P>Anyone signed in can report a post. Posts reported by several people are hidden until a moderator looks. Accounts that break these rules can be removed. You can delete any of your posts, or your whole account, at any time from Settings: that removes your posts, pictures, shared reports and backup.</P>
    </article>
  );
}
