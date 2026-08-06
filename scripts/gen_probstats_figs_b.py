"""Teaching figures for the Probability & Statistics series — Parts II, III and V.

Writes public/charts/ps/<name>.{light,dark}.png. Embedded in chapter pages via
<ChartFigure name="ps/<name>" ... />. Run:
    ~/Documents/edgekit/.venv/bin/python scripts/gen_probstats_figs_b.py
"""
from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from edgekit import viz

OUT = Path(__file__).resolve().parent.parent / "public" / "charts" / "ps"
DPI = 200
THEMES = ("light", "dark")

_erf_vec = np.vectorize(math.erf)


def _Phi(x):
    """Standard normal CDF, vectorized."""
    return 0.5 * (1.0 + _erf_vec(np.asarray(x, dtype=float) / math.sqrt(2)))


def _norm_pdf(x):
    return np.exp(-np.asarray(x, float) ** 2 / 2) / np.sqrt(2 * np.pi)


def _beta_pdf(p, a, b):
    from math import lgamma
    log_pdf = ((a - 1) * np.log(p) + (b - 1) * np.log(1 - p)
               - (lgamma(a) + lgamma(b) - lgamma(a + b)))
    return np.exp(log_pdf)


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
# Part II — core theorems


def chebyshev_bounds(ax, th):
    k = np.linspace(1, 5, 300)
    actual = 2 * (1 - _Phi(k))
    ax.semilogy(k, np.minimum(1 / k ** 2, 1), color=th["red"], lw=2,
                label="Chebyshev 1/k²")
    ax.semilogy(k, np.exp(-k ** 2 / 2), color=th["gold"], lw=2,
                label="sub-Gaussian exp(−k²/2)")
    ax.semilogy(k, actual, color=th["blue"], lw=2.4, label="true P(|Z| > k), Z ~ N(0,1)")
    _plain_log_ticks(ax, "y")
    ax.set_title("Tail bounds vs truth — Chebyshev is loose, the Chernoff-style bound tracks")
    ax.set_xlabel("k (standard deviations)")
    ax.set_ylabel("two-sided tail probability (log)")
    ax.legend(fontsize=8)


def jensen(ax, th):
    x = np.linspace(-1.6, 1.8, 300)
    f = np.exp(x)
    a, b = -1.2, 1.4  # X takes a or b with prob 1/2
    mu = 0.5 * (a + b)
    f_mu = math.exp(mu)
    ef = 0.5 * (math.exp(a) + math.exp(b))
    xs = np.linspace(a, b, 120)
    chord = math.exp(a) + (xs - a) * (math.exp(b) - math.exp(a)) / (b - a)
    ax.plot(x, f, color=th["blue"], lw=2, label="convex f(x) = eˣ")
    ax.plot(xs, chord, color=th["gold"], lw=2, label="chord — mixtures of f(a), f(b)")
    ax.fill_between(xs, np.exp(xs), chord, color=th["gold"], alpha=.15)
    ax.plot([a, b], [math.exp(a), math.exp(b)], "o", color=th["gold"], ms=6)
    ax.plot([mu, mu], [f_mu, ef], color=th["red"], lw=2)
    ax.plot([mu], [f_mu], "o", color=th["blue"], ms=7, zorder=5)
    ax.plot([mu], [ef], "o", color=th["red"], ms=7, zorder=5)
    ax.axvline(mu, color=th["muted"], ls=":", lw=1)
    ax.annotate("E[f(X)]", xy=(mu, ef), xytext=(mu - 0.85, ef + 0.35),
                color=th["red"], fontsize=9)
    ax.annotate("f(E[X])", xy=(mu, f_mu), xytext=(mu + 0.15, f_mu - 0.55),
                color=th["blue"], fontsize=9)
    ax.annotate("Jensen gap", xy=(mu + 0.02, (f_mu + ef) / 2),
                xytext=(mu + 0.5, (f_mu + ef) / 2 + 0.3), color=th["red"], fontsize=9,
                arrowprops=dict(color=th["red"], width=1, headwidth=6))
    ax.text(mu, -0.42, "E[X]", color=th["muted"], fontsize=9, ha="center")
    ax.set_ylim(-0.6, 5.2)
    ax.set_title("Jensen's inequality — for convex f, E[f(X)] ≥ f(E[X])")
    ax.legend(fontsize=8, loc="upper left")


