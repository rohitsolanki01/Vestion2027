"use client";

import { useState } from "react";
import confetti from "canvas-confetti";
import { Check, ChevronDown, Plus, Trash2, X } from "lucide-react";
import { HabitItem, VisionGoal } from "@/types/planner";

interface GoalsVisionViewProps {
  goals: VisionGoal[];
  habits: HabitItem[];
  onChangeGoals: (goals: VisionGoal[]) => void;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function GoalsVisionView({
  goals,
  habits,
  onChangeGoals,
}: GoalsVisionViewProps) {
  const [expandedId, setExpandedId] = useState<string>(goals[0]?.id || "");
  const [stepDrafts, setStepDrafts] = useState<Record<string, string>>({});

  const totalStepsAll = goals.reduce((a, g) => a + g.steps.length, 0);
  const doneStepsAll = goals.reduce(
    (a, g) => a + g.steps.filter((s) => s.done).length,
    0
  );
  const yearPct = totalStepsAll
    ? Math.round((doneStepsAll / totalStepsAll) * 100)
    : 0;

  const handleAddGoal = () => {
    const newGoal: VisionGoal = {
      id: `g-${Date.now()}`,
      title: "New 2027 Milestone",
      why: "Write why this matters to your 2027 vision.",
      aimMonth: "December",
      targetNumber: "100 sessions",
      linkedHabit: habits[0]?.label || "None",
      pillar: "Wealth",
      steps: [
        { id: `gs-${Date.now()}-1`, text: "Define first weekly action", done: false },
      ],
    };
    onChangeGoals([newGoal, ...goals]);
    setExpandedId(newGoal.id);
  };

  const updateGoal = (id: string, patch: Partial<VisionGoal>) => {
    onChangeGoals(goals.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  };

  const toggleStep = (goal: VisionGoal, stepId: string, currentlyDone: boolean) => {
    if (!currentlyDone) {
      confetti({
        particleCount: 35,
        spread: 45,
        origin: { y: 0.7 },
        colors: ["#34d399", "#ffffff"],
      });
    }
    updateGoal(goal.id, {
      steps: goal.steps.map((s) =>
        s.id === stepId ? { ...s, done: !s.done } : s
      ),
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 py-2">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-normal tracking-tight text-white sm:text-4xl">
            What you want from 2027
          </h1>
          <p className="mt-1 text-sm text-[#8ca39e]">
            Add a goal, like: read 24 books or hit ₹12L net worth
          </p>
        </div>
        <button
          onClick={handleAddGoal}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#05100d] transition hover:bg-[#d1fae5]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add goal
        </button>
      </div>

      {/* Year 2027 Annual Scorecard */}
      <div className="aurora-glass grid grid-cols-2 gap-3 rounded-3xl p-4 sm:grid-cols-5">
        <div className="col-span-2 flex flex-col justify-center sm:col-span-1">
          <p className="text-[11px] uppercase tracking-wider text-[#34d399]">
            2027 Score
          </p>
          <p className="font-mono-tabular text-2xl font-semibold text-white">
            {yearPct}%
          </p>
        </div>
        {(["Wealth", "Physique", "Mind", "Family"] as const).map((pillar) => {
          const pGoals = goals.filter((g) => g.pillar === pillar);
          const pTotal = pGoals.reduce((a, g) => a + g.steps.length, 0);
          const pDone = pGoals.reduce(
            (a, g) => a + g.steps.filter((s) => s.done).length,
            0
          );
          const pct = pTotal ? Math.round((pDone / pTotal) * 100) : 0;
          return (
            <div
              key={pillar}
              className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#9bb3ad]">{pillar}</span>
                <span className="font-mono-tabular text-[#34d399]">{pct}%</span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  style={{ width: `${pct}%` }}
                  className="h-full rounded-full bg-[#34d399]"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Expandable Glassmorphic Goal Cards */}
      <div className="space-y-4">
        {goals.map((goal) => {
          const isOpen = expandedId === goal.id;
          const doneSteps = goal.steps.filter((s) => s.done).length;
          const totalSteps = goal.steps.length;
          const pct = totalSteps ? Math.round((doneSteps / totalSteps) * 100) : 0;
          const stepDraft = stepDrafts[goal.id] || "";

          return (
            <div
              key={goal.id}
              className="aurora-glass overflow-hidden rounded-3xl transition"
            >
              <button
                onClick={() => setExpandedId(isOpen ? "" : goal.id)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full border border-[#34d399]/30 bg-[#34d399]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#34d399]">
                      {goal.pillar}
                    </span>
                    <h2 className="truncate text-base font-medium text-white">
                      {goal.title}
                    </h2>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs text-[#8ca39e]">
                  <span>
                    {doneSteps} of {totalSteps} steps · by {goal.aimMonth}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </div>
              </button>

              <div className="mx-6 h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  style={{ width: `${pct}%` }}
                  className="h-full rounded-full bg-[#34d399] shadow-[0_0_10px_#34d399] transition-all duration-500"
                />
              </div>

              {isOpen && (
                <div className="space-y-4 px-6 pb-6 pt-5">
                  <div className="space-y-2.5">
                    <input
                      value={goal.title}
                      onChange={(e) => updateGoal(goal.id, { title: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white outline-none focus:border-[#34d399]/50"
                      placeholder="Goal title"
                    />
                    <input
                      value={goal.why}
                      onChange={(e) => updateGoal(goal.id, { why: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-2 text-xs text-[#b7cbc6] outline-none focus:border-[#34d399]/50"
                      placeholder="Why this matters to you"
                    />
                  </div>

                  <div className="space-y-2">
                    {goal.steps.map((step) => (
                      <div
                        key={step.id}
                        className="flex items-center justify-between gap-2 rounded-xl px-2 py-1 hover:bg-white/5"
                      >
                        <button
                          onClick={() => toggleStep(goal, step.id, step.done)}
                          className="flex flex-1 items-center gap-3 text-left text-sm"
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              step.done
                                ? "border-[#34d399] bg-[#34d399] text-[#04120d]"
                                : "border-white/35"
                            }`}
                          >
                            {step.done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          </span>
                          <span
                            className={
                              step.done ? "text-[#7a908b] line-through" : "text-white"
                            }
                          >
                            {step.text}
                          </span>
                        </button>
                        <button
                          onClick={() =>
                            updateGoal(goal.id, {
                              steps: goal.steps.filter((s) => s.id !== step.id),
                            })
                          }
                          className="rounded p-1 text-[#6f8580] hover:text-white"
                          title="Remove step"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      value={stepDraft}
                      onChange={(e) =>
                        setStepDrafts((prev) => ({
                          ...prev,
                          [goal.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && stepDraft.trim()) {
                          e.preventDefault();
                          updateGoal(goal.id, {
                            steps: [
                              ...goal.steps,
                              {
                                id: `gs-${Date.now()}`,
                                text: stepDraft.trim(),
                                done: false,
                              },
                            ],
                          });
                          setStepDrafts((prev) => ({ ...prev, [goal.id]: "" }));
                        }
                      }}
                      placeholder="Add a step"
                      className="flex-1 rounded-xl border border-white/10 bg-black/25 px-4 py-2 text-xs text-white placeholder:text-[#6f8580] outline-none focus:border-[#34d399]/50"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!stepDraft.trim()) return;
                        updateGoal(goal.id, {
                          steps: [
                            ...goal.steps,
                            {
                              id: `gs-${Date.now()}`,
                              text: stepDraft.trim(),
                              done: false,
                            },
                          ],
                        });
                        setStepDrafts((prev) => ({ ...prev, [goal.id]: "" }));
                      }}
                      className="rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-white hover:bg-white/15"
                    >
                      Add step
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-4">
                    <div>
                      <label className="mb-1 block text-[11px] text-[#8ca39e]">
                        Number to reach
                      </label>
                      <input
                        value={goal.targetNumber}
                        onChange={(e) =>
                          updateGoal(goal.id, { targetNumber: e.target.value })
                        }
                        className="w-full rounded-xl border border-white/10 bg-black/25 px-3 py-1.5 text-xs text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-[#8ca39e]">
                        Count a habit
                      </label>
                      <select
                        value={goal.linkedHabit}
                        onChange={(e) =>
                          updateGoal(goal.id, { linkedHabit: e.target.value })
                        }
                        className="w-full rounded-xl border border-white/10 bg-[#0a1412] px-3 py-1.5 text-xs text-white outline-none"
                      >
                        <option value="None">None</option>
                        {habits.map((h) => (
                          <option key={h.id} value={h.label}>
                            {h.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-[#8ca39e]">
                        Aim for
                      </label>
                      <select
                        value={goal.aimMonth}
                        onChange={(e) =>
                          updateGoal(goal.id, { aimMonth: e.target.value })
                        }
                        className="w-full rounded-xl border border-white/10 bg-[#0a1412] px-3 py-1.5 text-xs text-white outline-none"
                      >
                        {MONTHS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-end justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          onChangeGoals(goals.filter((g) => g.id !== goal.id))
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#f87171] hover:bg-red-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete goal
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
