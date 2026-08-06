"""Teaching figures for the Probability & Statistics series (Parts I + IV).

Writes public/charts/ps/<name>.{light,dark}.png. Embedded in probstats pages via
<ChartFigure name="ps/<name>" ... />. Run:
    ~/Documents/edgekit/.venv/bin/python scripts/gen_probstats_figs_a.py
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


# ---------------------------------------------------------------------------
# Part I — probability foundations


def pascals_triangle(ax, th):
    n_max = 8
    vmax = math.log(70.0)  # C(8,4) is the largest cell
    for n in range(n_max + 1):
        for k in range(n + 1):
            v = math.comb(n, k)
            x, y = k - n / 2.0, -n
            hot = n == 8 and k in (3, 5)
            face = th["red"] if hot else th["blue"]
            alpha = 0.9 if hot else 0.12 + 0.5 * math.log(v) / vmax
            ax.text(x, y, str(v), ha="center", va="center", fontsize=8.5,
                    color="#ffffff" if hot else th["text"],
                    bbox=dict(boxstyle="round,pad=0.28", facecolor=face,
                              edgecolor=th["border"], alpha=alpha, linewidth=0.6))
    ax.annotate("C(8,3) = C(8,5) = 56 — symmetry: C(n,k) = C(n,n−k)",
                xy=(0, -8.75), ha="center", color=th["heading"], fontsize=9)
    ax.set_xlim(-5.2, 5.2)
    ax.set_ylim(-9.4, 0.7)
    ax.set_xticks([])
    ax.set_yticks([])
    ax.set_title("Pascal's triangle — each entry C(n,k) is the sum of the two above")


def birthday_paradox(ax, th):
    ns = np.arange(1, 61)
    exact = 1 - np.cumprod(1 - (ns - 1) / 365.0)
    approx = 1 - np.exp(-ns * (ns - 1) / 730.0)
    ax.plot(ns, exact, color=th["blue"], lw=2, label="exact  1 − ∏(1 − i/365)")
    ax.plot(ns, approx, color=th["red"], ls="--", lw=1.6,
            label="approx  1 − e^(−n(n−1)/730)")
    ax.axhline(0.5, color=th["muted"], ls=":", lw=1.2)
    ax.axvline(23, color=th["green"], ls="--", lw=1.4)
    p23 = float(exact[22])
    ax.annotate(f"n = 23 → P = {p23:.1%}", xy=(23, p23), xytext=(31, 0.36),
                color=th["heading"], fontsize=9,
                arrowprops=dict(color=th["muted"], width=1, headwidth=6))
    ax.set_ylim(0, 1.02)
    ax.set_title("Birthday paradox — a shared birthday is 50/50 by just 23 people")
    ax.set_xlabel("group size n")
    ax.set_ylabel("P(some shared birthday)")
    ax.legend(fontsize=8, loc="lower right")


def monty_hall(ax, th):
    rng = np.random.default_rng(11)
    n = 100_000
    car = rng.integers(0, 3, n)
    pick = rng.integers(0, 3, n)
    stick = float(np.mean(pick == car))
    switch = float(np.mean(pick != car))  # switching wins iff first pick was wrong
    bars = ax.bar(["stick", "switch"], [stick, switch],
                  color=[th["red"], th["green"]], alpha=.85, width=0.5)
    for b, v in zip(bars, (stick, switch)):
        ax.text(b.get_x() + b.get_width() / 2, v + 0.02, f"{v:.3f}",
                ha="center", color=th["heading"], fontsize=10)
    ax.axhline(1 / 3, color=th["muted"], ls="--", lw=1.2, label="1/3")
    ax.axhline(2 / 3, color=th["muted"], ls=":", lw=1.2, label="2/3")
    ax.set_ylim(0, 0.85)
    ax.set_title("Monty Hall — 100,000 simulated games: switching doubles your wins")
    ax.set_ylabel("win probability")
    ax.legend(fontsize=8, loc="upper left")


def base_rate(ax, th):
    # 10,000 people, 1% prevalence, 99% sensitivity, 95% specificity
    tp, fp = 99, 495  # 0.99·100 diseased, 0.05·9900 healthy
    bars = ax.bar(["true positives\n(sick, test +)", "false positives\n(healthy, test +)"],
                  [tp, fp], color=[th["green"], th["red"]], alpha=.85, width=0.5)
    for b, v in zip(bars, (tp, fp)):
        ax.text(b.get_x() + b.get_width() / 2, v + 12, str(v),
                ha="center", color=th["heading"], fontsize=10)
    post = tp / (tp + fp)
    ax.annotate(f"P(disease | positive) = 99/594 ≈ {post:.0%}",
                xy=(0.5, 340), ha="center", color=th["heading"], fontsize=10,
                bbox=dict(boxstyle="round,pad=0.4", facecolor=th["card"],
                          edgecolor=th["border"]))
    ax.set_ylim(0, 620)
    ax.set_title("Base-rate fallacy — a 99%-sensitive test, 1% prevalence, 10,000 people")
    ax.set_ylabel("people per 10,000")


def pdf_cdf(ax, th):
    x = np.linspace(-4, 4, 500)
    a, b = -0.5, 1.2
    pdf = _norm_pdf(x)
    cdf = _Phi(x)
    ax.plot(x, pdf, color=th["blue"], lw=2, label="pdf f(x)")
    band = (x >= a) & (x <= b)
    prob = float(_Phi(b) - _Phi(a))
    ax.fill_between(x[band], pdf[band], color=th["green"], alpha=.35,
                    label=f"P({a} < X < {b}) = {prob:.3f}")
    ax2 = ax.twinx()
    ax2.plot(x, cdf, color=th["gold"], lw=2, label="cdf F(x)")
    fa, fb = float(_Phi(a)), float(_Phi(b))
    ax2.plot([a, b], [fa, fb], "o", color=th["gold"], ms=5)
    ax2.plot([b, b], [fa, fb], color=th["red"], lw=2.4, solid_capstyle="butt")
    ax2.plot([a, b], [fa, fa], color=th["muted"], ls=":", lw=1)
    ax2.annotate(f"F(b) − F(a)\n= {prob:.3f}", xy=(b, (fa + fb) / 2),
                 xytext=(2.0, 0.42), color=th["heading"], fontsize=8.5,
                 arrowprops=dict(color=th["muted"], width=1, headwidth=6))
    ax2.set_ylim(-0.02, 1.05)
    ax2.tick_params(colors=th["muted"], labelsize=8)
    ax.set_title("pdf vs cdf — the shaded area equals the cdf increment F(b) − F(a)")
    ax.set_xlabel("x")
    ax.legend(fontsize=8, loc="upper left")
    ax2.legend(fontsize=8, loc="center left")


def distribution_zoo(ax, th):
    xp = np.linspace(1e-3, 4, 600)   # positive-support families
    xn = np.linspace(-0.8, 4, 600)
    # all four have mean 1
    normal = _norm_pdf((xn - 1) / 0.45) / 0.45
    expo = np.exp(-xp)
    gamma3 = (27.0 / 2.0) * xp ** 2 * np.exp(-3 * xp)          # Gamma(k=3, θ=1/3)
    sig, mu = 0.7, -0.245                                       # lognormal, mean 1
    logn = np.exp(-(np.log(xp) - mu) ** 2 / (2 * sig ** 2)) / (xp * sig * math.sqrt(2 * math.pi))
    c = th["palette"]
    ax.plot(xn, normal, color=c[0], lw=2, label="Normal(1, 0.45²)")
    ax.plot(xp, expo, color=c[1], lw=2, label="Exponential(λ=1)")
    ax.plot(xp, gamma3, color=c[2], lw=2, label="Gamma(k=3, θ=1/3)")
    ax.plot(xp, logn, color=c[3], lw=2, label="Lognormal(σ=0.7)")
    ax.axvline(1.0, color=th["muted"], ls="--", lw=1.2, label="common mean = 1")
    ax.set_xlim(-0.8, 4)
    ax.set_title("The distribution zoo — same mean, four very different shapes")
    ax.set_xlabel("x")
    ax.legend(fontsize=8)


def distribution_map(ax, th):
    def node(x, y, label):
        ax.text(x, y, label, ha="center", va="center", fontsize=9,
                color=th["heading"],
                bbox=dict(boxstyle="round,pad=0.42", facecolor=th["card"],
                          edgecolor=th["blue"], linewidth=1.1))

    def arrow(x0, y0, x1, y1, label, dy=0.34):
        ax.annotate("", xy=(x1, y1), xytext=(x0, y0),
                    arrowprops=dict(arrowstyle="-|>", color=th["muted"], lw=1.3))
        ax.text((x0 + x1) / 2, (y0 + y1) / 2 + dy, label, ha="center",
                color=th["green"], fontsize=7.5, style="italic")

    node(1.5, 7, "Bernoulli(p)")
    node(4.8, 7, "Binomial(n, p)")
    node(8.3, 7, "Poisson(λ)")
    arrow(2.55, 7, 3.65, 7, "sum of n")
    arrow(6.0, 7, 7.35, 7, "limit np → λ")

    node(1.5, 5, "Exponential(λ)")
    node(4.8, 5, "Gamma(k, λ)")
    arrow(2.75, 5, 3.75, 5, "sum of k")

    node(1.5, 3, "Normal(0, 1)")
    node(4.8, 3, "Chi-square(k)")
    node(8.3, 3, "t and F")
    arrow(2.65, 3, 3.7, 3, "square & sum")
    arrow(6.0, 3, 7.55, 3, "ratio")

    node(1.5, 1, "Uniform(0, 1)")
    node(4.8, 1, "Beta(a, b)")
    arrow(2.7, 1, 3.85, 1, "order statistics")

    # cross-links
    ax.annotate("", xy=(5.75, 5.35), xytext=(8.2, 6.5),
                arrowprops=dict(arrowstyle="-|>", color=th["muted"], lw=1.1,
                                linestyle="--"))
    ax.text(7.0, 5.1, "arrival times", ha="center", color=th["green"],
            fontsize=7.5, style="italic")
    ax.annotate("", xy=(1.5, 3.6), xytext=(3.7, 6.5),
                arrowprops=dict(arrowstyle="-|>", color=th["muted"], lw=1.1,
                                linestyle="--"))
    ax.text(3.6, 6.05, "CLT", ha="center", color=th["green"], fontsize=7.5,
            style="italic")

    ax.set_xlim(0, 10)
    ax.set_ylim(0, 8.1)
    ax.set_xticks([])
    ax.set_yticks([])
    ax.set_title("How the distributions relate — sums, limits, squares, ratios")


def bivariate_normal(ax, th):
    rho = 0.7
    g = np.linspace(-3, 3, 220)
    X, Y = np.meshgrid(g, g)
    Z = np.exp(-(X ** 2 - 2 * rho * X * Y + Y ** 2) / (2 * (1 - rho ** 2)))
    Z /= 2 * np.pi * math.sqrt(1 - rho ** 2)
    ax.contour(X, Y, Z, levels=6, colors=[th["blue"]], linewidths=1.0, alpha=.75)
    xs = np.linspace(-3, 3, 50)
    ax.plot(xs, rho * xs, color=th["green"], lw=2,
            label="E[Y | X = x] = ρx (regression line)")
    x0 = 1.4
    sd = math.sqrt(1 - rho ** 2)
    yg = np.linspace(rho * x0 - 3 * sd, rho * x0 + 3 * sd, 200)
    cond = _norm_pdf((yg - rho * x0) / sd) / sd
    ax.axvline(x0, color=th["muted"], ls=":", lw=1.2)
    ax.plot(x0 + cond * 1.1, yg, color=th["red"], lw=2,
            label=f"density of Y | X = {x0}")
    ax.plot([x0], [rho * x0], "o", color=th["red"], ms=5)
    ax.set_xlim(-3.2, 3.6)
    ax.set_ylim(-3.2, 3.2)
    ax.set_title("Bivariate normal, ρ = 0.7 — conditioning gives N(ρx, 1 − ρ²)")
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.legend(fontsize=8, loc="upper left")


def conditional_expectation(ax, th):
    rng = np.random.default_rng(11)
    x = rng.uniform(-2, 2, 320)
    y = x ** 2 / 2 + rng.normal(0, 0.35, len(x))
    ax.scatter(x, y, s=10, color=th["blue"], alpha=.4, label="data (X, Y)")
    xs = np.linspace(-2, 2, 200)
    ax.plot(xs, xs ** 2 / 2, color=th["green"], lw=2.4,
            label="E[Y | X = x] = x²/2  (best predictor)")
    b = np.polyfit(x, y, 1)
    ax.plot(xs, b[0] * xs + b[1], color=th["red"], ls="--", lw=2,
            label="best linear fit (misses the curve)")
    ax.set_title("Conditional expectation — the regression function beats any line")
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.legend(fontsize=8, loc="upper center")


# ---------------------------------------------------------------------------
# Part IV — statistical inference


def bias_variance(ax, th):
    x = np.linspace(0.3, 10, 400)
    bias2 = 2.2 * np.exp(-0.55 * x)
    var = 0.016 * x ** 1.9
    mse = bias2 + var
    i = int(np.argmin(mse))
    ax.plot(x, bias2, color=th["blue"], lw=2, label="bias²  (falls with flexibility)")
    ax.plot(x, var, color=th["red"], lw=2, label="variance  (rises with flexibility)")
    ax.plot(x, mse, color=th["green"], lw=2.6, label="MSE = bias² + variance")
    ax.axvline(x[i], color=th["muted"], ls="--", lw=1.3)
    ax.plot([x[i]], [mse[i]], "o", color=th["green"], ms=7)
    ax.annotate("sweet spot", xy=(x[i], mse[i]), xytext=(x[i] + 1.1, mse[i] + 0.55),
                color=th["heading"], fontsize=9,
                arrowprops=dict(color=th["muted"], width=1, headwidth=6))
    ax.set_ylim(0, 2.4)
    ax.set_title("Bias–variance trade-off — the MSE minimum accepts some bias")
    ax.set_xlabel("model flexibility (tuning knob)")
    ax.set_ylabel("error")
    ax.legend(fontsize=8)


def cramer_rao(ax, th):
    rng = np.random.default_rng(11)
    reps, n = 20_000, 50
    x = rng.normal(0, 1, (reps, n))
    means = x.mean(axis=1)
    medians = np.median(x, axis=1)
    vm, vmed = float(means.var()), float(medians.var())
    crlb = 1.0 / n
    ax.hist(means, bins=70, density=True, color=th["blue"], alpha=.6,
            label=f"sample mean — var {vm:.4f} = CRLB")
    ax.hist(medians, bins=70, density=True, color=th["red"], alpha=.55,
            label=f"sample median — var {vmed:.4f} ≈ (π/2)·CRLB")
    ax.axvline(0, color=th["muted"], ls="--", lw=1)
    ax.annotate(f"CRLB = σ²/n = {crlb:.4f}", xy=(0.13, 2.4),
                color=th["heading"], fontsize=9,
                bbox=dict(boxstyle="round,pad=0.35", facecolor=th["card"],
                          edgecolor=th["border"]))
    ax.set_xlim(-0.65, 0.65)
    ax.set_title("Cramér–Rao — the mean hits the bound, the median is ~57% wider")
    ax.set_xlabel("estimate of μ (n = 50, 20,000 replications)")
    ax.legend(fontsize=8)


def likelihood_surface(ax, th):
    k, n = 63, 100
    phat = k / n
    p = np.linspace(0.4, 0.85, 500)
    ll = k * np.log(p) + (n - k) * np.log(1 - p)
    ll -= ll.max()
    fisher = n / (phat * (1 - phat))          # observed information at the MLE
    quad = -0.5 * fisher * (p - phat) ** 2
    ax.plot(p, ll, color=th["blue"], lw=2.2, label="log-likelihood ℓ(p)")
    ax.plot(p, quad, color=th["gold"], ls="--", lw=1.8,
            label="quadratic (Fisher) approximation")
    ax.axvline(phat, color=th["green"], ls="--", lw=1.5,
               label=f"MLE p̂ = k/n = {phat:.2f}")
    ax.axhline(0, color=th["muted"], lw=.8)
    ax.set_ylim(-9, 0.8)
    ax.set_title("Bernoulli likelihood, 63 heads in 100 — curvature = information")
    ax.set_xlabel("p")
    ax.set_ylabel("ℓ(p) − ℓ(p̂)")
    ax.legend(fontsize=8, loc="lower center")


def power_curve(ax, th):
    delta = np.linspace(0, 0.6, 400)
    zc = 1.959964
    for n, c in zip((50, 200, 800), th["palette"][:3]):
        power = _Phi(-zc + delta * math.sqrt(n)) + _Phi(-zc - delta * math.sqrt(n))
        ax.plot(delta, power, color=c, lw=2, label=f"n = {n}")
    ax.axhline(0.05, color=th["muted"], ls="--", lw=1.2, label="α = 0.05 (at δ = 0)")
    ax.axhline(0.80, color=th["gold"], ls=":", lw=1.4, label="80% power")
    ax.set_ylim(0, 1.03)
    ax.set_title("Power curves — small effects need big samples (two-sided z test)")
    ax.set_xlabel("true effect size δ (in σ units)")
    ax.set_ylabel("power")
    ax.legend(fontsize=8, loc="lower right")


def pvalue_dist(ax, th):
    rng = np.random.default_rng(11)
    sims, n = 10_000, 100

    def pvals(mu):
        x = rng.normal(mu, 1, (sims, n))
        t = x.mean(axis=1) / (x.std(axis=1, ddof=1) / math.sqrt(n))
        return 2 * (1 - _Phi(np.abs(t)))

    bins = np.linspace(0, 1, 31)
    ax.hist(pvals(0.0), bins=bins, density=True, color=th["blue"], alpha=.55,
            label="under H0 (μ = 0) — uniform")
    ax.hist(pvals(0.25), bins=bins, density=True, color=th["red"], alpha=.55,
            label="under H1 (μ = 0.25σ) — piles up near 0")
    ax.axvline(0.05, color=th["gold"], ls="--", lw=1.5, label="α = 0.05")
    ax.axhline(1.0, color=th["muted"], ls=":", lw=1.2)
    ax.set_title("What p-values look like — 10,000 t-tests under H0 vs H1")
    ax.set_xlabel("p-value")
    ax.set_ylabel("density")
    ax.legend(fontsize=8)


def conjugate_shrinkage(ax, th):
    n = np.linspace(0, 120, 500)
    mu0, xbar, sigma = 0.0, 1.0, 1.0
    for tau, c, lab in ((1.0, th["blue"], "loose prior  τ = 1"),
                        (0.3, th["red"], "tight prior  τ = 0.3")):
        w = n / (n + sigma ** 2 / tau ** 2)
        ax.plot(n, w * xbar + (1 - w) * mu0, color=c, lw=2, label=lab)
    ax.axhline(xbar, color=th["green"], ls="--", lw=1.4, label="sample mean x̄ = 1")
    ax.axhline(mu0, color=th["muted"], ls=":", lw=1.4, label="prior mean μ0 = 0")
    ax.set_ylim(-0.06, 1.1)
    ax.set_title("Normal–normal posterior mean — data gradually overrides the prior")
    ax.set_xlabel("sample size n")
    ax.set_ylabel("posterior mean")
    ax.legend(fontsize=8, loc="lower right")


def ols_geometry(ax, th):
    u = np.array([1.0, 0.32])
    u /= np.linalg.norm(u)
    y = np.array([2.1, 2.0])
    yhat = float(y @ u) * u
    # column space line
    ts = np.linspace(-0.6, 3.4, 2)
    ax.plot(ts * u[0], ts * u[1], color=th["muted"], lw=1.2, ls="--")
    ax.text(3.05 * u[0], 3.05 * u[1] - 0.22, "col(X)", color=th["muted"], fontsize=9)

    def arr(vec, color, lw=2.4):
        ax.annotate("", xy=vec, xytext=(0, 0),
                    arrowprops=dict(arrowstyle="-|>", color=color, lw=lw,
                                    mutation_scale=16))

    arr(y, th["blue"])
    arr(yhat, th["green"])
    ax.annotate("", xy=y, xytext=yhat,
                arrowprops=dict(arrowstyle="-|>", color=th["red"], lw=2,
                                mutation_scale=14))
    # right-angle marker at yhat
    w = (y - yhat) / np.linalg.norm(y - yhat)
    s = 0.14
    a = yhat - s * u
    b = a + s * w
    c = yhat + s * w
    ax.plot([a[0], b[0], c[0]], [a[1], b[1], c[1]], color=th["muted"], lw=1.1)
    ax.text(y[0] + 0.06, y[1] + 0.05, "y", color=th["blue"], fontsize=11)
    ax.text(yhat[0] + 0.1, yhat[1] - 0.22, "ŷ = Xβ̂  (projection)",
            color=th["green"], fontsize=10)
    ax.text((y[0] + yhat[0]) / 2 + 0.09, (y[1] + yhat[1]) / 2,
            "e = y − ŷ  ⊥  col(X)", color=th["red"], fontsize=10)
    ax.set_xlim(-0.4, 3.6)
    ax.set_ylim(-0.35, 2.5)
    ax.set_aspect("equal")
    ax.set_xticks([])
    ax.set_yticks([])
    ax.set_title("OLS as geometry — ŷ is the orthogonal projection of y onto col(X)")


def heteroskedasticity(ax, th):
    rng = np.random.default_rng(11)
    n = 220
    x = np.sort(rng.uniform(0, 10, n))
    sd = 0.15 + 0.22 * x
    y = 1 + 0.5 * x + rng.normal(0, 1, n) * sd
    b = np.polyfit(x, y, 1)
    xs = np.linspace(0, 10, 50)
    fit = b[0] * xs + b[1]
    ax.scatter(x, y, s=12, color=th["blue"], alpha=.5)
    ax.plot(xs, fit, color=th["red"], lw=2, label="OLS fit")
    ax.plot(xs, 1 + 0.5 * xs + 2 * (0.15 + 0.22 * xs), color=th["muted"], ls="--",
            lw=1.2, label="±2σ(x) envelope")
    ax.plot(xs, 1 + 0.5 * xs - 2 * (0.15 + 0.22 * xs), color=th["muted"], ls="--", lw=1.2)
    ax.annotate("variance grows with x —\nnaive OLS se understate\nslope uncertainty",
                xy=(8.6, 9.3), xytext=(1.0, 7.6), color=th["heading"], fontsize=9,
                arrowprops=dict(color=th["muted"], width=1, headwidth=6))
    ax.set_title("Heteroskedasticity — the residual fan breaks the equal-variance assumption")
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.legend(fontsize=8, loc="lower right")


def simpsons_paradox(ax, th):
    rng = np.random.default_rng(11)
    slope = -0.55
    groups = (
        (2.5, 3.2, th["blue"], "group A"),
        (7.0, 6.8, th["green"], "group B"),
    )
    all_x, all_y = [], []
    for cx, cy, c, lab in groups:
        gx = rng.normal(cx, 0.85, 90)
        gy = cy + slope * (gx - cx) + rng.normal(0, 0.45, 90)
        ax.scatter(gx, gy, s=12, color=c, alpha=.5)
        bg = np.polyfit(gx, gy, 1)
        xs = np.linspace(gx.min(), gx.max(), 20)
        ax.plot(xs, bg[0] * xs + bg[1], color=c, lw=2.2,
                label=f"{lab} (slope {bg[0]:.2f})")
        all_x.append(gx)
        all_y.append(gy)
    x = np.concatenate(all_x)
    y = np.concatenate(all_y)
    bp = np.polyfit(x, y, 1)
    xs = np.linspace(x.min(), x.max(), 30)
    ax.plot(xs, bp[0] * xs + bp[1], color=th["red"], ls="--", lw=2.4,
            label=f"pooled (slope +{bp[0]:.2f})")
    ax.set_title("Simpson's paradox — negative inside each group, positive pooled")
    ax.set_xlabel("x")
    ax.set_ylabel("y")
    ax.legend(fontsize=8, loc="upper left")


def fdr_bh(ax, th):
    rng = np.random.default_rng(11)
    m, q = 20, 0.10
    p = np.sort(np.concatenate([
        np.array([0.0004, 0.0012, 0.0031, 0.0075, 0.014, 0.021]),  # true effects
        rng.uniform(0.08, 1.0, m - 6),                             # nulls
    ]))
    k = np.arange(1, m + 1)
    thresh = k * q / m
    below = p <= thresh
    kmax = int(np.max(k[below])) if below.any() else 0
    rej = k <= kmax
    ax.plot(k, thresh, color=th["gold"], ls="--", lw=1.8,
            label=f"BH line  (k/m)·q,  q = {q}")
    ax.scatter(k[rej], p[rej], s=42, color=th["green"], zorder=5,
               label=f"rejected ({kmax} discoveries)")
    ax.scatter(k[~rej], p[~rej], s=42, facecolors="none",
               edgecolors=th["muted"], zorder=5, label="not rejected")
    if kmax:
        ax.axvspan(0.5, kmax + 0.5, color=th["green"], alpha=.07)
        ax.annotate("largest k with p(k) ≤ kq/m —\neverything up to here is rejected",
                    xy=(kmax, float(p[kmax - 1])), xytext=(kmax + 1.5, 0.42),
                    color=th["heading"], fontsize=8.5,
                    arrowprops=dict(color=th["muted"], width=1, headwidth=6))
    ax.set_xticks(k[1::2])
    ax.set_ylim(-0.03, 1.03)
    ax.set_title("Benjamini–Hochberg — sorted p-values vs the (k/m)·q line")
    ax.set_xlabel("rank k")
    ax.set_ylabel("sorted p-value p(k)")
    ax.legend(fontsize=8, loc="upper left")


FIGS = {
    # Part I
    "pascals_triangle": pascals_triangle,
    "birthday_paradox": birthday_paradox,
    "monty_hall": monty_hall,
    "base_rate": base_rate,
    "pdf_cdf": pdf_cdf,
    "distribution_zoo": distribution_zoo,
    "distribution_map": distribution_map,
    "bivariate_normal": bivariate_normal,
    "conditional_expectation": conditional_expectation,
    # Part IV
    "bias_variance": bias_variance,
    "cramer_rao": cramer_rao,
    "likelihood_surface": likelihood_surface,
    "power_curve": power_curve,
    "pvalue_dist": pvalue_dist,
    "conjugate_shrinkage": conjugate_shrinkage,
    "ols_geometry": ols_geometry,
    "heteroskedasticity": heteroskedasticity,
    "simpsons_paradox": simpsons_paradox,
    "fdr_bh": fdr_bh,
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
    print(f"[probstats figs A] wrote {len(FIGS) * 2} PNGs to {OUT}")


if __name__ == "__main__":
    main()


