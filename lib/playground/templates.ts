// Starting points. All are textbook ideas from the public edgekit templates: useful for learning the
// interface and seeing how the gauntlet behaves, not as edges.
const IMPORTS = `import numpy as np
import pandas as pd
import edgekit as ek
from edgekit.core import lag
from edgekit.engine import EntryIntent
from edgekit.indicators import atr, donchian, ema, rsi, sma
`;

export const TEMPLATES: { id: string; name: string; blurb: string; code: string }[] = [
  {
    id: "sma", name: "Moving-average cross", blurb: "Trend following in its plainest form.",
    code: `${IMPORTS}

class SmaCross(ek.strategy.BaseStrategy):
    """Go with the fast average when it crosses the slow one. Exit on the opposite cross."""

    def __init__(self, fast=20, slow=100, atr_n=20, stop_mult=2.5):
        self.fast, self.slow, self.atr_n, self.stop_mult = fast, slow, atr_n, stop_mult

    def prepare(self, bars):
        # Runs once. lag() shifts an indicator by one bar, so bar i only sees data up to i-1.
        o, h, l, c = (bars[k].to_numpy(float) for k in ("open", "high", "low", "close"))
        return dict(o=o, fast=lag(sma(c, self.fast)), slow=lag(sma(c, self.slow)),
                    atr=lag(atr(h, l, c, self.atr_n)))

    def entry(self, bars, P, i):
        f, s, a = P["fast"], P["slow"], P["atr"][i]
        if not a > 0:                       # also false while the indicators warm up
            return None
        if f[i] > s[i] and f[i - 1] <= s[i - 1]:
            return EntryIntent(1, P["o"][i], self.stop_mult * a)
        if f[i] < s[i] and f[i - 1] >= s[i - 1]:
            return EntryIntent(-1, P["o"][i], self.stop_mult * a)
        return None

    def exit(self, bars, P, pos, i):
        # The engine checks pos["stop"] first. Return a price to close, or None to hold.
        if (P["fast"][i] - P["slow"][i]) * pos["d"] < 0:
            return P["o"][i]
        return None
`,
  },
  {
    id: "volbreak", name: "Volatility-gated breakout", blurb: "Channel breaks, taken only when volatility is clustering.",
    code: `${IMPORTS}from edgekit.indicators import hawkes


class GatedBreakout(ek.strategy.BaseStrategy):
    """Buy or sell a channel break, but only while volatility is feeding on itself."""

    def __init__(self, channel=20, kappa=0.1, gate_q=0.7, stop_mult=2.0):
        self.channel, self.kappa, self.gate_q, self.stop_mult = channel, kappa, gate_q, stop_mult

    def prepare(self, bars):
        o, h, l, c = (bars[k].to_numpy(float) for k in ("open", "high", "low", "close"))
        move = np.abs(np.diff(np.log(c), prepend=np.log(c[0])))
        heat = hawkes(move, self.kappa)
        gate = pd.Series(heat).rolling(100).quantile(self.gate_q).to_numpy()
        up, lo = donchian(h, l, self.channel)
        return dict(o=o, h=h, l=l, hot=lag(heat) > lag(gate), upper=lag(up), lower=lag(lo),
                    middle=lag((up + lo) / 2), atr=lag(atr(h, l, c, 20)))

    def entry(self, bars, P, i):
        a = P["atr"][i]
        if not P["hot"][i] or not a > 0:
            return None
        if P["h"][i] >= P["upper"][i]:      # a stop order at the band, filled where it trades
            return EntryIntent(1, P["upper"][i], self.stop_mult * a)
        if P["l"][i] <= P["lower"][i]:
            return EntryIntent(-1, P["lower"][i], self.stop_mult * a)
        return None

    def exit(self, bars, P, pos, i):
        m, o = P["middle"][i], P["o"][i]
        if pos["d"] > 0 and P["l"][i] <= m:
            return min(m, o)
        if pos["d"] < 0 and P["h"][i] >= m:
            return max(m, o)
        return None
`,
  },
  {
    id: "revert", name: "Bollinger reversion", blurb: "Buy the stretched close and sell it back at the average.",
    code: `${IMPORTS}

class BollingerRevert(ek.strategy.BaseStrategy):
    """Buy a close far below its average. Sell at the average, or at the stop."""

    def __init__(self, n=20, k=2.0, stop_mult=2.5):
        self.n, self.k, self.stop_mult = n, k, stop_mult

    def prepare(self, bars):
        o, h, l, c = (bars[k].to_numpy(float) for k in ("open", "high", "low", "close"))
        mid, sd = sma(c, self.n), pd.Series(c).rolling(self.n).std().to_numpy()
        return dict(o=o, h=h, prev=lag(c), middle=lag(mid), lower=lag(mid - self.k * sd),
                    atr=lag(atr(h, l, c, 20)))

    def entry(self, bars, P, i):
        a = P["atr"][i]
        if a > 0 and P["prev"][i] < P["lower"][i]:
            return EntryIntent(1, P["o"][i], self.stop_mult * a)
        return None

    def exit(self, bars, P, pos, i):
        if P["h"][i] >= P["middle"][i]:
            return max(P["middle"][i], P["o"][i])
        return None
`,
  },
  {
    id: "delta", name: "Breakout with order flow", blurb: "A channel break, taken only when aggressive buyers or sellers drove it. Needs a crypto market.",
    code: `${IMPORTS}from edgekit.indicators import zscore


class DeltaBreakout(ek.strategy.BaseStrategy):
    """Trade a channel break only when order flow agrees: the breaking bar's delta was unusually one-sided."""

    def __init__(self, channel=20, flow_n=50, flow_z=1.0, stop_mult=2.0):
        self.channel, self.flow_n, self.flow_z, self.stop_mult = channel, flow_n, flow_z, stop_mult

    def prepare(self, bars):
        if "delta" not in bars.columns:
            raise ValueError("This market has no order flow. Load a crypto market, or a CSV with a buy_volume column.")
        o, h, l, c = (bars[k].to_numpy(float) for k in ("open", "high", "low", "close"))
        delta = bars["delta"].to_numpy(float)        # bought at the ask minus sold at the bid, per bar
        up, lo = donchian(h, l, self.channel)
        xu, xl = donchian(h, l, max(2, self.channel // 2))
        return dict(o=o, h=h, l=l, prev=lag(c), up=lag(up, 2), lo=lag(lo, 2),   # the channel as it stood before the last bar
                    flow=lag(zscore(delta, self.flow_n)), xu=lag(xu), xl=lag(xl), atr=lag(atr(h, l, c, 20)))

    def entry(self, bars, P, i):
        a, z = P["atr"][i], P["flow"][i]
        if not a > 0:
            return None
        if P["prev"][i] > P["up"][i] and z > self.flow_z:      # closed above the channel on heavy buying
            return EntryIntent(1, P["o"][i], self.stop_mult * a)
        if P["prev"][i] < P["lo"][i] and z < -self.flow_z:     # closed below it on heavy selling
            return EntryIntent(-1, P["o"][i], self.stop_mult * a)
        return None

    def exit(self, bars, P, pos, i):
        if pos["d"] > 0 and P["l"][i] <= P["xl"][i]:
            return min(P["xl"][i], P["o"][i])
        if pos["d"] < 0 and P["h"][i] >= P["xu"][i]:
            return max(P["xu"][i], P["o"][i])
        return None
`,
  },
  {
    id: "cheat", name: "A strategy that cheats", blurb: "One missing lag. See how good it looks, and what catches it.",
    code: `${IMPORTS}

class TooGoodToBeTrue(ek.strategy.BaseStrategy):
    """Buys at the open of bars that go on to close up. Can you spot the leak?"""

    def __init__(self, n=10, stop_mult=2.0):
        self.n, self.stop_mult = n, stop_mult

    def prepare(self, bars):
        o, h, l, c = (bars[k].to_numpy(float) for k in ("open", "high", "low", "close"))
        return dict(o=o, c=c, trend=ema(c, self.n), atr=lag(atr(h, l, c, 20)))   # trend is not lagged

    def entry(self, bars, P, i):
        a = P["atr"][i]
        if a > 0 and P["c"][i] > P["trend"][i] and P["c"][i - 1] <= P["trend"][i - 1]:
            return EntryIntent(1, P["o"][i], self.stop_mult * a)
        return None

    def exit(self, bars, P, pos, i):
        return P["c"][i] if P["c"][i] < P["trend"][i] else None
`,
  },
  {
    id: "blank", name: "Blank strategy", blurb: "Just the interface.",
    code: `${IMPORTS}

class MyStrategy(ek.strategy.BaseStrategy):
    """What do you expect to happen, and who is on the other side of the trade?"""

    def __init__(self, n=20, stop_mult=2.0):
        self.n, self.stop_mult = n, stop_mult

    def prepare(self, bars):
        o, h, l, c = (bars[k].to_numpy(float) for k in ("open", "high", "low", "close"))
        return dict(o=o, h=h, l=l, c=c, atr=lag(atr(h, l, c, 20)))

    def entry(self, bars, P, i):
        # return EntryIntent(direction, price_level, stop_distance)
        return None

    def exit(self, bars, P, pos, i):
        return None
`,
  },
];

