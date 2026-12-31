import { AppState } from "@/types/vision";

export const ENGLISH_PROMPTS_2027 = [
  "Describe your ideal 2027 morning routine in 90 seconds without pausing.",
  "Explain one trading risk-management rule as if teaching a friend.",
  "Recap yesterday's cricket match or workout using vivid action verbs.",
  "Summarize the top takeaway from the book chapter you read today.",
  "Share a 2-minute reflection on what you are grateful to your family for.",
  "Practice pitching a business or financial goal clearly and calmly.",
  "Review your favorite movie this week—plot, pacing, and cinematography.",
];

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function buildRecentHistory(todayKey: string): Record<string, number> {
  const history: Record<string, number> = {};
  const [y, m, d] = todayKey.split("-").map(Number);
  const baseMs = Date.UTC(y || 2027, (m || 1) - 1, d || 1);
  const sampleScores = [72, 85, 90, 68, 95, 88, 78, 92, 84, 100, 76, 89, 94, 81];
  for (let i = 13; i >= 1; i--) {
    const dt = new Date(baseMs - i * 86400000);
    const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
    history[key] = sampleScores[(13 - i) % sampleScores.length];
  }
  history[todayKey] = 64;
  return history;
}

export function createDefaultState(todayKey = "2027-01-01"): AppState {
  return {
    theme: "obsidian-gold",
    wordOfYear: "DISCIPLINE & ABUNDANCE",
    futureLetter:
      "By December 2027, my days are anchored in calm wealth, strong physique, crisp English articulation, patient trading mastery, fresh nourishment, and unhurried evenings with family and friends.",
    daily: {
      date: todayKey,
      stepsAfterDinner: 6200,
      waterLiters: 2.5,
      cricketDone: true,
      cricketMinutes: 45,
      runDone: true,
      runKm: 3.5,
      freshBreakfast: true,
      freshLunch: true,
      freshDinner: false,
      noJunkOrOutsideFood: true,
      familyHours: 2.0,
      friendsHours: 1.0,
      restHours: 7.5,
      englishSpeakingMinutes: 15,
      englishPromptCompleted: false,
      bookPages: 18,
      currentBook: "The Psychology of Money",
      tradingStudyMinutes: 35,
    },
    weekly: {
      weekLabel: "Week 01 · 2027 Reset",
      movieWatched: false,
      movieTitle: "Interstellar (Rewatch)",
      movieRating: 5,
      movieNote: "Sunday cinema night after hitting 70k weekly steps.",
      weeklyCricketSessions: 3,
      weeklyRunKm: 18.5,
      cleanDaysThisWeek: 5,
    },
    dailyHistory: buildRecentHistory(todayKey),
    finance: {
      currency: "₹",
      monthlyIncome: 120000,
      monthlySavingsGoal: 50000,
      currentMonthSaved: 34500,
      netWorthCurrent: 450000,
      netWorth2027Goal: 1200000,
      tradingCapital: 100000,
      paperTradePnL: 8450,
      entries: [
        {
          id: "fin-1",
          date: todayKey,
          title: "Monthly Wealth Transfer",
          amount: 25000,
          type: "savings",
          category: "Index & Liquid Vault",
        },
        {
          id: "fin-2",
          date: todayKey,
          title: "Trading Learning Sandbox Deposit",
          amount: 9500,
          type: "trading",
          category: "Paper / Practice Capital",
        },
        {
          id: "fin-3",
          date: todayKey,
          title: "Fresh Produce, Fiber & Protein Prep",
          amount: 3200,
          type: "expense",
          category: "Clean Nutrition",
        },
      ],
    },
    tradingLessons: [
      {
        id: "tr-1",
        stage: 1,
        title: "Market Foundations & Order Mechanics",
        subtitle: "Market vs. Limit orders, liquidity, sessions & ticker anatomy",
        duration: "45 min",
        completed: true,
        notes: "Focus on liquid sessions and zero FOMO entries.",
      },
      {
        id: "tr-2",
        stage: 2,
        title: "Candlestick Structure & Price Action",
        subtitle: "Momentum bars, rejection wicks, and volume confirmation",
        duration: "60 min",
        completed: true,
        notes: "Wait for candle close before reading breakouts.",
      },
      {
        id: "tr-3",
        stage: 3,
        title: "Support, Resistance & Trend Mapping",
        subtitle: "Multi-timeframe levels and clean market structure shifts",
        duration: "50 min",
        completed: false,
        notes: "Mark daily & 4H zones before market open.",
      },
      {
        id: "tr-4",
        stage: 4,
        title: "Risk Management & The 1% Rule",
        subtitle: "Stop-loss placement, R:R ratios (1:2+), and position sizing",
        duration: "40 min",
        completed: false,
        notes: "Protect capital first; profit is the byproduct.",
      },
      {
        id: "tr-5",
        stage: 5,
        title: "Trading Psychology & Emotional Edge",
        subtitle: "Eliminating revenge trades and honoring daily max loss",
        duration: "45 min",
        completed: false,
        notes: "Step away after 2 losses; walk & reset.",
      },
      {
        id: "tr-6",
        stage: 6,
        title: "Paper Trading & 100-Trade Journal",
        subtitle: "Forward-testing one A+ setup across 100 logged sessions",
        duration: "Ongoing",
        completed: false,
        notes: "Consistency over excitement.",
      },
    ],
    tradeJournal: [
      {
        id: "tj-1",
        date: todayKey,
        instrument: "NIFTY / Index Paper",
        setup: "Higher-Low Break & Retest",
        riskPercent: 1.0,
        outcome: "Win",
        lesson: "Patience waiting for retest kept stop-loss tight.",
      },
      {
        id: "tj-2",
        date: todayKey,
        instrument: "Chart Study Session",
        setup: "Support Zone Liquidity Sweep",
        riskPercent: 0.5,
        outcome: "Study",
        lesson: "Never chase extended candles mid-range.",
      },
    ],
    visionCards: [
      {
        id: "vc-1",
        pillar: "wealth",
        quarter: "Q1",
        title: "Quiet Wealth & Trading Foundation",
        affirmation: "I build disciplined capital monthly and learn trading from scratch with strict risk rules.",
        metricTarget: "₹12,00,000 Net Worth",
        progress: 38,
        moodTag: "Quiet Luxury · Wealth",
      },
      {
        id: "vc-2",
        pillar: "physical",
        quarter: "Q1",
        title: "Athletic Physique, Cricket & 10K Steps",
        affirmation: "Every evening after dinner I earn my 10,000 steps, hydrate 3.5–4L, run, and play cricket.",
        metricTarget: "10,000 Steps / Day",
        progress: 65,
        moodTag: "Stamina · Physique",
      },
      {
        id: "vc-3",
        pillar: "physical",
        quarter: "Q2",
        title: "Clean Fiber & Protein Kitchen",
        affirmation: "Fresh, fiber- and protein-rich home meals fuel my focus—zero junk, zero outside food.",
        metricTarget: "100% Fresh Meals",
        progress: 74,
        moodTag: "Clean Fuel · Vitality",
      },
      {
        id: "vc-4",
        pillar: "mind",
        quarter: "Q2",
        title: "Fluent English & Daily Reading",
        affirmation: "I read one chapter daily and practice confident English speaking every single day.",
        metricTarget: "24 Books + Daily Speaking",
        progress: 52,
        moodTag: "Articulation · Mind",
      },
      {
        id: "vc-5",
        pillar: "family",
        quarter: "Q3",
        title: "2–3 Hours Family & 1–2 Hours Friends",
        affirmation: "Success feels rich only when shared daily with family and genuine friends.",
        metricTarget: "3.5–5 Hrs Social Presence",
        progress: 80,
        moodTag: "Warmth · Belonging",
      },
      {
        id: "vc-6",
        pillar: "family",
        quarter: "Q4",
        title: "Sacred Rest & Weekly Cinema Night",
        affirmation: "Deep rest restores my energy, and one great movie a week keeps creativity alive.",
        metricTarget: "52 Movies · 8h Rest",
        progress: 60,
        moodTag: "Slow Living · Balance",
      },
    ],
  };
}
