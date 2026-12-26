import { WalkthroughPlayer } from "./WalkthroughPlayer";

// The 68-second walkthrough. It starts muted when scrolled to; sound is one click.
export function Walkthrough() {
  return (
    <section id="walkthrough" className="scroll-mt-16">
      <div className="mx-auto w-full max-w-[84rem] px-5 py-24 sm:px-8 sm:py-32">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <p className="eyebrow" data-reveal>(Watch · 68 seconds)</p>
            <h2 className="display mt-5 max-w-[14ch] text-[clamp(2rem,4.2vw,3.25rem)] font-semibold text-fg" data-reveal>The whole thing, in about a minute.</h2>
          </div>
          <p className="max-w-[46ch] text-[15.5px] leading-6 text-fg-soft" data-reveal>
            From a sentence to a tested strategy, then the rest: the report, order flow, your own files, the community and Claude Code. It plays when you reach it, muted; turn the sound on for the music.
          </p>
        </div>
        <figure className="mt-12" data-reveal>
          <WalkthroughPlayer src="/home/walkthrough.mp4" poster="/home/walkthrough.jpg"
            label="A 68-second walkthrough of the playground: describing a strategy, the replayed trades, the audit and nine tests, the report, order flow, importing files, token saving, the community and Claude Code." />
          <figcaption className="eyebrow mt-4">(A recording of the real playground. The AI&rsquo;s replies were scripted for the recording; the code, trades and tests ran for real.)</figcaption>
        </figure>
      </div>
    </section>
  );
}
