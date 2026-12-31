"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Calendar,
  Database,
  Dumbbell,
  Flame,
  Home,
  Settings,
  Target,
  TrendingUp,
} from "lucide-react";
import AuroraBackdrop from "@/components/AuroraBackdrop";
import TodayDashboard from "@/components/TodayDashboard";
import GoalsVisionView from "@/components/GoalsVisionView";
import CalendarView from "@/components/CalendarView";
import WorkoutView from "@/components/WorkoutView";
import {
  FocusView,
  JournalAndExportView,
  SettingsView,
  WealthTradingView,
} from "@/components/FocusAndWealthViews";
import {
  createDefaultPlannerState,
  getLocalDateKey,
} from "@/data/plannerDefaults";
import { NavTab, PlannerState } from "@/types/planner";

const STORAGE_KEY = "aurora-2027-planner-v1";

const RAIL_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
  { id: "today", label: "Today", icon: Home },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "goals", label: "Goals", icon: Target },
  { id: "workout", label: "Workout", icon: Dumbbell },
  { id: "focus", label: "Focus", icon: Flame },
  { id: "wealth", label: "Wealth", icon: TrendingUp },
  { id: "journal", label: "Journal", icon: BookOpen },
];

export default function PlannerApp() {
  const [state, setState] = useState<PlannerState>(() =>
    createDefaultPlannerState()
  );
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>("today");
  const [dbStatus, setDbStatus] = useState<
    "connecting" | "synced" | "syncing" | "offline"
  >("connecting");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const skipNextSyncRef = useRef(true);

  const syncToMongo = useCallback(async (payload: PlannerState) => {
    setDbStatus("syncing");
    try {
      const res = await fetch("/api/planner", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: payload }),
      });
      if (!res.ok) throw new Error("Sync failed");
      const json = (await res.json()) as { ok?: boolean; updatedAt?: string };
      if (json.ok) {
        setDbStatus("synced");
        setLastSyncedAt(
          new Date().toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          })
        );
      } else {
        setDbStatus("offline");
      }
    } catch {
      setDbStatus("offline");
    }
  }, []);

  // Load from MongoDB Atlas first (with localStorage fallback)
  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      const today = getLocalDateKey(0);
      try {
        const res = await fetch("/api/planner", { cache: "no-store" });
        if (res.ok) {
          const json = (await res.json()) as {
            ok?: boolean;
            state?: PlannerState;
          };
          if (!cancelled && json.ok && json.state) {
            const loaded = { ...json.state, todayDate: json.state.todayDate || today };
            skipNextSyncRef.current = true;
            setState(loaded);
            setDbStatus("synced");
            setLastSyncedAt(
              new Date().toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
              })
            );
            setHydrated(true);
            return;
          }
        }
      } catch {
        // Fallback to localStorage below
      }

      if (cancelled) return;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as PlannerState;
          if (!parsed.todayDate) parsed.todayDate = today;
          skipNextSyncRef.current = true;
          setState(parsed);
        } else {
          skipNextSyncRef.current = true;
          setState(createDefaultPlannerState(today));
        }
      } catch {
        skipNextSyncRef.current = true;
        setState(createDefaultPlannerState(today));
      } finally {
        setDbStatus("offline");
        setHydrated(true);
      }
    }

    hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  // Cache to localStorage + debounced auto-save to MongoDB Atlas
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }

    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      syncToMongo(state);
    }, 650);

    return () => clearTimeout(timer);
  }, [state, hydrated, syncToMongo]);

  return (
    <div className="relative min-h-screen text-white">
      <AuroraBackdrop />

      <div className="relative z-10 flex min-h-screen flex-col md:flex-row">
        {/* Persistent Slim Left Navigation Rail */}
        <aside className="aurora-glass sticky top-0 z-20 flex w-full shrink-0 items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5 md:h-screen md:w-20 md:flex-col md:border-b-0 md:border-r md:py-6">
          <div className="flex items-center gap-2 overflow-x-auto md:flex-col md:gap-3">
            {RAIL_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 flex-col items-center justify-center gap-1 rounded-2xl px-3 py-2 text-[10px] font-medium transition md:w-14 ${
                    active
                      ? "bg-white/15 text-white shadow-[0_0_20px_rgba(52,211,153,0.18)]"
                      : "text-[#7e9590] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${active ? "text-[#34d399]" : ""}`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 md:flex-col">
            <button
              onClick={() => syncToMongo(state)}
              title={`MongoDB: ${dbStatus}${lastSyncedAt ? ` (${lastSyncedAt})` : ""}`}
              className="flex flex-col items-center gap-1 rounded-2xl px-2.5 py-2 text-[9px] text-[#8ca39e] hover:bg-white/5 hover:text-white md:w-14"
            >
              <Database
                className={`h-3.5 w-3.5 ${
                  dbStatus === "synced"
                    ? "text-[#34d399]"
                    : dbStatus === "syncing"
                    ? "animate-pulse text-amber-300"
                    : "text-[#6f8580]"
                }`}
              />
              <span>
                {dbStatus === "synced"
                  ? "Mongo"
                  : dbStatus === "syncing"
                  ? "Saving"
                  : "Local"}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`flex shrink-0 flex-col items-center justify-center gap-1 rounded-2xl px-3 py-2 text-[10px] font-medium transition md:w-14 ${
                activeTab === "settings"
                  ? "bg-white/15 text-white"
                  : "text-[#7e9590] hover:bg-white/5 hover:text-white"
              }`}
            >
              <Settings
                className={`h-4 w-4 ${activeTab === "settings" ? "text-[#34d399]" : ""}`}
              />
              <span>Settings</span>
            </button>
          </div>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 px-4 py-5 sm:px-8 lg:px-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="mx-auto max-w-7xl"
            >
              {activeTab === "today" && (
                <TodayDashboard
                  state={state}
                  onAddParsedTasks={(newTasks) =>
                    setState((p) => ({ ...p, tasks: [...p.tasks, ...newTasks] }))
                  }
                  onUndoTasks={(ids) =>
                    setState((p) => ({
                      ...p,
                      tasks: p.tasks.filter((t) => !ids.includes(t.id)),
                    }))
                  }
                  onToggleTask={(id) =>
                    setState((p) => ({
                      ...p,
                      tasks: p.tasks.map((t) =>
                        t.id === id ? { ...t, done: !t.done } : t
                      ),
                    }))
                  }
                  onDeleteTask={(id) =>
                    setState((p) => ({
                      ...p,
                      tasks: p.tasks.filter((t) => t.id !== id),
                    }))
                  }
                  onToggleHabit={(id) =>
                    setState((p) => ({
                      ...p,
                      habits: p.habits.map((h) =>
                        h.id === id ? { ...h, done: !h.done } : h
                      ),
                    }))
                  }
                  onSetWater={(waterLiters) =>
                    setState((p) => ({ ...p, waterLiters }))
                  }
                  onSetSteps={(stepsAfterDinner) =>
                    setState((p) => ({ ...p, stepsAfterDinner }))
                  }
                  onToggleNoJunk={() =>
                    setState((p) => ({ ...p, noJunkFood: !p.noJunkFood }))
                  }
                  onAddBookPages={(pages) =>
                    setState((p) => ({
                      ...p,
                      bookPagesToday: (p.bookPagesToday || 0) + pages,
                    }))
                  }
                  onAddEnglishMinutes={(mins) =>
                    setState((p) => ({
                      ...p,
                      englishMinutesToday: (p.englishMinutesToday || 0) + mins,
                    }))
                  }
                  onOpenWorkout={() => setActiveTab("workout")}
                  onOpenCalendar={() => setActiveTab("calendar")}
                />
              )}

              {activeTab === "calendar" && (
                <CalendarView
                  state={state}
                  onToggleTask={(id) =>
                    setState((p) => ({
                      ...p,
                      tasks: p.tasks.map((t) =>
                        t.id === id ? { ...t, done: !t.done } : t
                      ),
                    }))
                  }
                  onAddTask={(task) =>
                    setState((p) => ({ ...p, tasks: [...p.tasks, task] }))
                  }
                  onToggleWeeklyMovie={() =>
                    setState((p) => ({
                      ...p,
                      weeklyMovieWatched: !p.weeklyMovieWatched,
                    }))
                  }
                  onChangeMovieTitle={(weeklyMovieTitle) =>
                    setState((p) => ({ ...p, weeklyMovieTitle }))
                  }
                />
              )}

              {activeTab === "goals" && (
                <GoalsVisionView
                  goals={state.goals}
                  habits={state.habits}
                  onChangeGoals={(goals) => setState((p) => ({ ...p, goals }))}
                />
              )}

              {activeTab === "workout" && (
                <WorkoutView
                  workoutTitle={state.workoutTitle}
                  exercises={state.exercises}
                  personalBests={state.personalBests}
                  workoutHistory={state.workoutHistory || []}
                  onChangeExercises={(exercises) =>
                    setState((p) => ({ ...p, exercises }))
                  }
                  onAddPersonalBest={(pb) =>
                    setState((p) => ({
                      ...p,
                      personalBests: [pb, ...p.personalBests],
                    }))
                  }
                  onAddHistory={(item) =>
                    setState((p) => ({
                      ...p,
                      workoutHistory: [item, ...(p.workoutHistory || [])],
                    }))
                  }
                />
              )}

              {activeTab === "focus" && (
                <FocusView
                  englishPromptIndex={state.englishPromptIndex}
                  onNextPrompt={() =>
                    setState((p) => ({
                      ...p,
                      englishPromptIndex: p.englishPromptIndex + 1,
                    }))
                  }
                />
              )}

              {activeTab === "wealth" && (
                <WealthTradingView
                  state={state}
                  onAddFinance={(fe) =>
                    setState((p) => ({
                      ...p,
                      currentMonthSaved:
                        fe.type === "savings"
                          ? p.currentMonthSaved + fe.amount
                          : p.currentMonthSaved,
                      netWorthCurrent:
                        fe.type === "savings" || fe.type === "income"
                          ? p.netWorthCurrent + fe.amount
                          : fe.type === "expense"
                          ? Math.max(0, p.netWorthCurrent - fe.amount)
                          : p.netWorthCurrent,
                      financeEntries: [fe, ...p.financeEntries],
                    }))
                  }
                  onToggleTradingModule={(id) =>
                    setState((p) => ({
                      ...p,
                      tradingModules: p.tradingModules.map((m) =>
                        m.id === id ? { ...m, done: !m.done } : m
                      ),
                    }))
                  }
                  onAddTradeJournal={(item) =>
                    setState((p) => ({
                      ...p,
                      tradeJournal: [item, ...p.tradeJournal],
                    }))
                  }
                />
              )}

              {activeTab === "journal" && (
                <JournalAndExportView
                  state={state}
                  onChangeState={(patch) => setState((p) => ({ ...p, ...patch }))}
                />
              )}

              {activeTab === "settings" && (
                <SettingsView
                  state={state}
                  dbStatus={dbStatus}
                  lastSyncedAt={lastSyncedAt}
                  onSyncNow={() => syncToMongo(state)}
                  onUpdateSettings={(patch) =>
                    setState((p) => ({ ...p, ...patch }))
                  }
                  onImportState={(next) => setState(next)}
                  onReset={() =>
                    setState(createDefaultPlannerState(getLocalDateKey(0)))
                  }
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
