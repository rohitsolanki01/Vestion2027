"use client";

import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Film, Plus } from "lucide-react";
import { PlannerState, PlannerTask } from "@/types/planner";
import { getWeekDatesFrom } from "@/data/plannerDefaults";

interface CalendarViewProps {
  state: PlannerState;
  onToggleTask: (id: string) => void;
  onAddTask: (task: PlannerTask) => void;
  onToggleWeeklyMovie: () => void;
  onChangeMovieTitle: (title: string) => void;
}

const HOUR_SLOTS = [
  "7:00 AM",
  "9:00 AM",
  "11:00 AM",
  "1:00 PM",
  "4:00 PM",
  "6:00 PM",
  "8:00 PM",
  "9:00 PM",
];

function getHourBucket(timeStr: string): string {
  const m = timeStr.match(/(\d{1,2}):\d{2}\s*(AM|PM)/i);
  if (!m) return "9:00 AM";
  let hr = Number(m[1]);
  const mer = m[2].toUpperCase();
  if (mer === "PM" && hr !== 12) hr += 12;
  if (mer === "AM" && hr === 12) hr = 0;
  if (hr < 8) return "7:00 AM";
  if (hr < 10) return "9:00 AM";
  if (hr < 12) return "11:00 AM";
  if (hr < 15) return "1:00 PM";
  if (hr < 17) return "4:00 PM";
  if (hr < 19) return "6:00 PM";
  if (hr < 21) return "8:00 PM";
  return "9:00 PM";
}