def clt_convergence(ax, th):
    rng = np.random.default_rng(11)
    sims = 40000
    for n, c in zip((2, 10, 50), (th["gold"], th["blue"], th["green"])):
        means = rng.exponential(1.0, (sims, n)).mean(axis=1)
        z = (means - 1.0) * math.sqrt(n)  # standardized: sd of exp(1) is 1
        ax.hist(z, bins=70, range=(-3.5, 4.5), density=True, histtype="stepfilled",
                color=c, alpha=.35, edgecolor=c, lw=1.2, label=f"n = {n}")
    x = np.linspace(-3.5, 4.5, 300)
    ax.plot(x, _norm_pdf(x), color=th["red"], lw=2.2, label="N(0,1)")
    ax.set_title("CLT in action — standardized means of a skewed exp(1) go Gaussian")
    ax.set_xlabel("√n (X̄ − μ) / σ")
    ax.legend(fontsize=8)


def fat_tail_clt_fail(ax, th):
    n = 100000
    idx = np.arange(1, n + 1)
    for seed, c in zip((7, 8), (th["blue"], th["green"])):
        rng = np.random.default_rng(seed)
        ax.plot(idx, np.cumsum(rng.standard_normal(n)) / idx, color=c, lw=1,
                alpha=.85, label="normal draws" if seed == 7 else None)
    for seed, c in zip((7, 8), (th["red"], th["gold"])):
        rng = np.random.default_rng(seed + 100)
        ax.plot(idx, np.cumsum(rng.standard_t(2, n)) / idx, color=c, lw=1,
                alpha=.9, label="t(2) draws" if seed == 7 else None)
    ax.axhline(0, color=th["muted"], lw=.8)
    ax.set_xscale("log")
    _plain_log_ticks(ax, "x")
    ax.set_ylim(-0.6, 0.6)
    ax.set_title("Infinite variance breaks the CLT — t(2) sample means keep lurching")
    ax.set_xlabel("sample size (log)")
    ax.set_ylabel("running sample mean")
    ax.legend(fontsize=8)


def order_stats(ax, th):
    p = np.linspace(1e-4, 1 - 1e-4, 500)
    for (a, b, lab), c in zip(((1, 5, "min  X₍₁₎ ~ Beta(1,5)"),
                               (3, 3, "median  X₍₃₎ ~ Beta(3,3)"),
                               (5, 1, "max  X₍₅₎ ~ Beta(5,1)")),
                              (th["blue"], th["gold"], th["green"])):
        ax.plot(p, _beta_pdf(p, a, b), color=c, lw=2, label=lab)
        ax.fill_between(p, _beta_pdf(p, a, b), color=c, alpha=.12)
    ax.set_title("Order statistics of 5 uniforms — the k-th is Beta(k, n+1−k)")
    ax.set_xlabel("value")
    ax.set_ylabel("density")
    ax.legend(fontsize=8)


