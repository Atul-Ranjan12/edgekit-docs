import type { Metadata } from "next";
import Link from "next/link";
import { A, H2, Li, P, Strong, Ul } from "@/components/prose";

export const metadata: Metadata = { title: "Privacy notice", description: "What the edgekit community stores about you, why, where, and how to delete it.", alternates: { canonical: "/community/privacy" } };
export default function Page() {
  return (
    <article className="rounded-xl border border-border p-6 sm:p-8">
      <p className="eyebrow">Community</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Privacy notice</h1>
      <p className="mt-2 text-[13px] text-muted">Last updated 27 December 2026</p>
      <P>This is everything edgekit keeps about you and why. The playground itself runs on your computer; this notice is about the optional account.</P>
      <H2>What is stored</H2>
      <Ul>
        <Li><Strong>Public profile:</Strong> username, display name, picture, bio, interests, and counts of followers and posts.</Li>
        <Li><Strong>What you publish:</Strong> posts, pictures, comments, likes, follows, and any report or code you choose to share.</Li>
        <Li><Strong>Password:</Strong> only a salted hash that cannot be turned back into the password.</Li>
        <Li><Strong>Email, if you add one:</Strong> kept private and used only to send a link that confirms the address is yours, and a password reset link when you ask for one. No newsletters.</Li>
        <Li><Strong>Playground backup, if you switch it on:</Strong> conversations as text, strategies, notes and recent runs. Never API keys, never price data.</Li>
        <Li><Strong>Abuse limits:</Strong> short-lived counters keyed by a hash of your network address, to slow down spam and password guessing. The address itself is not stored.</Li>
      </Ul>
      <H2>What is not collected</H2>
      <P>No advertising trackers, no selling or sharing of data for marketing, no phone number, no payment details. One cookie keeps you signed in. Your AI provider keys never leave your browser.</P>
      <H2>Where it is kept</H2>
      <P>Account data is stored in Google Firebase, pictures and shared reports in Amazon S3, and the site is served by Vercel. If password reset email is in use, the message is delivered by an email provider. These companies process the data only to run the site.</P>
      <H2>Your choices</H2>
      <Ul>
        <Li>Change your profile, email and backup setting in <Link href="/community/settings" className="text-accent hover:underline">Settings</Link>.</Li>
        <Li>Delete any post or comment you wrote.</Li>
        <Li>Delete your account from Settings: this removes your profile, email, posts, pictures, shared reports, follows and backup. Your username stays reserved so nobody can pose as you, and comments you wrote remain without your name.</Li>
        <Li>For anything else about your data, open an issue on <A href="https://github.com/Atul-Ranjan12/edgekit/issues">GitHub</A> (do not put private details in it; say how to reach you).</Li>
      </Ul>
    </article>
  );
}
