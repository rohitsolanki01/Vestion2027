"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Footprints,
  Droplets,
  Trophy,
  Salad,
  ShieldCheck,
  Users,
  Heart,
  Moon,
  Mic,
  BookOpen,
  Film,
  Sparkles,
  Check,
  Flame,
  CalendarDays,
} from "lucide-react";
import { AppState, DailyHabits, TimeHorizon, WeeklyRituals } from "@/types/vision";
import { ENGLISH_PROMPTS_2027 } from "@/data/defaultState";

interface HabitTrackerSectionProps {
  state: AppState;
  horizon: TimeHorizon;
  dailyScore: number;
  onUpdateDaily: (patch: Partial<DailyHabits>) => void;
  onUpdateWeekly: (patch: Partial<WeeklyRituals>) => void;
}

export default function HabitTrackerSection({
  state,
  horizon,
  dailyScore,
  onUpdateDaily,
  onUpdateWeekly,
}: HabitTrackerSectionProps) {
  const [promptIdx, setPromptIdx] = useState(0);
  const { daily, weekly } = state;

  const waterDrops = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0];
  const historyEntries = Object.entries(state.dailyHistory).sort(([a], [b]) =>
    a.localeCompare(b)
  );

  // Build 28-day month grid
  const monthGrid = Array.from({ length: 28 }, (_, idx) => {
    const existing = historyEntries[historyEntries.length - 28 + idx];
    if (existing) return { day: idx + 1, score: existing[1], date: existing[0] };
    const synthetic = [65, 78, 84, 92, 74, 88, 96, 80, 90, 85, 72, 95, 88, 91][
      idx % 14
    ];
    return { day: idx + 1, score: synthetic, date: `Day ${idx + 1}` };
  });

  if (horizon === "week") {
    return (
      <section className="space-y-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Weekly 1 Movie Ritual */}
          <div className="luxury-glass rounded-3xl p-6 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold-accent)]">
                <Film className="h-4 w-4" />
                Weekly Cinema Ritual (1 Movie / Week)
              </span>
              <button
                onClick={() =>
                  onUpdateWeekly({ movieWatched: !weekly.movieWatched })
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  weekly.movieWatched
                    ? "bg-[var(--sage-accent)] text-[#0E130F]"
                    : "border border-[var(--border-luxury)] text-[var(--text-muted)]"
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                {weekly.movieWatched ? "Watched" : "Mark Watched"}
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">
                  This Week&apos;s Feature Film
                </label>
                <input
                  value={weekly.movieTitle}
                  onChange={(e) =>
                    onUpdateWeekly({ movieTitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border-luxury)] bg-black/20 px-4 py-2 text-sm outline-none focus:border-[var(--gold-accent)]"
                  placeholder="Movie title..."
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">
                  Rating ({weekly.movieRating}/5)
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => onUpdateWeekly({ movieRating: star })}
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                        star <= weekly.movieRating
                          ? "border-[var(--gold-accent)] bg-[var(--gold-accent)]/20 text-[var(--gold-accent)]"
                          : "border-[var(--border-luxury)] text-[var(--text-muted)]"
                      }`}
                    >
                      ★ {star}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">
                  Cinema Reflection
                </label>
                <input
                  value={weekly.movieNote}
                  onChange={(e) => onUpdateWeekly({ movieNote: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-luxury)] bg-black/20 px-4 py-2 text-xs text-[var(--text-muted)] outline-none focus:border-[var(--gold-accent)]"
                />
              </div>
            </div>
          </div>

          {/* Weekly Athletic, Steps & Clean Nutrition Summary */}
          <div className="luxury-glass rounded-3xl p-6 lg:col-span-7">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold-accent)]">
                  {weekly.weekLabel}
                </p>
                <h3 className="font-editorial text-2xl font-semibold">
                  7-Day Consistency & Athletic Cadence
                </h3>
              </div>
              <span className="font-mono-tabular rounded-full border border-[var(--border-luxury)] px-3 py-1 text-xs text-[var(--gold-accent)]">
                70,000 Step Target
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[var(--border-luxury)] bg-white/[0.03] p-4">
                <p className="text-xs text-[var(--text-muted)]">Cricket Sessions</p>
                <p className="font-mono-tabular mt-1 text-2xl font-semibold">
                  {weekly.weeklyCricketSessions} <span className="text-xs text-[var(--text-muted)]">/ 4</span>
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() =>
                      onUpdateWeekly({
                        weeklyCricketSessions: Math.max(0, weekly.weeklyCricketSessions - 1),
                      })
                    }
                    className="rounded-lg border border-[var(--border-luxury)] px-2.5 py-0.5 text-xs"
                  >
                    −
                  </button>
                  <button
                    onClick={() =>
                      onUpdateWeekly({
                        weeklyCricketSessions: weekly.weeklyCricketSessions + 1,
                      })
                    }
                    className="rounded-lg bg-[var(--gold-accent)]/20 px-2.5 py-0.5 text-xs text-[var(--gold-accent)]"
                  >
                    +1 Session
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-luxury)] bg-white/[0.03] p-4">
                <p className="text-xs text-[var(--text-muted)]">Weekly Running</p>
                <p className="font-mono-tabular mt-1 text-2xl font-semibold">
                  {weekly.weeklyRunKm.toFixed(1)}{" "}
                  <span className="text-xs text-[var(--text-muted)]">km</span>
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() =>
                      onUpdateWeekly({
                        weeklyRunKm: Math.max(0, Number((weekly.weeklyRunKm - 1).toFixed(1))),
                      })
                    }
                    className="rounded-lg border border-[var(--border-luxury)] px-2.5 py-0.5 text-xs"
                  >
                    −1
                  </button>
                  <button
                    onClick={() =>
                      onUpdateWeekly({
                        weeklyRunKm: Number((weekly.weeklyRunKm + 2.5).toFixed(1)),
                      })
                    }
                    className="rounded-lg bg-[var(--gold-accent)]/20 px-2.5 py-0.5 text-xs text-[var(--gold-accent)]"
                  >
                    +2.5 km
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-luxury)] bg-white/[0.03] p-4">
                <p className="text-xs text-[var(--text-muted)]">Zero-Junk Clean Days</p>
                <p className="font-mono-tabular mt-1 text-2xl font-semibold text-[var(--sage-accent)]">
                  {weekly.cleanDaysThisWeek} <span className="text-xs text-[var(--text-muted)]">/ 7</span>
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() =>
                      onUpdateWeekly({
                        cleanDaysThisWeek: Math.max(0, weekly.cleanDaysThisWeek - 1),
                      })
                    }
                    className="rounded-lg border border-[var(--border-luxury)] px-2.5 py-0.5 text-xs"
                  >
                    −
                  </button>
                  <button
                    onClick={() =>
                      onUpdateWeekly({
                        cleanDaysThisWeek: Math.min(7, weekly.cleanDaysThisWeek + 1),
                      })
                    }
                    className="rounded-lg bg-[var(--sage-accent)]/25 px-2.5 py-0.5 text-xs text-[var(--sage-accent)]"
                  >
                    +Clean Day
                  </button>
                </div>
              </div>
            </div>

            {/* 7-Day Bar Sparkline */}
            <div className="mt-6">
              <p className="mb-3 text-xs text-[var(--text-muted)]">
                Recent 7-Day Discipline Index
              </p>
              <div className="grid grid-cols-7 gap-2.5">
                {historyEntries.slice(-7).map(([date, score]) => (
                  <div key={date} className="flex flex-col items-center gap-1.5">
                    <div className="flex h-24 w-full items-end overflow-hidden rounded-xl bg-white/5 p-1">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${score}%` }}
                        transition={{ duration: 0.6 }}
                        className="w-full rounded-lg bg-gradient-to-t from-[#9A741D] to-[#E9CD82]"
                      />
                    </div>
                    <span className="font-mono-tabular text-[10px] text-[var(--text-muted)]">
                      {date.slice(5)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (horizon === "month") {
    const avgScore = Math.round(
      monthGrid.reduce((acc, g) => acc + g.score, 0) / monthGrid.length
    );
    return (
      <section className="space-y-6">
        <div className="luxury-glass rounded-3xl p-6 md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold-accent)]">
                Monthly Consistency Matrix
              </p>
              <h3 className="font-editorial text-3xl font-semibold">
                28-Day Habit & Physique Cadence
              </h3>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-luxury)] px-4 py-2">
              <CalendarDays className="h-5 w-5 text-[var(--gold-accent)]" />
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Monthly Avg</p>
                <p className="font-mono-tabular text-lg font-semibold">{avgScore}%</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2.5 sm:gap-3">
            {monthGrid.map((cell) => {
              const intensity =
                cell.score >= 90
                  ? "bg-[#D4AF37] text-[#110E09] font-semibold"
                  : cell.score >= 75
                  ? "bg-[#D4AF37]/45 text-[var(--text-primary)]"
                  : "bg-white/10 text-[var(--text-muted)]";
              return (
                <div
                  key={cell.day}
                  title={`${cell.date}: ${cell.score}%`}
                  className={`flex flex-col items-center justify-center rounded-2xl border border-[var(--border-luxury)] py-3 transition hover:scale-105 ${intensity}`}
                >
                  <span className="text-[10px] opacity-80">D{cell.day}</span>
                  <span className="font-mono-tabular text-xs">{cell.score}%</span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Monthly Steps Pace", value: "280,000+", sub: "10k/day after dinner" },
              { label: "Hydration Volume", value: "105 L", sub: "3.5L avg daily water" },
              { label: "Family & Friends", value: "115 hrs", sub: "2–3h family · 1–2h friends" },
              { label: "Books & Trading", value: "2 Books", sub: "Daily study + English" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[var(--border-luxury)] bg-white/[0.03] p-4"
              >
                <p className="text-xs text-[var(--text-muted)]">{stat.label}</p>
                <p className="font-editorial mt-1 text-2xl font-semibold text-[var(--gold-accent)]">
                  {stat.value}
                </p>
                <p className="text-xs text-[var(--text-muted)]">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (horizon === "year") {
    return (
      <section className="space-y-6">
        <div className="luxury-glass rounded-3xl p-6 md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold-accent)]">
                Annual Horizon · 2027 North Star
              </p>
              <h3 className="font-editorial text-3xl font-semibold">
                365-Day Compounding Blueprint
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--gold-accent)]/15 px-4 py-1.5 text-xs font-semibold text-[var(--gold-accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Vision vs. Reality Engine
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              {
                pillar: "Wealth & Trading",
                target: `${state.finance.currency}${state.finance.netWorth2027Goal.toLocaleString()} Net Worth`,
                desc: "Complete all 6 trading stages, 100 paper trades, and automated monthly savings.",
                pct: Math.min(
                  100,
                  Math.round(
                    (state.finance.netWorthCurrent / state.finance.netWorth2027Goal) * 100
                  )
                ),
              },
              {
                pillar: "Physique, Cricket & Clean Fuel",
                target: "3.65M Steps · 1,275L Water",
                desc: "10,000 steps post-dinner, running + cricket weekly, fresh fiber & protein meals.",
                pct: Math.round((dailyScore + 72) / 2),
              },
              {
                pillar: "Mind, Reading & English",
                target: "24+ Books · Fluent Speaking",
                desc: "Daily reading habit + daily English speaking confidence + skill mastery.",
                pct: 58,
              },
              {
                pillar: "Family, Friends & Cinema",
                target: "900+ Family Hrs · 52 Movies",
                desc: "2–3h family & 1–2h friends daily, restorative sleep, and 1 movie every week.",
                pct: 76,
              },
            ].map((item) => (
              <div
                key={item.pillar}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-luxury)] bg-white/[0.03] p-5"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--gold-accent)]">
                    {item.pillar}
                  </p>
                  <h4 className="font-editorial mt-2 text-2xl font-semibold">
                    {item.target}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-5">
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[var(--text-muted)]">2027 Pace</span>
                    <span className="font-mono-tabular font-semibold text-[var(--gold-accent)]">
                      {item.pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#9A741D] to-[#E8C97A]"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // DEFAULT: DAY VIEW — Interactive 12-Col Tailwind Bento Grid for ALL Daily Habits
  const stepPct = Math.min(100, Math.round((daily.stepsAfterDinner / 10000) * 100));

  return (
    <section className="grid grid-cols-1 gap-5 md:grid-cols-6 xl:grid-cols-12">
      {/* 1. After-Dinner 10,000 Steps (4 cols) */}
      <div className="luxury-glass flex flex-col justify-between rounded-3xl p-6 md:col-span-3 xl:col-span-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--gold-accent)]">
              <Footprints className="h-4 w-4" />
              After-Dinner Walk
            </span>
            <h3 className="font-editorial mt-1 text-2xl font-semibold">
              10,000 Steps Daily
            </h3>
          </div>
          <span className="font-mono-tabular rounded-full border border-[var(--border-luxury)] px-2.5 py-1 text-xs font-semibold text-[var(--gold-accent)]">
            {stepPct}%
          </span>
        </div>

        <div className="my-5">
          <div className="flex items-baseline justify-between">
            <span className="font-mono-tabular text-3xl font-semibold">
              {daily.stepsAfterDinner.toLocaleString()}
            </span>
            <span className="text-xs text-[var(--text-muted)]">/ 10,000 target</span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              animate={{ width: `${stepPct}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#9B7520] to-[#F0D68A]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[1000, 2500].map((inc) => (
            <button
              key={inc}
              onClick={() =>
                onUpdateDaily({
                  stepsAfterDinner: Math.min(25000, daily.stepsAfterDinner + inc),
                })
              }
              className="rounded-full bg-[var(--gold-accent)]/15 px-3 py-1.5 text-xs font-semibold text-[var(--gold-accent)] transition hover:bg-[var(--gold-accent)]/25"
            >
              +{inc.toLocaleString()} steps
            </button>
          ))}
          <button
            onClick={() => onUpdateDaily({ stepsAfterDinner: 10000 })}
            className="rounded-full border border-[var(--border-luxury)] px-3 py-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            Set 10k
          </button>
        </div>
      </div>

      {/* 2. Hydration 3-4 Liters Water (4 cols) */}
      <div className="luxury-glass flex flex-col justify-between rounded-3xl p-6 md:col-span-3 xl:col-span-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <Droplets className="h-4 w-4" />
              Hydration Goal
            </span>
            <h3 className="font-editorial mt-1 text-2xl font-semibold">
              3–4 Liters Water
            </h3>
          </div>
          <span className="font-mono-tabular text-xl font-semibold text-sky-300">
            {daily.waterLiters.toFixed(1)}L
          </span>
        </div>

        <div className="my-5 grid grid-cols-4 gap-2">
          {waterDrops.map((level) => {
            const filled = daily.waterLiters >= level;
            return (
              <button
                key={level}
                onClick={() => onUpdateDaily({ waterLiters: level })}
                className={`rounded-xl border py-2 text-xs font-semibold transition ${
                  filled
                    ? "border-sky-400/50 bg-sky-400/20 text-sky-200"
                    : "border-[var(--border-luxury)] text-[var(--text-muted)] hover:bg-white/5"
                }`}
              >
                {level}L
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[var(--text-muted)]">
          {daily.waterLiters >= 3
            ? "Target zone (3–4L) unlocked for recovery & clear focus."
            : `Add ${(3 - daily.waterLiters).toFixed(1)}L more to hit your 3L floor.`}
        </p>
      </div>

      {/* 3. Fresh, Fiber & Protein-Rich Meals + Zero Junk (4 cols) */}
      <div className="luxury-glass flex flex-col justify-between rounded-3xl p-6 md:col-span-6 xl:col-span-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--sage-accent)]">
              <Salad className="h-4 w-4" />
              Fresh · Fiber · Protein
            </span>
            <h3 className="font-editorial mt-1 text-2xl font-semibold">
              Clean Nutrition Shield
            </h3>
          </div>
          <button
            onClick={() =>
              onUpdateDaily({ noJunkOrOutsideFood: !daily.noJunkOrOutsideFood })
            }
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
              daily.noJunkOrOutsideFood
                ? "bg-[var(--sage-accent)] text-[#0D130E]"
                : "border border-rose-400/40 bg-rose-500/15 text-rose-300"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {daily.noJunkOrOutsideFood ? "0 Junk / Outside" : "Slipped Today"}
          </button>
        </div>

        <div className="my-5 grid grid-cols-3 gap-2.5">
          {[
            { key: "freshBreakfast" as const, label: "Breakfast" },
            { key: "freshLunch" as const, label: "Lunch" },
            { key: "freshDinner" as const, label: "Dinner" },
          ].map((meal) => {
            const active = daily[meal.key];
            return (
              <button
                key={meal.key}
                onClick={() => onUpdateDaily({ [meal.key]: !active })}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl border py-3 text-xs font-semibold transition ${
                  active
                    ? "border-[var(--sage-accent)]/60 bg-[var(--sage-accent)]/20 text-[var(--text-primary)]"
                    : "border-[var(--border-luxury)] text-[var(--text-muted)]"
                }`}
              >
                <Check
                  className={`h-4 w-4 ${
                    active ? "text-[var(--sage-accent)]" : "opacity-30"
                  }`}
                />
                {meal.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[var(--text-muted)]">
          Prioritize whole fiber, lean protein, and fresh home-cooked plates.
        </p>
      </div>

      {/* 4. Cricket, Running & Physique (6 cols) */}
      <div className="luxury-glass rounded-3xl p-6 md:col-span-3 xl:col-span-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--gold-accent)]">
              <Trophy className="h-4 w-4" />
              Physique & Athletics
            </span>
            <h3 className="font-editorial mt-1 text-2xl font-semibold">
              Cricket & Running Session
            </h3>
          </div>
          <Flame className="h-5 w-5 text-[var(--gold-accent)]" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border-luxury)] bg-white/[0.03] p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Cricket Practice / Match</span>
              <button
                onClick={() => onUpdateDaily({ cricketDone: !daily.cricketDone })}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  daily.cricketDone
                    ? "bg-[var(--gold-accent)] text-[#110E09]"
                    : "border border-[var(--border-luxury)] text-[var(--text-muted)]"
                }`}
              >
                {daily.cricketDone ? "Completed" : "Log"}
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Session Duration</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    onUpdateDaily({
                      cricketMinutes: Math.max(0, daily.cricketMinutes - 15),
                    })
                  }
                  className="rounded border border-[var(--border-luxury)] px-2 py-0.5"
                >
                  −
                </button>
                <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                  {daily.cricketMinutes} min
                </span>
                <button
                  onClick={() =>
                    onUpdateDaily({ cricketMinutes: daily.cricketMinutes + 15 })
                  }
                  className="rounded border border-[var(--border-luxury)] px-2 py-0.5"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-luxury)] bg-white/[0.03] p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Running & Stamina</span>
              <button
                onClick={() => onUpdateDaily({ runDone: !daily.runDone })}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  daily.runDone
                    ? "bg-[var(--sage-accent)] text-[#0E130F]"
                    : "border border-[var(--border-luxury)] text-[var(--text-muted)]"
                }`}
              >
                {daily.runDone ? "Completed" : "Log"}
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Distance</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    onUpdateDaily({
                      runKm: Math.max(0, Number((daily.runKm - 0.5).toFixed(1))),
                    })
                  }
                  className="rounded border border-[var(--border-luxury)] px-2 py-0.5"
                >
                  −
                </button>
                <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                  {daily.runKm.toFixed(1)} km
                </span>
                <button
                  onClick={() =>
                    onUpdateDaily({
                      runKm: Number((daily.runKm + 0.5).toFixed(1)),
                    })
                  }
                  className="rounded border border-[var(--border-luxury)] px-2 py-0.5"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Family (2-3h), Friends (1-2h) & Rest (6 cols) */}
      <div className="luxury-glass rounded-3xl p-6 md:col-span-3 xl:col-span-6">
        <div className="mb-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-300">
            <Heart className="h-4 w-4" />
            Relationships & Recovery
          </span>
          <h3 className="font-editorial mt-1 text-2xl font-semibold">
            Family, Friends & Rest Balance
          </h3>
        </div>

        <div className="space-y-4">
          {[
            {
              icon: Heart,
              label: "Family Time (Target 2–3 hrs/day)",
              value: daily.familyHours,
              max: 5,
              step: 0.5,
              onChange: (v: number) => onUpdateDaily({ familyHours: v }),
            },
            {
              icon: Users,
              label: "Friends Time (Target 1–2 hrs/day)",
              value: daily.friendsHours,
              max: 4,
              step: 0.5,
              onChange: (v: number) => onUpdateDaily({ friendsHours: v }),
            },
            {
              icon: Moon,
              label: "Rest & Deep Sleep (Target 7.5–8.5 hrs)",
              value: daily.restHours,
              max: 10,
              step: 0.5,
              onChange: (v: number) => onUpdateDaily({ restHours: v }),
            },
          ].map((row) => {
            const Icon = row.icon;
            return (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-[var(--text-muted)]">
                    <Icon className="h-3.5 w-3.5 text-[var(--gold-accent)]" />
                    {row.label}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                    {row.value.toFixed(1)} hrs
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={row.max}
                  step={row.step}
                  value={row.value}
                  onChange={(e) => row.onChange(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#D4AF37]"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. English Speaking Practice (6 cols) */}
      <div className="luxury-glass flex flex-col justify-between rounded-3xl p-6 md:col-span-3 xl:col-span-6">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <Mic className="h-4 w-4" />
              English Speaking & Articulation
            </span>
            <button
              onClick={() =>
                onUpdateDaily({
                  englishPromptCompleted: !daily.englishPromptCompleted,
                })
              }
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                daily.englishPromptCompleted
                  ? "bg-amber-300 text-[#110E09]"
                  : "border border-[var(--border-luxury)] text-[var(--text-muted)]"
              }`}
            >
              {daily.englishPromptCompleted ? "Spoken Today ✓" : "Mark Spoken"}
            </button>
          </div>

          <h3 className="font-editorial text-2xl font-semibold">
            Daily Fluency Drill ({daily.englishSpeakingMinutes} min)
          </h3>

          <div className="mt-3 rounded-2xl border border-[var(--border-luxury)] bg-white/[0.03] p-4">
            <p className="text-[11px] uppercase tracking-wider text-[var(--gold-accent)]">
              Today&apos;s Speaking Prompt
            </p>
            <p className="font-editorial mt-1 text-lg italic">
              &ldquo;{ENGLISH_PROMPTS_2027[promptIdx]}&rdquo;
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() =>
              setPromptIdx((i) => (i + 1) % ENGLISH_PROMPTS_2027.length)
            }
            className="rounded-full border border-[var(--border-luxury)] px-3.5 py-1.5 text-xs font-medium hover:bg-white/5"
          >
            Next Prompt
          </button>
          <div className="flex gap-2">
            {[10, 15].map((m) => (
              <button
                key={m}
                onClick={() =>
                  onUpdateDaily({
                    englishSpeakingMinutes: daily.englishSpeakingMinutes + m,
                  })
                }
                className="rounded-full bg-[var(--gold-accent)]/15 px-3 py-1.5 text-xs font-semibold text-[var(--gold-accent)]"
              >
                +{m} min
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 7. Daily Book Reading & Continuous Learning (6 cols) */}
      <div className="luxury-glass flex flex-col justify-between rounded-3xl p-6 md:col-span-3 xl:col-span-6">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--gold-accent)]">
              <BookOpen className="h-4 w-4" />
              Read a Book & Learn Daily
            </span>
            <span className="font-mono-tabular text-sm font-semibold text-[var(--gold-accent)]">
              {daily.bookPages} pages today
            </span>
          </div>

          <label className="mb-1 block text-xs text-[var(--text-muted)]">
            Current Book
          </label>
          <input
            value={daily.currentBook}
            onChange={(e) => onUpdateDaily({ currentBook: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-luxury)] bg-black/20 px-4 py-2 text-sm outline-none focus:border-[var(--gold-accent)]"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[var(--text-muted)]">
            Daily target: 15–20 pages + 30 min new skill / trading study.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onUpdateDaily({ bookPages: daily.bookPages + 10 })}
              className="rounded-full bg-[var(--gold-accent)]/15 px-3.5 py-1.5 text-xs font-semibold text-[var(--gold-accent)]"
            >
              +10 pages
            </button>
            <button
              onClick={() =>
                onUpdateDaily({
                  tradingStudyMinutes: daily.tradingStudyMinutes + 15,
                })
              }
              className="rounded-full border border-[var(--border-luxury)] px-3.5 py-1.5 text-xs font-semibold"
            >
              +15m Study ({daily.tradingStudyMinutes}m)
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
