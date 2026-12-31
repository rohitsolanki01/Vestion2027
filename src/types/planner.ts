export type NavTab =
  | "today"
  | "calendar"
  | "goals"
  | "workout"
  | "focus"
  | "wealth"
  | "journal"
  | "settings";

export type MuscleGroup =
  | "chest"
  | "shoulders"
  | "triceps"
  | "biceps"
  | "abs"
  | "quads"
  | "calves"
  | "back";

export interface PlannerTask {
  id: string;
  title: string;
  time: string; // e.g. "8:00 AM" or "Anytime"
  date: string; // YYYY-MM-DD
  done: boolean;
  tag?: string;
}

export interface HabitItem {
  id: string;
  label: string;
  target: string;
  done: boolean;
  streak: number;
}

export interface GoalStep {
  id: string;
  text: string;
  done: boolean;
}

export interface VisionGoal {
  id: string;
  title: string;
  why: string;
  aimMonth: string;
  targetNumber: string;
  linkedHabit: string;
  pillar: "Wealth" | "Physique" | "Mind" | "Family";
  steps: GoalStep[];
}

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  lastTime: string;
  done: boolean;
  isPR?: boolean;
}

export interface ExerciseBlock {
  id: string;
  name: string;
  muscles: MuscleGroup[];
  bestRecord: string;
  bestWeight: number;
  bestReps: number;
  sets: WorkoutSet[];
}

export interface PersonalBest {
  id: string;
  title: string;
  metric: string;
  date: string;
}

export interface WorkoutHistoryItem {
  id: string;
  date: string;
  title: string;
  summary: string;
}

export interface FinanceEntry {
  id: string;
  date: string;
  title: string;
  amount: number;
  type: "income" | "expense" | "savings" | "trading";
}

export interface TradingModule {
  id: string;
  stage: number;
  title: string;
  focus: string;
  done: boolean;
}

export interface TradeJournalItem {
  id: string;
  date: string;
  instrument: string;
  setup: string;
  outcome: "Win" | "Loss" | "Breakeven" | "Study";
  lesson: string;
}

export interface PlannerState {
  userName: string;
  todayDate: string; // YYYY-MM-DD
  waterLiters: number; // 0 to 4.0L
  waterGoalLiters: number; // 4.0L
  stepsAfterDinner: number; // target 10000
  familyHours: number; // target 2-3h
  friendsHours: number; // target 1-2h
  restHours: number; // target 7.5-8h
  noJunkFood: boolean;
  bookTitle: string;
  bookPagesToday: number;
  englishMinutesToday: number;
  tradingMinutesToday: number;
  weeklyMovieTitle: string;
  weeklyMovieWatched: boolean;
  tasks: PlannerTask[];
  habits: HabitItem[];
  goals: VisionGoal[];
  workoutTitle: string;
  exercises: ExerciseBlock[];
  personalBests: PersonalBest[];
  workoutHistory: WorkoutHistoryItem[];
  currency: string;
  monthlyIncome: number;
  monthlySavingsGoal: number;
  currentMonthSaved: number;
  netWorthCurrent: number;
  netWorth2027Goal: number;
  financeEntries: FinanceEntry[];
  tradingModules: TradingModule[];
  tradeJournal: TradeJournalItem[];
  journalEntry: string;
  englishPromptIndex: number;
}
