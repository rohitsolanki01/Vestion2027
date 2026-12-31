import { MuscleGroup, PlannerState } from "@/types/planner";

export const ENGLISH_PROMPTS = [
  "Explain your #1 2027 financial rule out loud for 90 seconds.",
  "Recap today's cricket or running session using strong action verbs.",
  "Summarize the best insight from the book chapter you read today.",
  "Describe your ideal calm evening with family and friends.",
  "Walk through a trading chart setup clearly from entry to stop-loss.",
];

export function getLocalDateKey(offsetDays = 0): string {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getWeekDatesFrom(anchorDate: string, weekOffset = 0): string[] {
  const [y, m, d] = anchorDate.split("-").map(Number);
  const anchor = new Date(Date.UTC(y || 2027, (m || 1) - 1, d || 1));
  const day = anchor.getUTCDay(); // 0=Sun..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  anchor.setUTCDate(anchor.getUTCDate() + diffToMon + weekOffset * 7);

  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(anchor);
    dt.setUTCDate(anchor.getUTCDate() + i);
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
  });
}

export interface ParsedDayChip {
  title: string;
  time: string;
  dayLabel: string;
  dateOffset: number;
}

export function parseDaySentence(input: string): ParsedDayChip[] {
  const trimmed = input.trim();
  if (!trimmed) return [];

  const parts = trimmed
    .split(/,|;|\band\b|\bthen\b/i)
    .map((p) => p.trim())
    .filter(Boolean);

  return parts.map((segment) => {
    let time = "Anytime";
    let clean = segment;

    const timeMatch = segment.match(
      /\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i
    );
    if (timeMatch) {
      let hr = Number(timeMatch[1]);
      const mins = timeMatch[2] || "00";
      let meridiem = (timeMatch[3] || "").toUpperCase();
      if (!meridiem) {
        meridiem = hr >= 6 && hr <= 11 ? "AM" : "PM";
      }
      if (hr > 12) {
        hr -= 12;
        meridiem = "PM";
      }
      if (hr >= 1 && hr <= 12) {
        time = `${hr}:${mins} ${meridiem}`;
        clean = segment.replace(timeMatch[0], "").trim();
      }
    }

    let dayLabel = "Today";
    let dateOffset = 0;
    if (/\btomorrow\b/i.test(clean)) {
      dayLabel = "Tomorrow";
      dateOffset = 1;
      clean = clean.replace(/\btomorrow\b/i, "").trim();
    } else if (/\bafter dinner\b/i.test(clean) && time === "Anytime") {
      time = "8:30 PM";
    }

    clean = clean.replace(/\s{2,}/g, " ").replace(/^[-–•]/, "").trim();
    const title = clean
      ? clean.charAt(0).toUpperCase() + clean.slice(1)
      : "Planned Task";

    return { title, time, dayLabel, dateOffset };
  });
}

export function parseWorkoutSetInput(input: string): {
  exerciseKeyword: string;
  weight?: number;
  reps?: number;
  muscles: MuscleGroup[];
} | null {
  const s = input.trim().toLowerCase();
  if (!s) return null;

  const match = s.match(/^([a-z\s]+?)\s+(\d+(?:\.\d+)?)\s*(?:x|×|\*)\s*(\d+)$/i);
  const wordOnly = s.match(/^([a-z\s]+)/i);
  const namePart = (match ? match[1] : wordOnly?.[1] || "").trim();
  if (!namePart) return null;

  let muscles: MuscleGroup[] = ["chest", "shoulders"];
  if (/bench|chest|fly|push/.test(namePart)) muscles = ["chest", "shoulders", "triceps"];
  else if (/shoulder|overhead|press|lateral/.test(namePart)) muscles = ["shoulders", "triceps"];
  else if (/tricep|dip/.test(namePart)) muscles = ["triceps"];
  else if (/curl|bicep/.test(namePart)) muscles = ["biceps"];
  else if (/row|pull|lat|deadlift/.test(namePart)) muscles = ["back", "biceps"];
  else if (/squat|leg|run|lunge|cricket/.test(namePart)) muscles = ["quads", "calves"];
  else if (/calf|calves/.test(namePart)) muscles = ["calves"];
  else if (/plank|crunch|abs|core/.test(namePart)) muscles = ["abs"];

  return {
    exerciseKeyword: namePart,
    weight: match ? Number(match[2]) : undefined,
    reps: match ? Number(match[3]) : undefined,
    muscles,
  };
}

