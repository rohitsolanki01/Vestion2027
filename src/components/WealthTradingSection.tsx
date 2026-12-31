"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Wallet,
  GraduationCap,
  CheckCircle2,
  Circle,
  Plus,
  BookMarked,
} from "lucide-react";
import {
  AppState,
  FinanceEntry,
  FinanceState,
  TradeJournalEntry,
  TradingLesson,
} from "@/types/vision";

interface WealthTradingSectionProps {
  state: AppState;
  onUpdateFinance: (finance: FinanceState) => void;
  onToggleLesson: (id: string) => void;
  onAddJournalEntry: (entry: TradeJournalEntry) => void;
}

export default function WealthTradingSection({
  state,
  onUpdateFinance,
  onToggleLesson,
  onAddJournalEntry,
}: WealthTradingSectionProps) {
  const { finance, tradingLessons, tradeJournal } = state;

  const [txTitle, setTxTitle] = useState("");
  const [txAmount, setTxAmount] = useState("");
  const [txType, setTxType] = useState<FinanceEntry["type"]>("savings");

  const [tjInstrument, setTjInstrument] = useState("");
  const [tjSetup, setTjSetup] = useState("");
  const [tjLesson, setTjLesson] = useState("");
  const [tjOutcome, setTjOutcome] = useState<TradeJournalEntry["outcome"]>("Study");

  const savingsPct = Math.min(
    100,
    Math.round((finance.currentMonthSaved / Math.max(1, finance.monthlySavingsGoal)) * 100)
  );
  const netWorthPct = Math.min(
    100,
    Math.round((finance.netWorthCurrent / Math.max(1, finance.netWorth2027Goal)) * 100)
  );
  const completedModules = tradingLessons.filter((l) => l.completed).length;

  const handleAddFinance = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(txAmount);
    if (!txTitle.trim() || !num || num <= 0) return;

    const newEntry: FinanceEntry = {
      id: `fin-${Date.now()}`,
      date: state.daily.date,
      title: txTitle.trim(),
      amount: num,
      type: txType,
      category:
        txType === "savings"
          ? "2027 Wealth Vault"
          : txType === "trading"
          ? "Trading Sandbox"
          : txType === "income"
          ? "Earnings"
          : "Living Expense",
    };

    const nextSaved =
      txType === "savings"
        ? finance.currentMonthSaved + num
        : finance.currentMonthSaved;
    const nextNetWorth =
      txType === "savings" || txType === "income"
        ? finance.netWorthCurrent + num
        : txType === "expense"
        ? Math.max(0, finance.netWorthCurrent - num)
        : finance.netWorthCurrent;
    const nextTradingCap =
      txType === "trading" ? finance.tradingCapital + num : finance.tradingCapital;

    onUpdateFinance({
      ...finance,
      currentMonthSaved: nextSaved,
      netWorthCurrent: nextNetWorth,
      tradingCapital: nextTradingCap,
      entries: [newEntry, ...finance.entries],
    });
    setTxTitle("");
    setTxAmount("");
  };

  const handleAddTrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tjInstrument.trim() || !tjSetup.trim()) return;
    onAddJournalEntry({
      id: `tj-${Date.now()}`,
      date: state.daily.date,
      instrument: tjInstrument.trim(),
      setup: tjSetup.trim(),
      riskPercent: 1.0,
      outcome: tjOutcome,
      lesson: tjLesson.trim() || "Followed 1% risk rule cleanly.",
    });
    setTjInstrument("");
    setTjSetup("");
    setTjLesson("");
  };

  return (
    <section className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <div className="luxury-glass rounded-3xl p-5">
          <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--gold-accent)]">
            <Wallet className="h-4 w-4" />
            Monthly Savings Goal
          </p>
          <p className="font-mono-tabular mt-2 text-3xl font-semibold">
            {finance.currency}
            {finance.currentMonthSaved.toLocaleString()}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            of {finance.currency}
            {finance.monthlySavingsGoal.toLocaleString()} ({savingsPct}%)
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
            <motion.div
              animate={{ width: `${savingsPct}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#9A741D] to-[#E9CD82]"
            />
          </div>
        </div>

        <div className="luxury-glass rounded-3xl p-5">
          <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--gold-accent)]">
            <TrendingUp className="h-4 w-4" />
            2027 Net Worth Target
          </p>
          <p className="font-mono-tabular mt-2 text-3xl font-semibold">
            {finance.currency}
            {finance.netWorthCurrent.toLocaleString()}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Goal: {finance.currency}
            {finance.netWorth2027Goal.toLocaleString()} ({netWorthPct}%)
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
            <motion.div
              animate={{ width: `${netWorthPct}%` }}
              className="h-full rounded-full bg-[var(--sage-accent)]"
            />
          </div>
        </div>

        <div className="luxury-glass rounded-3xl p-5">
          <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--gold-accent)]">
            <GraduationCap className="h-4 w-4" />
            Trading Mastery (Scratch → Pro)
          </p>
          <p className="font-mono-tabular mt-2 text-3xl font-semibold">
            {completedModules} / {tradingLessons.length}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Core foundations & risk modules completed
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-amber-300"
              style={{
                width: `${Math.round((completedModules / tradingLessons.length) * 100)}%`,
              }}
            />
          </div>
        </div>

        <div className="luxury-glass rounded-3xl p-5">
          <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--sage-accent)]">
            <BookMarked className="h-4 w-4" />
            Trading Sandbox Capital
          </p>
          <p className="font-mono-tabular mt-2 text-3xl font-semibold">
            {finance.currency}
            {finance.tradingCapital.toLocaleString()}
          </p>
          <p className="text-xs text-[var(--sage-accent)]">
            Paper Practice P&amp;L: +{finance.currency}
            {finance.paperTradePnL.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Main Split: Financial Ledger + Learn Trading From Scratch */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Financial Logger & Entries */}
        <div className="luxury-glass rounded-3xl p-6 xl:col-span-5">
          <h3 className="font-editorial text-2xl font-semibold">
            Quiet Wealth Ledger
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Log income, savings transfers, clean-food expenses, or trading capital.
          </p>

          <form onSubmit={handleAddFinance} className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <input
                value={txTitle}
                onChange={(e) => setTxTitle(e.target.value)}
                placeholder="Label (e.g. Index SIP)"
                className="rounded-xl border border-[var(--border-luxury)] bg-black/20 px-3 py-2 text-xs outline-none focus:border-[var(--gold-accent)]"
              />
              <input
                type="number"
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
                placeholder={`Amount (${finance.currency})`}
                className="rounded-xl border border-[var(--border-luxury)] bg-black/20 px-3 py-2 text-xs outline-none focus:border-[var(--gold-accent)]"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={txType}
                onChange={(e) => setTxType(e.target.value as FinanceEntry["type"])}
                className="flex-1 rounded-xl border border-[var(--border-luxury)] bg-[#141216] px-3 py-2 text-xs text-[#F6F1E7] outline-none"
              >
                <option value="savings">Savings Deposit</option>
                <option value="income">Income Earned</option>
                <option value="trading">Trading Capital</option>
                <option value="expense">Expense</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--gold-accent)] px-4 py-2 text-xs font-semibold text-[#110E09]"
              >
                <Plus className="h-3.5 w-3.5" />
                Record
              </button>
            </div>
          </form>

          <div className="mt-5 max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {finance.entries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between rounded-2xl border border-[var(--border-luxury)] bg-white/[0.03] px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium">{entry.title}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {entry.date} · {entry.category}
                  </p>
                </div>
                <span
                  className={`font-mono-tabular text-sm font-semibold ${
                    entry.type === "expense"
                      ? "text-rose-300"
                      : "text-[var(--gold-accent)]"
                  }`}
                >
                  {entry.type === "expense" ? "−" : "+"}
                  {finance.currency}
                  {entry.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Learn Trading From Scratch Roadmap + Paper Journal */}
        <div className="luxury-glass space-y-6 rounded-3xl p-6 xl:col-span-7">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl font-semibold">
                Learn Trading From Scratch · 2027 Roadmap
              </h3>
              <span className="text-xs text-[var(--gold-accent)]">
                Risk-First Discipline
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {tradingLessons.map((lesson: TradingLesson) => (
                <button
                  key={lesson.id}
                  onClick={() => onToggleLesson(lesson.id)}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    lesson.completed
                      ? "border-[var(--sage-accent)]/50 bg-[var(--sage-accent)]/12"
                      : "border-[var(--border-luxury)] bg-white/[0.02] hover:bg-white/[0.05]"
                  }`}
                >
                  {lesson.completed ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sage-accent)]" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--text-muted)]" />
                  )}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--gold-accent)]">
                      Stage {lesson.stage} · {lesson.duration}
                    </p>
                    <p className="text-sm font-semibold">{lesson.title}</p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {lesson.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Paper Trading & Study Journal */}
          <div className="border-t border-[var(--border-luxury)] pt-5">
            <h4 className="font-editorial text-xl font-semibold">
              Paper Trade & Chart Study Log
            </h4>
            <form onSubmit={handleAddTrade} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-4">
              <input
                value={tjInstrument}
                onChange={(e) => setTjInstrument(e.target.value)}
                placeholder="Instrument (e.g. NIFTY)"
                className="rounded-xl border border-[var(--border-luxury)] bg-black/20 px-3 py-2 text-xs outline-none"
              />
              <input
                value={tjSetup}
                onChange={(e) => setTjSetup(e.target.value)}
                placeholder="Setup (e.g. Breakout)"
                className="rounded-xl border border-[var(--border-luxury)] bg-black/20 px-3 py-2 text-xs outline-none"
              />
              <select
                value={tjOutcome}
                onChange={(e) =>
                  setTjOutcome(e.target.value as TradeJournalEntry["outcome"])
                }
                className="rounded-xl border border-[var(--border-luxury)] bg-[#141216] px-3 py-2 text-xs text-[#F6F1E7] outline-none"
              >
                <option value="Study">Study</option>
                <option value="Win">Paper Win</option>
                <option value="Breakeven">Breakeven</option>
                <option value="Loss">Paper Loss</option>
              </select>
              <button
                type="submit"
                className="rounded-full bg-[var(--gold-accent)] px-4 py-2 text-xs font-semibold text-[#110E09]"
              >
                Log Session
              </button>
              <input
                value={tjLesson}
                onChange={(e) => setTjLesson(e.target.value)}
                placeholder="Key lesson learned (e.g. Never move stop-loss)..."
                className="rounded-xl border border-[var(--border-luxury)] bg-black/20 px-3 py-2 text-xs outline-none sm:col-span-4"
              />
            </form>

            <div className="mt-3 space-y-2">
              {tradeJournal.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-luxury)] bg-white/[0.02] px-4 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {t.instrument}
                    </span>{" "}
                    <span className="text-[var(--text-muted)]">· {t.setup}</span>
                    <p className="text-[11px] text-[var(--text-muted)]">{t.lesson}</p>
                  </div>
                  <span className="rounded-full border border-[var(--border-luxury)] px-2.5 py-0.5 font-semibold text-[var(--gold-accent)]">
                    {t.outcome} ({t.riskPercent}% risk)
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
