"""Teaching figures for the Probability & Statistics series — Part I additions
and Part II intuition chapters.

Writes public/charts/ps/<name>.{light,dark}.png. Embedded in chapter pages via
<ChartFigure name="ps/<name>" ... />. Run:
    ~/Documents/edgekit/.venv/bin/python scripts/gen_probstats_figs_c.py
"""
from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from edgekit import viz

OUT = Path(__file__).resolve().parent.parent / "public" / "charts" / "ps"
DPI = 200
THEMES = ("light", "dark")


def _plain_log_ticks(ax, axes="xy"):
    """Plain-number tick labels on log axes (the viz theme disables mathtext)."""
    import matplotlib.ticker as mt
    fmt = mt.FuncFormatter(lambda v, _: f"{v:g}")
    if "x" in axes:
        ax.xaxis.set_major_formatter(fmt)
        ax.xaxis.set_minor_formatter(mt.NullFormatter())
    if "y" in axes:
        ax.yaxis.set_major_formatter(fmt)
        ax.yaxis.set_minor_formatter(mt.NullFormatter())


# ---------------------------------------------------------------------------
# Part I additions


def freq_convergence(ax, th):
    n = 100_000
    idx = np.arange(1, n + 1)
    band = 1.0 / np.sqrt(idx)
    ax.fill_between(idx, 0.5 - band, 0.5 + band, color=th["muted"], alpha=.15,
                    label="0.5 ± 1/√n")
    colors = (th["blue"], th["green"], th["gold"], th["red"], th["palette"][4])
    for seed, c in zip(range(5), colors):
        rng = np.random.default_rng(100 + seed)
        freq = np.cumsum(rng.integers(0, 2, n)) / idx
        ax.plot(idx, freq, color=c, lw=1.1, alpha=.65,
                label="running frequency of heads" if seed == 0 else None)
    ax.axhline(0.5, color=th["heading"], ls="--", lw=1.4, label="p = 0.5")
    ax.set_xscale("log")
    ax.set_xlim(10, n)
    _plain_log_ticks(ax, "x")
    ax.set_ylim(0.28, 0.72)
    ax.set_title("Long-run frequency — early luck is never cancelled, only diluted")
    ax.set_xlabel("number of flips n (log)")
    ax.set_ylabel("fraction of heads so far")
    ax.legend(fontsize=8, loc="upper right")


def linearity_indicators(ax, th):
    rng = np.random.default_rng(11)
    trials, n = 100_000, 52
    perms = rng.permuted(np.tile(np.arange(n, dtype=np.int16), (trials, 1)), axis=1)
    matches = (perms == np.arange(n, dtype=np.int16)).sum(axis=1)
    kmax = 7
    ks = np.arange(kmax + 1)
    freq = np.bincount(matches, minlength=kmax + 1)[:kmax + 1] / trials
    ax.bar(ks, freq, color=th["blue"], alpha=.75, width=0.62,
           label=f"simulated matches, n = 52 ({trials:,} shuffles)")
    pois = np.exp(-1.0) / np.array([math.factorial(int(k)) for k in ks])
    ax.plot(ks, pois, "o-", color=th["red"], ms=6, lw=1.3, zorder=5,
            label="Poisson(1) pmf e⁻¹/k!")
    mean_sim = float(matches.mean())
    ax.annotate(f"E[matches] = 1 exactly, for EVERY n —\n"
                f"linearity: 52 indicators × 1/52 each  (sim: {mean_sim:.3f})",
                xy=(1, freq[1]), xytext=(2.6, 0.3), color=th["heading"], fontsize=9,
                arrowprops=dict(color=th["muted"], width=1, headwidth=6))
    ax.set_xticks(ks)
    ax.set_ylim(0, 0.44)
    ax.set_title("Hat-check matches — fixed points of a random 52-permutation ≈ Poisson(1)")
    ax.set_xlabel("number of matches k")
    ax.set_ylabel("probability")
    ax.legend(fontsize=8)


