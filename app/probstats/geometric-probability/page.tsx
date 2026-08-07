import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { H1, H2, P, Lead, Ul, Li, A, Strong, Callout } from "@/components/prose";
import { Math, MathInline } from "@/components/Math";
import { ChartFigure } from "@/components/ChartFigure";

export const metadata: Metadata = { title: "Geometric probability" };

export default function Page() {
  return (
    <>
      <H1>Geometric probability</H1>
      <Lead>
        When outcomes are uniform over a region, probability is literally area: the chance of an event is the area
        of the favourable region divided by the area of the whole. That one idea turns word problems into pictures
        — two people trying to meet become a band across a square, a broken stick becomes a triangle inside a
        triangle, a random chord becomes a point in a disk. This chapter teaches you to <em>see</em> probability:
        the meeting problem, the broken stick, points on a circle, Buffon&rsquo;s needle, and — as the
        centrepiece warning — Bertrand&rsquo;s paradox, where three impeccable readings of &ldquo;uniformly at
        random&rdquo; give three different answers.
      </Lead>

      <Callout kind="tip" title="Intuition — draw the sample space, shade the event, measure">
        <P>
          Every problem here yields to the same three moves. <Strong>Draw</Strong> the sample space: if the
          randomness is two uniform numbers, the sample space is a square; three numbers, a cube; a point on a
          circle, the circle itself. <Strong>Shade</Strong> the event: translate the words (&ldquo;they
          meet&rdquo;, &ldquo;the pieces form a triangle&rdquo;) into inequalities and shade where they hold.{" "}
          <Strong>Measure</Strong>: the probability is the shaded fraction — length, area, or volume as the
          dimension demands. The hard step is never the integral; it is the translation from words to region. And
          the deepest lesson of the chapter is that the <em>first</em> move already commits you to a model:
          &ldquo;uniform&rdquo; is a choice of sample space, and different choices give different answers to the
          same-sounding question.
        </P>
      </Callout>

      <H2>Probability as area</H2>
      <P>
        Let <MathInline>{"\\Omega \\subset \\mathbb{R}^d"}</MathInline> be a region of finite volume and suppose a
        point is drawn <Strong>uniformly</Strong> from <MathInline>{"\\Omega"}</MathInline>: the density is
        constant, <MathInline>{"f(x) = 1/\\operatorname{vol}(\\Omega)"}</MathInline>. Then for any event{" "}
        <MathInline>{"A \\subseteq \\Omega"}</MathInline>,
      </P>
      <Math>{"P(A) \\;=\\; \\int_A \\frac{dx}{\\operatorname{vol}(\\Omega)} \\;=\\; \\frac{\\operatorname{vol}(A)}{\\operatorname{vol}(\\Omega)} \\;=\\; \\frac{\\text{favourable area}}{\\text{total area}}."}</Math>
      <P>
        This is the continuous twin of the counting formula{" "}
        <MathInline>{"P(A) = |A|/|\\Omega|"}</MathInline> from{" "}
        <A href="/probstats/counting-and-combinatorics">counting &amp; combinatorics</A> — equally likely outcomes,
        with volume replacing cardinality. Two independent uniforms{" "}
        <MathInline>{"X, Y \\sim \\mathrm{U}(0,1)"}</MathInline> are exactly a uniform point{" "}
        <MathInline>{"(X, Y)"}</MathInline> in the unit square, because the joint density{" "}
        <MathInline>{"f(x,y) = 1 \\cdot 1 = 1"}</MathInline> is flat (
        <A href="/probstats/joint-distributions">joint distributions</A>). So any question about two independent
        uniforms <em>is</em> a question about the area of a region in a square, and the entire method is: find the
        region, find its area. Complements help constantly — awkward regions often have simple complements
        (triangles in the corners, as the meeting problem is about to show).
      </P>

      <H2>The meeting problem</H2>
      <P>
        Two people agree to meet between noon and 1pm. Each arrives at a time uniform on{" "}
        <MathInline>{"[0, 60]"}</MathInline> minutes, independently, and each waits 10 minutes before giving up.
        What is the probability they meet?
      </P>
      <P>
        Let <MathInline>{"X"}</MathInline> and <MathInline>{"Y"}</MathInline> be the arrival times. They meet
        exactly when <MathInline>{"|X - Y| \\le 10"}</MathInline>. Rescale to the unit square (
        <MathInline>{"x = X/60"}</MathInline>, <MathInline>{"y = Y/60"}</MathInline>): the sample space is{" "}
        <MathInline>{"[0,1]^2"}</MathInline> and the event is the diagonal band{" "}
        <MathInline>{"|x - y| \\le 1/6"}</MathInline>. The band is ugly to integrate directly but its complement is
        two clean right triangles — the corners where one person arrives more than 10 minutes after the other. Each
        triangle has legs <MathInline>{"1 - \\tfrac{1}{6} = \\tfrac{5}{6}"}</MathInline>, so
      </P>
      <Math>{"P(\\text{meet}) \\;=\\; 1 - 2 \\cdot \\tfrac{1}{2}\\Big(\\tfrac{5}{6}\\Big)^2 \\;=\\; 1 - \\Big(\\tfrac{5}{6}\\Big)^2 \\;=\\; 1 - \\tfrac{25}{36} \\;=\\; \\tfrac{11}{36} \\approx 0.3056."}</Math>
      <ChartFigure
        name="ps/meeting_problem"
        alt="Unit square with the diagonal band where the two arrival times differ by at most one sixth shaded, leaving two corner triangles, with the band area annotated as 11/36"
        caption="The meeting problem as a picture: arrivals (x, y) uniform in the unit square, meeting iff |x − y| ≤ 1/6. The event is the diagonal band of area 11/36; the complement is two corner triangles of total area (5/6)². Once the picture is drawn, the probability is read off — no integral required."
      />
      <Callout kind="tip" title="Worked generalisation — wait time w, and a sanity check at the limits">
        <P>
          With window <MathInline>{"T"}</MathInline> and wait time <MathInline>{"w \\le T"}</MathInline>, the same
          picture gives
        </P>
        <Math>{"P(\\text{meet}) \\;=\\; 1 - \\Big(1 - \\frac{w}{T}\\Big)^{2}."}</Math>
        <P>
          Check the limits: <MathInline>{"w = 0"}</MathInline> gives probability 0 (exact simultaneity has zero
          area — a line has no area in the square), and <MathInline>{"w = T"}</MathInline> gives 1 (whoever comes
          first waits out the whole hour). The formula is also concave in <MathInline>{"w"}</MathInline>:
          the first 10 minutes of patience buys <MathInline>{"11/36 \\approx 0.31"}</MathInline>, the next 10 only
          raises it to <MathInline>{"1 - (4/6)^2 = 5/9 \\approx 0.56"}</MathInline>, an increment of 0.25 —
          diminishing returns, visible in the picture as the band eating progressively smaller slices of the
          corner triangles. Reading limiting cases off the picture is the fastest error check in this whole
          subject.
        </P>
      </Callout>

      <H2>The broken stick</H2>
      <P>
        Break a stick of length 1 at two points chosen independently and uniformly. What is the probability the
        three pieces can form a triangle?
      </P>
      <P>
        Let the break points be <MathInline>{"U, V \\sim \\mathrm{U}(0,1)"}</MathInline>, a uniform point in the
        unit square. On the half where <MathInline>{"U < V"}</MathInline> — call them{" "}
        <MathInline>{"x < y"}</MathInline> — the pieces are <MathInline>{"x"}</MathInline>,{" "}
        <MathInline>{"y - x"}</MathInline>, and <MathInline>{"1 - y"}</MathInline>. Three lengths form a triangle
        iff every piece is shorter than the sum of the other two, i.e. iff{" "}
        <Strong>every piece is shorter than <MathInline>{"1/2"}</MathInline></Strong> (a piece of length{" "}
        <MathInline>{"\\ge 1/2"}</MathInline> is at least the other two combined). The three conditions are
      </P>
      <Math>{"x < \\tfrac12, \\qquad y - x < \\tfrac12, \\qquad y > \\tfrac12."}</Math>
      <Callout kind="tip" title="Proof — the area is 1/4">
        <P>
          Inside the triangle <MathInline>{"\\{0 < x < y < 1\\}"}</MathInline> (area{" "}
          <MathInline>{"1/2"}</MathInline>), the three inequalities cut out the smaller triangle with vertices{" "}
          <MathInline>{"(0, \\tfrac12)"}</MathInline>, <MathInline>{"(\\tfrac12, \\tfrac12)"}</MathInline>,{" "}
          <MathInline>{"(\\tfrac12, 1)"}</MathInline> — the <em>medial triangle</em>, whose sides are half those of
          the big one, so its area is a quarter of <MathInline>{"1/2"}</MathInline>, namely{" "}
          <MathInline>{"1/8"}</MathInline>. By symmetry the case <MathInline>{"y < x"}</MathInline> contributes
          another <MathInline>{"1/8"}</MathInline>:
        </P>
        <Math>{"P(\\text{triangle}) \\;=\\; \\tfrac18 + \\tfrac18 \\;=\\; \\tfrac14. \\quad \\blacksquare"}</Math>
        <P>
          The same picture lives naturally in the simplex: the piece lengths{" "}
          <MathInline>{"(p_1, p_2, p_3)"}</MathInline> are a uniform point in the triangle{" "}
          <MathInline>{"\\{p_i \\ge 0, \\sum p_i = 1\\}"}</MathInline>, and &ldquo;all pieces{" "}
          <MathInline>{"< 1/2"}</MathInline>&rdquo; is the central medial triangle — one of four congruent copies,
          hence <MathInline>{"1/4"}</MathInline> at a glance. The three corner triangles are the three ways one
          piece can hog more than half the stick.
        </P>
      </Callout>
      <Callout kind="warn" title="The model matters — sequential breaking gives a different answer">
        <P>
          Now break the stick once, uniformly; then break the <em>longer</em> piece at a uniform point. Same
          words — &ldquo;two random breaks&rdquo; — different mechanism, and the answer changes:{" "}
          <MathInline>{"2\\ln 2 - 1 \\approx 0.386"}</MathInline>, not <MathInline>{"1/4"}</MathInline> (worked as
          Problem 3 below). Conditioning the second break to land on the longer piece removes the worst failure
          mode, where both breaks fall on the same side and leave a monster piece. The lesson previews
          Bertrand&rsquo;s paradox: <em>a random procedure is not defined until you state the mechanism</em>. The
          same trap is sprung in several classics in{" "}
          <A href="/probstats/probability-brainteasers">probability brainteasers</A>.
        </P>
      </Callout>

      <H2>Points on a circle: the semicircle problem</H2>
      <P>
        Drop <MathInline>{"n"}</MathInline> points independently and uniformly on a circle. What is the probability
        that all of them lie in <em>some</em> semicircle?
      </P>
      <Callout kind="tip" title="Proof — the leading-point argument">
        <P>
          For each point <MathInline>{"i"}</MathInline>, let <MathInline>{"A_i"}</MathInline> be the event that the
          semicircle starting at point <MathInline>{"i"}</MathInline> and running clockwise contains all{" "}
          <MathInline>{"n"}</MathInline> points — point <MathInline>{"i"}</MathInline> is the &ldquo;leading
          edge&rdquo; of the pack. Two facts:
        </P>
        <Ul>
          <Li>
            <Strong>The events are disjoint</Strong> (for <MathInline>{"n \\ge 2"}</MathInline>): if all points
            fit in a semicircle, exactly one of them is the clockwise-first — with probability 1 there are no ties
            — so at most one <MathInline>{"A_i"}</MathInline> occurs, and &ldquo;all in some semicircle&rdquo; is
            precisely <MathInline>{"\\cup_i A_i"}</MathInline>.
          </Li>
          <Li>
            <Strong>Each has probability</Strong> <MathInline>{"(1/2)^{n-1}"}</MathInline>: given where point{" "}
            <MathInline>{"i"}</MathInline> landed, each of the other <MathInline>{"n-1"}</MathInline> points
            independently falls in its clockwise semicircle with probability <MathInline>{"1/2"}</MathInline>.
          </Li>
        </Ul>
        <P>
          Additivity over the disjoint union — no inclusion–exclusion corrections needed — gives
        </P>
        <Math>{"P(\\text{all in some semicircle}) \\;=\\; \\sum_{i=1}^{n} P(A_i) \\;=\\; \\frac{n}{2^{\\,n-1}}. \\quad \\blacksquare"}</Math>
        <P>
          Check small cases: <MathInline>{"n = 2"}</MathInline> gives 1 (two points always share a semicircle),{" "}
          <MathInline>{"n = 3"}</MathInline> gives <MathInline>{"3/4"}</MathInline>,{" "}
          <MathInline>{"n = 4"}</MathInline> gives <MathInline>{"1/2"}</MathInline>. The trick — use symmetry to
          make the &ldquo;or&rdquo; disjoint, then add — is a signature move of{" "}
          <A href="/probstats/symmetry-and-exchangeability">symmetry &amp; exchangeability</A>: all points are
          exchangeable, so every candidate leader contributes the same probability, and the union costs a plain
          factor of <MathInline>{"n"}</MathInline>.
        </P>
      </Callout>
      <P>
        The complementary view is through <Strong>arc gaps</Strong>: <MathInline>{"n"}</MathInline> points cut the
        circle into <MathInline>{"n"}</MathInline> arcs, and &ldquo;all in some semicircle&rdquo; says exactly that
        the <em>largest gap</em> exceeds half the circumference. The joint law of those gaps is the spacings
        distribution of uniform order statistics bent into a loop — exchangeable, each gap marginally{" "}
        <MathInline>{"\\mathrm{Beta}(1, n-1)"}</MathInline> — developed in{" "}
        <A href="/probstats/order-statistics">order statistics</A>. Many circle problems are secretly spacings
        problems: the semicircle question, the acute-triangle question (Problem 4), and coverage problems all ask
        about maxima or minima of the gaps.
      </P>

      <H2>Buffon&rsquo;s needle</H2>
      <P>
        Rule the floor with parallel lines a distance <MathInline>{"d"}</MathInline> apart and drop a needle of
        length <MathInline>{"\\ell \\le d"}</MathInline> at random. The needle&rsquo;s position is captured by two
        coordinates: the distance <MathInline>{"x \\sim \\mathrm{U}(0, d/2)"}</MathInline> from its centre to the
        nearest line, and its angle <MathInline>{"\\theta \\sim \\mathrm{U}(0, \\pi)"}</MathInline> to the lines,
        independent. The needle crosses a line iff its half-projection reaches the line:{" "}
        <MathInline>{"x \\le \\tfrac{\\ell}{2}\\sin\\theta"}</MathInline>. Shade that region in the{" "}
        <MathInline>{"(\\theta, x)"}</MathInline> rectangle <MathInline>{"[0,\\pi] \\times [0, d/2]"}</MathInline>{" "}
        — the area under half a sine arch — and measure:
      </P>
      <Math>{"P(\\text{cross}) \\;=\\; \\frac{\\int_0^{\\pi} \\tfrac{\\ell}{2}\\sin\\theta \\, d\\theta}{\\pi \\cdot \\tfrac{d}{2}} \\;=\\; \\frac{\\ell}{\\pi d / 2} \\;=\\; \\frac{2\\ell}{\\pi d},"}</Math>
      <P>
        using <MathInline>{"\\int_0^\\pi \\sin\\theta\\,d\\theta = 2"}</MathInline>. With{" "}
        <MathInline>{"\\ell = d"}</MathInline> the probability is <MathInline>{"2/\\pi \\approx 0.6366"}</MathInline>{" "}
        — and <MathInline>{"\\pi"}</MathInline> appearing in a floor-and-needle experiment means you can{" "}
        <em>estimate</em> it: throw <MathInline>{"n"}</MathInline> needles, count{" "}
        <MathInline>{"N"}</MathInline> crossings, and invert to{" "}
        <MathInline>{"\\hat{\\pi} = 2n/N"}</MathInline>.
      </P>
      <Callout kind="warn" title="A Monte Carlo estimator with terrible variance">
        <P>
          Buffon&rsquo;s needle is historically the first Monte Carlo method — and a case study in why estimator
          design matters. <MathInline>{"N \\sim \\mathrm{Bin}(n, p)"}</MathInline> with{" "}
          <MathInline>{"p = 2/\\pi"}</MathInline>, and the delta method (
          <A href="/probstats/estimators-and-sampling">estimators &amp; sampling</A>) gives{" "}
          <MathInline>{"\\operatorname{sd}(\\hat{\\pi}) \\approx \\tfrac{\\pi^2}{2}\\sqrt{p(1-p)/n} \\approx 2.37/\\sqrt{n}"}</MathInline>.
          The <MathInline>{"1/\\sqrt{n}"}</MathInline> rate means every additional decimal digit of{" "}
          <MathInline>{"\\pi"}</MathInline> costs <em>100 times</em> more throws: two decimals need{" "}
          <MathInline>{"n \\sim 2 \\times 10^5"}</MathInline>, six decimals{" "}
          <MathInline>{"n \\sim 2 \\times 10^{13}"}</MathInline>. Reports of needle experiments &ldquo;hitting{" "}
          <MathInline>{"\\pi"}</MathInline> to several digits&rdquo; in a few thousand throws (Lazzarini&rsquo;s
          famous 355/113) are stopping-time cherry-picks, not statistical miracles. The general theory — when
          Monte Carlo is the right tool, and how variance reduction rescues estimators like this — is{" "}
          <A href="/probstats/monte-carlo-methods">Monte Carlo methods</A>.
        </P>
      </Callout>

      <H2>Bertrand&rsquo;s chord paradox: &ldquo;uniform&rdquo; is a decision</H2>
      <P>
        Draw a &ldquo;random chord&rdquo; of a unit circle. What is the probability it is longer than{" "}
        <MathInline>{"\\sqrt{3}"}</MathInline>, the side of the inscribed equilateral triangle? Bertrand (1889)
        offered three impeccable answers:
      </P>
      <Ul>
        <Li>
          <Strong>Random endpoints:</Strong> pick two independent uniform points on the circle. Fix the first at a
          triangle vertex; the chord beats <MathInline>{"\\sqrt{3}"}</MathInline> iff the second endpoint lands on
          the far arc between the other two vertices — one third of the circle.{" "}
          <MathInline>{"P = 1/3"}</MathInline>.
        </Li>
        <Li>
          <Strong>Random radius:</Strong> pick a direction uniformly, then slide the chord perpendicular to it with
          midpoint distance uniform on <MathInline>{"[0,1]"}</MathInline>. The chord beats{" "}
          <MathInline>{"\\sqrt{3}"}</MathInline> iff its midpoint lies within distance{" "}
          <MathInline>{"1/2"}</MathInline> of the centre — half the radius. <MathInline>{"P = 1/2"}</MathInline>.
        </Li>
        <Li>
          <Strong>Random midpoint:</Strong> pick the chord&rsquo;s midpoint uniformly in the disk. The chord beats{" "}
          <MathInline>{"\\sqrt{3}"}</MathInline> iff the midpoint falls in the concentric disk of radius{" "}
          <MathInline>{"1/2"}</MathInline>, whose area is <MathInline>{"(1/2)^2 = 1/4"}</MathInline> of the whole.{" "}
          <MathInline>{"P = 1/4"}</MathInline>.
        </Li>
      </Ul>
      <ChartFigure
        name="ps/bertrand_chords"
        alt="Bar chart of simulated probabilities that a random chord exceeds root three under the endpoint, radius, and midpoint sampling mechanisms, landing at one third, one half, and one quarter"
        caption="Bertrand's paradox simulated: three impeccable 'uniform' models, three different answers — random endpoints give 1/3, a random point on a random radius gives 1/2, a random midpoint in the disk gives 1/4. Nothing is wrong with any of them. The sampling mechanism IS the model, and 'a random chord' without a mechanism is not a defined question."
      />
      <P>
        None of the three calculations contains an error. The question does. &ldquo;A random chord&rdquo; names an
        outcome but not a <em>mechanism</em>, and the three mechanisms put different measures on the same set of
        chords: uniform endpoints crowd midpoints near the rim (long chords rare), uniform-in-disk midpoints crowd
        the area near the rim too but differently, and the radius model spreads midpoints evenly along each spoke.
        &ldquo;Uniformly at random&rdquo; is a <Strong>modeling decision, not a fact of nature</Strong>. It is the
        continuous twin of Monty Hall&rsquo;s protocol-dependence in{" "}
        <A href="/probstats/probability-axioms">axioms, conditioning &amp; Bayes</A>: there the answer hinged on
        the host&rsquo;s information-generating mechanism, here it hinges on the chord-generating mechanism, and
        in both cases the honest first sentence of any solution is a statement of the mechanism. In practice the
        ambiguity dissolves the moment the physical process is specified — a straw dropped from far above the
        circle realises the radius model, and demanding invariance under rotations, translations <em>and</em>{" "}
        scalings singles out <MathInline>{"1/2"}</MathInline> (Jaynes&rsquo; resolution) — but the resolution is
        extra <em>physics</em>, not extra mathematics.
      </P>

      <H2>Distance problems: how far apart are two uniform points?</H2>
      <P>
        Drop <MathInline>{"X, Y \\sim \\mathrm{U}(0,1)"}</MathInline> independently. The expected distance{" "}
        <MathInline>{"\\mathbb{E}|X - Y|"}</MathInline> is an area-weighted average over the unit square. Split the
        square along the diagonal and use symmetry:
      </P>
      <Math>{"\\mathbb{E}|X - Y| \\;=\\; \\int_0^1\\!\\!\\int_0^1 |x - y|\\,dx\\,dy \\;=\\; 2\\int_0^1\\!\\!\\int_0^y (y - x)\\,dx\\,dy \\;=\\; 2\\int_0^1 \\frac{y^2}{2}\\,dy \\;=\\; \\frac{1}{3}."}</Math>
      <P>
        A picture-first alternative: <MathInline>{"\\mathbb{E}|X-Y| = \\int_0^1 P(|X - Y| > t)\\,dt"}</MathInline>{" "}
        by the tail formula, and <MathInline>{"P(|X-Y| > t) = (1-t)^2"}</MathInline> is exactly the two corner
        triangles from the meeting problem, so{" "}
        <MathInline>{"\\int_0^1 (1-t)^2 dt = 1/3"}</MathInline> — the meeting problem and the distance problem are
        the same square read two ways. Instructive companions: the expected <em>maximum</em> of the two is{" "}
        <MathInline>{"2/3"}</MathInline> and the minimum <MathInline>{"1/3"}</MathInline> (
        <A href="/probstats/order-statistics">order statistics</A>), so the average gap between the pair equals
        the average length of each of the three segments they cut — the spacings symmetry again.
      </P>
      <Callout kind="note" title="Quant lens — joint uniforms are the canvas of dependence">
        <P>
          The unit square is not just a puzzle arena; it is the natural habitat of <Strong>copulas</Strong>. Any
          pair of continuous returns can be transformed to uniform margins, and their joint law becomes a density
          on the square — independence is the flat square, co-crashing assets pile mass in the corner, and reading
          those pictures is the business of{" "}
          <A href="/tutorials/copulas-and-dependence">copulas &amp; dependence</A>. Geometric probability is the
          skill of computing with such pictures. The same reasoning prices operational overlaps: two order flows
          each active for a fraction of a window, a fill that happens only if your resting quote and the incoming
          burst <em>overlap in time</em> — that is the meeting problem verbatim, and{" "}
          <MathInline>{"1-(1-w/T)^2"}</MathInline> is a first estimate of the overlap probability. When a joint
          event is &ldquo;two independent timers landing close enough&rdquo;, draw the square before touching an
          integral.
        </P>
      </Callout>
      <CodeBlock
        filename="geometric_probability_sim.py"
        code={`import numpy as np

rng = np.random.default_rng(17)
n = 1_000_000

# Meeting problem: arrivals uniform on [0, 60], each waits 10 minutes.
x = rng.uniform(0, 60, n)
y = rng.uniform(0, 60, n)
meet = np.abs(x - y) <= 10
print(f"P(meet)      = {meet.mean():.4f}   (theory 11/36 = {11/36:.4f})")

# Broken stick: two uniform breaks; triangle iff every piece < 1/2.
u = rng.uniform(0, 1, n)
v = rng.uniform(0, 1, n)
lo, hi = np.minimum(u, v), np.maximum(u, v)
pieces = np.stack([lo, hi - lo, 1 - hi])          # the three piece lengths
triangle = (pieces < 0.5).all(axis=0)
print(f"P(triangle)  = {triangle.mean():.4f}   (theory 1/4   = 0.2500)")

# Bonus: expected distance between two uniform points on [0, 1].
print(f"E|X - Y|     = {np.abs(u - v).mean():.4f}   (theory 1/3   = {1/3:.4f})")`}
      />

      <H2>Practice problems</H2>
      <P>
        Five problems that test whether you can make the pictures yourself — each one is a region waiting to be
        drawn, shaded, and measured.
      </P>
      <Callout kind="note" title="Problem 1 — meeting with unequal patience">
        <P>
          Two traders agree to sync up during a 60-minute window. A waits 15 minutes, B waits only 5. What is the
          probability they meet?
        </P>
        <P>
          <Strong>Solution.</Strong> Let <MathInline>{"x"}</MathInline> be A&rsquo;s arrival and{" "}
          <MathInline>{"y"}</MathInline> B&rsquo;s, uniform on the unit square after dividing by 60. They meet iff
          neither gives up: if A arrives first (<MathInline>{"x < y"}</MathInline>) they need{" "}
          <MathInline>{"y - x \\le 15/60 = 1/4"}</MathInline>; if B arrives first,{" "}
          <MathInline>{"x - y \\le 5/60 = 1/12"}</MathInline>. The complement is two <em>unequal</em> corner
          triangles with legs <MathInline>{"1 - \\tfrac14 = \\tfrac34"}</MathInline> and{" "}
          <MathInline>{"1 - \\tfrac{1}{12} = \\tfrac{11}{12}"}</MathInline>:
        </P>
        <Math>{"P(\\text{meet}) \\;=\\; 1 - \\tfrac12\\Big(\\tfrac34\\Big)^2 - \\tfrac12\\Big(\\tfrac{11}{12}\\Big)^2 \\;=\\; 1 - \\tfrac{81}{288} - \\tfrac{121}{288} \\;=\\; \\tfrac{43}{144} \\approx 0.299."}</Math>
        <P>
          The band is now asymmetric about the diagonal — wider below, narrower above. Takeaway: asymmetric rules
          bend the region, not the method; the complement is still two triangles, just with different legs.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 2 — closer to the centre than to the edge">
        <P>
          A point is uniform in a square. What is the probability it lies closer to the centre than to the nearest
          edge?
        </P>
        <P>
          <Strong>Solution.</Strong> Take the square <MathInline>{"[-1,1]^2"}</MathInline>, centre at the origin.
          By symmetry, work in the sector where the nearest edge is <MathInline>{"x = 1"}</MathInline> (the wedge{" "}
          <MathInline>{"x \\ge |y|"}</MathInline>) and multiply by 4. There the condition is{" "}
          <MathInline>{"\\sqrt{x^2 + y^2} < 1 - x"}</MathInline>; squaring,{" "}
          <MathInline>{"x^2 + y^2 < 1 - 2x + x^2"}</MathInline>, i.e.{" "}
          <MathInline>{"x < (1 - y^2)/2"}</MathInline> — the inside of a <em>parabola</em> with focus at the
          centre and directrix on the edge (that is the defining property of a parabola: equidistant from focus
          and directrix). The parabola meets the wedge boundary <MathInline>{"x = |y|"}</MathInline> where{" "}
          <MathInline>{"y^2 + 2y - 1 = 0"}</MathInline>, i.e. <MathInline>{"|y| = \\sqrt{2} - 1"}</MathInline>. The
          sector&rsquo;s favourable area is
        </P>
        <Math>{"2\\int_0^{\\sqrt2 - 1} \\Big( \\frac{1 - y^2}{2} - y \\Big) dy \\;=\\; \\Big[\\,y - \\tfrac{y^3}{3} - y^2\\,\\Big]_0^{\\sqrt2 - 1} \\;=\\; \\frac{4\\sqrt2 - 5}{3} \\approx 0.219,"}</Math>
        <P>
          and multiplying by 4 sectors then dividing by total area 4 leaves the same number:{" "}
          <MathInline>{"P = \\tfrac{4\\sqrt2 - 5}{3} \\approx 0.219"}</MathInline>. Takeaway:
          equidistance conditions draw conic sections — recognising the parabola turns a two-variable slog into a
          one-line integral.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 3 — the broken stick, broken sequentially">
        <P>
          Break a unit stick at a uniform point; then break the <em>longer</em> piece at a uniform point. What is
          the probability the three pieces form a triangle?
        </P>
        <P>
          <Strong>Solution.</Strong> Let the longer piece after the first break have length{" "}
          <MathInline>{"\\ell = \\max(U, 1-U)"}</MathInline>, which is uniform on{" "}
          <MathInline>{"[\\tfrac12, 1]"}</MathInline> with density 2. The short piece{" "}
          <MathInline>{"1 - \\ell < \\tfrac12"}</MathInline> is never the obstruction; breaking{" "}
          <MathInline>{"\\ell"}</MathInline> at <MathInline>{"y \\sim \\mathrm{U}(0, \\ell)"}</MathInline> works iff
          both parts are below <MathInline>{"\\tfrac12"}</MathInline>:{" "}
          <MathInline>{"\\ell - \\tfrac12 < y < \\tfrac12"}</MathInline>, an interval of length{" "}
          <MathInline>{"1 - \\ell"}</MathInline>, so the conditional probability is{" "}
          <MathInline>{"(1-\\ell)/\\ell"}</MathInline>. Average over <MathInline>{"\\ell"}</MathInline>:
        </P>
        <Math>{"P \\;=\\; \\int_{1/2}^{1} \\frac{1 - \\ell}{\\ell} \\cdot 2\\, d\\ell \\;=\\; 2\\Big[\\ln \\ell - \\ell\\Big]_{1/2}^{1} \\;=\\; 2\\ln 2 - 1 \\approx 0.386."}</Math>
        <P>
          Larger than <MathInline>{"1/4"}</MathInline>, because aiming the second break at the longer piece
          forecloses the both-breaks-on-one-side disaster. Takeaway: two verbally identical &ldquo;random
          breaks&rdquo; are different measures on the same simplex — Bertrand&rsquo;s lesson in one dimension.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 4 — three points on a circle form an acute triangle">
        <P>
          Three points are uniform on a circle. What is the probability the triangle they form is acute?
        </P>
        <P>
          <Strong>Solution.</Strong> The inscribed-angle theorem says the angle at vertex{" "}
          <MathInline>{"C"}</MathInline> is half the arc <MathInline>{"AB"}</MathInline> not containing{" "}
          <MathInline>{"C"}</MathInline>; that angle is obtuse iff its arc exceeds a semicircle, which happens iff
          all three points lie inside the complementary semicircle. So{" "}
          <em>the triangle is obtuse iff all three points fit in some semicircle</em> (right angles have
          probability 0), and the leading-point formula with <MathInline>{"n = 3"}</MathInline> gives{" "}
          <MathInline>{"P(\\text{obtuse}) = 3/2^2 = 3/4"}</MathInline>:
        </P>
        <Math>{"P(\\text{acute}) \\;=\\; 1 - \\frac{3}{4} \\;=\\; \\frac{1}{4}."}</Math>
        <P>
          Equivalently, in the arc-gap picture: acute means <em>no</em> gap between consecutive points exceeds
          half the circle. Takeaway: a geometry question about angles became a probability question about spacings
          — translating between the two languages is the skill.
        </P>
      </Callout>
      <Callout kind="note" title="Problem 5 — expected distance on the interval, in full">
        <P>
          Compute <MathInline>{"\\mathbb{E}|X - Y|"}</MathInline> for independent{" "}
          <MathInline>{"X, Y \\sim \\mathrm{U}(0,1)"}</MathInline>, showing every step.
        </P>
        <P>
          <Strong>Solution.</Strong> Split the square along the diagonal; the two halves contribute equally by
          symmetry:
        </P>
        <Math>{"\\mathbb{E}|X-Y| = 2\\int_0^1 \\int_0^y (y - x)\\,dx\\,dy = 2\\int_0^1 \\Big[ yx - \\tfrac{x^2}{2} \\Big]_0^y dy = 2\\int_0^1 \\Big( y^2 - \\tfrac{y^2}{2} \\Big) dy = 2\\int_0^1 \\tfrac{y^2}{2}\\,dy = \\tfrac13."}</Math>
        <P>
          Cross-check by the tail formula:{" "}
          <MathInline>{"P(|X-Y| > t) = (1-t)^2"}</MathInline> (the two corner triangles of the meeting picture),
          so{" "}
          <MathInline>{"\\mathbb{E}|X-Y| = \\int_0^1 (1-t)^2\\,dt = \\tfrac13"}</MathInline>. And by simulation:
          the code block above prints <MathInline>{"\\approx 0.3333"}</MathInline>. Takeaway: one answer, three
          routes — direct integration, tail integration of a picture, and Monte Carlo — and a result you should
          simply know: two random points on a ruler sit, on average, a third of the ruler apart.
        </P>
      </Callout>

      <P>
        <Strong>Next:</Strong> from continuous regions back to discrete throws — collisions, empty bins, coupon
        collecting, and the birthday bound that governs hash tables and duplicated backtest seeds alike.{" "}
        <A href="/probstats/balls-bins-and-birthdays">Balls, bins &amp; birthdays</A>.
      </P>
    </>
  );
}
