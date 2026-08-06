"""Teaching figures for the tutorial series — light + dark, styled like the gallery.

Writes public/charts/tut/<name>.{light,dark}.png. Embedded in tutorial pages via
<ChartFigure name="tut/<name>" ... />. Run:
    ~/Documents/edgekit/.venv/bin/python scripts/gen_tutorial_figs.py
"""
from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from edgekit import viz

OUT = Path(__file__).resolve().parent.parent / "public" / "charts" / "tut"
DPI = 200
THEMES = ("light", "dark")


def _norm_pdf(x):
    return np.exp(-x ** 2 / 2) / math.sqrt(2 * math.pi)


def _t_pdf(x, df=3):
    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))
    return c * (1 + x ** 2 / df) ** (-(df + 1) / 2)


def normal_vs_fat(ax, th):
    x = np.linspace(-5, 5, 500)
    ax.plot(x, _norm_pdf(x), color=th["blue"], lw=2, label="Normal")
    ax.plot(x, _t_pdf(x, 3), color=th["red"], lw=2, label="Fat-tailed (t, ν=3)")
    tail = x <= -2.5
    ax.fill_between(x[tail], _t_pdf(x[tail], 3), color=th["red"], alpha=.25)
    ax.fill_between(-x[tail], _t_pdf(-x[tail], 3), color=th["red"], alpha=.25)
    ax.set_title("Returns have fat tails — extremes are far more likely than Normal")
    ax.legend(fontsize=8)


def lln_convergence(ax, th):
    rng = np.random.default_rng(3)
    n = 2000
    for c in th["palette"][:4]:
        flips = rng.choice([1.0, -1.0], size=n, p=[0.52, 0.48])
        ax.plot(np.arange(1, n + 1), np.cumsum(flips) / np.arange(1, n + 1), color=c, lw=1, alpha=.8)
    ax.axhline(0.04, color=th["green"], ls="--", lw=1.5, label="true edge E[X]=0.04")
    ax.set_xscale("log")
    ax.set_title("Law of large numbers — sample mean → true edge, but slowly")
    ax.set_xlabel("trades (log)")
    ax.legend(fontsize=8)


def clt_sampling(ax, th):
    x = np.linspace(-3, 3, 400)
    for n, c in zip((1, 4, 30), th["palette"][:3]):
        sd = 1 / math.sqrt(n)
        ax.plot(x, _norm_pdf(x / sd) / sd, color=c, lw=2, label=f"n = {n}")
    ax.set_title("Central limit theorem — the mean's spread shrinks like 1/√n")
    ax.legend(fontsize=8)


def compounding_drag(ax, th):
    rng = np.random.default_rng(7)
    steps = 250
    r_smooth = np.full(steps, 0.004)
    r_vol = rng.normal(0.004, 0.05, steps)
    ax.plot(np.cumprod(1 + r_smooth), color=th["green"], lw=2, label="steady +0.4%/step")
    ax.plot(np.cumprod(1 + r_vol), color=th["red"], lw=1.8, label="same mean, high vol")
    ax.set_title("Volatility drag — same arithmetic mean, lower compound growth")
    ax.legend(fontsize=8)


def kelly_curve(ax, th):
    f = np.linspace(0, 1, 400)
    p, b = 0.55, 1.0  # win prob, payoff
    g = p * np.log1p(b * f) + (1 - p) * np.log1p(-f)
    g[np.isnan(g)] = -np.inf
    fstar = (p * (b + 1) - 1) / b
    ax.plot(f, g, color=th["blue"], lw=2)
    ax.axvline(fstar, color=th["green"], ls="--", lw=1.5, label=f"Kelly f* = {fstar:.2f}")
    ax.axhline(0, color=th["muted"], lw=.8)
    ax.set_ylim(-0.05, g[np.isfinite(g)].max() * 1.4)
    ax.set_title("Kelly criterion — growth rate peaks at f*, then goes negative")
    ax.set_xlabel("fraction of capital risked")
    ax.legend(fontsize=8)


def risk_of_ruin(ax, th):
    f = np.linspace(0.005, 0.15, 300)
    for p, c in zip((0.50, 0.55, 0.60), th["palette"][:3]):
        edge = 2 * p - 1
        ror = np.exp(-2 * edge / (f)) if edge > 0 else np.ones_like(f)
        ror = np.clip(ror, 0, 1) if edge > 0 else ror
        ax.plot(f * 100, ror, color=c, lw=2, label=f"win {p:.0%}")
    ax.set_title("Risk of ruin rises fast as you bet bigger")
    ax.set_xlabel("risk per trade (%)")
    ax.set_ylabel("P(ruin)")
    ax.legend(fontsize=8)


def permutation_illustration(ax, th):
    rng = np.random.default_rng(11)
    inc = rng.normal(0.03, 1, 300)
    ax.plot(np.cumsum(inc), color=th["green"], lw=2, label="real series (trend)")
    for c in th["palette"][:3]:
        ax.plot(np.cumsum(rng.permutation(inc)), color=c, lw=1, alpha=.7)
    ax.set_title("Permutation test — shuffle bar order to destroy the trend")
    ax.legend(fontsize=8)


def walk_forward_split(ax, th):
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 5)
    for k in range(4):
        y = 4 - k
        ax.add_patch(_rect(k * 1.2, y, 4, 0.7, th["blue"], .7))       # train
        ax.add_patch(_rect(k * 1.2 + 4, y, 0.4, 0.7, th["gold"], .8))  # embargo
        ax.add_patch(_rect(k * 1.2 + 4.4, y, 1.4, 0.7, th["green"], .85))  # test
    ax.text(2, 4.9, "train", color=th["blue"], fontsize=9, ha="center")
    ax.text(6.4, 4.9, "test", color=th["green"], fontsize=9, ha="center")
    ax.set_title("Walk-forward — roll train→embargo→test windows through time")
    ax.set_yticks([])
    ax.set_xlabel("time →")


def overfitting_curve(ax, th):
    x = np.linspace(1, 10, 200)
    train = 1.6 * np.exp(-0.35 * x) + 0.05
    test = 0.9 * np.exp(-0.6 * x) + 0.02 * (x - 3) ** 2 + 0.1
    ax.plot(x, train, color=th["green"], lw=2, label="in-sample error")
    ax.plot(x, test, color=th["red"], lw=2, label="out-of-sample error")
    ax.axvline(x[np.argmin(test)], color=th["muted"], ls="--", lw=1.2, label="sweet spot")
    ax.set_title("Overfitting — in-sample keeps improving while OOS turns up")
    ax.set_xlabel("model complexity / parameters")
    ax.legend(fontsize=8)


def gbm_paths(ax, th):
    rng = np.random.default_rng(5)
    n, steps = 24, 252
    mu, sig = 0.0003, 0.012
    for i in range(n):
        r = rng.normal(mu, sig, steps)
        ax.plot(100 * np.exp(np.cumsum(r)), color=th["palette"][i % len(th["palette"])], lw=0.8, alpha=.7)
    ax.set_title("Simulating markets — geometric Brownian motion sample paths")
    ax.set_xlabel("days")


def regime_shift(ax, th):
    rng = np.random.default_rng(9)
    trend = np.cumsum(rng.normal(0.05, 1, 200))
    chop = trend[-1] + np.cumsum(rng.normal(0, 1, 200))
    y = np.concatenate([trend, chop])
    ax.plot(y, color=th["blue"], lw=1.6)
    ax.axvspan(0, 200, color=th["green"], alpha=.10)
    ax.axvspan(200, 400, color=th["red"], alpha=.10)
    ax.text(100, ax.get_ylim()[1], "trending", color=th["green"], fontsize=9, ha="center", va="top")
    ax.text(300, ax.get_ylim()[1], "choppy", color=th["red"], fontsize=9, ha="center", va="top")
    ax.set_title("Regimes — the same strategy behaves differently across them")


def multiple_testing(ax, th):
    rng = np.random.default_rng(1)
    trials = 4000
    single = rng.normal(0, 1, trials)
    best_of_100 = np.max(rng.normal(0, 1, (trials, 100)), axis=1)
    ax.hist(single, bins=60, color=th["blue"], alpha=.6, density=True, label="one strategy")
    ax.hist(best_of_100, bins=60, color=th["red"], alpha=.6, density=True, label="best of 100 (all noise)")
    ax.set_title("Multiple testing — pick the best of many and noise looks like skill")
    ax.set_xlabel("Sharpe (null)")
    ax.legend(fontsize=8)


def confidence_interval(ax, th):
    rng = np.random.default_rng(2)
    ns = np.array([10, 30, 100, 300, 1000])
    true = 0.05
    means = [rng.normal(true, 1 / math.sqrt(n)) for n in ns]
    err = [1.96 / math.sqrt(n) for n in ns]
    ax.errorbar(range(len(ns)), means, yerr=err, fmt="o", color=th["blue"],
                ecolor=th["muted"], capsize=5, lw=2)
    ax.axhline(true, color=th["green"], ls="--", lw=1.5, label="true mean")
    ax.set_xticks(range(len(ns)))
    ax.set_xticklabels(ns)
    ax.set_title("Confidence intervals shrink with sample size")
    ax.set_xlabel("sample size (trades)")
    ax.legend(fontsize=8)