def cond_exp_regression(ax, th):
    rng = np.random.default_rng(21)
    x = rng.normal(0, 1, 400)
    y = x ** 2 + 0.7 * rng.standard_normal(400)
    ax.scatter(x, y, s=9, color=th["blue"], alpha=.35, label="data (X, Y),  Y = X² + noise")
    xs = np.linspace(-3, 3, 200)
    ax.plot(xs, xs ** 2, color=th["green"], lw=2.6, label="E[Y|X=x] — best guess given X")
    ax.axhline(1.0, color=th["red"], ls="--", lw=2, label="E[Y] — best guess blind")
    ax.set_xlim(-3.1, 3.1)
    ax.set_ylim(-1.6, 8.5)
    ax.set_title("Conditional expectation — knowing X collapses your best guess to a curve")
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.legend(fontsize=8, loc="upper center")


def exchangeable_positions(ax, th):
    rng = np.random.default_rng(11)
    trials, n = 200_000, 52
    decks = rng.permuted(np.tile(np.arange(n, dtype=np.int8), (trials, 1)), axis=1)
    p_ace = (decks < 4).mean(axis=0)  # cards 0–3 are the aces
    pos = np.arange(1, n + 1)
    ax.bar(pos, p_ace, color=th["blue"], alpha=.7, width=0.8,
           label=f"simulated P(ace at position k), {trials:,} shuffles")
    ax.axhline(4 / 52, color=th["red"], ls="--", lw=1.8, label="theory 4/52 ≈ 0.0769")
    ax.set_xlim(0, 53)
    ax.set_ylim(0, 0.105)
    ax.set_title("Exchangeability — a shuffled deck has no memory of position")
    ax.set_xlabel("position k in the deck")
    ax.set_ylabel("P(ace at k)")
    ax.legend(fontsize=8, loc="upper right")


def change_of_variables(ax, th):
    rng = np.random.default_rng(11)
    y = rng.uniform(0, 1, 200_000) ** 2
    ax.hist(y, bins=80, range=(0, 1), density=True, color=th["blue"], alpha=.6,
            label="histogram of Y = U², U ~ Uniform(0,1)")
    ys = np.linspace(0.005, 1, 400)
    ax.plot(ys, 1 / (2 * np.sqrt(ys)), color=th["red"], lw=2.4,
            label="theory f(y) = 1/(2√y)")
    ax.annotate("mass piles up near 0 —\nsquaring compresses [0, 1]\nhardest near the origin",
                xy=(0.03, 2.9), xytext=(0.3, 3.3), color=th["heading"], fontsize=9,
                arrowprops=dict(color=th["muted"], width=1, headwidth=6))
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 5.2)
    ax.set_title("Change of variables — push a uniform through y = u² and density warps")
    ax.set_xlabel("y")
    ax.set_ylabel("density")
    ax.legend(fontsize=8)


def branching_extinction(ax, th):
    lam = 1.5

    def G(s):
        return np.exp(lam * (s - 1.0))

    # extinction probability: smallest fixed point of G on [0, 1]
    q = 0.0
    for _ in range(200):
        q = float(G(q))
    s = np.linspace(0, 1, 300)
    ax.plot(s, G(s), color=th["blue"], lw=2.2, label="G(s) = exp(1.5(s − 1))")
    ax.plot(s, s, color=th["muted"], ls="--", lw=1.4, label="diagonal y = s")
    # cobweb staircase from s = 0
    x_cur, y_cur = 0.0, 0.0
    for _ in range(7):
        y_next = float(G(x_cur))
        ax.plot([x_cur, x_cur], [y_cur, y_next], color=th["gold"], lw=1.4)
        ax.plot([x_cur, y_next], [y_next, y_next], color=th["gold"], lw=1.4)
        x_cur, y_cur = y_next, y_next
    ax.plot([0], [float(G(0))], "o", color=th["gold"], ms=5)
    ax.plot([q], [q], "o", color=th["red"], ms=8, zorder=5,
            label=f"extinction prob q = {q:.4f}")
    ax.annotate("iterate qₙ₊₁ = G(qₙ) from 0 —\nthe staircase climbs to the fixed point",
                xy=(q * 0.75, float(G(q * 0.75))), xytext=(0.06, 0.72),
                color=th["heading"], fontsize=8.5,
                arrowprops=dict(color=th["muted"], width=1, headwidth=6))
    ax.text(0.62, 0.13, "mean offspring 1.5 > 1 (supercritical):\nq < 1 — survival is possible.\n"
                        "Mean ≤ 1 (subcritical): q = 1, extinction is certain.",
            color=th["heading"], fontsize=8)
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.set_aspect("equal")
    ax.set_title("Branching process — extinction is the smallest fixed point of the PGF")
    ax.set_xlabel("s")
    ax.set_ylabel("G(s)")
    ax.legend(fontsize=8, loc="upper left")


