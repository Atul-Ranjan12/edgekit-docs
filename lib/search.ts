import { DOCS_NAV, PROBSTATS_NAV, TUTORIAL_NAV } from "./nav";

export type SearchDoc = {
  title: string;
  href: string;
  section: string;
  keywords: string;
  description: string;
};

// Per-route keywords + one-line description so the palette matches real terms
// (e.g. "permutation", "atr", "risk parity") — not just page titles. Keyed by href;
// any nav item without an entry still appears with title + section only.
const META: Record<string, { keywords: string; description: string }> = {
  "/docs": {
    keywords: "introduction overview prime directive prove edge fake alpha beta look-ahead overfitting",
    description: "What edgekit is and the prime directive: assume every edge is fake until proven.",
  },
  "/docs/installation": {
    keywords: "install pip editable extras io viz ml dev pyarrow matplotlib scikit-learn xgboost lightgbm python version lazy dependencies",
    description: "Install with the extras you need; core stays numpy + pandas.",
  },
  "/docs/quickstart": {
    keywords: "quickstart first result backtest permutation size report ten minutes example",
    description: "A causally-validated backtest, permutation p-value and all, in ten minutes.",
  },
  "/docs/pipeline": {
    keywords: "pipeline load backtest prove size ship stages order mental model",
    description: "The five stages — load, backtest, prove, size, ship — and why order matters.",
  },
  "/docs/concepts/r-multiples": {
    keywords: "r-multiple risk reward units stop distance dollars sizing scalar expectancy",
    description: "Why edgekit prices everything in R and applies dollars once, later.",
  },
  "/docs/concepts/causality": {
    keywords: "causality look-ahead bias lag shift future leak gap-aware fills property test warmup",
    description: "No look-ahead: indicators are unlagged, you lag explicitly, and CI proves it.",
  },
  "/docs/concepts/ohlc": {
    keywords: "ohlc bars contract datetimeindex utc resample timeframe sessions rth integrity split as_ohlc",
    description: "The bar-frame contract: loading, resampling, sessions, and integrity checks.",
  },
  "/docs/concepts/gauntlet": {
    keywords: "validation gauntlet permutation mcpt walk-forward regime cost stress is-it-beta parameter robustness pbo deflated sharpe overfit p-value",
    description: "The nine-step gauntlet that decides whether an edge is real.",
  },
  "/docs/guides/playground": {
    keywords: "playground browser pyodide api key claude gemini openai ollama agent crypto binance csv chart notebook sealed holdout chat replay monte carlo parameters sweep panels trades random entry research papers sources memory activity log account simulator position sizing drawdown prop 100k stocks forex etf twelve data privacy keys multiple models scorecard sharpe risk reward",
    description: "Write, test and try to kill a crypto strategy without leaving the browser.",
  },
  "/docs/guides/claude-code": {
    keywords: "claude code mcp server edgekit-mcp model context protocol agent tools plugin mission terse skill workspace journal hypothesis sealed year seal_read evaluate evaluate_book token saving fewer tokens lean profile full core find_tools caveman rtk cursor install github",
    description: "Run the whole research loop from Claude Code with the MCP server, using fewer tokens.",
  },
  "/docs/guides/first-backtest": {
    keywords: "first backtest trade frame trade_stats gap-aware fills cost run_bar_loop columns",
    description: "Load, backtest, and read the trade frame and its statistics.",
  },
  "/docs/guides/proving-an-edge": {
    keywords: "prove edge permutation null_stat mcpt cost stress is-it-beta walk-forward param sweep pbo deflated sharpe",
    description: "Put a strategy through the full gauntlet in practice.",
  },
  "/docs/guides/prop-firm": {
    keywords: "prop firm challenge sizing size_to_dd drawdown budget daily cap ftmo cryptofundtrader brightfunded pass rate days to pass haircut",
    description: "From an R-stream to dollars sized to a prop-firm drawdown budget.",
  },
  "/docs/guides/custom-strategy": {
    keywords: "custom strategy basestrategy prepare entry exit entryintent backtest subclass indicators lag",
    description: "Subclass BaseStrategy: prepare, entry, exit — then backtest it.",
  },
  "/docs/guides/ml-meta-labeling": {
    keywords: "machine learning meta-labeling triple-barrier features purged walk-forward embargo make_model metalabeler export trees cloud cbot leakage",
    description: "Meta-label a signal, validate without leakage, export cloud-safe trees.",
  },
  "/docs/guides/reports": {
    keywords: "reports charts viz report tear sheet equity drawdown monthly heatmap monte carlo themes html base64",
    description: "Build charts and self-contained HTML reports from a backtest.",
  },
  "/docs/api": {
    keywords: "api reference modules import edgekit overview lazy dependencies",
    description: "Every public function, module by module.",
  },
  "/docs/api/core": {
    keywords: "core ohlc as_ohlc lag signal trade trades_to_frame bootstrap_rng r-multiple types",
    description: "R-multiple + OHLC contract, lag(), Signal/Trade, RNG.",
  },
  "/docs/api/data": {
    keywords: "data load_bars resample_ohlcv rth_mask to_ny integrity_report stitch chronological_split fetch_binance hashed_parquet_cache timeframe",
    description: "Load, fetch, resample, sessions, integrity, cache, splits.",
  },
  "/docs/api/indicators": {
    keywords: "indicators atr adx donchian hawkes rsi zscore ema sma true_range rolling_beta residualize half_life cross_sectional_rank causal",
    description: "Vectorised, causal indicators — atr, adx, donchian, hawkes, rsi, hedge.",
  },
  "/docs/api/engine": {
    keywords: "engine run_bar_loop strategy protocol entryintent fill_entry fill_stop run_backtest engineconfig backtestresult gap-aware pessimistic",
    description: "The R-multiple backtest loop, Strategy interface, and prop-firm engine.",
  },
  "/docs/api/costs": {
    keywords: "costs costmodel pipcostmodel cost_stress spread swap slippage commission r_cost scaled",
    description: "Transaction-cost models (fraction & pips) and the cost-stress harness.",
  },
  "/docs/api/metrics": {
    keywords: "metrics trade_stats equity_stats sharpe sortino profit_factor max_drawdown mar cagr dd_matched_size expectancy win rate",
    description: "Trade & equity statistics — PF, MAR, Sharpe/Sortino, drawdown, sizing.",
  },
  "/docs/api/sizing": {
    keywords: "sizing risk_parity hrp vol_target cppi dd_throttle size_to_dd inverse-vol hierarchical drawdown budget",
    description: "Position sizing: risk-parity, HRP, vol-target, CPPI, DD-throttle.",
  },
  "/docs/api/validation": {
    keywords: "validation permute_ohlc permute_returns mcpt pbo_cscv deflated_sharpe walk_forward oos_split is_it_beta param_sweep regime block_bootstrap_mc dd95 permutation p-value gauntlet",
    description: "The gauntlet — permutation, PBO, deflated Sharpe, walk-forward, beta.",
  },
  "/docs/api/strategy": {
    keywords: "strategy basestrategy orb opening range breakout keltner rsi2 mean reversion statarb pairs hawkes backtest",
    description: "The Strategy base class and the built-in strategy zoo.",
  },
  "/docs/api/portfolio": {
    keywords: "portfolio combine allocation_sweep correlation books risk-parity weights oos",
    description: "Combine strategy books, sweep allocations, correlation.",
  },
  "/docs/api/challenge": {
    keywords: "challenge challengerules simulate days_to_pass ftmo cryptofundtrader brightfunded pass rate prop firm phase targets",
    description: "Prop-firm evaluation simulator — pass-rate and days-to-pass.",
  },
  "/docs/api/viz": {
    keywords: "viz charts matplotlib themes equity drawdown monthly heatmap mc_fan r_histogram corr_heatmap candles tear sheet rolling seasonality qq",
    description: "Chart vocabulary — equity, drawdown, heatmaps, Monte-Carlo fan, tear sheet.",
  },
  "/docs/api/report": {
    keywords: "report html self-contained kpi cards tables chart caveat tear_sheet three_report_suite base64 themes",
    description: "Self-contained HTML report builder and the tear sheet.",
  },
  "/docs/api/ml": {
    keywords: "ml machine learning build_features triple_barrier uniqueness_weights walk_forward_windows purgedkfold make_model metalabeler export_trees emit_python emit_csharp shuffle_label_gate",
    description: "Features, triple-barrier labels, purged walk-forward, tree export.",
  },
  "/docs/examples/orb-gauntlet": {
    keywords: "example orb opening range breakout gauntlet walkthrough demonstration net-negative costs rejected",
    description: "A full walkthrough — watch the gauntlet reject an opening-range breakout.",
  },
  "/docs/gallery": {
    keywords: "chart gallery visualization charts monte carlo fan equity drawdown heatmap examples rendered pretty images",
    description: "Every viz chart rendered in both themes, with the code that produced it.",
  },
  "/docs/roadmap": {
    keywords: "roadmap future improvements planned ideas performance breadth live deployment rigor developer experience",
    description: "Where edgekit is headed — proposed improvements, grouped by theme.",
  },
  "/docs/api/timeseries": {
    keywords: "time series analysis autocorrelation acf pacf stationarity variance ratio hurst adf volatility clustering feature engineering make_features returns ewma",
    description: "Time-series analysis + feature engineering — ACF/PACF, variance-ratio, Hurst, features.",
  },
  "/tutorials": {
    keywords: "tutorial course learn algorithmic trading from scratch math probability backtesting monte carlo strategies",
    description: "A complete algorithmic-trading course — foundations to capstone.",
  },
  "/tutorials/time-series-analysis": {
    keywords: "time series analysis ohlc stationarity autocorrelation acf pacf variance ratio hurst random walk mean reversion volatility clustering seasonality differencing",
    description: "Stationarity, autocorrelation, persistence, and volatility clustering in price series.",
  },
  "/tutorials/feature-engineering": {
    keywords: "feature engineering features returns momentum volatility rsi atr calendar lags normalization leakage look-ahead selection",
    description: "Turning OHLC bars into causal features for rules and models.",
  },
  "/tutorials/monte-carlo": {
    keywords: "monte carlo bootstrap permutation test mcpt confidence cone risk of ruin path simulation null distribution",
    description: "Bootstrap, the permutation test, path simulation, and risk of ruin.",
  },
  "/tutorials/the-math-of-edge": {
    keywords: "expectancy r-multiple win rate kelly criterion risk of ruin law of large numbers payoff ratio",
    description: "Expectancy, Kelly, and the math of a real edge.",
  },
  "/tutorials/information-theory": {
    keywords: "information theory entropy mutual information kl divergence information coefficient kelly bits channel capacity",
    description: "Entropy, mutual information, and edge measured in bits.",
  },
  "/tutorials/kalman-and-state-space": {
    keywords: "kalman filter state space smoothing dynamic beta hedge ratio particle filter predict update gain",
    description: "The predict-update loop, dynamic betas, and why Kalman beats rolling OLS.",
  },
  "/tutorials/numerical-methods": {
    keywords: "numerical methods root finding newton bisection binomial tree finite difference variance reduction antithetic control variate sobol halton quasi monte carlo",
    description: "Root-finding, trees, and Monte-Carlo variance reduction.",
  },
  "/tutorials/random-matrix-theory": {
    keywords: "random matrix theory marchenko pastur eigenvalue clipping denoising covariance shrinkage ledoit wolf eigenportfolio",
    description: "Marchenko-Pastur, eigenvalue clipping, and cleaning noisy correlation matrices.",
  },
  "/tutorials/copulas-and-dependence": {
    keywords: "copula dependence kendall spearman rank correlation tail dependence sklar gaussian t-copula diversification crash",
    description: "Rank correlation, copulas, and why diversification fails in the tails.",
  },
  "/tutorials/extreme-value-theory": {
    keywords: "extreme value theory evt gev gpd peaks over threshold hill estimator tail index var extrapolation",
    description: "GEV, GPD, the Hill estimator, and VaR beyond the sample.",
  },
  "/tutorials/jumps-and-stochastic-vol": {
    keywords: "jump diffusion merton heston stochastic volatility poisson smile fat tails leverage effect",
    description: "Merton jumps and Heston stochastic vol — where GBM breaks.",
  },
  "/tutorials/fourier-and-cycles": {
    keywords: "fourier spectral analysis periodogram spectral density cycles seasonality frequency dft white noise",
    description: "The periodogram, spectral density, and honest cycle detection.",
  },
  "/tutorials/factor-investing": {
    keywords: "cross-sectional factor investing momentum value quality fama macbeth newey west portfolio sorts deciles factor zoo",
    description: "Portfolio sorts, Fama-MacBeth, and the cross-sectional toolkit.",
  },
  "/tutorials/event-studies": {
    keywords: "event study car aar abnormal return seasonality calendar effects bootstrap null estimation window",
    description: "CAR/AAR methodology and testing calendar effects honestly.",
  },
  "/tutorials/carry-and-term-structure": {
    keywords: "carry term structure contango backwardation roll yield futures curve funding rate basis perp crypto fx",
    description: "Roll yield, futures curves, and funding-rate carry.",
  },
  "/tutorials/volatility-surface": {
    keywords: "volatility surface smile skew svi implied vol variance swap delta hedging gamma realized implied",
    description: "The smile, SVI, variance swaps, and delta-hedging P&L.",
  },
  "/tutorials/optimal-execution": {
    keywords: "optimal execution almgren chriss market impact square root law twap vwap implementation shortfall participation",
    description: "Almgren-Chriss, the square-root law, and execution scheduling.",
  },
  "/tutorials/microstructure-estimators": {
    keywords: "microstructure roll spread corwin schultz amihud illiquidity kyle lambda vpin tick rule bid ask bounce",
    description: "Spread, impact, and toxicity estimated from OHLCV alone.",
  },
  "/tutorials/bandits-and-allocation": {
    keywords: "bandits multi-armed thompson sampling ucb explore exploit regret online allocation strategy book",
    description: "UCB, Thompson sampling, and allocating capital across strategies.",
  },
  "/tutorials/live-monitoring": {
    keywords: "live monitoring cusum drift detection probabilistic sharpe kill switch reconciliation sequential testing",
    description: "CUSUM, PSR monitoring, and kill switches set before going live.",
  },
  "/tutorials/deep-learning-skeptic": {
    keywords: "deep learning neural networks lstm transformer overfitting signal to noise non-stationarity leakage skeptic",
    description: "Why deep learning struggles on daily bars, and where it earns its keep.",
  },
  "/docs/guides/pairs-gauntlet": {
    keywords: "pairs trading cointegration kalman hedge spread z-score gauntlet permutation guide",
    description: "A pairs strategy taken end-to-end through the validation gauntlet.",
  },
  "/docs/guides/event-study": {
    keywords: "event study guide car bootstrap null band multiple testing honest",
    description: "Build an event study that survives its own null.",
  },
  "/docs/api/dependence": {
    keywords: "dependence copula kendall spearman tail dependence mst api",
    description: "Rank correlations, copulas, and tail dependence.",
  },
  "/docs/api/sim": {
    keywords: "simulation gbm merton heston garch regime paths antithetic halton api",
    description: "Path simulators and variance-reduction tools.",
  },
  "/docs/api/microstructure": {
    keywords: "microstructure roll spread corwin schultz amihud kyle vpin tick rule api",
    description: "Liquidity and spread estimators from OHLCV.",
  },
  "/docs/api/orderflow": {
    keywords: "order flow orderflow order book orderbook depth delta cvd cumulative volume delta footprint volume profile tape heatmap aggTrades binance tardis free data download level 2 l2 dom imbalance microprice ofi api",
    description: "Free order-flow and order-book data, downloaded to your own disk, with delta, CVD, footprints and depth.",
  },
  "/docs/api/execution": {
    keywords: "execution almgren chriss impact twap vwap shortfall api",
    description: "Optimal execution schedules and cost decomposition.",
  },
  "/docs/api/allocate": {
    keywords: "allocate bandits thompson ucb ewma regret api",
    description: "Online allocation across a book of strategies.",
  },
  "/docs/api/monitor": {
    keywords: "monitor cusum psr kill switch reconcile live api",
    description: "Drift detection and kill-switch rules for live strategies.",
  },
  "/probstats": {
    keywords: "probability statistics quant series course theory intuition overview",
    description: "The complete probability & statistics theory course, built for intuition.",
  },
  "/probstats/thinking-in-probability": {
    keywords: "probability meaning frequency belief odds fair bets simulation intuition randomness misconceptions",
    description: "What probability actually is — frequencies, beliefs, odds, and the simulation mindset.",
  },
  "/probstats/counting-and-combinatorics": {
    keywords: "counting combinatorics permutations combinations binomial stars bars inclusion exclusion derangements birthday problem",
    description: "Permutations, combinations, inclusion-exclusion, derangements, and the birthday problem.",
  },
  "/probstats/probability-axioms": {
    keywords: "axioms kolmogorov conditional probability bayes theorem independence monty hall base rate law total probability",
    description: "Kolmogorov axioms, conditioning, Bayes, Monty Hall, and the base-rate fallacy.",
  },
  "/probstats/random-variables": {
    keywords: "random variables cdf pmf pdf expectation variance moments mgf lotus indicator tail sum",
    description: "CDFs, expectation, LOTUS, MGFs, and the indicator-variable trick.",
  },
  "/probstats/expectation-and-linearity": {
    keywords: "expectation linearity indicator variables symmetry tail sum trick hat matching expected value",
    description: "Linearity of expectation and the indicator method — the most powerful trick in probability.",
  },
  "/probstats/common-distributions": {
    keywords: "distributions bernoulli binomial geometric poisson exponential gamma beta normal lognormal student t chi-square pareto memoryless",
    description: "The distribution zoo — story, moments, and finance role of every distribution.",
  },
  "/probstats/joint-distributions": {
    keywords: "joint marginal conditional covariance correlation bivariate normal convolution tower property law total variance",
    description: "Joint densities, correlation, the bivariate normal, and the tower property.",
  },
  "/probstats/conditional-expectation": {
    keywords: "conditional expectation tower rule adam eve law total variance best predictor first step analysis",
    description: "E[X|Y] as the best guess — tower rule, law of total variance, and first-step analysis.",
  },
  "/probstats/symmetry-and-exchangeability": {
    keywords: "symmetry exchangeability random permutation uniform positions ballot cycle argument by symmetry",
    description: "Symmetry arguments — exchangeability, random permutations, and answers without computation.",
  },
  "/probstats/transformations-of-random-variables": {
    keywords: "transformations change of variables jacobian convolution min max sums inverse transform density",
    description: "Change of variables, convolutions, min/max, and how densities warp under maps.",
  },
  "/probstats/generating-functions": {
    keywords: "generating functions pgf mgf branching process extinction probability recursion moments",
    description: "PGFs and MGFs as bookkeeping — solving recursions and branching-process extinction.",
  },
  "/probstats/geometric-probability": {
    keywords: "geometric probability meeting problem broken stick bertrand paradox buffon needle area ratio continuous",
    description: "Probability as area — meeting problems, the broken stick, and Bertrand's paradox.",
  },
  "/probstats/balls-bins-and-birthdays": {
    keywords: "balls bins occupancy birthday collisions coupon collector empty bins max load poisson approximation",
    description: "Occupancy problems — birthdays, collisions, empty bins, and Poisson approximation.",
  },
  "/probstats/probability-paradoxes": {
    keywords: "paradoxes st petersburg two envelopes boy girl bertrand box simpson base rate sleeping beauty",
    description: "St. Petersburg, two envelopes, boy-or-girl and friends — where intuition breaks and why.",
  },
  "/probstats/inequalities-and-bounds": {
    keywords: "markov chebyshev jensen cauchy schwarz hoeffding chernoff union bound tail bounds",
    description: "Markov, Chebyshev, Jensen, Hoeffding, and the Chernoff method — with proofs.",
  },
  "/probstats/lln-and-clt": {
    keywords: "law large numbers central limit theorem convergence berry esseen delta method fat tails autocorrelation",
    description: "LLN, CLT with proof sketch, the delta method, and when the CLT fails.",
  },
  "/probstats/order-statistics": {
    keywords: "order statistics min max median uniform beta records german tank probability integral transform extremes",
    description: "Distributions of min/median/max, records, and the probability integral transform.",
  },
  "/probstats/martingales-and-stopping": {
    keywords: "martingale optional stopping gamblers ruin wald identity ballot abracadabra filtration",
    description: "Martingales, optional stopping, gambler's ruin, and Wald's identity.",
  },
  "/probstats/markov-chains": {
    keywords: "markov chains transition matrix stationary distribution first step analysis hitting times absorbing hh ht",
    description: "Transition matrices, stationary distributions, and first-step analysis.",
  },
  "/probstats/gamblers-ruin-and-fair-games": {
    keywords: "gamblers ruin fair games first step analysis difference equations ruin probability duration biased random walk risk of ruin",
    description: "Gambler's ruin solved three ways — difference equations, martingales, and symmetry.",
  },
  "/probstats/poisson-processes": {
    keywords: "poisson process exponential interarrival thinning superposition compound inspection paradox memoryless",
    description: "Poisson processes, thinning, compound sums, and the inspection paradox.",
  },
  "/probstats/random-walks-and-brownian-motion": {
    keywords: "random walk brownian motion reflection principle first passage arcsine recurrence hitting time quadratic variation",
    description: "The reflection principle, first-passage times, and Brownian hitting problems.",
  },
  "/probstats/probability-brainteasers": {
    keywords: "brainteasers coupon collector 100 prisoners airplane seat broken stick two envelopes buffon needle puzzles",
    description: "The brainteaser canon — coupon collector, 100 prisoners, airplane seat, and more, fully solved.",
  },
  "/probstats/estimators-and-sampling": {
    keywords: "estimators bias variance mse consistency efficiency cramer rao fisher information sufficiency n-1",
    description: "Bias-variance-MSE, Cramér-Rao, Fisher information, and why n−1.",
  },
  "/probstats/maximum-likelihood": {
    keywords: "maximum likelihood mle method moments invariance asymptotic normality fisher information uniform non-regular",
    description: "MLE derivations, asymptotics, and the method of moments.",
  },
  "/probstats/hypothesis-testing": {
    keywords: "hypothesis testing p-value power neyman pearson type I II confidence interval duality sample size peeking",
    description: "Neyman-Pearson, p-values done right, power, and CI-test duality.",
  },
  "/probstats/bayesian-inference": {
    keywords: "bayesian prior posterior conjugate beta binomial normal normal gamma poisson credible interval map shrinkage",
    description: "Conjugate priors derived, credible vs confidence, and Bayesian updating.",
  },
  "/probstats/regression-inference": {
    keywords: "regression ols gauss markov blue projection hat matrix omitted variable bias multicollinearity heteroskedasticity attenuation regression to mean",
    description: "OLS from calculus and geometry, Gauss-Markov, OVB, and regression to the mean.",
  },
  "/probstats/multiple-testing-and-paradoxes": {
    keywords: "multiple testing bonferroni fdr benjamini hochberg p-hacking simpsons paradox berkson survivorship max sharpe",
    description: "FWER, FDR, Simpson's paradox, and the expected max Sharpe of N random strategies.",
  },
  "/probstats/resampling-and-bootstrap": {
    keywords: "bootstrap jackknife permutation test resampling block bootstrap percentile interval empirical cdf",
    description: "The bootstrap, jackknife, permutation tests, and when resampling fails.",
  },
  "/probstats/time-series-statistics": {
    keywords: "stationarity autocorrelation ar ma unit root spurious regression effective sample size white noise ljung box",
    description: "Stationarity, AR(1) worked fully, spurious regression, and effective sample size.",
  },
  "/probstats/monte-carlo-methods": {
    keywords: "monte carlo inverse transform acceptance rejection box muller cholesky importance sampling variance reduction pi",
    description: "Sampling algorithms, importance sampling, and Monte-Carlo error analysis.",
  },
  "/probstats/problem-solving-drills": {
    keywords: "drills strategy practice problems fermi estimation market making dice games expected value reasoning",
    description: "A mixed 12-problem gauntlet plus a playbook for attacking any probability problem.",
  },
};

export const SEARCH_INDEX: SearchDoc[] = [...DOCS_NAV, ...TUTORIAL_NAV, ...PROBSTATS_NAV].flatMap((section) =>
  section.items.map((item) => ({
    title: item.title,
    href: item.href,
    section: section.title,
    keywords: META[item.href]?.keywords ?? "",
    description: META[item.href]?.description ?? "",
  })),
);

export function searchDocs(query: string, limit = 12): SearchDoc[] {
  const q = query.trim().toLowerCase();
  if (!q) return SEARCH_INDEX.slice(0, 8);
  const terms = q.split(/\s+/);
  const scored = SEARCH_INDEX.map((doc) => {
    const hay = `${doc.title} ${doc.section} ${doc.keywords} ${doc.description}`.toLowerCase();
    let score = 0;
    for (const t of terms) {
      if (!hay.includes(t)) return { doc, score: -1 };
      if (doc.title.toLowerCase().includes(t)) score += 10;
      if (doc.keywords.toLowerCase().includes(t)) score += 4;
      if (doc.section.toLowerCase().includes(t)) score += 2;
      score += 1;
    }
    return { doc, score };
  });
  return scored
    .filter((s) => s.score >= 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.doc);
}