def acf_plot(ax, th):
    rng = np.random.default_rng(4)
    n = 600
    x = np.zeros(n)
    for i in range(1, n):
        x[i] = 0.6 * x[i - 1] + rng.normal()
    nl = 20
    xm = x - x.mean()
    denom = (xm ** 2).sum()
    ac = [float((xm[k:] * xm[:n - k]).sum() / denom) for k in range(nl + 1)]
    lags = np.arange(nl + 1)
    ax.vlines(lags, 0, ac, color=th["blue"], lw=3)
    ax.plot(lags, ac, "o", color=th["blue"], ms=4)
    ci = 1.96 / np.sqrt(n)
    ax.axhline(ci, color=th["muted"], ls="--", lw=1)
    ax.axhline(-ci, color=th["muted"], ls="--", lw=1)
    ax.axhline(0, color=th["muted"], lw=.8)
    ax.set_title("Autocorrelation (ACF) — an AR(1) series decays geometrically")
    ax.set_xlabel("lag")


def stationary_vs_randomwalk(ax, th):
    rng = np.random.default_rng(6)
    n = 500
    rw = np.cumsum(rng.normal(0, 1, n))
    stat = np.zeros(n)
    for i in range(1, n):
        stat[i] = 0.3 * stat[i - 1] + rng.normal()
    ax.plot(rw, color=th["red"], lw=1.6, label="random walk (non-stationary)")
    ax.plot(stat, color=th["green"], lw=1.3, label="stationary (mean-reverting)")
    ax.axhline(0, color=th["muted"], lw=.8)
    ax.set_title("Stationary vs non-stationary — one wanders, one returns to its mean")
    ax.legend(fontsize=8)


def vol_clustering(ax, th):
    rng = np.random.default_rng(8)
    n = 700
    s2 = np.zeros(n)
    r = np.zeros(n)
    s2[0] = 1.0
    omega, alpha, beta = 0.05, 0.12, 0.86
    for i in range(1, n):
        s2[i] = omega + alpha * r[i - 1] ** 2 + beta * s2[i - 1]
        r[i] = np.sqrt(s2[i]) * rng.normal()
    ax.plot(np.abs(r), color=th["gold"], lw=0.8)
    ax.set_title("Volatility clustering — large moves cluster (GARCH |returns|)")
    ax.set_xlabel("time")


def _ncdf(x):
    from math import erf
    return np.array([0.5 * (1 + erf(v / 2 ** 0.5)) for v in np.atleast_1d(x)])


def efficient_frontier(ax, th):
    rng = np.random.default_rng(2)
    mu = np.array([0.08, 0.12, 0.15])
    sd = np.array([0.12, 0.18, 0.25])
    corr = np.array([[1, 0.2, 0.1], [0.2, 1, 0.3], [0.1, 0.3, 1]])
    cov = np.outer(sd, sd) * corr
    W = rng.dirichlet(np.ones(3), 4000)
    prt = W @ mu
    pv = np.sqrt(np.einsum("ij,jk,ik->i", W, cov, W))
    ax.scatter(pv, prt, s=4, c=(prt - pv), cmap="viridis", alpha=.5)
    ax.scatter(sd, mu, color=th["red"], s=60, marker="*", zorder=5, label="single assets")
    ax.set_title("The efficient frontier — random portfolios and their upper envelope")
    ax.set_xlabel("volatility")
    ax.set_ylabel("expected return")
    ax.legend(fontsize=8)


def capm_sml(ax, th):
    rng = np.random.default_rng(3)
    rf, mrp = 0.02, 0.06
    betas = np.array([0.3, 0.6, 0.9, 1.1, 1.4, 1.7])
    er = rf + betas * mrp + rng.normal(0, 0.008, len(betas))
    xs = np.linspace(0, 2, 50)
    ax.plot(xs, rf + xs * mrp, color=th["blue"], lw=2, label="security market line")
    ax.scatter(betas, er, color=th["green"], s=45, zorder=5)
    ax.axhline(rf, color=th["muted"], ls="--", lw=1, label="risk-free")
    ax.set_title("CAPM — expected return is linear in beta")
    ax.set_xlabel("beta")
    ax.set_ylabel("expected return")
    ax.legend(fontsize=8)


def pca_variance(ax, th):
    rng = np.random.default_rng(5)
    X = rng.normal(0, 1, (500, 8))
    X[:, 1] += 0.9 * X[:, 0]
    X[:, 2] += 0.7 * X[:, 0]
    ev = np.sort(np.linalg.eigvalsh(np.corrcoef(X.T)))[::-1]
    k = np.arange(1, len(ev) + 1)
    ax.bar(k, ev / ev.sum(), color=th["blue"], alpha=.8, label="variance explained")
    ax.plot(k, np.cumsum(ev) / ev.sum(), color=th["green"], marker="o", lw=2, label="cumulative")
    ax.set_title("PCA — a few components capture most of the covariance")
    ax.set_xlabel("principal component")
    ax.legend(fontsize=8)


def brownian_motion(ax, th):
    rng = np.random.default_rng(6)
    for c in th["palette"]:
        ax.plot(np.cumsum(rng.normal(0, 1, 300)), color=c, lw=0.9, alpha=.8)
    ax.axhline(0, color=th["muted"], lw=.8)
    ax.set_title("Brownian motion — the driftless random walk (E[W_t]=0, Var∝t)")
    ax.set_xlabel("time")


def option_payoff(ax, th):
    S = np.linspace(60, 140, 200)
    K, prem = 100, 6
    ax.plot(S, np.maximum(S - K, 0) - prem, color=th["green"], lw=2, label="long call")
    ax.plot(S, np.maximum(K - S, 0) - prem, color=th["red"], lw=2, label="long put")
    ax.axhline(0, color=th["muted"], lw=.8)
    ax.axvline(K, color=th["muted"], ls="--", lw=1)
    ax.set_title("Option payoffs at expiry — convex, capped downside")
    ax.set_xlabel("underlying price")
    ax.set_ylabel("P&L")
    ax.legend(fontsize=8)


def option_greeks(ax, th):
    S = np.linspace(60, 140, 200)
    K, t, r, sig = 100.0, 0.5, 0.0, 0.25
    d1 = (np.log(S / K) + (r + sig ** 2 / 2) * t) / (sig * np.sqrt(t))
    delta = _ncdf(d1)
    from math import erf  # noqa
    pdf = np.exp(-d1 ** 2 / 2) / np.sqrt(2 * np.pi)
    gamma = pdf / (S * sig * np.sqrt(t))
    ax.plot(S, delta, color=th["blue"], lw=2, label="delta (call)")
    ax2 = ax.twinx()
    ax2.plot(S, gamma, color=th["gold"], lw=2, label="gamma")
    ax2.tick_params(colors=th["muted"])
    ax.axvline(K, color=th["muted"], ls="--", lw=1)
    ax.set_title("The Greeks — delta (0→1) and gamma (peaks ATM)")
    ax.set_xlabel("underlying price")
    ax.legend(fontsize=8, loc="upper left")


def vol_smile(ax, th):
    m = np.linspace(-0.3, 0.3, 100)
    iv = 0.18 + 0.5 * m ** 2 - 0.15 * m
    ax.plot(m, iv, color=th["blue"], lw=2)
    ax.axvline(0, color=th["muted"], ls="--", lw=1)
    ax.set_title("The volatility smile/skew — implied vol varies by strike")
    ax.set_xlabel("log-moneyness  ln(K/S)")
    ax.set_ylabel("implied volatility")


def orderbook(ax, th):
    mid = 100.0
    bid_p = mid - np.arange(1, 9) * 0.1
    ask_p = mid + np.arange(1, 9) * 0.1
    rng = np.random.default_rng(7)
    bid_q = np.cumsum(rng.integers(50, 200, 8))
    ask_q = np.cumsum(rng.integers(50, 200, 8))
    ax.barh(bid_p, bid_q, height=0.08, color=th["green"], alpha=.8, label="bids")
    ax.barh(ask_p, -ask_q, height=0.08, color=th["red"], alpha=.8, label="asks")
    ax.axhline(mid, color=th["muted"], ls="--", lw=1, label="mid")
    ax.set_title("The limit order book — cumulative depth around the mid")
    ax.set_xlabel("← ask depth      bid depth →")
    ax.set_ylabel("price")
    ax.legend(fontsize=8)


def price_impact(ax, th):
    q = np.linspace(0, 1, 200)
    ax.plot(q, 0.4 * np.sqrt(q), color=th["red"], lw=2, label="√-impact")
    ax.plot(q, 0.4 * q, color=th["muted"], ls="--", lw=1.5, label="linear (naive)")
    ax.set_title("Price impact grows ~ √(order size) — big orders move the market")
    ax.set_xlabel("order size / ADV")
    ax.set_ylabel("cost (bps)")
    ax.legend(fontsize=8)


