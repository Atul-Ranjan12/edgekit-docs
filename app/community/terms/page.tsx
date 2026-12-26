import type { Metadata } from "next";
import Link from "next/link";
import { A, H2, Li, P, Strong, Ul } from "@/components/prose";

export const metadata: Metadata = { title: "Terms of use", description: "The terms for using the edgekit community and accounts, in plain words.", alternates: { canonical: "/community/terms" } };
export default function Page() {
  return (
    <article className="rounded-xl border border-border p-6 sm:p-8">
      <p className="eyebrow">Community</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Terms of use</h1>
      <p className="mt-2 text-[13px] text-muted">Last updated 26 December 2026</p>
      <P>edgekit is a free, open-source project run by Atul Ranjan (Gott Data). These terms cover accounts and the community on edgekit.pro. By creating an account you agree to them and to the <Link href="/community/guidelines" className="text-accent hover:underline">guidelines</Link>.</P>
      <H2>Your account</H2>
      <Ul>
        <Li>You must be at least 18, or old enough to agree to terms like these where you live.</Li>
        <Li>One person per account. Keep your password to yourself; you are responsible for what is done with your account.</Li>
        <Li>You can delete your account at any time from Settings.</Li>
      </Ul>
      <H2>What you post</H2>
      <Ul>
        <Li>What you post stays yours. By posting, you allow edgekit to store it, show it publicly on this site and let search engines list it, until you delete it.</Li>
        <Li>Post only what you have the right to share, and follow the guidelines.</Li>
        <Li>We may hide or remove posts and close accounts that break the guidelines or the law.</Li>
      </Ul>
      <H2>Not investment advice</H2>
      <P><Strong>Nothing on edgekit is investment, financial, legal or tax advice.</Strong> Posts are their authors' opinions. Reports show tests on past prices that nobody has checked, and past results do not predict future ones. Trading can lose all the money you put in. Every decision is your own.</P>
      <H2>No warranty</H2>
      <P>The service is free and provided as it is, without any warranty. It may change, be interrupted or stop. To the extent the law allows, edgekit and the people who run it are not liable for losses from using the site, the playground, the library, or anything posted here, including trading losses. The library is licensed separately under Apache-2.0.</P>
      <H2>Changes and contact</H2>
      <P>If these terms change, the date above changes with them. Questions and reports of problems: open an issue on <A href="https://github.com/Atul-Ranjan12/edgekit/issues">GitHub</A>.</P>
    </article>
  );
}
