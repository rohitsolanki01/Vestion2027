"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Camera,
  Check,
  Download,
  Heart,
  Mic,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  FinanceEntry,
  PlannerState,
  TradeJournalItem,
} from "@/types/planner";
import { ENGLISH_PROMPTS } from "@/data/plannerDefaults";

export function FocusView({
  englishPromptIndex,
  onNextPrompt,
}: {
  englishPromptIndex: number;
  onNextPrompt: () => void;
}) {
  const [preset, setPreset] = useState<"Trading" | "English" | "Reading">("Trading");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running, secondsLeft]);

  const choosePreset = (mode: "Trading" | "English" | "Reading") => {
    setPreset(mode);
    setRunning(false);
    setSecondsLeft(mode === "Trading" ? 25 * 60 : mode === "English" ? 20 * 60 : 30 * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-2">
      <div>
        <h1 className="text-3xl font-normal text-white">Deep Focus Studio</h1>
        <p className="mt-1 text-sm text-[#8ca39e]">
          Dedicated uninterrupted blocks for trading study, English speaking, and daily reading.
        </p>
      </div>

      <div className="aurora-glass flex flex-col items-center rounded-3xl p-8 text-center">
        <div className="mb-6 flex gap-2 rounded-full border border-white/15 bg-black/25 p-1">
          {(["Trading", "English", "Reading"] as const).map((m) => (
            <button
              key={m}
              onClick={() => choosePreset(m)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                preset === m ? "bg-[#34d399] text-[#04120d]" : "text-[#9bb3ad] hover:text-white"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <p className="font-mono-tabular text-7xl font-light tracking-tight text-white">
          {mins}:{secs}
        </p>

        <div className="mt-6 flex gap-3">
          <button
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-semibold text-[#05100d]"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : "Start Focus"}
          </button>
          <button
            onClick={() => choosePreset(preset)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-xs text-[#cbd5e1] hover:bg-white/10"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>

      <div className="aurora-glass rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#34d399]">
            <Mic className="h-4 w-4" />
            Daily English Speaking Drill
          </span>
          <button
            onClick={onNextPrompt}
            className="rounded-full border border-white/15 px-3 py-1 text-xs text-[#cbd5e1] hover:bg-white/10"
          >
            Next Prompt
          </button>
        </div>
        <p className="mt-3 text-base text-white">
          &ldquo;{ENGLISH_PROMPTS[englishPromptIndex % ENGLISH_PROMPTS.length]}&rdquo;
        </p>
      </div>
    </div>
  );
}

export function WealthTradingView({
  state,
  onAddFinance,
  onToggleTradingModule,
  onAddTradeJournal,
}: {
  state: PlannerState;
  onAddFinance: (entry: FinanceEntry) => void;
  onToggleTradingModule: (id: string) => void;
  onAddTradeJournal: (item: TradeJournalItem) => void;
}) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<FinanceEntry["type"]>("savings");
  const [inst, setInst] = useState("");
  const [setup, setSetup] = useState("");
  const [lesson, setLesson] = useState("");

  const netPct = Math.min(
    100,
    Math.round((state.netWorthCurrent / Math.max(1, state.netWorth2027Goal)) * 100)
  );
  const savePct = Math.min(
    100,
    Math.round((state.currentMonthSaved / Math.max(1, state.monthlySavingsGoal)) * 100)
  );

  return (
    <div className="space-y-6 py-2">
      <div>
        <h1 className="text-3xl font-normal text-white">Wealth &amp; Trading From Scratch</h1>
        <p className="mt-1 text-sm text-[#8ca39e]">
          2027 financial discipline, monthly savings ledger, and risk-first trading roadmap.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="aurora-glass rounded-3xl p-5">
          <p className="text-xs text-[#8ca39e]">Monthly Saved</p>
          <p className="font-mono-tabular mt-1 text-2xl font-semibold text-white">
            {state.currency}{state.currentMonthSaved.toLocaleString()}
          </p>
          <p className="text-xs text-[#34d399]">
            Goal: {state.currency}{state.monthlySavingsGoal.toLocaleString()} ({savePct}%)
          </p>
        </div>
        <div className="aurora-glass rounded-3xl p-5">
          <p className="text-xs text-[#8ca39e]">2027 Net Worth Target</p>
          <p className="font-mono-tabular mt-1 text-2xl font-semibold text-white">
            {state.currency}{state.netWorthCurrent.toLocaleString()}
          </p>
          <p className="text-xs text-[#34d399]">
            Target: {state.currency}{state.netWorth2027Goal.toLocaleString()} ({netPct}%)
          </p>
        </div>
        <div className="aurora-glass rounded-3xl p-5">
          <p className="text-xs text-[#8ca39e]">Trading Curriculum</p>
          <p className="font-mono-tabular mt-1 text-2xl font-semibold text-[#34d399]">
            {state.tradingModules.filter((m) => m.done).length} / {state.tradingModules.length}
          </p>
          <p className="text-xs text-[#8ca39e]">Stages completed from scratch</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Finance Logger */}
        <div className="aurora-glass space-y-4 rounded-3xl p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <TrendingUp className="h-4 w-4 text-[#34d399]" />
            Financial Ledger
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const num = Number(amount);
              if (!title.trim() || !num || num <= 0) return;
              onAddFinance({
                id: `fe-${Date.now()}`,
                date: state.todayDate,
                title: title.trim(),
                amount: num,
                type,
              });
              setTitle("");
              setAmount("");
            }}
            className="space-y-2.5"
          >
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Label (e.g. Monthly SIP)"
              className="w-full rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-xs text-white outline-none"
            />
            <div className="flex gap-2">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount"
                className="w-full rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-xs text-white outline-none"
              />
              <select
                value={type}
                onChange={(e) => setType(e.target.value as FinanceEntry["type"])}
                className="rounded-xl border border-white/15 bg-[#0a1412] px-3 py-2 text-xs text-white outline-none"
              >
                <option value="savings">Savings</option>
                <option value="income">Income</option>
                <option value="trading">Trading</option>
                <option value="expense">Expense</option>
              </select>
              <button
                type="submit"
                className="rounded-xl bg-white px-4 text-xs font-semibold text-[#05100d]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="max-h-64 space-y-2 overflow-y-auto">
            {state.financeEntries.map((fe) => (
              <div
                key={fe.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs"
              >
                <div>
                  <p className="text-white">{fe.title}</p>
                  <p className="text-[10px] text-[#7e9590]">
                    {fe.date} · {fe.type}
                  </p>
                </div>
                <span
                  className={`font-mono-tabular font-semibold ${
                    fe.type === "expense" ? "text-red-300" : "text-[#34d399]"
                  }`}
                >
                  {fe.type === "expense" ? "−" : "+"}
                  {state.currency}{fe.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Learn Trading From Scratch */}
        <div className="aurora-glass space-y-5 rounded-3xl p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <BookOpen className="h-4 w-4 text-[#34d399]" />
            Learn Trading From Scratch
          </h2>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {state.tradingModules.map((mod) => (
              <button
                key={mod.id}
                onClick={() => onToggleTradingModule(mod.id)}
                className={`flex items-start gap-2.5 rounded-2xl border p-3 text-left transition ${
                  mod.done
                    ? "border-[#34d399]/40 bg-[#34d399]/10"
                    : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    mod.done
                      ? "border-[#34d399] bg-[#34d399] text-[#04120d]"
                      : "border-white/30"
                  }`}
                >
                  {mod.done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#34d399]">
                    Stage {mod.stage}
                  </p>
                  <p className="text-xs font-semibold text-white">{mod.title}</p>
                  <p className="text-[11px] text-[#8ca39e]">{mod.focus}</p>
                </div>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!inst.trim() || !setup.trim()) return;
              onAddTradeJournal({
                id: `tj-${Date.now()}`,
                date: state.todayDate,
                instrument: inst.trim(),
                setup: setup.trim(),
                outcome: "Study",
                lesson: lesson.trim() || "Followed 1% risk discipline.",
              });
              setInst("");
              setSetup("");
              setLesson("");
            }}
            className="grid grid-cols-1 gap-2 border-t border-white/10 pt-4 sm:grid-cols-3"
          >
            <input
              value={inst}
              onChange={(e) => setInst(e.target.value)}
              placeholder="Ticker / Index"
              className="rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-xs text-white outline-none"
            />
            <input
              value={setup}
              onChange={(e) => setSetup(e.target.value)}
              placeholder="Chart setup"
              className="rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-xs text-white outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#34d399] px-4 py-2 text-xs font-semibold text-[#04120d]"
            >
              Log Paper Study
            </button>
            <input
              value={lesson}
              onChange={(e) => setLesson(e.target.value)}
              placeholder="Key lesson..."
              className="rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-xs text-white outline-none sm:col-span-3"
            />
          </form>

          <div className="space-y-1.5">
            {state.tradeJournal.slice(0, 3).map((tj) => (
              <div
                key={tj.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 text-xs"
              >
                <span className="text-white">
                  <strong>{tj.instrument}</strong> · {tj.setup} —{" "}
                  <span className="text-[#8ca39e]">{tj.lesson}</span>
                </span>
                <span className="text-[#34d399]">{tj.outcome}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function JournalAndExportView({
  state,
  onChangeState,
}: {
  state: PlannerState;
  onChangeState: (patch: Partial<PlannerState>) => void;
}) {
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);

  const generateIgStory = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, "#030808");
    grad.addColorStop(0.4, "#082922");
    grad.addColorStop(1, "#020506");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.fillStyle = "#34d399";
    ctx.font = "600 28px sans-serif";
    ctx.fillText("2027 PERSONAL PLANNER · AURORA EDITION", 88, 130);

    ctx.fillStyle = "#ffffff";
    ctx.font = "600 72px sans-serif";
    ctx.fillText(`Good evening, ${state.userName}`, 88, 225);

    const blocks = [
      { k: "AFTER-DINNER STEPS", v: `${state.stepsAfterDinner.toLocaleString()} / 10,000` },
      { k: "HYDRATION & CLEAN FOOD", v: `${state.waterLiters}L Water · Zero Junk` },
      { k: "FAMILY, FRIENDS & REST", v: `${state.familyHours}h Family · ${state.friendsHours}h Friends · ${state.restHours}h Rest` },
      { k: "2027 NET WORTH & TRADING", v: `${state.currency}${state.netWorthCurrent.toLocaleString()} / ${state.currency}${state.netWorth2027Goal.toLocaleString()}` },
    ];
    let y = 340;
    for (const b of blocks) {
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.strokeStyle = "rgba(52,211,153,0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(88, y, 904, 210, 28);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#34d399";
      ctx.font = "600 24px sans-serif";
      ctx.fillText(b.k, 130, y + 65);

      ctx.fillStyle = "#ffffff";
      ctx.font = "600 44px sans-serif";
      ctx.fillText(b.v, 130, y + 140);
      y += 250;
    }

    ctx.fillStyle = "#9bb3ad";
    ctx.font = "400 30px sans-serif";
    ctx.fillText("#2027Planner  #VisionBoard2027  #BuildInPublic", 88, 1790);

    const url = canvas.toDataURL("image/png");
    setExportedUrl(url);
    const a = document.createElement("a");
    a.href = url;
    a.download = `2027-aurora-vision-${state.todayDate}.png`;
    a.click();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 py-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-normal text-white">Daily Journal &amp; Life Balance</h1>
          <p className="mt-1 text-sm text-[#8ca39e]">
            Protect family, friends, rest, clean nutrition, and export your 1080×1920 IG Story card.
          </p>
        </div>
        <button
          onClick={generateIgStory}
          className="inline-flex items-center gap-2 rounded-full bg-[#34d399] px-5 py-2 text-xs font-semibold text-[#04120d]"
        >
          <Camera className="h-4 w-4" />
          Download IG Story PNG
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="aurora-glass space-y-4 rounded-3xl p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Heart className="h-4 w-4 text-[#34d399]" />
            Family, Friends &amp; Recovery Sliders
          </h2>
          {[
            { label: "Family Time (2–3 hrs/day)", val: state.familyHours, key: "familyHours" as const, max: 5 },
            { label: "Friends Time (1–2 hrs/day)", val: state.friendsHours, key: "friendsHours" as const, max: 4 },
            { label: "Rest & Sleep (7.5–8 hrs)", val: state.restHours, key: "restHours" as const, max: 10 },
          ].map((item) => (
            <div key={item.key} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-[#9bb3ad]">{item.label}</span>
                <span className="font-mono-tabular text-white">{item.val} hrs</span>
              </div>
              <input
                type="range"
                min={0}
                max={item.max}
                step={0.5}
                value={item.val}
                onChange={(e) => onChangeState({ [item.key]: Number(e.target.value) })}
                className="w-full accent-[#34d399]"
              />
            </div>
          ))}

          <button
            onClick={() => onChangeState({ noJunkFood: !state.noJunkFood })}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
              state.noJunkFood
                ? "bg-[#34d399]/20 text-[#34d399]"
                : "border border-white/15 text-[#9bb3ad]"
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            {state.noJunkFood
              ? "Fresh Fiber & Protein · Zero Junk Food ✓"
              : "Mark Today Clean (Zero Junk)"}
          </button>
        </div>

        <div className="aurora-glass flex flex-col justify-between rounded-3xl p-6">
          <div>
            <h2 className="text-sm font-semibold text-white">Evening Reflection</h2>
            <textarea
              rows={6}
              value={state.journalEntry}
              onChange={(e) => onChangeState({ journalEntry: e.target.value })}
              className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 p-4 text-sm text-white outline-none focus:border-[#34d399]/50"
              placeholder="Write one win from today..."
            />
          </div>
          {exportedUrl && (
            <p className="mt-2 text-xs text-[#34d399]">
              ✓ 1080×1920 IG Story PNG downloaded.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function SettingsView({
  state,
  dbStatus,
  lastSyncedAt,
  onSyncNow,
  onUpdateSettings,
  onImportState,
  onReset,
}: {
  state: PlannerState;
  dbStatus: "connecting" | "synced" | "syncing" | "offline";
  lastSyncedAt: string | null;
  onSyncNow: () => void;
  onUpdateSettings: (patch: Partial<PlannerState>) => void;
  onImportState: (next: PlannerState) => void;
  onReset: () => void;
}) {
  const [importMsg, setImportMsg] = useState("");

  const handleBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `2027-planner-backup-${state.todayDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PlannerState;
        if (parsed && Array.isArray(parsed.tasks) && Array.isArray(parsed.goals)) {
          onImportState(parsed);
          setImportMsg("Backup restored successfully!");
        } else {
          setImportMsg("Invalid backup file.");
        }
      } catch {
        setImportMsg("Could not parse JSON file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="mx-auto max-w-xl space-y-5 py-2">
      <h1 className="text-3xl font-normal text-white">Settings &amp; Database</h1>

      {/* MongoDB Atlas Status Card */}
      <div className="aurora-glass flex flex-wrap items-center justify-between gap-3 rounded-3xl p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#34d399]">
            MongoDB Atlas Storage
          </p>
          <p className="mt-1 text-sm text-white">
            Database: <code className="text-[#34d399]">vision2027</code> · Collection:{" "}
            <code className="text-[#34d399]">planners</code>
          </p>
          <p className="mt-0.5 text-xs text-[#8ca39e]">
            Status:{" "}
            <strong className="text-white">
              {dbStatus === "synced"
                ? "Connected & Synced"
                : dbStatus === "syncing"
                ? "Saving to MongoDB..."
                : dbStatus === "connecting"
                ? "Connecting..."
                : "Offline fallback (localStorage)"}
            </strong>
            {lastSyncedAt ? ` · Last synced ${lastSyncedAt}` : ""}
          </p>
        </div>
        <button
          onClick={onSyncNow}
          className="rounded-full bg-[#34d399] px-4 py-2 text-xs font-semibold text-[#04120d] transition hover:brightness-110"
        >
          Sync to MongoDB Now
        </button>
      </div>

      <div className="aurora-glass space-y-4 rounded-3xl p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#8ca39e]">Your Name</label>
            <input
              value={state.userName}
              onChange={(e) => onUpdateSettings({ userName: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-black/25 px-4 py-2 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#8ca39e]">Currency Symbol</label>
            <select
              value={state.currency}
              onChange={(e) => onUpdateSettings({ currency: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#0a1412] px-4 py-2 text-sm text-white outline-none"
            >
              <option value="₹">₹ (INR)</option>
              <option value="$">$ (USD)</option>
              <option value="€">€ (EUR)</option>
              <option value="£">£ (GBP)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#8ca39e]">Monthly Savings Goal</label>
            <input
              type="number"
              value={state.monthlySavingsGoal}
              onChange={(e) =>
                onUpdateSettings({ monthlySavingsGoal: Math.max(0, Number(e.target.value)) })
              }
              className="w-full rounded-xl border border-white/15 bg-black/25 px-4 py-2 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#8ca39e]">2027 Net Worth Goal</label>
            <input
              type="number"
              value={state.netWorth2027Goal}
              onChange={(e) =>
                onUpdateSettings({ netWorth2027Goal: Math.max(0, Number(e.target.value)) })
              }
              className="w-full rounded-xl border border-white/15 bg-black/25 px-4 py-2 text-sm text-white outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            onClick={handleBackup}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#05100d]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Backup JSON
          </button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#34d399]/40 bg-[#34d399]/10 px-5 py-2 text-xs font-semibold text-[#34d399] hover:bg-[#34d399]/20">
            Restore Backup JSON
            <input type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
          </label>
          <button
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2 text-xs text-[#f87171] hover:bg-red-500/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to 2027 Defaults
          </button>
        </div>

        {importMsg && <p className="text-xs text-[#34d399]">{importMsg}</p>}
      </div>
    </div>
  );
}