def meeting_problem(ax, th):
    x = np.linspace(0, 1, 400)
    lo = np.maximum(0.0, x - 1 / 6)
    hi = np.minimum(1.0, x + 1 / 6)
    ax.fill_between(x, 0, lo, color=th["blue"], alpha=.12)
    ax.fill_between(x, hi, 1, color=th["blue"], alpha=.12)
    ax.fill_between(x, lo, hi, color=th["green"], alpha=.55,
                    label="|x − y| ≤ 1/6 — they meet")
    ax.plot(x, x, color=th["muted"], ls=":", lw=1)
    ax.plot(x, np.clip(x + 1 / 6, 0, 1), color=th["green"], lw=1.4)
    ax.plot(x, np.clip(x - 1 / 6, 0, 1), color=th["green"], lw=1.4)
    ax.annotate("P(meet) = 11/36 ≈ 0.306", xy=(0.5, 0.5), xytext=(0.6, 0.22),
                color=th["heading"], fontsize=10,
                bbox=dict(boxstyle="round,pad=0.4", facecolor=th["card"],
                          edgecolor=th["border"]),
                arrowprops=dict(color=th["muted"], width=1, headwidth=6))
    ax.text(0.13, 0.82, "arrive too far apart —\nno meeting", color=th["muted"],
            fontsize=8.5, ha="center")
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.set_aspect("equal")
    ax.set_title("The meeting problem — each waits 10 min of an hour")
    ax.set_xlabel("arrival x (fraction of the hour)")
    ax.set_ylabel("arrival y (fraction of the hour)")
    ax.legend(fontsize=8, loc="upper left")


def bertrand_chords(ax, th):
    rng = np.random.default_rng(11)
    n = 200_000
    crit = math.sqrt(3)
    # (1) two uniform endpoints on the circle
    dtheta = np.abs(rng.uniform(0, 2 * np.pi, n) - rng.uniform(0, 2 * np.pi, n))
    dtheta = np.minimum(dtheta, 2 * np.pi - dtheta)
    p1 = float(np.mean(2 * np.sin(dtheta / 2) > crit))
    # (2) uniform midpoint distance along a random radius
    d = rng.uniform(0, 1, n)
    p2 = float(np.mean(2 * np.sqrt(1 - d ** 2) > crit))
    # (3) uniform midpoint in the disk
    r = np.sqrt(rng.uniform(0, 1, n))
    p3 = float(np.mean(2 * np.sqrt(1 - r ** 2) > crit))
    labels = ("random\nendpoints", "random radius\nmidpoint", "random midpoint\nin disk")
    sims = (p1, p2, p3)
    theory = (1 / 3, 1 / 2, 1 / 4)
    xpos = np.arange(3)
    ax.bar(xpos, sims, color=(th["blue"], th["green"], th["gold"]), alpha=.8,
           width=0.5, label="simulated (200,000 chords each)")
    for x0, t in zip(xpos, theory):
        ax.plot([x0 - 0.33, x0 + 0.33], [t, t], color=th["red"], lw=2,
                label="theory 1/3, 1/2, 1/4" if x0 == 0 else None)
    for x0, v in zip(xpos, sims):
        ax.text(x0, v + 0.015, f"{v:.3f}", ha="center", color=th["heading"], fontsize=10)
    ax.set_xticks(xpos)
    ax.set_xticklabels(labels, fontsize=8.5)
    ax.set_ylim(0, 0.62)
    ax.set_title("Bertrand's paradox — P(chord > √3) depends on what \"random\" means")
    ax.set_ylabel("P(chord length > √3)")
    ax.legend(fontsize=8, loc="upper left")