def garch_cond_vol(ax, th):
    rng = np.random.default_rng(8)
    n = 500
    s2 = np.zeros(n)
    r = np.zeros(n)
    s2[0] = 1.0
    om, al, be = 0.05, 0.12, 0.86
    for i in range(1, n):
        s2[i] = om + al * r[i - 1] ** 2 + be * s2[i - 1]
        r[i] = np.sqrt(s2[i]) * rng.normal()
    vol = np.sqrt(s2)
    ax.plot(r, color=th["muted"], lw=0.6, alpha=.7, label="returns")
    ax.plot(2 * vol, color=th["red"], lw=1.4, label="±2σ (GARCH)")
    ax.plot(-2 * vol, color=th["red"], lw=1.4)
    ax.set_title("GARCH conditional volatility — the band breathes with the market")
    ax.set_xlabel("time")
    ax.legend(fontsize=8)


def kalman_hedge(ax, th):
    rng = np.random.default_rng(9)
    n = 400
    beta = np.linspace(1.0, 2.0, n)
    est = beta + np.cumsum(rng.normal(0, 0.02, n)) * 0.3 + rng.normal(0, 0.05, n)
    ax.plot(beta, color=th["green"], lw=2, label="true hedge ratio")
    ax.plot(est, color=th["blue"], lw=1, alpha=.8, label="Kalman estimate")
    ax.set_title("Kalman filter — tracking a hedge ratio that drifts over time")
    ax.set_xlabel("time")
    ax.legend(fontsize=8)


def hmm_regimes(ax, th):
    rng = np.random.default_rng(10)
    calm = rng.normal(0, 0.4, 250)
    wild = rng.normal(0, 1.6, 200)
    y = np.concatenate([calm, wild, rng.normal(0, 0.4, 150)])
    ax.plot(np.cumsum(y), color=th["blue"], lw=1.4)
    ax.axvspan(250, 450, color=th["red"], alpha=.12)
    ax.set_title("Regime detection — an HMM flags the high-volatility state")
    ax.set_xlabel("time")


def var_cvar(ax, th):
    rng = np.random.default_rng(11)
    r = rng.standard_t(4, 6000) * 0.01
    var = np.percentile(r, 5)
    cvar = r[r <= var].mean()
    ax.hist(r, bins=80, color=th["blue"], alpha=.7)
    ax.axvline(var, color=th["gold"], lw=2, label=f"VaR(5%) = {-var:.1%}")
    ax.axvline(cvar, color=th["red"], lw=2, label=f"CVaR(5%) = {-cvar:.1%}")
    tail = np.linspace(r.min(), var, 50)
    ax.axvspan(r.min(), var, color=th["red"], alpha=.10)
    ax.set_title("VaR vs CVaR — the threshold loss vs the average of the tail")
    ax.set_xlabel("return")
    ax.legend(fontsize=8)


def bayes_updating(ax, th):
    x = np.linspace(-3, 3, 400)
    prior = _ncdf  # noqa
    def npdf(mu, sd):
        return np.exp(-((x - mu) / sd) ** 2 / 2) / (sd * np.sqrt(2 * np.pi))
    ax.plot(x, npdf(0, 1.0), color=th["muted"], lw=2, label="prior")
    ax.plot(x, npdf(1.0, 0.7), color=th["gold"], lw=2, ls="--", label="likelihood (data)")
    ax.plot(x, npdf(0.7, 0.55), color=th["green"], lw=2.4, label="posterior")
    ax.set_title("Bayesian updating — the posterior blends prior and data")
    ax.set_xlabel("parameter")
    ax.legend(fontsize=8)


def correlation_scatter(ax, th):
    rng = np.random.default_rng(21)
    x = rng.normal(0, 1, 400)
    y = 0.72 * x + rng.normal(0, 0.7, 400)
    rho = np.corrcoef(x, y)[0, 1]
    ax.scatter(x, y, s=10, color=th["blue"], alpha=.5)
    xs = np.linspace(x.min(), x.max(), 50)
    b = np.polyfit(x, y, 1)
    ax.plot(xs, b[0] * xs + b[1], color=th["red"], lw=2)
    ax.set_title(f"Correlation — two assets moving together (ρ ≈ {rho:.2f})")
    ax.set_xlabel("asset A return (z)")
    ax.set_ylabel("asset B return (z)")


def hypothesis_test(ax, th):
    x = np.linspace(-4, 7, 500)
    null = _norm_pdf(x)
    alt = _norm_pdf(x - 2.6)
    zc = 1.645
    ax.plot(x, null, color=th["blue"], lw=2, label="null (no edge)")
    ax.plot(x, alt, color=th["green"], lw=2, label="alternative (real edge)")
    ax.fill_between(x[x >= zc], null[x >= zc], color=th["red"], alpha=.35, label="α (false positive)")
    ax.fill_between(x[x < zc], alt[x < zc], color=th["gold"], alpha=.25, label="β (missed edge)")
    ax.axvline(zc, color=th["muted"], ls="--", lw=1.2)
    ax.set_title("Hypothesis testing — α (false positive) vs β (missed edge)")
    ax.legend(fontsize=7)


def _norm_pdf(x):
    return np.exp(-np.asarray(x, float) ** 2 / 2) / np.sqrt(2 * np.pi)


def ols_fit(ax, th):
    rng = np.random.default_rng(22)
    x = np.sort(rng.uniform(0, 10, 40))
    y = 2 + 1.5 * x + rng.normal(0, 2.5, 40)
    b = np.polyfit(x, y, 1)
    fit = b[0] * x + b[1]
    for xi, yi, fi in zip(x, y, fit):
        ax.plot([xi, xi], [yi, fi], color=th["muted"], lw=0.7, alpha=.7)
    ax.scatter(x, y, s=28, color=th["blue"], zorder=5)
    ax.plot(x, fit, color=th["red"], lw=2, label=f"ŷ = {b[1]:.1f} + {b[0]:.1f}x")
    ax.set_title("OLS — the line minimizing the squared residuals")
    ax.legend(fontsize=8)


def pca_axes(ax, th):
    rng = np.random.default_rng(23)
    base = rng.normal(0, 1, (500, 2))
    X = base @ np.array([[1.6, 0.0], [1.1, 0.6]])
    X = X - X.mean(0)
    ax.scatter(X[:, 0], X[:, 1], s=10, color=th["blue"], alpha=.45)
    cov = np.cov(X.T)
    vals, vecs = np.linalg.eigh(cov)
    order = np.argsort(vals)[::-1]
    for i, c in zip(order, (th["red"], th["green"])):
        v = vecs[:, i] * np.sqrt(vals[i]) * 2.2
        ax.annotate("", xy=v, xytext=(0, 0), arrowprops=dict(color=c, width=2.5, headwidth=10))
    ax.set_aspect("equal")
    ax.set_title("PCA — principal axes point along the directions of most variance")


def lognormal_terminal(ax, th):
    rng = np.random.default_rng(24)
    mu, sig, T = 0.06, 0.5, 1.0
    ST = 100 * np.exp((mu - sig ** 2 / 2) * T + sig * np.sqrt(T) * rng.normal(0, 1, 40000))
    ax.hist(ST, bins=120, color=th["blue"], alpha=.75)
    ax.axvline(np.median(ST), color=th["green"], lw=2, label=f"median {np.median(ST):.0f}")
    ax.axvline(ST.mean(), color=th["red"], lw=2, label=f"mean {ST.mean():.0f}")
    ax.set_xlim(0, 400)
    ax.set_title("GBM terminal price is lognormal — right-skewed (mean > median)")
    ax.set_xlabel("price at horizon")
    ax.legend(fontsize=8)


def beta_binomial(ax, th):
    from math import lgamma
    p = np.linspace(1e-4, 1 - 1e-4, 500)
    def beta_pdf(a, b):
        log_pdf = (a - 1) * np.log(p) + (b - 1) * np.log(1 - p) - (lgamma(a) + lgamma(b) - lgamma(a + b))
        return np.exp(log_pdf)
    stages = [(2, 2, "prior"), (2 + 6, 2 + 4, "after 10"), (2 + 28, 2 + 22, "after 50"), (2 + 116, 2 + 84, "after 200")]
    for (a, b, lab), c in zip(stages, [th["muted"], th["gold"], th["blue"], th["green"]]):
        ax.plot(p, beta_pdf(a, b), color=c, lw=2, label=lab)
    ax.axvline(0.58, color=th["red"], ls="--", lw=1.2, label="true win rate")
    ax.set_title("Bayesian updating — the win-rate posterior tightens with more trades")
    ax.set_xlabel("win probability")
    ax.legend(fontsize=7)


def _rect(x, y, w, h, color, alpha):
    import matplotlib.patches as mp
    return mp.Rectangle((x, y), w, h, color=color, alpha=alpha)


# ---------------------------------------------------------------------------
# helpers for the expansion figures (all math inline — numpy only)

_erf_vec = np.vectorize(math.erf)


def _Phi(x):
    """Standard normal CDF, vectorized."""
    return 0.5 * (1.0 + _erf_vec(np.asarray(x, dtype=float) / math.sqrt(2)))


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


