"use client";

import { useEffect, useMemo, useState } from "react";
import confetti from "canvas-confetti";
import { Check, Minus, Plus, RotateCcw, Timer, Trash2, Trophy } from "lucide-react";
import {
  ExerciseBlock,
  MuscleGroup,
  PersonalBest,
  WorkoutHistoryItem,
  WorkoutSet,
} from "@/types/planner";
import { parseWorkoutSetInput } from "@/data/plannerDefaults";
import MuscleMap from "./MuscleMap";

interface WorkoutViewProps {
  workoutTitle: string;
  exercises: ExerciseBlock[];
  personalBests: PersonalBest[];
  workoutHistory: WorkoutHistoryItem[];
  onChangeExercises: (exercises: ExerciseBlock[]) => void;
  onAddPersonalBest: (pb: PersonalBest) => void;
  onAddHistory: (item: WorkoutHistoryItem) => void;
}

export default function WorkoutView({
  workoutTitle,
  exercises,
  personalBests,
  workoutHistory,
  onChangeExercises,
  onAddPersonalBest,
  onAddHistory,
}: WorkoutViewProps) {
  const [nlpSet, setNlpSet] = useState("");
  const [rangeTab, setRangeTab] = useState<"Today" | "Last 7 days" | "Last 30">("Today");
  const [bottomTab, setBottomTab] = useState<"Personal bests" | "History">("Personal bests");
  const [restSeconds, setRestSeconds] = useState<number | null>(null);
  const [prToast, setPrToast] = useState<string | null>(null);

  const parsedSet = useMemo(() => parseWorkoutSetInput(nlpSet), [nlpSet]);

  useEffect(() => {
    if (restSeconds === null || restSeconds <= 0) return;
    const id = setInterval(() => {
      setRestSeconds((s) => (s && s > 1 ? s - 1 : null));
    }, 1000);
    return () => clearInterval(id);
  }, [restSeconds]);

  const totalSets = exercises.reduce((a, ex) => a + ex.sets.length, 0);
  const doneSets = exercises.reduce(
    (a, ex) => a + ex.sets.filter((s) => s.done).length,
    0
  );
  const totalVolume = exercises.reduce(
    (acc, ex) =>
      acc +
      ex.sets
        .filter((s) => s.done)
        .reduce((sAcc, s) => sAcc + s.weight * s.reps, 0),
    0
  );

  const activeMuscles = useMemo(() => {
    const map: Partial<Record<MuscleGroup, number>> = {};
    exercises.forEach((ex) => {
      const count =
        rangeTab === "Today"
          ? ex.sets.filter((s) => s.done).length
          : rangeTab === "Last 7 days"
          ? ex.sets.filter((s) => s.done).length + 2
          : ex.sets.filter((s) => s.done).length + 5;
      if (count > 0) {
        ex.muscles.forEach((m) => {
          map[m] = (map[m] || 0) + count;
        });
      }
    });
    return map;
  }, [exercises, rangeTab]);

  const muscleSummary = useMemo(() => {
    const entries = Object.entries(activeMuscles).filter(([, v]) => (v || 0) > 0);
    if (!entries.length) return "Muscles light up as you log sets";
    return entries
      .slice(0, 4)
      .map(([k, v]) => `${k.charAt(0).toUpperCase() + k.slice(1)} ${v} sets`)
      .join(", ");
  }, [activeMuscles]);

  const triggerPRCelebration = (title: string, metric: string) => {
    setPrToast(`${title} ${metric}`);
    onAddPersonalBest({
      id: `pb-${Date.now()}`,
      title,
      metric,
      date: "Today",
    });
    confetti({
      particleCount: 55,
      spread: 55,
      origin: { y: 0.78 },
      colors: ["#34d399", "#ffffff"],
    });
    setTimeout(() => setPrToast(null), 4500);
  };

  const toggleSetDone = (exId: string, setId: string) => {
    const prHits: Array<{ title: string; metric: string }> = [];
    const next = exercises.map((ex) => {
      if (ex.id !== exId) return ex;
      let bestWeight = ex.bestWeight;
      let bestReps = ex.bestReps;
      let bestRecord = ex.bestRecord;

      const updatedSets = ex.sets.map((s) => {
        if (s.id !== setId) return s;
        const nextDone = !s.done;
        let isPR = s.isPR;
        if (
          nextDone &&
          (s.weight > bestWeight ||
            (s.weight === bestWeight && s.reps > bestReps))
        ) {
          bestWeight = s.weight;
          bestReps = s.reps;
          bestRecord = `Best ${s.weight} lb × ${s.reps}`;
          isPR = true;
          prHits.push({
            title: ex.name,
            metric: `${s.weight} lb × ${s.reps}`,
          });
        }
        return { ...s, done: nextDone, isPR };
      });

      return { ...ex, bestWeight, bestReps, bestRecord, sets: updatedSets };
    });

    onChangeExercises(next);
    setRestSeconds(120);
    if (prHits.length > 0) {
      triggerPRCelebration(prHits[0].title, prHits[0].metric);
    }
  };

  const addSetToExercise = (exId: string) => {
    onChangeExercises(
      exercises.map((ex) => {
        if (ex.id !== exId) return ex;
        const last = ex.sets[ex.sets.length - 1];
        const nextSet: WorkoutSet = {
          id: `s-${Date.now()}`,
          weight: last ? last.weight : 135,
          reps: last ? last.reps : 8,
          lastTime: last ? `${last.weight} × ${last.reps}` : "—",
          done: false,
        };
        return { ...ex, sets: [...ex.sets, nextSet] };
      })
    );
  };

  const removeLastSet = (exId: string) => {
    onChangeExercises(
      exercises.map((ex) => {
        if (ex.id !== exId || ex.sets.length <= 1) return ex;
        return { ...ex, sets: ex.sets.slice(0, -1) };
      })
    );
  };

  const adjustSet = (
    exId: string,
    setId: string,
    field: "weight" | "reps",
    delta: number
  ) => {
    onChangeExercises(
      exercises.map((ex) =>
        ex.id !== exId
          ? ex
          : {
              ...ex,
              sets: ex.sets.map((s) =>
                s.id !== setId
                  ? s
                  : { ...s, [field]: Math.max(0, s[field] + delta) }
              ),
            }
      )
    );
  };

  const handleQuickLogSet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedSet || parsedSet.weight === undefined || parsedSet.reps === undefined) {
      return;
    }
    const kw = parsedSet.exerciseKeyword;
    const matchIdx = exercises.findIndex((ex) =>
      ex.name.toLowerCase().includes(kw)
    );
    const newSet: WorkoutSet = {
      id: `s-${Date.now()}`,
      weight: parsedSet.weight,
      reps: parsedSet.reps,
      lastTime: `${parsedSet.weight} × ${parsedSet.reps}`,
      done: true,
    };

    if (matchIdx >= 0) {
      const target = exercises[matchIdx];
      const isPR =
        parsedSet.weight > target.bestWeight ||
        (parsedSet.weight === target.bestWeight &&
          parsedSet.reps > target.bestReps);
      if (isPR) {
        newSet.isPR = true;
        triggerPRCelebration(target.name, `${parsedSet.weight} lb × ${parsedSet.reps}`);
      }
      const updated = exercises.map((ex, i) =>
        i === matchIdx
          ? {
              ...ex,
              bestWeight: isPR ? parsedSet.weight! : ex.bestWeight,
              bestReps: isPR ? parsedSet.reps! : ex.bestReps,
              bestRecord: isPR
                ? `Best ${parsedSet.weight} lb × ${parsedSet.reps}`
                : ex.bestRecord,
              sets: [...ex.sets, newSet],
            }
          : ex
      );
      onChangeExercises(updated);
    } else {
      onChangeExercises([
        {
          id: `ex-${Date.now()}`,
          name: kw.charAt(0).toUpperCase() + kw.slice(1),
          muscles: parsedSet.muscles,
          bestRecord: `Best ${parsedSet.weight} lb × ${parsedSet.reps}`,
          bestWeight: parsedSet.weight,
          bestReps: parsedSet.reps,
          sets: [newSet],
        },
        ...exercises,
      ]);
    }
    setRestSeconds(120);
    setNlpSet("");
  };

  const handleLogCricketOrRun = (kind: "Cricket" | "Run") => {
    onAddHistory({
      id: `wh-${Date.now()}`,
      date: "Today",
      title: kind === "Cricket" ? "Cricket Net / Match Session" : "5 km Stamina Run",
      summary:
        kind === "Cricket"
          ? "Shoulders, Quads & Calves · 45 min"
          : "Quads & Calves · Cardio Conditioning",
    });
    setBottomTab("History");
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="relative grid grid-cols-1 gap-6 py-2 lg:grid-cols-12">
      {/* Left: Workout Set Logger */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs text-[#8ca39e]">Today&apos;s Training</p>
            <h1 className="text-3xl font-normal text-white">{workoutTitle}</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleLogCricketOrRun("Cricket")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#34d399]/35 bg-[#34d399]/10 px-3 py-1 text-xs font-medium text-[#34d399] hover:bg-[#34d399]/20"
            >
              <Trophy className="h-3.5 w-3.5" />
              + Log Cricket
            </button>
            <button
              onClick={() => handleLogCricketOrRun("Run")}
              className="rounded-full border border-white/15 px-3 py-1 text-xs text-[#cbd5e1] hover:bg-white/10"
            >
              + Log 5K Run
            </button>
            <span className="font-mono-tabular text-xs text-[#34d399]">
              {doneSets}/{totalSets} sets
            </span>
          </div>
        </div>

        {/* NLP Quick Set Logger */}
        <div className="space-y-2">
          <form
            onSubmit={handleQuickLogSet}
            className="aurora-glass flex items-center gap-2 rounded-2xl border border-white/15 px-4 py-2.5"
          >
            <input
              value={nlpSet}
              onChange={(e) => setNlpSet(e.target.value)}
              placeholder="Type a set, like: bench 190 x 5"
              className="w-full bg-transparent text-sm text-white placeholder:text-[#7e9590] outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#05100d] transition hover:bg-[#d1fae5]"
            >
              Log
            </button>
          </form>
          {parsedSet && parsedSet.reps === undefined && (
            <p className="text-xs text-[#9bb3ad]">
              <strong className="text-[#34d399]">{parsedSet.exerciseKeyword}</strong>{" "}
              — How many reps? Write it like: <code>bench 190 x 5</code>
            </p>
          )}
        </div>

        {/* Exercise Cards */}
        <div className="space-y-3">
          {exercises.map((ex) => (
            <div key={ex.id} className="aurora-glass rounded-3xl p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">{ex.name}</h2>
                <span className="text-xs text-[#34d399]">{ex.bestRecord}</span>
              </div>

              <div className="space-y-2">
                {ex.sets.map((s, idx) => (
                  <div
                    key={s.id}
                    className={`grid grid-cols-12 items-center gap-2 rounded-2xl px-3 py-2 text-xs transition ${
                      s.isPR
                        ? "border border-[#34d399] bg-[#34d399]/20"
                        : s.done
                        ? "border border-[#34d399]/35 bg-[#34d399]/12"
                        : "bg-white/[0.03]"
                    }`}
                  >
                    <span className="col-span-2 font-mono-tabular text-[#8ca39e]">
                      Set {idx + 1}
                    </span>
                    <span className="col-span-3 font-mono-tabular text-[#6f8580]">
                      {s.isPR ? (
                        <span className="font-semibold text-[#34d399]">New best</span>
                      ) : (
                        s.lastTime
                      )}
                    </span>
                    <div className="col-span-3 flex items-center gap-1">
                      <button
                        onClick={() => adjustSet(ex.id, s.id, "weight", -5)}
                        className="rounded border border-white/15 p-1 text-[#9bb3ad]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-mono-tabular w-10 text-center text-white">
                        {s.weight}
                      </span>
                      <button
                        onClick={() => adjustSet(ex.id, s.id, "weight", 5)}
                        className="rounded border border-white/15 p-1 text-[#9bb3ad]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="col-span-3 flex items-center gap-1">
                      <button
                        onClick={() => adjustSet(ex.id, s.id, "reps", -1)}
                        className="rounded border border-white/15 p-1 text-[#9bb3ad]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-mono-tabular w-6 text-center text-white">
                        {s.reps}
                      </span>
                      <button
                        onClick={() => adjustSet(ex.id, s.id, "reps", 1)}
                        className="rounded border border-white/15 p-1 text-[#9bb3ad]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button
                        onClick={() => toggleSetDone(ex.id, s.id)}
                        className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${
                          s.done
                            ? "border-[#34d399] bg-[#34d399] text-[#04120d]"
                            : "border-white/30 hover:border-[#34d399]"
                        }`}
                      >
                        {s.done && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between text-xs">
                <button
                  onClick={() => addSetToExercise(ex.id)}
                  className="inline-flex items-center gap-1 text-[#34d399] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add a set
                </button>
                {ex.sets.length > 1 && (
                  <button
                    onClick={() => removeLastSet(ex.id)}
                    className="inline-flex items-center gap-1 text-[#7e9590] hover:text-white"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove set
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* This Week Summary Strip matching Reel */}
        <div className="aurora-glass flex items-center justify-between rounded-2xl px-5 py-3 text-xs">
          <span className="font-medium text-white">This week</span>
          <span className="font-mono-tabular text-[#8ca39e]">
            {workoutHistory.length} of 5 sessions · {totalVolume.toLocaleString()} lb today
          </span>
        </div>
      </div>

      {/* Right: Anatomical Glowing Muscle Map + Rest Timer + Personal Bests / History */}
      <div className="space-y-4 lg:col-span-5">
        <div className="aurora-glass relative flex flex-col items-center justify-between rounded-3xl p-6">
          {restSeconds !== null && (
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#34d399]/40 bg-[#071814]/90 px-4 py-1.5 text-xs shadow-lg">
              <Timer className="h-3.5 w-3.5 text-[#34d399]" />
              <span className="font-mono-tabular font-semibold text-white">
                Rest {formatTimer(restSeconds)}
              </span>
              <button
                onClick={() => setRestSeconds((s) => (s || 0) + 30)}
                className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-[#cbd5e1] hover:bg-white/20"
              >
                +30 s
              </button>
              <button
                onClick={() => setRestSeconds(null)}
                className="text-[11px] text-[#8ca39e] hover:text-white"
              >
                Skip
              </button>
            </div>
          )}

          <div className="mb-4 flex items-center gap-1 rounded-full border border-white/15 bg-black/25 p-1">
            {(["Today", "Last 7 days", "Last 30"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setRangeTab(t)}
                className={`rounded-full px-3 py-1 text-xs transition ${
                  rangeTab === t
                    ? "bg-white/15 font-medium text-white"
                    : "text-[#8ca39e] hover:text-white"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <MuscleMap activeMuscles={activeMuscles} />

          <p className="mt-4 text-center text-xs text-[#9bb3ad]">{muscleSummary}</p>
        </div>

        {/* Personal Bests / History Card */}
        <div className="aurora-glass rounded-3xl p-5">
          <div className="mb-3 flex gap-2">
            {(["Personal bests", "History"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setBottomTab(tab)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium ${
                  bottomTab === tab
                    ? "bg-white/15 text-white"
                    : "text-[#8ca39e] hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {bottomTab === "Personal bests" ? (
            <div className="space-y-2.5">
              {personalBests.slice(0, 5).map((pb) => (
                <div
                  key={pb.id}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-white">{pb.title}</span>
                  <div className="flex items-center gap-4">
                    <span className="font-mono-tabular font-semibold text-[#34d399]">
                      {pb.metric}
                    </span>
                    <span className="text-[#7e9590]">{pb.date}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2.5">
              {workoutHistory.slice(0, 5).map((wh) => (
                <div
                  key={wh.id}
                  className="flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="text-white">{wh.title}</p>
                    <p className="text-[11px] text-[#7e9590]">{wh.summary}</p>
                  </div>
                  <span className="text-[#7e9590]">{wh.date}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {prToast && (
        <div className="fixed bottom-6 right-6 z-40 flex items-center gap-3 rounded-2xl border border-[#34d399]/50 bg-[#071814]/95 px-4 py-3 text-xs text-white shadow-2xl backdrop-blur-xl">
          <span>
            <strong className="text-[#34d399]">New best:</strong> {prToast}
          </span>
          <button
            onClick={() => setPrToast(null)}
            className="inline-flex items-center gap-1 text-[#8ca39e] hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