export default function CalendarView({
  state,
  onToggleTask,
  onAddTask,
  onToggleWeeklyMovie,
  onChangeMovieTitle,
}: CalendarViewProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [mode, setMode] = useState<"List" | "Hours" | "Month">("List");
  const [addingDate, setAddingDate] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newTime, setNewTime] = useState("7:00 PM");

  const weekDates = getWeekDatesFrom(state.todayDate, weekOffset);

  const formatColHeader = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    const dayName = dt.toLocaleDateString("en-US", {
      weekday: "short",
      timeZone: "UTC",
    });
    return { dayName, dayNum: d, isToday: iso === state.todayDate };
  };

  const rangeTitle = (() => {
    const first = weekDates[0];
    const last = weekDates[6];
    const [y1, m1, d1] = first.split("-").map(Number);
    const [y2, m2, d2] = last.split("-").map(Number);
    const dt1 = new Date(Date.UTC(y1, m1 - 1, d1));
    const dt2 = new Date(Date.UTC(y2, m2 - 1, d2));
    const month1 = dt1.toLocaleDateString("en-US", {
      month: "short",
      timeZone: "UTC",
    });
    const month2 = dt2.toLocaleDateString("en-US", {
      month: "short",
      timeZone: "UTC",
    });
    return `${month1} ${d1} – ${month2} ${d2}, ${y2}`;
  })();

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingDate || !newTitle.trim()) return;
    onAddTask({
      id: `cal-${Date.now()}`,
      title: newTitle.trim(),
      time: newTime.trim() || "Anytime",
      date: addingDate,
      done: false,
    });
    setNewTitle("");
    setAddingDate(null);
  };

  return (
    <div className="space-y-5 py-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-normal tracking-tight text-white sm:text-3xl">
            {rangeTitle}
          </h1>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setWeekOffset((w) => w - 1)}
              className="rounded-full border border-white/15 p-1.5 text-[#9bb3ad] hover:bg-white/10 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setWeekOffset((w) => w + 1)}
              className="rounded-full border border-white/15 p-1.5 text-[#9bb3ad] hover:bg-white/10 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={() => setWeekOffset(0)}
            className="rounded-full border border-white/15 px-3 py-1 text-xs text-[#cbd5e1] hover:bg-white/10"
          >
            This week
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/25 p-1">
          {(["List", "Hours", "Month"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                mode === m
                  ? "bg-white/15 text-white"
                  : "text-[#8ca39e] hover:text-white"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Weekly 1-Movie Ritual Strip */}
      <div className="aurora-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-3">
          <Film className="h-4 w-4 text-[#34d399]" />
          <span className="text-xs font-medium text-[#9bb3ad]">
            Weekly Cinema Ritual (1 Movie / Week):
          </span>
          <input
            value={state.weeklyMovieTitle}
            onChange={(e) => onChangeMovieTitle(e.target.value)}
            className="rounded-lg border border-white/10 bg-black/25 px-3 py-1 text-xs text-white outline-none focus:border-[#34d399]/50"
          />
        </div>
        <button
          onClick={onToggleWeeklyMovie}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition ${
            state.weeklyMovieWatched
              ? "bg-[#34d399] text-[#04120d]"
              : "border border-white/20 text-[#cbd5e1] hover:bg-white/10"
          }`}
        >
          <Check className="h-3.5 w-3.5" />
          {state.weeklyMovieWatched ? "Movie Watched ✓" : "Mark Watched"}
        </button>
      </div>

      {mode === "Month" ? (
        <div className="aurora-glass rounded-3xl p-6">
          <p className="mb-4 text-sm font-medium text-white">
            28-Day 2027 Consistency Heatmap
          </p>
          <div className="grid grid-cols-7 gap-2.5">
            {Array.from({ length: 28 }, (_, i) => {
              const pct = [82, 90, 74, 96, 88, 91, 100, 78, 85, 92, 68, 94, 89, 86][
                i % 14
              ];
              return (
                <div
                  key={i}
                  className={`flex flex-col items-center justify-center rounded-2xl border border-white/10 py-3 ${
                    pct >= 90
                      ? "bg-[#34d399]/25 text-[#34d399]"
                      : "bg-white/5 text-[#cbd5e1]"
                  }`}
                >
                  <span className="text-[10px] opacity-70">Day {i + 1}</span>
                  <span className="font-mono-tabular text-xs font-semibold">
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : mode === "Hours" ? (
        <div className="aurora-glass overflow-x-auto rounded-3xl p-4">
          <div className="min-w-[780px]">
            <div className="mb-2 grid grid-cols-8 gap-2 border-b border-white/10 pb-2 text-xs">
              <span className="text-[#7e9590]">Time</span>
              {weekDates.map((iso) => {
                const { dayName, dayNum, isToday } = formatColHeader(iso);
                return (
                  <div key={iso} className="flex items-center gap-1.5 font-medium">
                    <span className={isToday ? "text-[#34d399]" : "text-white"}>
                      {dayName} {dayNum}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="space-y-1.5">
              {HOUR_SLOTS.map((slot) => (
                <div
                  key={slot}
                  className="grid grid-cols-8 items-start gap-2 border-b border-white/5 py-1.5 text-[11px]"
                >
                  <span className="font-mono-tabular text-[#7e9590]">{slot}</span>
                  {weekDates.map((iso) => {
                    const slotTasks = state.tasks.filter(
                      (t) => t.date === iso && getHourBucket(t.time) === slot
                    );
                    return (
                      <div key={iso} className="min-h-[28px] space-y-1">
                        {slotTasks.map((t) => (
                          <button
                            key={t.id}
                            onClick={() => onToggleTask(t.id)}
                            className={`block w-full truncate rounded-lg px-2 py-1 text-left ${
                              t.done
                                ? "bg-[#34d399]/20 text-[#a7f3d0] line-through"
                                : "bg-white/10 text-white"
                            }`}
                          >
                            {t.title}
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {weekDates.map((iso) => {
            const { dayName, dayNum, isToday } = formatColHeader(iso);
            const colTasks = state.tasks.filter((t) => t.date === iso);

            return (
              <div
                key={iso}
                className={`aurora-glass flex min-h-[380px] flex-col justify-between rounded-2xl p-3 ${
                  isToday ? "border-[#34d399]/45" : ""
                }`}
              >
                <div>
                  <div className="mb-3 flex items-center justify-between px-1">
                    <span className="text-xs font-medium text-[#8ca39e]">
                      {dayName}
                    </span>
                    <span
                      className={`font-mono-tabular flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                        isToday ? "bg-[#34d399] text-[#04120d]" : "text-white"
                      }`}
                    >
                      {dayNum}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {colTasks.map((task) => (
                      <button
                        key={task.id}
                        onClick={() => onToggleTask(task.id)}
                        className={`flex w-full items-start gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                          task.done
                            ? "border-[#34d399]/35 bg-[#34d399]/10"
                            : "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                            task.done
                              ? "border-[#34d399] bg-[#34d399] text-[#04120d]"
                              : "border-white/30"
                          }`}
                        >
                          {task.done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-xs leading-snug ${
                              task.done ? "text-[#a7f3d0]" : "text-white"
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="font-mono-tabular mt-0.5 text-[10px] text-[#7e9590]">
                            {task.time}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {addingDate === iso ? (
                  <form onSubmit={handleQuickAdd} className="mt-3 space-y-1.5">
                    <input
                      autoFocus
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Task..."
                      className="w-full rounded-lg border border-white/15 bg-black/30 px-2.5 py-1.5 text-xs text-white outline-none"
                    />
                    <div className="flex gap-1">
                      <input
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                        className="w-20 rounded-lg border border-white/15 bg-black/30 px-2 py-1 text-[11px] text-white outline-none"
                      />
                      <button
                        type="submit"
                        className="flex-1 rounded-lg bg-[#34d399] py-1 text-[11px] font-semibold text-[#04120d]"
                      >
                        Add
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => setAddingDate(iso)}
                    className="mt-3 flex w-full items-center justify-center rounded-xl border border-dashed border-white/15 py-1.5 text-[#7e9590] transition hover:border-[#34d399]/50 hover:text-white"
                    title="Add task to this day"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
