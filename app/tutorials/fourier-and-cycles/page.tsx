import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout, Table, Code } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Fourier analysis & cycles" };

export default function Page() {
  return (
    <>
      <H1>Fourier analysis &amp; cycles</H1>
      <Lead>
        Any series can be rewritten as a sum of sinusoids, and the periodogram tells you how much variance lives at
        each frequency. That makes Fourier analysis a genuine detector of seasonality — intraday volume rhythms,
        day-of-week effects — and simultaneously one of the great engines of self-deception in trading, because pure
        noise always produces impressive-looking peaks. This chapter builds the periodogram from the DFT, explains why
        it must be smoothed to estimate a spectrum, and draws the line between a cycle that survives a permutation test
        and a cycle that is just the noise you went looking for.
      </Lead>

      <Callout kind="tip" title="Intuition — a prism for time series">
        <P>
          A prism splits light into its component colours and shows you the energy at each wavelength. The discrete
          Fourier transform does the same for a time series: it re-expresses the data as a sum of sines and cosines and
          reports the amplitude at each frequency. A genuine cycle — something in the world that repeats, like the
          opening and closing rush of trading volume — concentrates variance at its frequency and shows up as a sharp,
          reproducible spectral line. The trap is that <em>white noise</em> does not produce a flat-looking periodogram
          on any finite sample: it produces a jagged forest of spurious peaks. The skill is not finding peaks — anyone
          can find peaks — it is knowing which ones would survive on data that has no cycles at all.
        </P>
      </Callout>

      <H2>The periodogram, from the DFT</H2>
      <P>
        Take a demeaned series <MathInline>{"x_0, \\dots, x_{n-1}"}</MathInline> sampled once per bar. Its discrete
        Fourier transform evaluates the correlation of the data with a complex sinusoid at each{" "}
        <Strong>Fourier frequency</Strong> <MathInline>{"f_j = j/n"}</MathInline>, in units of{" "}
        <Strong>cycles per bar</Strong>:
      </P>
      <Math>{"X(f_j) = \\sum_{t=0}^{n-1} x_t\\, e^{-2\\pi i f_j t}, \\qquad j = 0, 1, \\dots, \\lfloor n/2 \\rfloor."}</Math>
      <P>
        The <Strong>periodogram</Strong> is the squared magnitude, normalised by the sample size:
      </P>
      <Math>{"I(f_j) = \\frac{1}{n}\\,\\big|X(f_j)\\big|^2."}</Math>
      <P>
        Read it as a variance budget: summing <MathInline>{"I(f_j)"}</MathInline> across frequencies recovers (up to
        convention) the sample variance, so each ordinate is the share of variance explained by a sinusoid at that
        frequency. A frequency of <MathInline>{"f = 0.05"}</MathInline> cycles/bar means a period of{" "}
        <MathInline>{"1/f = 20"}</MathInline> bars; the highest resolvable frequency is the Nyquist limit{" "}
        <MathInline>{"f = 0.5"}</MathInline> — one full cycle every two bars. For real-valued data the negative
        frequencies are redundant, which is why <Code>periodogram</Code> uses the real FFT and returns only{" "}
        <MathInline>{"[0, 0.5]"}</MathInline>.
      </P>
      <ChartFigure
        name="tut/periodogram"
        alt="A raw periodogram of a return series: a jagged spiky curve across frequency, with one candidate peak highlighted among many spurious ones"
        caption="A raw periodogram. The jaggedness is not information — it is the estimator's own variance. Every finite sample of pure noise produces spikes like these; the tallest one is always somewhere. The question is never whether a peak exists but whether it survives smoothing and a permutation null."
      />

      <H2>Spectral density — and why raw periodograms lie</H2>
      <P>
        The object the periodogram is trying to estimate is the <Strong>spectral density</Strong>{" "}
        <MathInline>{"S(f)"}</MathInline> — the Fourier transform of the autocovariance function, describing how the
        process distributes variance over frequency in expectation. Two facts anchor all interpretation:
      </P>
      <Ul>
        <Li>
          <Strong>White noise is flat:</Strong> for i.i.d. noise with variance <MathInline>{"\\sigma^2"}</MathInline>,
          the spectral density is constant, <MathInline>{"S(f) = \\sigma^2"}</MathInline> for all{" "}
          <MathInline>{"f"}</MathInline> — every frequency carries equal variance, which is precisely why it is called{" "}
          <em>white</em>. A flat spectrum is the frequency-domain twin of the zero-autocorrelation null you test with an{" "}
          <A href="/tutorials/arima-and-garch">ACF plot</A>.
        </Li>
        <Li>
          <Strong>The raw periodogram is inconsistent:</Strong> at any fixed frequency,{" "}
          <MathInline>{"I(f)"}</MathInline> is approximately distributed as{" "}
          <MathInline>{"S(f)\\,\\chi^2_2 / 2"}</MathInline> — an exponential-type variable whose standard deviation
          equals its mean — <em>and this does not improve with more data</em>. More observations buy you more
          frequencies, not less noise per frequency. The estimator&rsquo;s variance never shrinks.
        </Li>
      </Ul>
      <ChartFigure
        name="tut/acf_plot"
        alt="An autocorrelation plot of returns with bars inside the significance band at every lag, the time-domain counterpart of a flat spectrum"
        caption="The time-domain twin: an ACF with no significant lags corresponds to a flat spectral density. The periodogram and the ACF are Fourier transforms of each other — a cycle at period p in one is a damped ripple at lag p in the other, and both inherit the same estimation noise."
      />
      <Callout kind="note" title="Derivation sketch — why more data doesn't help, and what does">
        <P>
          At frequency <MathInline>{"f_j"}</MathInline> the DFT is a sum of <MathInline>{"n"}</MathInline> terms; under
          mild conditions its real and imaginary parts are asymptotically independent normals with variance{" "}
          <MathInline>{"n\\,S(f_j)/2"}</MathInline> each. The periodogram divides the squared magnitude by{" "}
          <MathInline>{"n"}</MathInline>, so
        </P>
        <Math>{"I(f_j) \\;\\approx\\; \\frac{S(f_j)}{2}\\,\\big(Z_1^2 + Z_2^2\\big) \\;=\\; S(f_j)\\,\\frac{\\chi^2_2}{2},"}</Math>
        <P>
          a two-degree-of-freedom quantity <em>regardless of</em> <MathInline>{"n"}</MathInline> — the{" "}
          <MathInline>{"n"}</MathInline>s cancel. Doubling the sample halves the frequency spacing but leaves each
          ordinate just as noisy. The repair is to trade resolution for stability: average the periodogram over{" "}
          <MathInline>{"m"}</MathInline> neighbouring frequencies (a <Strong>Daniell window</Strong>), which sums
          approximately independent <MathInline>{"\\chi^2_2"}</MathInline> variables into a{" "}
          <MathInline>{"\\chi^2_{2m}"}</MathInline> — relative standard error{" "}
          <MathInline>{"1/\\sqrt{m}"}</MathInline>. That smoothing is exactly what{" "}
          <Code>spectral_density</Code> does, and it is the difference between an estimator and a random-number
          generator.
        </P>
      </Callout>

      <H2>Prepare the series first — the red-spectrum trap</H2>
      <P>
        One preprocessing mistake produces more fake cycles than any other: transforming the wrong series. A random
        walk — prices under the <A href="/tutorials/stochastic-processes">martingale null</A> — has a spectrum
        proportional to <MathInline>{"1/f^2"}</MathInline>: enormous power at low frequencies, decaying smoothly. Feed
        raw prices to the periodogram and you get a mountain range at the left edge that looks like a majestic
        long-period cycle and is nothing but accumulated noise. The same applies to any trending or slowly wandering
        series.
      </P>
      <Ul>
        <Li>
          <Strong>Analyse returns (or differences), not levels.</Strong> Differencing is a high-pass filter that
          flattens the random-walk spectrum back to white — the correct null for the search.
        </Li>
        <Li>
          <Strong>Demean always</Strong> (a nonzero mean is a spike at <MathInline>{"f = 0"}</MathInline> that leaks
          into neighbouring frequencies), which <Code>periodogram</Code> does for you.
        </Li>
        <Li>
          <Strong>Mind the sampling rate.</Strong> Frequencies are in cycles per <em>bar</em>: a cycle faster than two
          bars is aliased — folded back onto a lower frequency — and invisible at your resolution.
        </Li>
      </Ul>

      <H2>Real cycles versus noise peaks</H2>
      <P>
        What does a genuine cycle look like? Three signatures separate it from a noise spike:
      </P>
      <Ul>
        <Li>
          <Strong>It survives smoothing.</Strong> A true spectral line keeps its prominence when the periodogram is
          Daniell-smoothed; a noise spike is averaged away with its neighbours.
        </Li>
        <Li>
          <Strong>It has a mechanism and a stable frequency.</Strong> Intraday volume peaks at the open and close
          because auctions, hedging flows, and order deadlines happen at clock times. The cycle sits at exactly one
          bar-count per session, every session, in every subsample.
        </Li>
        <Li>
          <Strong>It replicates out of sample.</Strong> Split the data: a real cycle appears at the same frequency in
          both halves. A noise peak relocates.
        </Li>
      </Ul>
      <ChartFigure
        name="tut/seasonal_cycle"
        alt="Smoothed spectrum of intraday volume showing a dominant sharp peak at the session frequency and its harmonic, towering above a flat background"
        caption="A real cycle: the smoothed spectrum of intraday volume. The session-frequency peak (and its harmonic) stands far above the background, survives smoothing, and reappears in every subsample — because it is caused by the clock, not discovered in the noise."
      />
      <Callout kind="warn" title="The multiple-comparisons trap of cycle-hunting">
        A periodogram on <MathInline>{"n = 2000"}</MathInline> bars hands you a thousand frequencies — a thousand
        simultaneous hypothesis tests. Under the white-noise null the <em>maximum</em> ordinate is roughly{" "}
        <MathInline>{"S \\cdot \\ln(n/2)"}</MathInline>, several times the average level, so the tallest peak in pure
        noise always looks &ldquo;significant&rdquo; against a naive single-frequency threshold. Scanning the spectrum
        for the best-looking cycle and then testing that same cycle on the same data is the frequency-domain edition of
        the selection bias in <A href="/tutorials/why-backtests-lie">Why backtests lie</A>: the search itself
        manufactures the significance. Fisher&rsquo;s g-test corrects for the scan analytically; the permutation test
        below does it by brute force and generalises to any statistic.
      </Callout>

      <H2>The honest test: a permutation null</H2>
      <P>
        The cleanest defence needs no distributional assumptions. Shuffling the observations in time destroys any
        cyclical structure while exactly preserving the marginal distribution — fat tails and all. So: compute your
        statistic (say, the maximum periodogram ordinate, or the power at the claimed frequency){" "}
        on the real data, then on many shuffles, and ask how often the shuffles beat reality.
      </P>
      <Math>{"p = \\frac{1 + \\#\\{\\text{shuffles with } T_{\\text{shuffle}} \\ge T_{\\text{real}}\\}}{1 + N_{\\text{shuffles}}}."}</Math>
      <P>
        Using the <em>maximum</em> ordinate as the statistic bakes the multiple-comparisons correction into the null:
        each shuffle also gets to show off its own tallest peak, so the comparison is search-against-search — the same
        logic as the Monte-Carlo permutation tests that guard the{" "}
        <A href="/tutorials/the-gauntlet">gauntlet</A>.
      </P>

      <H2>Worked scenario — a real cycle and a fake one</H2>
      <Callout kind="tip" title="Scenario — intraday volume vs the &ldquo;35-bar price cycle&rdquo;">
        <P>
          Two claims on 5-minute data, 78 bars per session, <MathInline>{"n = 3900"}</MathInline> bars (50 sessions).{" "}
          <Strong>Claim 1: volume is seasonal within the day.</Strong> The smoothed spectrum of volume shows a peak at{" "}
          <MathInline>{"f = 1/78 \\approx 0.0128"}</MathInline> cycles/bar rising ~40× above the background, with a
          clear harmonic at <MathInline>{"2/78"}</MathInline>. Permutation test on the max ordinate: none of 1000
          shuffles comes close — <MathInline>{"p \\approx 0.001"}</MathInline>. Both halves of the sample show the peak
          at the identical frequency. Real, strong, mechanistic — the U-shaped volume curve every intraday trader
          knows. <Strong>Claim 2: returns have a 35-bar cycle</Strong> (a peak spotted at{" "}
          <MathInline>{"f \\approx 0.0286"}</MathInline>). The raw ordinate is 6× the average level — impressive until
          you note the scan covered 1950 frequencies, and the expected maximum under white noise is{" "}
          <MathInline>{"\\ln(1950) \\approx 7.6"}</MathInline> times the mean. The permutation null agrees: 62% of
          shuffles produce a tallest peak at least this large, <MathInline>{"p \\approx 0.62"}</MathInline>. Smoothing
          flattens it; the second half of the sample puts its best peak near 23 bars instead. The 35-bar cycle is the
          noise&rsquo;s tallest tree, photographed and named.
        </P>
      </Callout>
      <CodeBlock
        filename="cycle_hunt.py"
        code={`import numpy as np
import edgekit as ek

# Raw periodogram: frequencies in cycles/bar, power per frequency
freq, power = ek.timeseries.periodogram(volume)          # demeaned, rfft-based
print(freq[np.argmax(power)], 1 / freq[np.argmax(power)])  # peak freq and period in bars

# Consistent estimate: Daniell-smoothed spectral density
freq_s, dens = ek.timeseries.spectral_density(volume, n_smooth=7)

# Permutation null for the MAX ordinate (search-vs-search, multiplicity-aware)
rng = np.random.default_rng(11)
t_real = power.max()
t_null = np.empty(1000)
for i in range(1000):
    _, p_sh = ek.timeseries.periodogram(np.asarray(volume)[rng.permutation(len(volume))])
    t_null[i] = p_sh.max()
p_value = (1 + (t_null >= t_real).sum()) / (1 + len(t_null))
print(f"max-peak permutation p = {p_value:.3f}")`}
      />

      <H2>Assumptions versus reality</H2>
      <Table
        head={["Spectral analysis assumes", "Reality", "Consequence"]}
        rows={[
          ["Stationarity over the sample", "Regimes, trends, drifting volatility", "Power smears across frequencies; detrend and difference first"],
          ["Fixed, persistent cycle frequency", "Market rhythms drift with the calendar and microstructure", "Yesterday's peak frequency mislocates tomorrow's"],
          ["One test at one frequency", "You scanned every frequency for the best peak", "Naive p-values are fiction — test the max, or use Fisher's g"],
          ["A peak implies a tradeable signal", "Volume/vol seasonality is real; price cycles rarely survive costs", "Spectral edges must still run the full gauntlet"],
        ]}
      />
      <P>
        The honest summary: Fourier methods are excellent at confirming structure you have a mechanism for — seasonality
        in volume, volatility, spreads — and dangerous as a discovery tool for price cycles, because the estimator is
        noisy, the search is wide, and the null is never flat-looking. Treat the periodogram like a backtest: it only
        means something relative to what noise alone would have shown you.
      </P>

      <P>
        <Strong>Next:</Strong> this closes Part IX — dependence, extremes, jumps, and cycles. The next part changes
        altitude: from the behaviour of prices to the cross-section of expected returns — factors, premia, and how to
        test whether a characteristic is actually paid. <A href="/tutorials/factor-investing">Factor investing</A>.
      </P>
    </>
  );
}
