export type TimeHorizon = "day" | "week" | "month" | "year";
export type ActiveView = "overview" | "vision" | "habits" | "wealth";
export type PillarKey = "wealth" | "physical" | "mind" | "family";
export type LuxuryTheme = "obsidian-gold" | "ivory-champagne";

export interface DailyHabits {
  date: string; // YYYY-MM-DD
  stepsAfterDinner: number; // target 10000
  waterLiters: number; // target 3.5 (3-4L)
  cricketDone: boolean;
  cricketMinutes: number;
  runDone: boolean;
  runKm: number;
  freshBreakfast: boolean;
  freshLunch: boolean;
  freshDinner: boolean;
  noJunkOrOutsideFood: boolean;
  familyHours: number; // target 2.5 (2-3h)
  friendsHours: number; // target 1.5 (1-2h)
  restHours: number; // target 8h
  englishSpeakingMinutes: number; // target 20m+
  englishPromptCompleted: boolean;
  bookPages: number; // target 20+
  currentBook: string;
  tradingStudyMinutes: number; // target 30m+
}

export interface WeeklyRituals {
  weekLabel: string;
  movieWatched: boolean;
  movieTitle: string;
  movieRating: number;
  movieNote: string;
  weeklyCricketSessions: number;
  weeklyRunKm: number;
  cleanDaysThisWeek: number;
}

export interface FinanceEntry {
  id: string;
  date: string;
  title: string;
  amount: number;
  type: "income" | "expense" | "savings" | "trading";
  category: string;
}

export interface FinanceState {
  currency: string;
  monthlyIncome: number;
  monthlySavingsGoal: number;
  currentMonthSaved: number;
  netWorthCurrent: number;
  netWorth2027Goal: number;
  tradingCapital: number;
  paperTradePnL: number;
  entries: FinanceEntry[];
}

export interface TradingLesson {
  id: string;
  stage: number;
  title: string;
  subtitle: string;
  duration: string;
  completed: boolean;
  notes: string;
}

export interface TradeJournalEntry {
  id: string;
  date: string;
  instrument: string;
  setup: string;
  riskPercent: number;
  outcome: "Win" | "Loss" | "Breakeven" | "Study";
  lesson: string;
}

export interface VisionCard {
  id: string;
  pillar: PillarKey;
  quarter: "Q1" | "Q2" | "Q3" | "Q4";
  title: string;
  affirmation: string;
  metricTarget: string;
  progress: number; // 0-100
  moodTag: string;
}

export interface AppState {
  theme: LuxuryTheme;
  wordOfYear: string;
  futureLetter: string;
  daily: DailyHabits;
  weekly: WeeklyRituals;
  dailyHistory: Record<string, number>; // date -> completion score 0..100
  finance: FinanceState;
  tradingLessons: TradingLesson[];
  tradeJournal: TradeJournalEntry[];
  visionCards: VisionCard[];
}