def _norm_ppf(u):
    """Acklam's rational approximation to the inverse normal CDF (vectorized)."""
    u = np.asarray(u, dtype=float)
    a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02,
         1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00]
    b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02,
         6.680131188771972e+01, -1.328068155288572e+01]
    c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00,
         -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00]
    d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00,
         3.754408661907416e+00]
    plow, phigh = 0.02425, 1 - 0.02425
    x = np.empty_like(u)
    lo, hi = u < plow, u > phigh
    mid = ~(lo | hi)
    if lo.any():
        q = np.sqrt(-2 * np.log(u[lo]))
        x[lo] = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / \
                ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    if hi.any():
        q = np.sqrt(-2 * np.log(1 - u[hi]))
        x[hi] = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / \
                 ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    if mid.any():
        q = u[mid] - 0.5
        r = q * q
        x[mid] = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / \
                 (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    return x


def _bs_call(s, k, t, r, sig):
    """Black–Scholes European call price (scalar)."""
    d1 = (math.log(s / k) + (r + sig ** 2 / 2) * t) / (sig * math.sqrt(t))
    d2 = d1 - sig * math.sqrt(t)
    return float(s * _Phi(d1) - k * math.exp(-r * t) * _Phi(d2))


# ---------------------------------------------------------------------------
# expansion figures


def mutual_info_vs_corr(ax, th):
    rng = np.random.default_rng(31)
    x = rng.uniform(-2, 2, 400)
    y_lin = x + rng.normal(0, 0.6, 400)
    y_par = x ** 2 + rng.normal(0, 0.3, 400)
    r_lin = np.corrcoef(x, y_lin)[0, 1]
    r_par = np.corrcoef(x, y_par)[0, 1]
    ax.scatter(x, y_lin, s=9, color=th["blue"], alpha=.45, label=f"y = x + ε   (ρ ≈ {r_lin:.2f})")
    ax.scatter(x, y_par, s=9, color=th["red"], alpha=.45, label=f"y = x² + ε   (ρ ≈ {r_par:.2f}, MI high)")
    ax.set_title("Correlation misses nonlinear dependence — mutual information doesn't")
    ax.set_xlabel("x")
    ax.legend(fontsize=8)


def kelly_capacity(ax, th):
    f = np.linspace(0.001, 0.6, 500)
    for p, c in zip((0.51, 0.55, 0.60), th["palette"][:3]):
        g = p * np.log1p(f) + (1 - p) * np.log1p(-f)
        fstar = 2 * p - 1
        gstar = p * math.log1p(fstar) + (1 - p) * math.log1p(-fstar)
        ax.plot(f, g, color=c, lw=2, label=f"p = {p:.2f}")
        ax.plot([fstar], [gstar], "o", color=c, ms=6)
    ax.axhline(0, color=th["muted"], lw=.8)
    ax.set_ylim(-0.012, 0.026)
    ax.set_title("Edge is capacity — growth g(f) peaks at f* = 2p − 1")
    ax.set_xlabel("fraction risked f")
    ax.set_ylabel("growth rate (nats/bet)")
    ax.legend(fontsize=8)


def kalman_filter_level(ax, th):
    rng = np.random.default_rng(32)
    n = 300
    level = 100 + np.cumsum(rng.normal(0, 0.06, n))
    obs = level + rng.normal(0, 0.8, n)
    q_var, r_var = 0.06 ** 2, 0.8 ** 2
    xhat, p = obs[0], 1.0
    kf = np.empty(n)
    for i in range(n):
        p = p + q_var
        gain = p / (p + r_var)
        xhat = xhat + gain * (obs[i] - xhat)
        p = (1 - gain) * p
        kf[i] = xhat
    sma = np.convolve(obs, np.ones(20) / 20, mode="valid")
    ax.plot(obs, ".", color=th["muted"], ms=2.5, alpha=.55, label="noisy observations")
    ax.plot(np.arange(19, n), sma, color=th["gold"], lw=1.6, label="20-bar SMA (lags)")
    ax.plot(kf, color=th["blue"], lw=1.8, label="Kalman filtered")
    ax.plot(level, color=th["green"], lw=1.2, ls="--", label="true level")
    ax.set_title("Kalman filter — tracks the hidden level without SMA lag")
    ax.set_xlabel("time")
    ax.legend(fontsize=7)


def dynamic_beta(ax, th):
    rng = np.random.default_rng(33)
    n = 600
    beta_true = np.linspace(0.5, 1.5, n)
    x = rng.normal(0, 1, n)
    y = beta_true * x + rng.normal(0, 0.5, n)
    w = 60
    roll = np.full(n, np.nan)
    for i in range(w, n):
        xs, ys = x[i - w:i], y[i - w:i]
        xc = xs - xs.mean()
        roll[i] = float(np.dot(xc, ys - ys.mean()) / np.dot(xc, xc))
    b, p = 0.5, 1.0
    q_var, r_var = 2e-4, 0.25
    kal = np.empty(n)
    for i in range(n):
        p = p + q_var
        s = x[i] ** 2 * p + r_var
        gain = p * x[i] / s
        b = b + gain * (y[i] - b * x[i])
        p = (1 - gain * x[i]) * p
        kal[i] = b
    ax.plot(beta_true, color=th["green"], lw=2, label="true β (drifting)")
    ax.plot(roll, color=th["gold"], lw=1.1, alpha=.9, label="rolling OLS (60)")
    ax.plot(kal, color=th["blue"], lw=1.5, label="Kalman β")
    ax.set_title("Dynamic beta — Kalman tracks the drift; rolling OLS lags and chops")
    ax.set_xlabel("time")
    ax.legend(fontsize=8)


def binomial_convergence(ax, th):
    from math import lgamma
    s, k, t, r, sig = 100.0, 100.0, 1.0, 0.02, 0.2
    bs = _bs_call(s, k, t, r, sig)

    def crr(n):
        dt = t / n
        u = math.exp(sig * math.sqrt(dt))
        d = 1 / u
        p = (math.exp(r * dt) - d) / (u - d)
        j = np.arange(n + 1)
        st = s * u ** j * d ** (n - j)
        lnc = np.array([lgamma(n + 1) - lgamma(jj + 1) - lgamma(n - jj + 1) for jj in j])
        wts = np.exp(lnc + j * math.log(p) + (n - j) * math.log(1 - p))
        return math.exp(-r * t) * float(np.sum(wts * np.maximum(st - k, 0)))

    ns = np.arange(2, 120)
    prices = [crr(int(n)) for n in ns]
    ax.plot(ns, prices, color=th["blue"], lw=1.1, marker=".", ms=3, label="CRR binomial")
    ax.axhline(bs, color=th["green"], ls="--", lw=1.5, label=f"Black–Scholes {bs:.3f}")
    ax.set_title("Binomial → Black–Scholes — odd/even oscillation dies off as n grows")
    ax.set_xlabel("tree steps n")
    ax.set_ylabel("call price")
    ax.legend(fontsize=8)


def variance_reduction(ax, th):
    rng = np.random.default_rng(34)
    s0, k, sig = 100.0, 100.0, 0.2
    true = _bs_call(s0, k, 1.0, 0.0, sig)

    def payoff(z):
        return np.maximum(s0 * np.exp(-sig ** 2 / 2 + sig * z) - k, 0.0)

    def vdc(n):  # van der Corput base 2 = 1-d Halton
        idx = np.arange(1, n + 1)
        out = np.zeros(n)
        f = 0.5
        while idx.any():
            out += f * (idx % 2)
            idx //= 2
            f /= 2
        return out

    ns = 2 ** np.arange(6, 14)
    reps = 40
    curves = {"plain MC": [], "antithetic": [], "Halton QMC": []}
    for n in ns:
        n = int(n)
        errs = {kk: [] for kk in curves}
        h = vdc(n)
        for _ in range(reps):
            z = rng.normal(0, 1, n)
            errs["plain MC"].append(payoff(z).mean() - true)
            z2 = rng.normal(0, 1, n // 2)
            errs["antithetic"].append(0.5 * (payoff(z2) + payoff(-z2)).mean() - true)
            u = (h + rng.uniform()) % 1.0  # random-shifted QMC
            errs["Halton QMC"].append(payoff(_norm_ppf(u)).mean() - true)
        for kk in curves:
            curves[kk].append(float(np.sqrt(np.mean(np.square(errs[kk])))))
    for (kk, v), c in zip(curves.items(), (th["blue"], th["gold"], th["green"])):
        ax.loglog(ns, v, marker="o", ms=4, lw=1.6, color=c, label=kk)
    ax.loglog(ns, curves["plain MC"][0] * (ns[0] / ns) ** 0.5, ls="--", lw=1,
              color=th["muted"], label="~n^(−1/2)")
    _plain_log_ticks(ax)
    ax.set_title("Variance reduction — QMC error falls faster than the MC n^(−1/2) wall")
    ax.set_xlabel("samples n")
    ax.set_ylabel("RMS error of E[max(S−K,0)]")
    ax.legend(fontsize=8)


def mp_spectrum(ax, th):
    rng = np.random.default_rng(35)
    n_assets, t_obs = 100, 252
    x = rng.standard_normal((t_obs, n_assets))
    x += 0.15 * rng.standard_normal((t_obs, 1))  # inject one common factor
    ev = np.linalg.eigvalsh(np.corrcoef(x.T))
    q = n_assets / t_obs
    lp, lm = (1 + math.sqrt(q)) ** 2, (1 - math.sqrt(q)) ** 2
    lam = np.linspace(lm + 1e-4, lp - 1e-4, 300)
    dens = np.sqrt((lp - lam) * (lam - lm)) / (2 * np.pi * q * lam)
    ax.hist(ev, bins=60, density=True, color=th["blue"], alpha=.65, label="empirical eigenvalues")
    ax.plot(lam, dens, color=th["gold"], lw=2, label="Marchenko–Pastur (pure noise)")
    ax.axvline(lp, color=th["muted"], ls="--", lw=1, label=f"λ₊ = {lp:.2f}")
    spike = float(ev.max())
    ax.annotate("common factor", xy=(spike, 0.06), xytext=(spike - 0.9, 0.55),
                color=th["red"], fontsize=9,
                arrowprops=dict(color=th["red"], width=1, headwidth=6))
    ax.set_title("Random matrix theory — noise fills the MP bulk, signal sticks out past λ₊")
    ax.set_xlabel("eigenvalue")
    ax.legend(fontsize=8)


def denoised_frontier(ax, th):
    rng = np.random.default_rng(36)
    n_assets, t_obs = 30, 120
    vols = np.linspace(0.12, 0.30, n_assets)
    corr_true = np.full((n_assets, n_assets), 0.3) + 0.7 * np.eye(n_assets)
    cov_true = np.outer(vols, vols) * corr_true
    mu = 0.03 + 0.4 * vols + rng.normal(0, 0.01, n_assets)
    chol = np.linalg.cholesky(cov_true)
    rets = rng.standard_normal((t_obs, n_assets)) @ chol.T / math.sqrt(12) + mu / 12
    cov_s = np.cov(rets.T) * 12
    d = np.sqrt(np.diag(cov_s))
    corr_s = cov_s / np.outer(d, d)
    ev, vec = np.linalg.eigh(corr_s)
    lp = (1 + math.sqrt(n_assets / t_obs)) ** 2
    noise = ev < lp
    ev2 = ev.copy()
    ev2[noise] = ev[noise].mean()  # eigenvalue clipping
    corr_c = vec @ np.diag(ev2) @ vec.T
    dd = np.sqrt(np.diag(corr_c))
    corr_c = corr_c / np.outer(dd, dd)
    cov_c = np.outer(d, d) * corr_c

    def frontier(cov_est):
        inv = np.linalg.inv(cov_est)
        one = np.ones(n_assets)
        a, b, c = one @ inv @ one, one @ inv @ mu, mu @ inv @ mu
        ms = np.linspace(mu.min() + 0.01, mu.max(), 60)
        out = []
        for m in ms:
            lam = (a * m - b) / (a * c - b * b)
            gam = (c - b * m) / (a * c - b * b)
            w = inv @ (lam * mu + gam * one)
            out.append(math.sqrt(w @ cov_true @ w))  # realized risk on the TRUE cov
        return np.array(out), ms

    for cov_est, c, lab, ls, lw in ((cov_true, th["muted"], "true frontier", "--", 1.2),
                                    (cov_s, th["red"], "sample cov (noisy)", "-", 2),
                                    (cov_c, th["green"], "eigenvalue-clipped", "-", 2)):
        v, m = frontier(cov_est)
        ax.plot(v, m, color=c, lw=lw, ls=ls, label=lab)
    ax.set_title("Denoising the covariance — the clipped frontier sits nearer the truth")
    ax.set_xlabel("realized volatility")
    ax.set_ylabel("expected return")
    ax.legend(fontsize=8)


def copula_tails(ax, th):
    rng = np.random.default_rng(37)
    n, rho, df = 2000, 0.7, 3
    chol = np.linalg.cholesky(np.array([[1, rho], [rho, 1]]))
    zg = rng.standard_normal((n, 2)) @ chol.T
    zt_raw = (rng.standard_normal((n, 2)) @ chol.T) / np.sqrt(rng.chisquare(df, (n, 1)) / df)
    ranks = np.argsort(np.argsort(zt_raw, axis=0), axis=0) + 1
    zt = _norm_ppf(ranks / (n + 1))  # t copula, standard-normal marginals
    ax.scatter(zg[:, 0], zg[:, 1], s=6, color=th["blue"], alpha=.35, label="Gaussian copula")
    ax.scatter(zt[:, 0], zt[:, 1], s=6, color=th["red"], alpha=.35, label="t copula (ν = 3)")
    ax.set_title("Same ρ = 0.7, different copulas — only t clusters in the joint tails")
    ax.set_xlabel("asset A (z)")
    ax.set_ylabel("asset B (z)")
    ax.legend(fontsize=8)


def tail_dependence(ax, th):
    rng = np.random.default_rng(38)
    n, rho, df = 200000, 0.7, 3
    chol = np.linalg.cholesky(np.array([[1, rho], [rho, 1]]))
    zg = rng.standard_normal((n, 2)) @ chol.T
    zt = (rng.standard_normal((n, 2)) @ chol.T) / np.sqrt(rng.chisquare(df, (n, 1)) / df)
    qs = np.linspace(0.005, 0.25, 50)
    for z, c, lab in ((zg, th["blue"], "Gaussian → 0"), (zt, th["red"], "t (ν = 3) → λ > 0")):
        ua = np.argsort(np.argsort(z[:, 0])) / n
        ub = np.argsort(np.argsort(z[:, 1])) / n
        cond = [float(np.mean(ub[ua < q] < q)) for q in qs]
        ax.plot(qs, cond, color=c, lw=2, label=lab)
    ax.set_title("Tail dependence — P(B crashes | A crashes) as the quantile q → 0")
    ax.set_xlabel("quantile q")
    ax.set_ylabel("P(U_B < q | U_A < q)")
    ax.legend(fontsize=8)


def merton_paths(ax, th):
    rng = np.random.default_rng(39)
    steps, dt = 252, 1 / 252
    mu, sig = 0.05, 0.15
    lam, jmu, jsig = 4.0, -0.05, 0.03
    for i in range(5):
        z = rng.normal(0, 1, steps)
        jumps = rng.poisson(lam * dt, steps) * rng.normal(jmu, jsig, steps)
        r = (mu - sig ** 2 / 2) * dt + sig * math.sqrt(dt) * z + jumps
        ax.plot(100 * np.exp(np.cumsum(r)), color=th["palette"][i % len(th["palette"])],
                lw=0.9, alpha=.8)
    z = rng.normal(0, 1, steps)
    gbm = 100 * np.exp(np.cumsum((mu - sig ** 2 / 2) * dt + sig * math.sqrt(dt) * z))
    ax.plot(gbm, color=th["muted"], lw=2, label="pure GBM (same σ)")
    ax.set_title("Merton jump-diffusion — same diffusion σ, plus sudden gaps")
    ax.set_xlabel("days")
    ax.legend(fontsize=8)


def heston_smile(ax, th):
    rng = np.random.default_rng(40)
    s0, t = 100.0, 0.5
    v0, kappa, theta, xi, rho = 0.04, 2.0, 0.04, 0.6, -0.7
    steps, n_paths = 100, 20000
    dt = t / steps
    s = np.full(n_paths, s0)
    v = np.full(n_paths, v0)
    for _ in range(steps):  # full-truncation Euler
        z1 = rng.standard_normal(n_paths)
        z2 = rho * z1 + math.sqrt(1 - rho ** 2) * rng.standard_normal(n_paths)
        vp = np.maximum(v, 0)
        s = s * np.exp(-0.5 * vp * dt + np.sqrt(vp * dt) * z1)
        v = v + kappa * (theta - vp) * dt + xi * np.sqrt(vp * dt) * z2
    strikes = np.arange(80, 125, 5)
    ivs = []
    for k in strikes:
        price = float(np.maximum(s - k, 0).mean())
        lo, hi = 0.01, 1.5
        for _ in range(60):  # bisection on BS vol
            mid = 0.5 * (lo + hi)
            if _bs_call(s0, float(k), t, 0.0, mid) > price:
                hi = mid
            else:
                lo = mid
        ivs.append(0.5 * (lo + hi))
    ax.plot(np.log(strikes / s0), ivs, "o-", color=th["blue"], lw=2, ms=5,
            label="Heston implied vol (MC)")
    ax.axhline(math.sqrt(theta), color=th["muted"], ls="--", lw=1.5, label="flat BS vol")
    ax.set_title("Stochastic volatility makes a smile — Black–Scholes stays flat")
    ax.set_xlabel("log-moneyness ln(K/S)")
    ax.set_ylabel("implied volatility")
    ax.legend(fontsize=8)


def periodogram(ax, th):
    rng = np.random.default_rng(41)
    n = 1024
    white = rng.normal(0, 1, n)
    cyc = rng.normal(0, 0.9, n) + 0.6 * np.sin(2 * np.pi * np.arange(n) / 20)
    for y, c, lab in ((white, th["muted"], "white noise"),
                      (cyc, th["blue"], "noise + 20-bar cycle")):
        y = y - y.mean()
        p = np.abs(np.fft.rfft(y)) ** 2 / n
        p = np.convolve(p, np.ones(5) / 5, mode="same")  # light Daniell smoothing
        f = np.fft.rfftfreq(n)
        ax.semilogy(f[1:], p[1:], color=c, lw=1.2, label=lab)
    ax.axvline(0.05, color=th["green"], ls="--", lw=1.2, label="f = 1/20 = 0.05")
    _plain_log_ticks(ax, "y")
    ax.set_title("Periodogram — a real cycle stands out as a sharp spectral peak")
    ax.set_xlabel("frequency (cycles/bar)")
    ax.set_ylabel("power (log)")
    ax.legend(fontsize=8)


def seasonal_cycle(ax, th):
    rng = np.random.default_rng(42)
    hours = np.arange(9, 17)
    shape = 0.35 + 0.5 * ((hours - 12.5) / 3.5) ** 2
    obs = shape * np.exp(rng.normal(0, 0.06, len(hours)))
    ax.bar(hours, obs, color=th["blue"], alpha=.85, width=0.7)
    ax.set_title("Intraday seasonality — busy open, quiet lunch, busy close")
    ax.set_xlabel("hour of day")
    ax.set_ylabel("mean |return| (%)")
    ax.set_xticks(hours)
    ax.set_xticklabels([f"{h}:00" for h in hours], fontsize=7)


def fama_macbeth_premia(ax, th):
    rng = np.random.default_rng(43)
    t_obs = 120
    truth = {"momentum": 0.30, "value": 0.15, "size": 0.05}
    names = list(truth)
    est, tstat = [], []
    for name in names:
        slopes = rng.normal(truth[name], 1.1, t_obs)  # monthly cross-sectional slopes
        est.append(slopes.mean())
        tstat.append(slopes.mean() / (slopes.std(ddof=1) / math.sqrt(t_obs)))
    colors = [th["green"] if abs(ts) > 2 else th["muted"] for ts in tstat]
    ax.bar(names, est, color=colors, alpha=.85, width=0.5)
    for i, (e, ts) in enumerate(zip(est, tstat)):
        ax.text(i, e + 0.012, f"t = {ts:.1f}", ha="center", color=th["heading"], fontsize=9)
    ax.axhline(0, color=th["muted"], lw=.8)
    ax.set_ylim(top=max(est) * 1.35)
    ax.set_title("Fama–MacBeth premia — only momentum clears the t > 2 bar")
    ax.set_ylabel("monthly premium (%)")


def momentum_deciles(ax, th):
    rng = np.random.default_rng(44)
    dec = np.arange(1, 11)
    mean_r = -0.2 + 0.11 * dec + rng.normal(0, 0.08, 10)
    colors = [th["red"] if v < 0 else th["green"] for v in mean_r]
    ax.bar(dec, mean_r, color=colors, alpha=.85)
    ax.axhline(0, color=th["muted"], lw=.8)
    ax.set_title("Momentum deciles — past winners keep winning (roughly monotone)")
    ax.set_xlabel("momentum decile (1 = losers, 10 = winners)")
    ax.set_ylabel("mean forward return (%)")
    ax.set_xticks(dec)


def event_study_car(ax, th):
    rng = np.random.default_rng(45)
    days = np.arange(-5, 11)
    n_events = 50
    ar = rng.normal(0, 0.9, (n_events, len(days)))
    ar[:, days == 0] += 1.6
    ar[:, days > 0] += 0.08
    aar = ar.mean(0)
    se = ar.std(0, ddof=1) / math.sqrt(n_events)
    car = np.cumsum(aar)
    car_se = np.sqrt(np.cumsum(se ** 2))
    ax.bar(days, aar, color=th["blue"], alpha=.6, label="AAR")
    ax.plot(days, car, color=th["green"], lw=2, marker="o", ms=3, label="CAR")
    ax.fill_between(days, car - 2 * car_se, car + 2 * car_se, color=th["green"], alpha=.15,
                    label="±2 se")
    ax.axvline(0, color=th["muted"], ls="--", lw=1)
    ax.axhline(0, color=th["muted"], lw=.8)
    ax.set_title("Event study — abnormal return spikes at day 0, CAR drifts after")
    ax.set_xlabel("days relative to event")
    ax.set_ylabel("return (%)")
    ax.legend(fontsize=8)


def car_null(ax, th):
    rng = np.random.default_rng(46)
    days = np.arange(-5, 11)
    n_events = 50
    for _ in range(200):  # pseudo-event null cloud
        pseudo = rng.normal(0, 0.9, (n_events, len(days))).mean(0)
        ax.plot(days, np.cumsum(pseudo), color=th["muted"], lw=0.6, alpha=.22)
    ar = rng.normal(0, 0.9, (n_events, len(days)))
    ar[:, days == 0] += 1.6
    ar[:, days > 0] += 0.08
    ax.plot(days, np.cumsum(ar.mean(0)), color=th["green"], lw=2.4, label="real CAR")
    ax.plot([], [], color=th["muted"], lw=1, label="200 pseudo-event CARs (null)")
    ax.axvline(0, color=th["muted"], ls="--", lw=1)
    ax.set_title("The null cloud — a real effect exits the bootstrap band, noise doesn't")
    ax.set_xlabel("days relative to event")
    ax.set_ylabel("CAR (%)")
    ax.legend(fontsize=8)


def futures_curve(ax, th):
    m = np.arange(0, 25)
    spot = 100.0
    contango = spot * 1.005 ** m
    backw = spot * 0.994 ** m
    ax.plot(m, contango, "o-", color=th["red"], lw=2, ms=3, label="contango")
    ax.plot(m, backw, "o-", color=th["green"], lw=2, ms=3, label="backwardation")
    ax.scatter([0], [spot], color=th["gold"], s=110, zorder=5, marker="*", label="spot")
    ax.annotate("", xy=(3, contango[3]), xytext=(9, contango[9]),
                arrowprops=dict(color=th["red"], width=1.2, headwidth=7))
    ax.annotate("", xy=(3, backw[3]), xytext=(9, backw[9]),
                arrowprops=dict(color=th["green"], width=1.2, headwidth=7))
    ax.text(9.6, contango[9] + 1.6, "you pay to roll", color=th["red"], fontsize=8, va="bottom")
    ax.text(9.6, backw[9] - 1.6, "you're paid to roll", color=th["green"], fontsize=8, va="top")
    ax.set_title("Term structure — carry is the slope of the futures curve")
    ax.set_xlabel("maturity (months)")
    ax.set_ylabel("futures price")
    ax.legend(fontsize=8)


def carry_pnl(ax, th):
    rng = np.random.default_rng(47)
    n = 1000
    r = rng.normal(0.045, 0.25, n)
    r[700:706] = [-2.5, -3.5, -2.0, -1.2, -0.8, -0.5]  # the crash
    twin = rng.normal(r.mean(), r.std(), n)
    ax.plot(np.cumsum(r), color=th["red"], lw=1.6, label="carry sleeve (negative skew)")
    ax.plot(np.cumsum(twin), color=th["muted"], lw=1.2, alpha=.9,
            label="Gaussian twin (same mean, σ)")
    ax.axhline(0, color=th["muted"], lw=.8)
    ax.set_title("Carry — pennies in front of the steamroller: steady grind, sudden crash")
    ax.set_xlabel("days")
    ax.set_ylabel("cumulative P&L (R)")
    ax.legend(fontsize=8)


def svi_smile(ax, th):
    rng = np.random.default_rng(48)
    t = 0.25
    a, b, rho, m, sig = 0.008, 0.05, -0.6, 0.02, 0.15  # raw SVI params
    k = np.linspace(-0.35, 0.35, 200)
    w = a + b * (rho * (k - m) + np.sqrt((k - m) ** 2 + sig ** 2))
    kk = np.linspace(-0.32, 0.32, 15)
    wk = a + b * (rho * (kk - m) + np.sqrt((kk - m) ** 2 + sig ** 2))
    iv_mkt = np.sqrt(wk / t) + rng.normal(0, 0.004, len(kk))
    ax.scatter(kk, iv_mkt, s=30, color=th["gold"], zorder=5, label="market IVs")
    ax.plot(k, np.sqrt(w / t), color=th["blue"], lw=2, label="fitted SVI")
    ax.axvline(0, color=th["muted"], ls="--", lw=1)
    ax.set_title("SVI — five parameters trace the whole smile through noisy quotes")
    ax.set_xlabel("log-moneyness k")
    ax.set_ylabel("implied volatility")
    ax.legend(fontsize=8)


def delta_hedge_pnl(ax, th):
    rng = np.random.default_rng(49)
    s0, k, t = 100.0, 100.0, 0.25
    sig_real, sig_hedge = 0.25, 0.20
    steps, n_paths = 52, 3000
    dt = t / steps
    premium = _bs_call(s0, k, t, 0.0, sig_hedge)
    s = np.full(n_paths, s0)
    cash = np.full(n_paths, premium)
    delta_prev = np.zeros(n_paths)
    for i in range(steps):  # short one call, rebalance BS delta at sig_hedge
        tau = t - i * dt
        d1 = (np.log(s / k) + 0.5 * sig_hedge ** 2 * tau) / (sig_hedge * math.sqrt(tau))
        delta = _Phi(d1)
        cash -= (delta - delta_prev) * s
        delta_prev = delta
        s = s * np.exp(-0.5 * sig_real ** 2 * dt
                       + sig_real * math.sqrt(dt) * rng.standard_normal(n_paths))
    pnl = cash + delta_prev * s - np.maximum(s - k, 0)
    ax.hist(pnl, bins=70, color=th["red"], alpha=.75)
    ax.axvline(0, color=th["muted"], lw=1.2)
    ax.axvline(float(pnl.mean()), color=th["gold"], lw=2, label=f"mean {pnl.mean():.2f}")
    ax.set_title("Hedged at 20% vol in a 25% world — the short option bleeds")
    ax.set_xlabel("terminal hedge P&L per option")
    ax.legend(fontsize=8)


def almgren_frontier(ax, th):
    x0, t_h, n = 1.0, 1.0, 50
    sigma, eta = 1.0, 0.1
    tau = t_h / n
    tj = np.linspace(0, t_h, n + 1)
    lams = np.geomspace(1e-3, 50, 60)
    es, vs = [], []
    for lam in lams:
        kap = math.sqrt(lam * sigma ** 2 / eta)
        x = x0 * np.sinh(kap * (t_h - tj)) / math.sinh(kap * t_h)
        trades = -np.diff(x)
        es.append(eta * float(np.sum(trades ** 2)) / tau)
        vs.append(sigma ** 2 * tau * float(np.sum(x[1:] ** 2)))
    twap = np.linspace(x0, 0, n + 1)
    e_twap = eta * float(np.sum(np.diff(twap) ** 2)) / tau
    v_twap = sigma ** 2 * tau * float(np.sum(twap[1:] ** 2))
    ax.plot(vs, es, color=th["blue"], lw=2, label="Almgren–Chriss frontier (λ sweep)")
    ax.scatter([v_twap], [e_twap], color=th["green"], s=60, zorder=5, label="TWAP (patient)")
    ax.scatter([vs[-1]], [es[-1]], color=th["red"], s=60, zorder=5, label="urgent (high λ)")
    ax.set_title("Execution frontier — trade faster: pay more impact, carry less risk")
    ax.set_xlabel("Var[cost]")
    ax.set_ylabel("E[cost]")
    ax.legend(fontsize=8)


def impact_sqrt(ax, th):
    rng = np.random.default_rng(50)
    q = np.geomspace(1e-4, 0.3, 120)
    cost = 30 * np.sqrt(q) * np.exp(rng.normal(0, 0.35, len(q)))
    ax.loglog(q, cost, "o", color=th["blue"], ms=3.5, alpha=.6, label="fills")
    ax.loglog(q, 30 * np.sqrt(q), color=th["red"], lw=2, label="c·√(q/ADV)   (slope ½)")
    _plain_log_ticks(ax)
    ax.set_title("Square-root impact — cost grows with the root of participation")
    ax.set_xlabel("order size / ADV (log)")
    ax.set_ylabel("impact (bps, log)")
    ax.legend(fontsize=8)


def spread_estimators(ax, th):
    rng = np.random.default_rng(51)
    n_days = 900
    idx = np.arange(n_days)
    s_true = np.where(idx < 300, 0.5, np.where(idx < 600, 1.2, 0.8))
    mid = 100.0
    close = np.empty(n_days)
    high = np.empty(n_days)
    low = np.empty(n_days)
    for i in range(n_days):  # Roll model: p = m + s/2 · q
        intra = mid + np.cumsum(rng.normal(0, 0.03, 50))
        mid = float(intra[-1])
        close[i] = mid + s_true[i] / 2 * rng.choice([-1.0, 1.0])
        high[i] = intra.max() + s_true[i] / 2
        low[i] = intra.min() - s_true[i] / 2
    dp = np.diff(close)
    w = 120
    roll = np.full(n_days, np.nan)
    for i in range(w, n_days):
        a, b = dp[i - w:i - 1], dp[i - w + 1:i]
        cov = float(np.mean((a - a.mean()) * (b - b.mean())))
        roll[i] = 2 * math.sqrt(max(-cov, 0.0))
    lh = np.log(high / low)  # Corwin–Schultz 2-day estimator
    beta = lh[:-1] ** 2 + lh[1:] ** 2
    gamma = np.log(np.maximum(high[:-1], high[1:]) / np.minimum(low[:-1], low[1:])) ** 2
    denom = 3 - 2 * math.sqrt(2)
    alpha = (np.sqrt(2 * beta) - np.sqrt(beta)) / denom - np.sqrt(gamma / denom)
    cs_rel = np.maximum(2 * (np.exp(alpha) - 1) / (1 + np.exp(alpha)), 0)
    cs = np.full(n_days, np.nan)
    for i in range(60, n_days - 1):
        cs[i] = float(np.mean(cs_rel[i - 60:i])) * close[i]
    ax.plot(s_true, color=th["green"], lw=2, ls="--", label="true spread")
    ax.plot(roll, color=th["blue"], lw=1.3, label="Roll estimate")
    ax.plot(cs, color=th["gold"], lw=1.3, label="Corwin–Schultz")
    ax.set_title("Spread estimators — recovering the spread from prices alone")
    ax.set_xlabel("days")
    ax.set_ylabel("spread ($)")
    ax.legend(fontsize=8)


def amihud_illiq(ax, th):
    rng = np.random.default_rng(52)
    n = 750
    sd = np.full(n, 0.010)
    sd[400:470] = 0.032
    vol_mult = np.ones(n)
    vol_mult[400:470] = 0.25  # volume dries up in the crisis
    r = rng.normal(0, sd)
    volume = 1.0e6 * vol_mult * np.exp(rng.normal(0, 0.3, n))
    daily = np.abs(r) / (100.0 * volume) * 1e6
    illiq = np.convolve(daily, np.ones(21) / 21, mode="valid")
    ax.plot(np.arange(20, n), illiq, color=th["blue"], lw=1.4)
    ax.axvspan(400, 470, color=th["red"], alpha=.12)
    ax.text(435, float(np.max(illiq)) * 0.97, "liquidity crisis", color=th["red"],
            fontsize=9, ha="center", va="top")
    ax.set_title("Amihud illiquidity — price impact per dollar traded spikes in a crisis")
    ax.set_xlabel("days")
    ax.set_ylabel("rolling |r| / $volume (×10⁶)")


def thompson_posteriors(ax, th):
    rng = np.random.default_rng(53)
    mus = (0.02, 0.05, 0.11)
    sds = (0.030, 0.032, 0.035)
    draws = np.array([rng.normal(m, s, 100000) for m, s in zip(mus, sds)])
    p_best = np.bincount(np.argmax(draws, axis=0), minlength=3) / draws.shape[1]
    x = np.linspace(-0.10, 0.25, 500)
    for m, s, pb, c, lab in zip(mus, sds, p_best, (th["muted"], th["gold"], th["green"]),
                                ("A", "B", "C")):
        pdf = np.exp(-((x - m) / s) ** 2 / 2) / (s * math.sqrt(2 * math.pi))
        ax.plot(x, pdf, color=c, lw=2, label=f"strategy {lab} — P(best) = {pb:.2f}")
        ax.fill_between(x, pdf, color=c, alpha=.15)
    ax.set_title("Thompson sampling — allocate by the probability each sleeve is best")
    ax.set_xlabel("posterior mean R per trade")
    ax.legend(fontsize=8)


def bandit_regret(ax, th):
    rng = np.random.default_rng(54)
    mus = np.array([0.0, 0.3, 0.6])
    horizon, runs = 2000, 20
    best = mus.max()
    reg = {"equal-weight": np.zeros(horizon), "UCB": np.zeros(horizon),
           "Thompson": np.zeros(horizon)}
    for _ in range(runs):
        reg["equal-weight"] += np.cumsum(np.full(horizon, best - mus.mean()))
        for algo in ("UCB", "Thompson"):
            n_i = np.ones(3)
            s_i = mus + rng.normal(0, 1, 3)  # one initial pull each
            inst = np.empty(horizon)
            for t_step in range(horizon):
                if algo == "UCB":
                    idx = int(np.argmax(s_i / n_i + np.sqrt(2 * math.log(t_step + 4) / n_i)))
                else:
                    idx = int(np.argmax(rng.normal(s_i / n_i, 1 / np.sqrt(n_i))))
                s_i[idx] += mus[idx] + rng.normal()
                n_i[idx] += 1
                inst[t_step] = best - mus[idx]
            reg[algo] += np.cumsum(inst)
    t_axis = np.arange(1, horizon + 1)
    for (lab, v), c in zip(reg.items(), (th["red"], th["gold"], th["green"])):
        ax.plot(t_axis, v / runs, color=c, lw=2, label=lab)
    ax.plot(t_axis, 12 * np.log(t_axis + 1), color=th["muted"], ls="--", lw=1.2, label="~log t")
    ax.set_title("Bandit regret — smart allocation pays a log price, naive pays linear")
    ax.set_xlabel("rounds")
    ax.set_ylabel("cumulative regret")
    ax.legend(fontsize=8)


def cusum_alarm(ax, th):
    rng = np.random.default_rng(55)
    n, shift = 300, 150
    r = np.concatenate([rng.normal(0.05, 1, shift), rng.normal(-0.45, 1, n - shift)])
    z = (r - 0.05) / 1.0
    k, h = 0.25, 5.0
    s = np.zeros(n)
    for i in range(1, n):  # one-sided lower CUSUM
        s[i] = max(0.0, s[i - 1] - z[i] - k)
    alarm = int(np.argmax(s > h))
    ax.plot(r, color=th["muted"], lw=0.7, alpha=.7, label="daily R")
    ax.axvspan(shift, n, color=th["red"], alpha=.07)
    ax.axvline(shift, color=th["red"], ls="--", lw=1, label=f"true break t = {shift}")
    ax2 = ax.twinx()
    ax2.plot(s, color=th["blue"], lw=2, label="CUSUM statistic")
    ax2.axhline(h, color=th["gold"], ls="--", lw=1.5, label=f"threshold h = {h:.0f}")
    ax2.plot([alarm], [s[alarm]], "v", color=th["red"], ms=10, label=f"alarm at t = {alarm}")
    ax2.tick_params(colors=th["muted"], labelsize=8)
    ax.set_title("CUSUM — the drift detector fires soon after the edge dies")
    ax.set_xlabel("time")
    ax.legend(fontsize=7, loc="upper left")
    ax2.legend(fontsize=7, loc="center left")


def psr_monitor(ax, th):
    rng = np.random.default_rng(56)
    n = 500
    healthy = rng.normal(0.09, 1, n)
    broken = np.concatenate([rng.normal(0.09, 1, 150), rng.normal(-0.15, 1, n - 150)])

    def psr(r):
        out = np.full(len(r), np.nan)
        for i in range(20, len(r)):
            seg = r[:i]
            sr = seg.mean() / seg.std(ddof=1)
            out[i] = float(_Phi(sr * math.sqrt(i - 1)))
        return out

    ax.plot(psr(healthy), color=th["green"], lw=2, label="healthy strategy")
    ax.plot(psr(broken), color=th["red"], lw=2, label="broken strategy")
    ax.axhline(0.05, color=th["gold"], ls="--", lw=1.5, label="0.05 kill floor")
    ax.set_ylim(-0.03, 1.03)
    ax.set_title("PSR monitor — the probability your Sharpe is real, updated live")
    ax.set_xlabel("trades observed")
    ax.set_ylabel("expanding PSR")
    ax.legend(fontsize=8)


def dl_val_curve(ax, th):
    rng = np.random.default_rng(57)
    ep = np.arange(1, 61)
    train = 1.1 * np.exp(-ep / 12) + 0.05 + rng.normal(0, 0.008, len(ep))
    val = 0.85 * np.exp(-ep / 8) + 0.00045 * (ep - 18) ** 2 + 0.22 + rng.normal(0, 0.012, len(ep))
    best = int(np.argmin(val))
    ax.plot(ep, train, color=th["blue"], lw=2, label="train loss")
    ax.plot(ep, val, color=th["red"], lw=2, label="validation loss")
    ax.axvline(ep[best], color=th["green"], ls="--", lw=1.5, label=f"best epoch = {ep[best]}")
    ax.set_title("The deep-learning U — train keeps falling while validation turns up")
    ax.set_xlabel("epoch")
    ax.set_ylabel("loss")
    ax.legend(fontsize=8)


def gpd_tail_fit(ax, th):
    rng = np.random.default_rng(58)
    n = 4000
    losses = rng.pareto(3.0, n) + 1.0
    xs = np.sort(losses)
    surv = np.arange(n, 0, -1) / n
    u = float(np.quantile(losses, 0.95))
    exc = losses[losses > u] - u
    m, v = exc.mean(), exc.var(ddof=1)
    xi = 0.5 * (1 - m ** 2 / v)  # method-of-moments GPD fit
    beta = 0.5 * m * (m ** 2 / v + 1)
    grid = np.linspace(u, xs[-1], 200)
    tail = (len(exc) / n) * (1 + xi * (grid - u) / beta) ** (-1 / xi)
    ax.loglog(xs[::8], surv[::8], "o", color=th["blue"], ms=3, alpha=.6,
              label="empirical survival")
    ax.loglog(grid, tail, color=th["red"], lw=2, label=f"GPD tail fit (ξ = {xi:.2f})")
    ax.axvline(u, color=th["gold"], ls="--", lw=1.5, label="threshold u (95%)")
    _plain_log_ticks(ax)
    ax.set_title("Peaks over threshold — a GPD line through the tail of the losses")
    ax.set_xlabel("loss (log)")
    ax.set_ylabel("P(L > x) (log)")
    ax.legend(fontsize=8)


def hill_plot(ax, th):
    rng = np.random.default_rng(59)
    # lognormal body + Pareto(α=3) tail: only the top order stats obey the power law
    x = np.concatenate([rng.lognormal(-0.5, 0.35, 4500), 2.0 * (1 + rng.pareto(3.0, 500))])
    x = np.sort(x)[::-1]
    logs = np.log(x)
    ks = np.arange(10, 1500)
    hills = np.array([1.0 / float(np.mean(logs[:k] - logs[k])) for k in ks])
    ax.plot(ks, hills, color=th["blue"], lw=1.2)
    ax.axhline(3.0, color=th["green"], ls="--", lw=1.5, label="true α = 3")
    ax.annotate("plateau — read α here", xy=(280, float(hills[270])), xytext=(600, 4.6),
                color=th["heading"], fontsize=9,
                arrowprops=dict(color=th["muted"], width=1, headwidth=6))
    ax.set_ylim(0, 6)
    ax.set_title("Hill plot — noisy for small k, biased for large k; trust the plateau")
    ax.set_xlabel("k (order statistics used)")
    ax.set_ylabel("tail index estimate α̂")
    ax.legend(fontsize=8)


FIGS = {
    "normal_vs_fat": normal_vs_fat,
    "lln_convergence": lln_convergence,
    "clt_sampling": clt_sampling,
    "compounding_drag": compounding_drag,
    "kelly_curve": kelly_curve,
    "risk_of_ruin": risk_of_ruin,
    "permutation_illustration": permutation_illustration,
    "walk_forward_split": walk_forward_split,
    "overfitting_curve": overfitting_curve,
    "gbm_paths": gbm_paths,
    "regime_shift": regime_shift,
    "multiple_testing": multiple_testing,
    "confidence_interval": confidence_interval,
    "acf_plot": acf_plot,
    "stationary_vs_randomwalk": stationary_vs_randomwalk,
    "vol_clustering": vol_clustering,
    "efficient_frontier": efficient_frontier,
    "capm_sml": capm_sml,
    "pca_variance": pca_variance,
    "brownian_motion": brownian_motion,
    "option_payoff": option_payoff,
    "option_greeks": option_greeks,
    "vol_smile": vol_smile,
    "orderbook": orderbook,
    "price_impact": price_impact,
    "garch_cond_vol": garch_cond_vol,
    "kalman_hedge": kalman_hedge,
    "hmm_regimes": hmm_regimes,
    "var_cvar": var_cvar,
    "bayes_updating": bayes_updating,
    "correlation_scatter": correlation_scatter,
    "hypothesis_test": hypothesis_test,
    "ols_fit": ols_fit,
    "pca_axes": pca_axes,
    "lognormal_terminal": lognormal_terminal,
    "beta_binomial": beta_binomial,
    # expansion figures
    "mutual_info_vs_corr": mutual_info_vs_corr,
    "kelly_capacity": kelly_capacity,
    "kalman_filter_level": kalman_filter_level,
    "dynamic_beta": dynamic_beta,
    "binomial_convergence": binomial_convergence,
    "variance_reduction": variance_reduction,
    "mp_spectrum": mp_spectrum,
    "denoised_frontier": denoised_frontier,
    "copula_tails": copula_tails,
    "tail_dependence": tail_dependence,
    "merton_paths": merton_paths,
    "heston_smile": heston_smile,
    "periodogram": periodogram,
    "seasonal_cycle": seasonal_cycle,
    "fama_macbeth_premia": fama_macbeth_premia,
    "momentum_deciles": momentum_deciles,
    "event_study_car": event_study_car,
    "car_null": car_null,
    "futures_curve": futures_curve,
    "carry_pnl": carry_pnl,
    "svi_smile": svi_smile,
    "delta_hedge_pnl": delta_hedge_pnl,
    "almgren_frontier": almgren_frontier,
    "impact_sqrt": impact_sqrt,
    "spread_estimators": spread_estimators,
    "amihud_illiq": amihud_illiq,
    "thompson_posteriors": thompson_posteriors,
    "bandit_regret": bandit_regret,
    "cusum_alarm": cusum_alarm,
    "psr_monitor": psr_monitor,
    "dl_val_curve": dl_val_curve,
    "gpd_tail_fit": gpd_tail_fit,
    "hill_plot": hill_plot,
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
    print(f"[tutorial figs] wrote {len(FIGS) * 2} PNGs to {OUT}")


if __name__ == "__main__":
    main()