export function createDefaultPlannerState(anchorDate = "2027-01-01"): PlannerState {
  const weekDates = getWeekDatesFrom(anchorDate, 0);
  const [mon, tue, wed, thu, fri, sat, sun] = weekDates;

  return {
    userName: "Rohit",
    todayDate: anchorDate,
    waterLiters: 2.5,
    waterGoalLiters: 4.0,
    stepsAfterDinner: 6400,
    familyHours: 2.5,
    friendsHours: 1.5,
    restHours: 7.5,
    noJunkFood: true,
    bookTitle: "The Psychology of Money",
    bookPagesToday: 18,
    englishMinutesToday: 15,
    tradingMinutesToday: 30,
    weeklyMovieTitle: "Interstellar (Cinema Night)",
    weeklyMovieWatched: false,
    tasks: [
      {
        id: "t-1",
        title: "Morning Run & Hydration (1L)",
        time: "7:00 AM",
        date: anchorDate,
        done: true,
        tag: "Physique",
      },
      {
        id: "t-2",
        title: "Learn Trading From Scratch · Module",
        time: "9:30 AM",
        date: anchorDate,
        done: true,
        tag: "Trading",
      },
      {
        id: "t-3",
        title: "English Speaking & Book Chapter",
        time: "1:00 PM",
        date: anchorDate,
        done: false,
        tag: "Mind",
      },
      {
        id: "t-4",
        title: "Cricket Net Session",
        time: "5:30 PM",
        date: anchorDate,
        done: false,
        tag: "Cricket",
      },
      {
        id: "t-5",
        title: "Family Time (2–3 hrs) + Fresh Dinner",
        time: "7:30 PM",
        date: anchorDate,
        done: false,
        tag: "Family",
      },
      {
        id: "t-6",
        title: "10,000 Steps After-Dinner Walk",
        time: "9:00 PM",
        date: anchorDate,
        done: false,
        tag: "Steps",
      },
      // Week calendar items
      { id: "w-1", title: "Leg day & 3.5L water", time: "7:00 AM", date: mon, done: true },
      { id: "w-2", title: "Trading candlesticks study", time: "9:00 AM", date: mon, done: true },
      { id: "w-3", title: "Fresh protein prep (0 junk)", time: "6:30 PM", date: mon, done: true },
      { id: "w-4", title: "5 km easy run", time: "7:00 AM", date: tue, done: true },
      { id: "w-5", title: "English fluency 20m", time: "12:30 PM", date: tue, done: true },
      { id: "w-6", title: "Read 20 pages", time: "9:00 PM", date: tue, done: true },
      { id: "w-7", title: "Push day · Cricket sprint", time: "7:30 AM", date: wed, done: true },
      { id: "w-8", title: "Monthly savings audit", time: "11:00 AM", date: wed, done: false },
      { id: "w-9", title: "After-dinner 10k walk", time: "8:30 PM", date: thu, done: false },
      { id: "w-10", title: "Paper trading backtest", time: "6:00 PM", date: fri, done: false },
      { id: "w-11", title: "Cricket match + friends (2h)", time: "4:00 PM", date: sat, done: false },
      { id: "w-12", title: "Weekly Movie Night + Rest", time: "7:30 PM", date: sun, done: false },
    ],
    habits: [
      { id: "h-1", label: "10,000 Steps After Dinner", target: "10k / day", done: false, streak: 6 },
      { id: "h-2", label: "Fresh Fiber & Protein (0 Junk)", target: "3 meals", done: true, streak: 9 },
      { id: "h-3", label: "Read Book + English Speaking", target: "20p + 20m", done: false, streak: 11 },
      { id: "h-4", label: "Family (2–3h) & Friends (1–2h)", target: "3.5h+", done: true, streak: 14 },
    ],
    goals: [
      {
        id: "g-1",
        title: "Build Financial Freedom & Learn Trading From Scratch",
        why: "Master calm money habits, save consistently every month, and learn price action & risk management from scratch in 2027.",
        aimMonth: "December",
        targetNumber: "₹12,00,000 Net Worth",
        linkedHabit: "Trading Study 30m",
        pillar: "Wealth",
        steps: [
          { id: "gs-1", text: "Master market mechanics & candlestick structure", done: true },
          { id: "gs-2", text: "Automate ₹50,000/month savings vault", done: true },
          { id: "gs-3", text: "Log 100 disciplined paper trades with 1% risk rule", done: false },
          { id: "gs-4", text: "Hit ₹12,00,000 total net worth by Q4 2027", done: false },
        ],
      },
      {
        id: "g-2",
        title: "Peak Physique, Cricket Stamina & 10K Daily Steps",
        why: "Stay lean, energetic, and strong through after-dinner walks, 3–4L water, running, cricket, and 100% fresh home food.",
        aimMonth: "October",
        targetNumber: "365 Clean Days",
        linkedHabit: "10,000 Steps After Dinner",
        pillar: "Physique",
        steps: [
          { id: "gs-5", text: "Lock 10,000 steps after dinner & 3–4L water daily", done: true },
          { id: "gs-6", text: "Zero junk food & zero outside fast food", done: true },
          { id: "gs-7", text: "Play 3+ cricket sessions & run 15+ km weekly", done: false },
          { id: "gs-8", text: "Run a sub-25 min 5K & maintain athletic physique", done: false },
        ],
      },
      {
        id: "g-3",
        title: "Fluent English Speaking & Daily Book Mastery",
        why: "Sharpen communication, mental clarity, and continuous learning every single day.",
        aimMonth: "September",
        targetNumber: "24 Books",
        linkedHabit: "Read Book + English Speaking",
        pillar: "Mind",
        steps: [
          { id: "gs-9", text: "Read 15–20 pages every single day", done: true },
          { id: "gs-10", text: "Practice 20 min spoken English drills daily", done: false },
          { id: "gs-11", text: "Finish 24 high-impact books across finance & mindset", done: false },
        ],
      },
      {
        id: "g-4",
        title: "Sacred Family Time, Friends, Rest & Weekly Cinema",
        why: "Success means nothing without 2–3h daily family warmth, 1–2h with friends, deep rest, and 1 great movie every week.",
        aimMonth: "December",
        targetNumber: "52 Movies",
        linkedHabit: "Family (2–3h) & Friends (1–2h)",
        pillar: "Family",
        steps: [
          { id: "gs-12", text: "Protect 2–3 hours daily for family & 1–2h for friends", done: true },
          { id: "gs-13", text: "Sleep 7.5–8 hours nightly for deep recovery", done: true },
          { id: "gs-14", text: "Enjoy 1 curated movie night every single week", done: false },
        ],
      },
    ],
    workoutTitle: "Push day · Athletic Conditioning",
    exercises: [
      {
        id: "ex-1",
        name: "Bench press",
        muscles: ["chest", "shoulders", "triceps"],
        bestRecord: "Best 185 lb × 5",
        bestWeight: 185,
        bestReps: 5,
        sets: [
          { id: "s-1", weight: 185, reps: 5, lastTime: "185 × 5", done: true },
          { id: "s-2", weight: 185, reps: 5, lastTime: "185 × 5", done: true },
          { id: "s-3", weight: 190, reps: 5, lastTime: "185 × 5", done: false },
        ],
      },
      {
        id: "ex-2",
        name: "Overhead press",
        muscles: ["shoulders", "triceps"],
        bestRecord: "Best 115 lb × 6",
        bestWeight: 115,
        bestReps: 6,
        sets: [
          { id: "s-4", weight: 110, reps: 6, lastTime: "110 × 6", done: false },
          { id: "s-5", weight: 115, reps: 6, lastTime: "110 × 6", done: false },
        ],
      },
      {
        id: "ex-3",
        name: "Squats & Cricket Sprint Prep",
        muscles: ["quads", "calves", "abs"],
        bestRecord: "Best 225 lb × 5",
        bestWeight: 225,
        bestReps: 5,
        sets: [
          { id: "s-6", weight: 215, reps: 5, lastTime: "215 × 5", done: false },
          { id: "s-7", weight: 225, reps: 5, lastTime: "215 × 5", done: false },
        ],
      },
      {
        id: "ex-4",
        name: "Pull-ups & Core Plank",
        muscles: ["back", "biceps", "abs"],
        bestRecord: "Best BW × 12",
        bestWeight: 0,
        bestReps: 12,
        sets: [
          { id: "s-8", weight: 0, reps: 10, lastTime: "BW × 10", done: false },
        ],
      },
    ],
    personalBests: [
      { id: "pb-1", title: "5K Morning Run", metric: "24:39", date: "Dec 29" },
      { id: "pb-2", title: "Bench press", metric: "185 lb × 5", date: "Dec 23" },
      { id: "pb-3", title: "After-Dinner Steps", metric: "12,480 steps", date: "Dec 28" },
    ],
    workoutHistory: [
      { id: "wh-1", date: "Dec 30", title: "Cricket Nets + 3.5 km Run", summary: "Quads, Calves · 55 min" },
      { id: "wh-2", date: "Dec 29", title: "5K Morning Run", summary: "24:39 PR · 310 kcal" },
      { id: "wh-3", date: "Dec 28", title: "Pull Day + Core Plank", summary: "12 sets · Back & Biceps" },
    ],
    currency: "₹",
    monthlyIncome: 120000,
    monthlySavingsGoal: 50000,
    currentMonthSaved: 36500,
    netWorthCurrent: 460000,
    netWorth2027Goal: 1200000,
    financeEntries: [
      { id: "fe-1", date: anchorDate, title: "Monthly Wealth Vault Transfer", amount: 25000, type: "savings" },
      { id: "fe-2", date: anchorDate, title: "Trading Learning Sandbox", amount: 11500, type: "trading" },
      { id: "fe-3", date: anchorDate, title: "Fresh Fiber & Protein Groceries", amount: 3400, type: "expense" },
    ],
    tradingModules: [
      { id: "tm-1", stage: 1, title: "Market Basics & Order Types", focus: "Market/Limit orders, liquidity & market sessions", done: true },
      { id: "tm-2", stage: 2, title: "Candlestick Price Action", focus: "Wicks, engulfing momentum & volume confirmation", done: true },
      { id: "tm-3", stage: 3, title: "Support, Resistance & Trend", focus: "Clean multi-timeframe zones & structure breaks", done: false },
      { id: "tm-4", stage: 4, title: "Risk Management (1% Rule)", focus: "Position sizing, stop-loss discipline & 1:2+ R:R", done: false },
      { id: "tm-5", stage: 5, title: "Trading Psychology", focus: "No FOMO, no revenge trades, daily loss cap", done: false },
      { id: "tm-6", stage: 6, title: "100-Trade Paper Journal", focus: "Forward testing one A+ setup consistently", done: false },
    ],
    tradeJournal: [
      {
        id: "tj-1",
        date: anchorDate,
        instrument: "NIFTY Paper",
        setup: "Break & Retest Support",
        outcome: "Win",
        lesson: "Waited for candle close; kept risk under 1%.",
      },
    ],
    journalEntry:
      "Focused on clean fresh meals, 10,000 steps after dinner, and calm evening time with family.",
    englishPromptIndex: 0,
  };
}