/** Starting points for a custom indicator: a function of the bars that returns one line or several. */
export const INDICATORS: { id: string; name: string; blurb: string; code: string }[] = [
  {
    id: "distance", name: "Distance from the average", blurb: "How stretched price is from its own average.",
    code: `import numpy as np
from edgekit.indicators import sma


def indicator(bars, n=50):
    """Distance from the average"""
    c = bars["close"].to_numpy(float)
    avg = sma(c, n)
    # Lines near the price are drawn on the price. Anything else gets its own pane below.
    return {"average": avg, "distance %": (c / avg - 1) * 100}
`,
  },
  {
    id: "efficiency", name: "Trend efficiency", blurb: "Net move divided by the path taken: 1 is a straight line, 0 is chop.",
    code: `import numpy as np
import pandas as pd


def indicator(bars, n=30):
    """Trend efficiency"""
    c = bars["close"]
    net = (c - c.shift(n)).abs()          # how far price got
    path = c.diff().abs().rolling(n).sum()  # how far it travelled to get there
    return {"efficiency": (net / path).to_numpy(float)}
`,
  },
  {
    id: "pressure", name: "Buy pressure", blurb: "Share of recent volume bought at the ask, minus the share sold at the bid. Needs order flow.",
    code: `import numpy as np
import pandas as pd


def indicator(bars, n=50):
    """Buy pressure"""
    if "delta" not in bars.columns:
        raise ValueError("This market has no order flow. Crypto markets do.")
    share = bars["delta"].rolling(n).sum() / bars["volume"].rolling(n).sum()
    return {"buy pressure": share.to_numpy(float)}
`,
  },
  {
    id: "blank", name: "Blank indicator", blurb: "Just the interface.",
    code: `import numpy as np
import pandas as pd
from edgekit.indicators import atr, ema, rsi, sma


def indicator(bars, n=20):
    """My indicator"""
    c = bars["close"].to_numpy(float)
    # Return one array, or a dict of named arrays, with one value per bar.
    return {"line": sma(c, n)}
`,
  },
];