def expected_max(ax, th):
    rng = np.random.default_rng(11)
    ns = np.unique(np.geomspace(2, 10000, 18).astype(int))
    sims = []
    for n in ns:
        reps = int(min(4000, max(300, 2e6 // n)))
        sims.append(float(rng.standard_normal((reps, int(n))).max(axis=1).mean()))
    grid = np.geomspace(2, 10000, 200)
    ax.semilogx(grid, np.sqrt(2 * np.log(grid)), color=th["green"], ls="--", lw=2,
                label="√(2 ln n)")
    ax.semilogx(ns, sims, "o", color=th["blue"], ms=5, label="simulated E[max of n N(0,1)]")
    _plain_log_ticks(ax, "x")
    ax.set_title("Expected maximum of n normals grows like √(2 ln n) — painfully slowly")
    ax.set_xlabel("n (log)")
    ax.set_ylabel("E[max]")
    ax.legend(fontsize=8)


def gamblers_ruin(ax, th):
    n_target = 100
    i = np.arange(0, n_target + 1)
    ruin_fair = 1 - i / n_target
    r = 0.51 / 0.49  # q/p for p = 0.49
    ruin_biased = (r ** n_target - r ** i.astype(float)) / (r ** n_target - 1)
    ax.plot(i, ruin_fair, color=th["blue"], lw=2, label="fair coin p = 0.50: 1 − i/N")
    ax.plot(i, ruin_biased, color=th["red"], lw=2,
            label="p = 0.49: ((q/p)ᴺ − (q/p)ⁱ)/((q/p)ᴺ − 1)")
    k = 50
    ax.plot([k, k], [ruin_fair[k], ruin_biased[k]], color=th["muted"], ls=":", lw=1.2)
    ax.annotate(f"start at 50: ruin {ruin_fair[k]:.0%} fair → {ruin_biased[k]:.0%} at p = 0.49",
                xy=(k, ruin_biased[k]), xytext=(18, 0.62), color=th["heading"], fontsize=8.5,
                arrowprops=dict(color=th["muted"], width=1, headwidth=6))
    ax.set_title("Gambler's ruin, target N = 100 — a 1% house edge is fatal")
    ax.set_xlabel("starting bankroll i")
    ax.set_ylabel("P(ruin before reaching N)")
    ax.legend(fontsize=8)


# ---------------------------------------------------------------------------
# Part III — stochastic processes


def markov_convergence(ax, th):
    p_mat = np.array([[0.80, 0.15, 0.05],
                      [0.10, 0.70, 0.20],
                      [0.05, 0.30, 0.65]])
    vals, vecs = np.linalg.eig(p_mat.T)
    pi = np.real(vecs[:, np.argmin(np.abs(vals - 1))])
    pi = pi / pi.sum()
    steps = 25
    dist = np.zeros((steps + 1, 3))
    dist[0] = (1.0, 0.0, 0.0)
    for t in range(steps):
        dist[t + 1] = dist[t] @ p_mat
    t_axis = np.arange(steps + 1)
    for j, (c, lab) in enumerate(zip((th["blue"], th["green"], th["gold"]),
                                     ("state A", "state B", "state C"))):
        ax.plot(t_axis, dist[:, j], color=c, lw=2, marker="o", ms=3,
                label=f"{lab} (π = {pi[j]:.2f})")
        ax.axhline(pi[j], color=c, ls="--", lw=1, alpha=.7)
    ax.set_title("Markov chain mixing — the distribution forgets its start, → π")
    ax.set_xlabel("step")
    ax.set_ylabel("P(in state at step t), started in A")
    ax.legend(fontsize=8)


def hitting_times(ax, th):
    rng = np.random.default_rng(11)
    patterns = (("HH", (1, 1), 6), ("HT", (1, 0), 4), ("TT", (0, 0), 6), ("TH", (0, 1), 4))
    sims = 4000
    flips = rng.integers(0, 2, (sims, 256))
    sim_means = []
    for _, (p0, p1), _ in patterns:
        m = (flips[:, :-1] == p0) & (flips[:, 1:] == p1)
        has = m.any(axis=1)
        first = m.argmax(axis=1)
        sim_means.append(float((first[has] + 2).mean()))
    labels = [p[0] for p in patterns]
    theory = [p[2] for p in patterns]
    ax.bar(labels, theory, color=th["blue"], alpha=.75, width=0.55,
           label="first-step analysis")
    ax.plot(labels, sim_means, "o", color=th["red"], ms=9, zorder=5,
            label="simulation (4000 runs)")
    for i, v in enumerate(theory):
        ax.text(i, v + 0.15, f"{v}", ha="center", color=th["heading"], fontsize=10)
    ax.set_ylim(0, 7.4)
    ax.set_title("Expected flips to first see a pattern — HH takes 6, HT only 4")
    ax.set_ylabel("E[flips]")
    ax.legend(fontsize=8)


def poisson_process(ax, th):
    rng = np.random.default_rng(11)
    lam, horizon = 1.2, 12.0
    arrivals = np.cumsum(rng.exponential(1 / lam, 40))
    arrivals = arrivals[arrivals < horizon]
    n_arr = len(arrivals)
    t_step = np.concatenate([[0.0], arrivals, [horizon]])
    n_step = np.concatenate([[0], np.arange(1, n_arr + 1), [n_arr]])
    ax.step(t_step, n_step, where="post", color=th["blue"], lw=2, label="N(t) — events so far")
    grid = np.linspace(0, horizon, 50)
    ax.plot(grid, lam * grid, color=th["green"], ls="--", lw=1.6, label="E[N(t)] = λt")
    ax.plot(arrivals, np.full(n_arr, -0.55), "|", color=th["red"], ms=14, mew=2,
            label="event times")
    ax.axhline(0, color=th["muted"], lw=.8)
    ax.set_ylim(-1.2, max(n_arr, lam * horizon) + 1)
    ax.set_title("A Poisson process (λ = 1.2) — exponential gaps, staircase count N(t)")
    ax.set_xlabel("time t")
    ax.set_ylabel("N(t)")
    ax.legend(fontsize=8)


def exponential_memoryless(ax, th):
    t = np.linspace(0, 4, 300)
    s, k = 1.5, 1.8
    ax.plot(t, np.exp(-t), color=th["blue"], lw=2.6, label="exponential: P(T > t)")
    ax.plot(t[::12], np.exp(-t[::12]), "o", color=th["gold"], ms=4.5,
            label="exponential: P(T > s+t | T > s), s = 1.5 — identical")
    ax.plot(t, np.exp(-t ** k), color=th["red"], lw=2, label="Weibull(k = 1.8): P(T > t)")
    ax.plot(t, np.exp(-((s + t) ** k - s ** k)), color=th["red"], ls="--", lw=2,
            label="Weibull: P(T > s+t | T > s) — ages")
    ax.set_title("Memorylessness — only the exponential forgets how long you've waited")
    ax.set_xlabel("additional wait t")
    ax.set_ylabel("survival probability")
    ax.legend(fontsize=7.5)


def reflection_principle(ax, th):
    rng = np.random.default_rng(29)
    n, a = 240, 8
    steps = rng.choice([1.0, -1.0], n)
    path = np.concatenate([[0.0], np.cumsum(steps)])
    hit = np.nonzero(path >= a)[0]
    tau = int(hit[0])
    reflected = path.copy()
    reflected[tau:] = 2 * a - path[tau:]
    t_axis = np.arange(n + 1)
    ax.plot(t_axis, path, color=th["blue"], lw=1.6, label="original path")
    ax.plot(t_axis[tau:], reflected[tau:], color=th["red"], lw=1.6, ls="--",
            label="reflection after first hit")
    ax.axhline(a, color=th["muted"], ls="--", lw=1.2)
    ax.text(2, a + 0.4, f"level a = {a}", color=th["muted"], fontsize=9)
    ax.axvline(tau, color=th["gold"], ls=":", lw=1.2)
    ax.text(tau - 5, 18.2, f"first hit τ = {tau}", color=th["gold"], fontsize=9, ha="right")
    ax.plot([tau], [a], "o", color=th["gold"], ms=7, zorder=5)
    y_end = 2 * a - path[-1]
    ax.annotate("paths ending here…", xy=(n, path[-1]), xytext=(n - 95, path[-1] - 3.5),
                color=th["blue"], fontsize=8.5,
                arrowprops=dict(color=th["blue"], width=1, headwidth=6))
    ax.annotate("…pair 1–1 with paths ending here", xy=(n, y_end),
                xytext=(n - 130, y_end + 3.0), color=th["red"], fontsize=8.5,
                arrowprops=dict(color=th["red"], width=1, headwidth=6))
    ax.set_title("Reflection principle — flip the walk at its first hit of a")
    ax.set_xlabel("step")
    ax.set_ylabel("position")
    ax.legend(fontsize=8, loc="lower left")


def first_passage(ax, th):
    rng = np.random.default_rng(11)
    a, cap, block, trials = 10, 200000, 20000, 4000
    taus = np.empty(trials)
    for i in range(trials):
        t_off, pos = 0, 0.0
        tau = cap
        while t_off < cap:
            path = pos + np.cumsum(rng.choice([1.0, -1.0], block))
            hit = np.nonzero(path >= a)[0]
            if hit.size:
                tau = t_off + int(hit[0]) + 1
                break
            pos = path[-1]
            t_off += block
        taus[i] = tau
    capped = float(np.mean(taus >= cap))
    bins = np.geomspace(a, cap, 45)
    ax.hist(taus, bins=bins, color=th["blue"], alpha=.75)
    ax.axvline(float(np.median(taus)), color=th["gold"], lw=2,
               label=f"median ≈ {np.median(taus):.0f}")
    ax.set_xscale("log")
    _plain_log_ticks(ax, "x")
    ax.text(0.98, 0.80, f"P(τ > t) ~ t^(−1/2)  ⇒  E[τ] = ∞\n"
                        f"{capped:.1%} of walks still out after 200,000 steps",
            transform=ax.transAxes, ha="right", color=th["red"], fontsize=9)
    ax.set_title("First passage of a fair walk to +10 — typical is fast, the tail is forever")
    ax.set_xlabel("first-passage time τ (log)")
    ax.set_ylabel("count of 4000 walks")
    ax.legend(fontsize=8)


def coupon_collector(ax, th):
    rng = np.random.default_rng(11)
    ns = np.array([5, 10, 20, 50, 100, 200])
    sims = 300
    sim_means = []
    for n in ns:
        totals = []
        for _ in range(sims):
            seen = np.zeros(n, dtype=bool)
            count, draws = 0, 0
            while count < n:
                c = int(rng.integers(0, n))
                draws += 1
                if not seen[c]:
                    seen[c] = True
                    count += 1
            totals.append(draws)
        sim_means.append(float(np.mean(totals)))
    grid = np.arange(2, 221)
    h_n = np.cumsum(1.0 / np.arange(1, 221))[grid - 1]
    ax.plot(grid, grid * h_n, color=th["green"], lw=2, label="exact E = n·H(n)")
    ax.plot(grid, grid * np.log(grid), color=th["muted"], ls="--", lw=1.5,
            label="asymptote n·ln n")
    ax.plot(ns, sim_means, "o", color=th["red"], ms=6, zorder=5, label="simulation (300 runs)")
    ax.set_title("Coupon collector — expected draws to see all n coupons is n·H(n)")
    ax.set_xlabel("number of coupons n")
    ax.set_ylabel("expected draws")
    ax.legend(fontsize=8)


def prisoners_cycle(ax, th):
    rng = np.random.default_rng(11)
    ns = (10, 50, 100, 200)
    sims = 4000
    succ = []
    for n in ns:
        wins = 0
        for _ in range(sims):
            perm = rng.permutation(n)
            visited = np.zeros(n, dtype=bool)
            longest = 0
            for start in range(n):
                if visited[start]:
                    continue
                ln, j = 0, start
                while not visited[j]:
                    visited[j] = True
                    j = int(perm[j])
                    ln += 1
                longest = max(longest, ln)
            wins += longest <= n // 2
        succ.append(wins / sims)
    xpos = np.arange(len(ns))
    ax.bar(xpos, succ, color=th["blue"], alpha=.8, width=0.55,
           label="P(longest cycle ≤ n/2) — all prisoners survive")
    lim = 1 - math.log(2)
    ax.axhline(lim, color=th["red"], ls="--", lw=1.6, label=f"limit 1 − ln 2 ≈ {lim:.3f}")
    for x, v in zip(xpos, succ):
        ax.text(x, v + 0.008, f"{v:.3f}", ha="center", color=th["heading"], fontsize=9)
    ax.set_xticks(xpos)
    ax.set_xticklabels([f"n = {n}" for n in ns])
    ax.set_ylim(0, 0.45)
    ax.set_title("100 prisoners — the cycle strategy wins ≈ 30.7%, not 0.5¹⁰⁰")
    ax.set_ylabel("success probability")
    ax.legend(fontsize=8)


# ---------------------------------------------------------------------------
# Part V — statistics in practice


def bootstrap_dist(ax, th):
    rng = np.random.default_rng(11)
    n = 120
    true_medians = np.median(rng.lognormal(0, 0.6, (4000, n)), axis=1)
    sample = rng.lognormal(0, 0.6, n)
    idx = rng.integers(0, n, (4000, n))
    boot_medians = np.median(sample[idx], axis=1)
    bins = np.linspace(0.72, 1.36, 30)
    ax.hist(true_medians, bins=bins, density=True, color=th["blue"], alpha=.55,
            label="true sampling dist (4000 fresh samples)")
    ax.hist(boot_medians, bins=bins, density=True, color=th["red"], alpha=.5,
            label="bootstrap dist (resampling ONE sample)")
    ax.axvline(1.0, color=th["green"], ls="--", lw=1.5, label="population median = 1")
    ax.set_title("The bootstrap works — one sample mimics the true sampling distribution")
    ax.set_xlabel("median of a sample of n = 120")
    ax.set_ylabel("density")
    ax.legend(fontsize=8)


def block_bootstrap(ax, th):
    rng = np.random.default_rng(11)
    n, rho = 400, 0.7
    sd_x = 1 / math.sqrt(1 - rho ** 2)

    def ar1(rows):
        x = np.empty((rows, n))
        x[:, 0] = rng.normal(0, sd_x, rows)
        for t in range(1, n):
            x[:, t] = rho * x[:, t - 1] + rng.standard_normal(rows)
        return x

    true_se = float(ar1(4000).mean(axis=1).std(ddof=1))
    series = ar1(1)[0]
    idx = rng.integers(0, n, (3000, n))
    iid_se = float(series[idx].mean(axis=1).std(ddof=1))
    block_len = 25
    starts = rng.integers(0, n, (3000, n // block_len))
    pos = (starts[:, :, None] + np.arange(block_len)) % n
    blk_se = float(series[pos].reshape(3000, -1).mean(axis=1).std(ddof=1))
    bars = ("iid bootstrap", "block bootstrap\n(length 25)")
    vals = (iid_se, blk_se)
    ax.bar(bars, vals, color=(th["red"], th["green"]), alpha=.8, width=0.45)
    ax.axhline(true_se, color=th["gold"], ls="--", lw=2,
               label=f"true se of the mean = {true_se:.3f}")
    for i, v in enumerate(vals):
        ax.text(i, v + 0.004, f"{v:.3f}", ha="center", color=th["heading"], fontsize=10)
    ax.set_ylim(0, true_se * 1.35)
    ax.set_title("AR(1), ρ = 0.7 — iid resampling shreds the dependence and understates risk")
    ax.set_ylabel("estimated se of the sample mean")
    ax.legend(fontsize=8)


def spurious_regression(ax, th):
    rng = np.random.default_rng(11)
    pairs, length = 1000, 250
    x = np.cumsum(rng.standard_normal((pairs, length)), axis=1)
    y = np.cumsum(rng.standard_normal((pairs, length)), axis=1)
    xc = x - x.mean(axis=1, keepdims=True)
    yc = y - y.mean(axis=1, keepdims=True)
    r2 = (xc * yc).sum(axis=1) ** 2 / ((xc ** 2).sum(axis=1) * (yc ** 2).sum(axis=1))
    ax.hist(r2, bins=50, color=th["blue"], alpha=.8)
    med = float(np.median(r2))
    ax.axvline(med, color=th["red"], lw=2, label=f"median R² = {med:.2f}")
    ax.text(0.97, 0.72, "every pair is two INDEPENDENT\nrandom walks — R² should be ≈ 0",
            transform=ax.transAxes, ha="right", color=th["heading"], fontsize=9)
    ax.set_title("Spurious regression — trending series make R² lie")
    ax.set_xlabel("R² of y on x (1000 independent pairs)")
    ax.set_ylabel("count")
    ax.legend(fontsize=8)


def inverse_transform(ax, th):
    x = np.linspace(0, 5, 300)
    ax.plot(x, 1 - np.exp(-x), color=th["blue"], lw=2.4, label="F(x) = 1 − e⁻ˣ")
    u_draws = np.array([0.15, 0.30, 0.45, 0.60, 0.75, 0.92])  # evenly spaced uniforms
    x_draws = -np.log(1 - u_draws)
    for u, xd in zip(u_draws, x_draws):
        ax.annotate("", xy=(xd, u), xytext=(0, u),
                    arrowprops=dict(color=th["gold"], width=0.6, headwidth=5, alpha=.8))
        ax.annotate("", xy=(xd, 0.012), xytext=(xd, u),
                    arrowprops=dict(color=th["gold"], width=0.6, headwidth=5, alpha=.8))
    ax.plot(np.zeros_like(u_draws), u_draws, "o", color=th["green"], ms=6,
            label="U ~ Uniform(0,1) on the y-axis", zorder=5)
    ax.plot(x_draws, np.zeros_like(x_draws), "|", color=th["red"], ms=14, mew=2.5,
            label="X = F⁻¹(U) = −ln(1−U) — exponential", zorder=5)
    ax.set_xlim(-0.15, 5)
    ax.set_ylim(-0.06, 1.05)
    ax.set_title("Inverse transform — uniform heights map through F⁻¹ to exponential draws")
    ax.set_xlabel("x")
    ax.set_ylabel("u = F(x)")
    ax.legend(fontsize=8, loc="lower right")


def importance_sampling(ax, th):
    rng = np.random.default_rng(11)
    n = 200000
    idx = np.arange(1, n + 1)
    true_p = float(1 - _Phi(4.0))
    z = rng.standard_normal(n)
    naive = np.cumsum(z > 4.0) / idx
    x = rng.normal(4.0, 1.0, n)  # proposal shifted into the tail
    w = np.where(x > 4.0, np.exp(8.0 - 4.0 * x), 0.0)  # φ(x)/q(x) on {x > 4}
    is_est = np.cumsum(w) / idx
    scale = 1e5
    ax.semilogx(idx, naive * scale, color=th["red"], lw=1.4,
                label="naive MC — zero, then jumps at rare hits")
    ax.semilogx(idx, is_est * scale, color=th["blue"], lw=1.8,
                label="importance sampling, proposal N(4,1)")
    ax.axhline(true_p * scale, color=th["green"], ls="--", lw=1.6,
               label=f"true P(Z > 4) = {true_p:.2e}")
    _plain_log_ticks(ax, "x")
    ax.set_ylim(0, 9)
    ax.set_title("Estimating P(Z > 4) — importance sampling converges, naive MC can't")
    ax.set_xlabel("samples n (log)")
    ax.set_ylabel("running estimate (×10⁻⁵)")
    ax.legend(fontsize=8)


FIGS = {
    # Part II
    "chebyshev_bounds": chebyshev_bounds,
    "jensen": jensen,
    "clt_convergence": clt_convergence,
    "fat_tail_clt_fail": fat_tail_clt_fail,
    "order_stats": order_stats,
    "expected_max": expected_max,
    "gamblers_ruin": gamblers_ruin,
    # Part III
    "markov_convergence": markov_convergence,
    "hitting_times": hitting_times,
    "poisson_process": poisson_process,
    "exponential_memoryless": exponential_memoryless,
    "reflection_principle": reflection_principle,
    "first_passage": first_passage,
    "coupon_collector": coupon_collector,
    "prisoners_cycle": prisoners_cycle,
    # Part V
    "bootstrap_dist": bootstrap_dist,
    "block_bootstrap": block_bootstrap,
    "spurious_regression": spurious_regression,
    "inverse_transform": inverse_transform,
    "importance_sampling": importance_sampling,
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
    print(f"[probstats figs B] wrote {len(FIGS) * 2} PNGs to {OUT}")


if __name__ == "__main__":
    main()