def occupancy_max_load(ax, th):
    rng = np.random.default_rng(11)
    n = 1000
    ratios = np.linspace(0.2, 4.0, 20)
    sim = []
    for rho in ratios:
        m = int(round(rho * n))
        counts = np.bincount(rng.integers(0, n, m), minlength=n)
        sim.append(float(np.mean(counts == 0)))
    grid = np.linspace(0.01, 4.0, 300)
    ax.plot(grid, np.exp(-grid), color=th["green"], lw=2.2, label="theory e^(−m/n)")
    ax.plot(ratios, sim, "o", color=th["blue"], ms=6, zorder=5,
            label="simulated, n = 1000 bins")
    ax.axvline(1.0, color=th["muted"], ls="--", lw=1.3)
    ax.annotate("37% empty at m = n —\nballs pile up rather than spread out",
                xy=(1.0, math.exp(-1)), xytext=(1.6, 0.55), color=th["heading"],
                fontsize=9, arrowprops=dict(color=th["muted"], width=1, headwidth=6))
    ax.set_xlim(0, 4.1)
    ax.set_ylim(0, 1.0)
    ax.set_title("Occupancy — throw m balls into n bins and e^(−m/n) stay empty")
    ax.set_xlabel("load ratio m/n")
    ax.set_ylabel("fraction of empty bins")
    ax.legend(fontsize=8)


def st_petersburg(ax, th):
    n = 1_000_000
    idx = np.arange(1, n + 1)
    colors = (th["blue"], th["green"], th["gold"], th["red"])
    for seed, c in zip(range(4), colors):
        rng = np.random.default_rng(300 + seed)
        flips = rng.geometric(0.5, n)          # flips until (and including) first head
        payout = np.exp2(flips.astype(float))  # payout 2^flips
        ax.plot(idx, np.cumsum(payout) / idx, color=c, lw=1.1, alpha=.8,
                label="running mean payout" if seed == 0 else None)
    grid = np.geomspace(10, n, 200)
    ax.plot(grid, np.log2(grid), color=th["muted"], ls="--", lw=1.5,
            label="log₂(n) guide — the mean drifts up forever")
    ax.set_xscale("log")
    ax.set_xlim(10, n)
    _plain_log_ticks(ax, "x")
    ax.set_ylim(0, 45)
    ax.set_title("St. Petersburg — infinite expectation: the sample mean never settles")
    ax.set_xlabel("number of plays n (log)")
    ax.set_ylabel("running mean payout")
    ax.legend(fontsize=8, loc="upper left")


def ruin_curves(ax, th):
    N = 100
    k = np.arange(0, N + 1)
    colors = (th["blue"], th["green"], th["gold"], th["red"])
    for p, c in zip((0.50, 0.49, 0.48, 0.45), colors):
        if p == 0.5:
            ruin = 1 - k / N
        else:
            r = (1 - p) / p
            ruin = 1 - (1 - r ** k.astype(float)) / (1 - r ** N)
        ax.plot(k, ruin, color=c, lw=2, label=f"p = {p:.2f}")
    ax.annotate("p = 0.45: ruin is near-certain\nfrom any realistic bankroll",
                xy=(60, 0.985), xytext=(52, 0.62), color=th["heading"], fontsize=9,
                arrowprops=dict(color=th["muted"], width=1, headwidth=6))
    ax.set_xlim(0, N)
    ax.set_ylim(0, 1.04)
    ax.set_title("Gambler's ruin, target N = 100 — ruin is exponentially sensitive to edge")
    ax.set_xlabel("starting bankroll k")
    ax.set_ylabel("P(ruin before reaching N)")
    ax.legend(fontsize=8, loc="lower left")


FIGS = {
    # Part I additions
    "freq_convergence": freq_convergence,
    "linearity_indicators": linearity_indicators,
    "cond_exp_regression": cond_exp_regression,
    "exchangeable_positions": exchangeable_positions,
    "change_of_variables": change_of_variables,
    # Part II intuition chapters
    "branching_extinction": branching_extinction,
    "meeting_problem": meeting_problem,
    "bertrand_chords": bertrand_chords,
    "occupancy_max_load": occupancy_max_load,
    "st_petersburg": st_petersburg,
    "ruin_curves": ruin_curves,
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    plt = viz._plt()
    for name, draw in FIGS.items():
        for theme in THEMES:
            th = viz.THEMES[theme]
            fig, ax = plt.subplots(figsize=(7.2, 3.9))
            draw(ax, th)
            viz._style(fig, ax, th)
            viz.save_png(fig, OUT / f"{name}.{theme}.png", dpi=DPI)
        print(f"  {name}", flush=True)
    print(f"[probstats figs C] wrote {len(FIGS) * 2} PNGs to {OUT}")


if __name__ == "__main__":
    main()
