"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import {
  BookOpen,
  Check,
  Footprints,
  Heart,
  Mic,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import { MuscleGroup, PlannerState, PlannerTask } from "@/types/planner";
import { getLocalDateKey, parseDaySentence } from "@/data/plannerDefaults";
import MuscleMap from "./MuscleMap";

interface TodayDashboardProps {
  state: PlannerState;
  onAddParsedTasks: (tasks: PlannerTask[]) => void;
  onUndoTasks: (ids: string[]) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onToggleHabit: (id: string) => void;
  onSetWater: (liters: number) => void;
  onSetSteps: (steps: number) => void;
  onToggleNoJunk: () => void;
  onAddBookPages: (pages: number) => void;
  onAddEnglishMinutes: (mins: number) => void;
  onOpenWorkout: () => void;
  onOpenCalendar: () => void;
}

export default function TodayDashboard({
  state,
  onAddParsedTasks,
  onUndoTasks,
  onToggleTask,
  onDeleteTask,
  onToggleHabit,
  onSetWater,
  onSetSteps,
  onToggleNoJunk,
  onAddBookPages,
  onAddEnglishMinutes,
  onOpenWorkout,
  onOpenCalendar,
}: TodayDashboardProps) {
  const [sentence, setSentence] = useState("");
  const [lastAddedIds, setLastAddedIds] = useState<string[]>([]);
  const [showAllToday, setShowAllToday] = useState(false);
  const [listening, setListening] = useState(false);
  const [greeting, setGreeting] = useState("Good evening");
  const [nowLabel, setNowLabel] = useState("Now");
  const bentoRef = useRef<HTMLDivElement>(null);
  const celebratedRef = useRef(false);

  // Client-only clock so Next.js prerender stays deterministic
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hr = now.getHours();
      setGreeting(
        hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening"
      );
      setNowLabel(
        now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
      );
    };
    updateClock();
    const id = setInterval(updateClock, 30000);
    return () => clearInterval(id);
  }, []);

  const parsedChips = useMemo(() => parseDaySentence(sentence), [sentence]);

  const todayTasks = useMemo(
    () => state.tasks.filter((t) => t.date === state.todayDate),
    [state.tasks, state.todayDate]
  );
  const doneTasks = todayTasks.filter((t) => t.done).length;
  const doneHabits = state.habits.filter((h) => h.done).length;

  const progressPct = useMemo(() => {
    const taskPart = todayTasks.length ? (doneTasks / todayTasks.length) * 35 : 20;
    const habitPart = state.habits.length ? (doneHabits / state.habits.length) * 35 : 20;
    const waterPart = Math.min(1, state.waterLiters / state.waterGoalLiters) * 15;
    const stepPart = Math.min(1, state.stepsAfterDinner / 10000) * 15;
    return Math.min(100, Math.round(taskPart + habitPart + waterPart + stepPart));
  }, [
    todayTasks.length,
    doneTasks,
    state.habits.length,
    doneHabits,
    state.waterLiters,
    state.waterGoalLiters,
    state.stepsAfterDinner,
  ]);

  useEffect(() => {
    if (progressPct >= 90 && !celebratedRef.current) {
      celebratedRef.current = true;
      confetti({
        particleCount: 65,
        spread: 60,
        origin: { y: 0.72 },
        colors: ["#34d399", "#ffffff", "#38bdf8"],
      });
    } else if (progressPct < 90) {
      celebratedRef.current = false;
    }
  }, [progressPct]);

  const activeMuscles = useMemo(() => {
    const counts: Partial<Record<MuscleGroup, number>> = {};
    state.exercises.forEach((ex) => {
      const completed = ex.sets.filter((s) => s.done).length;
      if (completed > 0) {
        ex.muscles.forEach((m) => {
          counts[m] = (counts[m] || 0) + completed;
        });
      }
    });
    return counts;
  }, [state.exercises]);

  const totalSets = state.exercises.reduce((a, ex) => a + ex.sets.length, 0);

  useEffect(() => {
    if (!bentoRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".today-bento-card", {
        y: 20,
        opacity: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, bentoRef);
    return () => ctx.revert();
  }, []);

  const handlePlanDay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedChips.length) return;
    const created: PlannerTask[] = parsedChips.map((chip, idx) => ({
      id: `nlp-${Date.now()}-${idx}`,
      title: chip.title,
      time: chip.time,
      date: chip.dateOffset === 0 ? state.todayDate : getLocalDateKey(chip.dateOffset),
      done: false,
    }));
    onAddParsedTasks(created);
    setLastAddedIds(created.map((c) => c.id));
    setSentence("");
  };

  const handleVoiceDictate = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
      };
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) return;
    const rec = new SpeechRec();
    rec.lang = "en-US";
    setListening(true);
    rec.onresult = (ev) => {
      const text = ev.results?.[0]?.[0]?.transcript || "";
      setSentence((prev) => (prev ? `${prev}, ${text}` : text));
    };
    rec.onend = () => setListening(false);
    rec.start();
  };

  const visibleTasks = showAllToday ? todayTasks : todayTasks.slice(0, 4);
  const waterPercent = Math.min(
    100,
    Math.round((state.waterLiters / state.waterGoalLiters) * 100)
  );

  const sevenDays = Array.from({ length: 7 }, (_, i) => {
    const [y, m, d] = state.todayDate.split("-").map(Number);
    const dt = new Date(Date.UTC(y || 2027, (m || 1) - 1, (d || 1) + i));
    const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
    const label =
      i === 0
        ? `Today ${dt.getUTCDate()}`
        : dt.toLocaleDateString("en-US", {
            weekday: "short",
            day: "numeric",
            timeZone: "UTC",
          });
    const count = state.tasks.filter((t) => t.date === key).length;
    return { key, label, count: Math.max(1, Math.min(4, count)) };
  });

  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressPct / 100);

  return (
    <div
      ref={bentoRef}
      className="flex min-h-[calc(100vh-3.5rem)] flex-col justify-between gap-6"
    >
      {/* Top Greeting + One-Sentence NLP Planner */}
      <div className="space-y-5 pt-2">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#9bb3ad]">
            {state.todayDate} · 2027 Blueprint
          </p>
          <h1 className="mt-1 text-3xl font-normal tracking-tight text-white sm:text-5xl">
            {greeting}, {state.userName}
          </h1>
        </div>

        <div className="max-w-2xl space-y-2.5">
          <form
            onSubmit={handlePlanDay}
            className="aurora-glass flex items-center gap-2 rounded-2xl border border-white/15 px-4 py-2.5 focus-within:border-[#34d399]/60"
          >
            <input
              value={sentence}
              onChange={(e) => setSentence(e.target.value)}
              placeholder="Type your day in one sentence (e.g. cricket at 5pm, 10k steps at 9pm, study trading at 7pm)"
              className="w-full bg-transparent text-sm text-white placeholder:text-[#7e9590] outline-none"
            />
            <button
              type="button"
              onClick={handleVoiceDictate}
              title="Dictate your day"
              className={`rounded-full p-2 transition ${
                listening
                  ? "bg-[#34d399]/25 text-[#34d399]"
                  : "text-[#8ca39e] hover:bg-white/10 hover:text-white"
              }`}
            >
              <Mic className="h-4 w-4" />
            </button>
            <button
              type="submit"
              className="shrink-0 rounded-full bg-white px-5 py-1.5 text-xs font-semibold text-[#06100d] transition hover:bg-[#d1fae5]"
            >
              Add
            </button>
          </form>

          {parsedChips.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {parsedChips.map((chip, i) => (
                <span
                  key={`${chip.title}-${i}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#34d399]/35 bg-[#081714]/85 px-3 py-1 text-xs text-white backdrop-blur-md"
                >
                  <span className="font-medium text-[#34d399]">{chip.title}</span>
                  <span className="text-[#7e9590]">· {chip.dayLabel}</span>
                  <span className="font-mono-tabular text-[#cbd5e1]">{chip.time}</span>
                </span>
              ))}
            </div>
          )}

          {lastAddedIds.length > 0 && parsedChips.length === 0 && (
            <div className="flex items-center gap-3 text-xs text-[#9bb3ad]">
              <span>
                Added {lastAddedIds.length} thing
                {lastAddedIds.length > 1 ? "s" : ""}.
              </span>
              <button
                onClick={() => {
                  onUndoTasks(lastAddedIds);
                  setLastAddedIds([]);
                }}
                className="inline-flex items-center gap-1 font-medium text-[#34d399] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Undo
              </button>
            </div>
          )}
        </div>

        {/* Interactive Quick-Log 2027 Anchor Strip */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onSetSteps(Math.min(20000, state.stepsAfterDinner + 1000))}
            className="aurora-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-white transition hover:border-[#34d399]/50"
          >
            <Footprints className="h-3.5 w-3.5 text-[#34d399]" />
            <span>Steps:</span>
            <strong className="font-mono-tabular text-[#34d399]">
              {state.stepsAfterDinner.toLocaleString()} / 10k
            </strong>
            <span className="rounded bg-[#34d399]/20 px-1.5 py-0.5 text-[10px] text-[#34d399]">
              +1k
            </span>
          </button>

          <button
            onClick={onToggleNoJunk}
            className={`aurora-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs transition ${
              state.noJunkFood
                ? "border-[#34d399]/40 text-[#cbd5e1]"
                : "border-red-400/40 text-red-200"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#34d399]" />
            {state.noJunkFood ? "Fresh Fiber & Protein · 0 Junk ✓" : "Tap to Reset Clean Day"}
          </button>

          <button
            onClick={() => onAddBookPages(5)}
            className="aurora-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-[#cbd5e1] transition hover:border-[#34d399]/50"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#34d399]" />
            <span>Read: {state.bookPagesToday}p</span>
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px]">+5p</span>
          </button>

          <button
            onClick={() => onAddEnglishMinutes(5)}
            className="aurora-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-[#cbd5e1] transition hover:border-[#34d399]/50"
          >
            <Mic className="h-3.5 w-3.5 text-[#34d399]" />
            <span>English: {state.englishMinutesToday}m</span>
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px]">+5m</span>
          </button>

          <span className="aurora-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-[#cbd5e1]">
            <Heart className="h-3.5 w-3.5 text-emerald-300" />
            Family {state.familyHours}h · Friends {state.friendsHours}h · Rest {state.restHours}h
          </span>
        </div>
      </div>

      {/* Bottom 5-Card Bento Row + 7-Day Strip */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6 xl:grid-cols-12">
          {/* 1. Today Schedule Card (4 cols) */}
          <div className="today-bento-card aurora-glass flex flex-col justify-between rounded-3xl p-5 md:col-span-3 xl:col-span-4">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Today</h2>
                <span className="text-xs text-[#8ca39e]">
                  {doneTasks} of {todayTasks.length} done
                </span>
              </div>

              <div className="space-y-1.5">
                {visibleTasks.map((task, idx) => {
                  const isNewlyAdded = lastAddedIds.includes(task.id);
                  return (
                    <motion.div
                      key={task.id}
                      initial={isNewlyAdded ? { y: -28, opacity: 0, scale: 0.95 } : false}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    >
                      {idx === 2 && (
                        <div className="my-1.5 flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-[#34d399] shadow-[0_0_8px_#34d399]" />
                          <div className="h-[1.5px] flex-1 bg-gradient-to-r from-[#34d399] to-transparent" />
                          <span className="font-mono-tabular text-[10px] font-medium text-[#34d399]">
                            {nowLabel}
                          </span>
                        </div>
                      )}
                      <div className="group flex items-center justify-between gap-2 rounded-xl px-1.5 py-1 transition hover:bg-white/5">
                        <button
                          onClick={() => onToggleTask(task.id)}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                              task.done
                                ? "border-[#34d399] bg-[#34d399] text-[#04120d]"
                                : "border-white/30"
                            }`}
                          >
                            {task.done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          </span>
                          <span
                            className={`truncate text-xs ${
                              task.done ? "text-[#6f8580] line-through" : "text-white"
                            }`}
                          >
                            {task.title}
                          </span>
                        </button>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="font-mono-tabular text-[11px] text-[#7e9590]">
                            {task.time}
                          </span>
                          <button
                            onClick={() => onDeleteTask(task.id)}
                            title="Delete task"
                            className="rounded p-0.5 text-[#6f8580] opacity-0 transition hover:text-white group-hover:opacity-100"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {todayTasks.length > 4 && (
              <button
                onClick={() => setShowAllToday((v) => !v)}
                className="mt-3 text-left text-xs font-medium text-[#34d399] hover:underline"
              >
                {showAllToday ? "Show less" : `${todayTasks.length - 4} more`}
              </button>
            )}
          </div>

          {/* 2. Workout Card (2 cols) */}
          <div className="today-bento-card aurora-glass flex items-center justify-between gap-3 rounded-3xl p-5 md:col-span-3 xl:col-span-2">
            <MuscleMap activeMuscles={activeMuscles} compact />
            <div className="flex flex-col items-end justify-between self-stretch text-right">
              <div>
                <p className="text-[11px] text-[#8ca39e]">Workout</p>
                <p className="text-sm font-semibold text-white">Push &amp; Cricket</p>
                <p className="text-xs text-[#7e9590]">{totalSets} sets</p>
              </div>
              <button
                onClick={onOpenWorkout}
                className="rounded-full bg-[#34d399] px-4 py-1.5 text-xs font-semibold text-[#04130d] shadow-[0_0_16px_rgba(52,211,153,0.4)] transition hover:brightness-110"
              >
                Start
              </button>
            </div>
          </div>

          {/* 3. Water Tumbler Card (2 cols) */}
          <div className="today-bento-card aurora-glass flex items-center justify-between gap-3 rounded-3xl p-5 md:col-span-2 xl:col-span-2">
            <div className="flex flex-col justify-between self-stretch">
              <div>
                <p className="text-[11px] text-[#8ca39e]">Water</p>
                <p className="font-mono-tabular mt-1 text-2xl font-semibold text-white">
                  {state.waterLiters.toFixed(1)}L
                </p>
                <p className="font-mono-tabular text-xs text-[#7e9590]">
                  / {state.waterGoalLiters.toFixed(1)}L
                </p>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() =>
                    onSetWater(Math.max(0, Number((state.waterLiters - 0.5).toFixed(1))))
                  }
                  className="rounded-lg border border-white/15 px-2 py-0.5 text-xs text-[#9bb3ad] hover:bg-white/10"
                >
                  −
                </button>
                <button
                  onClick={() =>
                    onSetWater(Math.min(5, Number((state.waterLiters + 0.5).toFixed(1))))
                  }
                  className="rounded-lg bg-sky-400/20 px-2 py-0.5 text-xs font-semibold text-sky-300 hover:bg-sky-400/30"
                >
                  +0.5L
                </button>
              </div>
            </div>

            <button
              onClick={() =>
                onSetWater(
                  state.waterLiters >= 4 ? 0.5 : Number((state.waterLiters + 0.5).toFixed(1))
                )
              }
              title="Tap glass to add +0.5L water"
              className="relative h-28 w-16 overflow-hidden rounded-b-2xl rounded-t-lg border-2 border-white/25 bg-white/5 shadow-inner"
            >
              <div
                style={{ height: `${waterPercent}%` }}
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2563eb] via-[#38bdf8] to-[#7dd3fc] transition-all duration-500"
              />
              <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-white/25" />
            </button>
          </div>

          {/* 4. Habits Card (2 cols) */}
          <div className="today-bento-card aurora-glass flex flex-col justify-between rounded-3xl p-5 md:col-span-2 xl:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Habits</h2>
              <span className="text-xs text-[#8ca39e]">
                {doneHabits} of {state.habits.length}
              </span>
            </div>
            <div className="space-y-2">
              {state.habits.map((h) => (
                <button
                  key={h.id}
                  onClick={() => onToggleHabit(h.id)}
                  className="flex w-full items-center gap-2 text-left text-xs transition hover:opacity-90"
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      h.done
                        ? "border-[#34d399] bg-[#34d399] text-[#04120d]"
                        : "border-white/30"
                    }`}
                  >
                    {h.done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>
                  <span className={h.done ? "text-[#cbd5e1]" : "text-white"}>
                    {h.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 5. Circular Daily Progress Ring (2 cols) */}
          <div className="today-bento-card aurora-glass flex flex-col items-center justify-center rounded-3xl p-5 md:col-span-2 xl:col-span-2">
            <div className="relative flex h-28 w-28 items-center justify-center">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  stroke="#34d399"
                  strokeWidth="8"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-700"
                  style={{ filter: "drop-shadow(0 0 6px rgba(52,211,153,0.7))" }}
                />
              </svg>
              <div className="absolute text-center">
                <p className="font-mono-tabular text-xl font-semibold text-white">
                  +{progressPct}%
                </p>
                <p className="text-[10px] text-[#8ca39e]">2027 Pace</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Weekly Dots Strip */}
        <button
          onClick={onOpenCalendar}
          className="aurora-glass grid w-full grid-cols-7 gap-2 rounded-2xl px-4 py-3 text-center transition hover:border-[#34d399]/40"
        >
          {sevenDays.map((d, idx) => (
            <div key={d.key} className="flex flex-col items-center gap-1">
              <span
                className={`text-xs ${
                  idx === 0 ? "font-semibold text-white" : "text-[#8ca39e]"
                }`}
              >
                {d.label}
              </span>
              <div className="flex gap-1">
                {Array.from({ length: d.count }).map((_, dotIdx) => (
                  <span
                    key={dotIdx}
                    className={`h-1.5 w-1.5 rounded-full ${
                      idx === 0 ? "bg-[#34d399]" : "bg-white/35"
                    }`}
                  />
                ))}
              </div>
            </div>
          ))}
        </button>
      </div>
    </div>
  );
}
