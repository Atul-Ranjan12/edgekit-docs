import type { Metadata } from "next";
import Link from "next/link";
import { H1, H2, P, Lead, Callout, Strong } from "@/components/prose";
import { MathInline } from "@/components/Math";
import { PROBSTATS_PARTS } from "@/lib/nav";

export const metadata: Metadata = { title: "Probability & statistics for quants" };

export default function ProbStatsIndex() {
  return (
    <>
      <H1>Probability &amp; statistics for quants</H1>
      <Lead>
        The complete theory course — probability and statistics built from first principles, with intuition as the
        goal: definitions, theorems with proofs or proof sketches, worked examples, simulation code, and prep
        questions that test whether each idea actually landed. Separate from the applied{" "}
        <Link href="/tutorials" className="text-accent hover:underline">tutorial series</Link>; this is the mathematical
        bedrock underneath it.
      </Lead>

      <P>
        Quantitative work leans on the same core repeatedly: counting outcomes cleanly, conditioning without fumbling
        Bayes, recognising a distribution from its behaviour, bounding a tail, taking an expectation the fast way{" "}
        (<MathInline>{"\\mathbb{E}[X] = \\sum_k \\mathbb{P}(X \\ge k)"}</MathInline> and its friends), setting up a
        martingale, and saying — precisely — what a p-value is and is not. Each chapter builds the theory first, makes
        it visual and simulable, then closes with practice problems that probe that exact spot.
      </P>

      <Callout kind="tip" title="How to use this series">
        <P>
          <Strong>Learning the subject:</Strong> work Parts I&ndash;IV in order (probability is cumulative — Part II
          especially is where the intuition gets built), then treat Parts V&ndash;VI as a menu. Every chapter ends
          with a <em>Practice problems</em> section — attempt those cold before reading the solutions; the struggle is
          where the understanding forms. <Strong>As a reference:</Strong> each chapter is self-contained with
          cross-links, and the search bar (<span className="font-mono text-[12px]">⌘K</span>) indexes every topic.
        </P>
      </Callout>

      {PROBSTATS_PARTS.map((part) => (
        <section key={part.part}>
          <H2>{`Part ${part.part} — ${part.title}`}</H2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {part.chapters.map((c, i) => (
              <Link
                key={c.slug}
                href={`/probstats/${c.slug}`}
                className="group flex items-start gap-3 rounded-xl border border-border bg-surface p-4 transition hover:border-accent/50"
              >
                <span className="mt-0.5 inline-flex h-7 min-w-[2.25rem] flex-none items-center justify-center rounded-lg border border-border bg-bg px-1.5 font-mono text-[11px] text-accent">
                  {part.part}.{i + 1}
                </span>
                <span className="text-sm font-medium leading-6 text-fg-soft group-hover:text-fg">{c.title}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
