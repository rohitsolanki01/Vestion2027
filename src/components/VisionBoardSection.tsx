"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  Edit3,
  Plus,
  Sparkles,
  TrendingUp,
  Dumbbell,
  BookOpen,
  Heart,
  X,
} from "lucide-react";
import { AppState, PillarKey, VisionCard } from "@/types/vision";

interface VisionBoardSectionProps {
  state: AppState;
  onUpdateVisionCards: (cards: VisionCard[]) => void;
  onUpdateManifesto: (wordOfYear: string, futureLetter: string) => void;
  onOpenStoryExport: () => void;
}

const PILLAR_META: Record<
  PillarKey,
  { label: string; icon: typeof TrendingUp; badgeClass: string }
> = {
  wealth: {
    label: "Wealth & Trading",
    icon: TrendingUp,
    badgeClass: "text-[#D4AF37] border-[#D4AF37]/30 bg-[#D4AF37]/10",
  },
  physical: {
    label: "Physique & Cricket",
    icon: Dumbbell,
    badgeClass: "text-[#8FA893] border-[#8FA893]/35 bg-[#8FA893]/12",
  },
  mind: {
    label: "Mind, Books & English",
    icon: BookOpen,
    badgeClass: "text-amber-300 border-amber-300/30 bg-amber-300/10",
  },
  family: {
    label: "Family, Friends & Rest",
    icon: Heart,
    badgeClass: "text-rose-300 border-rose-300/30 bg-rose-300/10",
  },
};

function TiltVisionCard({
  card,
  onProgressChange,
  onDelete,
}: {
  card: VisionCard;
  onProgressChange: (id: string, progress: number) => void;
  onDelete: (id: string) => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const meta = PILLAR_META[card.pillar];
  const Icon = meta.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ rx: -py * 8, ry: px * 8 });
      }}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: "transform 0.25s ease-out",
      }}
      className="luxury-glass group relative flex flex-col justify-between rounded-3xl p-6"
    >
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${meta.badgeClass}`}
          >
            <Icon className="h-3.5 w-3.5" />
            {card.quarter} · {card.moodTag}
          </span>
          <button
            onClick={() => onDelete(card.id)}
            className="rounded-full p-1 text-[var(--text-muted)] opacity-0 transition hover:bg-white/10 group-hover:opacity-100"
            title="Remove vision card"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="font-editorial text-2xl font-semibold leading-snug">
          {card.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
          &ldquo;{card.affirmation}&rdquo;
        </p>
      </div>

      <div className="mt-6 border-t border-[var(--border-luxury)] pt-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-[var(--text-muted)]">
            Target: <strong className="text-[var(--text-primary)]">{card.metricTarget}</strong>
          </span>
          <span className="font-mono-tabular font-semibold text-[var(--gold-accent)]">
            {card.progress}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={card.progress}
          onChange={(e) => onProgressChange(card.id, Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#D4AF37]"
          aria-label={`Progress for ${card.title}`}
        />
      </div>
    </motion.div>
  );
}

export default function VisionBoardSection({
  state,
  onUpdateVisionCards,
  onUpdateManifesto,
  onOpenStoryExport,
}: VisionBoardSectionProps) {
  const [quarterFilter, setQuarterFilter] = useState<"ALL" | "Q1" | "Q2" | "Q3" | "Q4">("ALL");
  const [pillarFilter, setPillarFilter] = useState<"ALL" | PillarKey>("ALL");
  const [editingLetter, setEditingLetter] = useState(false);
  const [draftWord, setDraftWord] = useState(state.wordOfYear);
  const [draftLetter, setDraftLetter] = useState(state.futureLetter);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newAffirmation, setNewAffirmation] = useState("");
  const [newMetric, setNewMetric] = useState("");
  const [newPillar, setNewPillar] = useState<PillarKey>("wealth");
  const [newQuarter, setNewQuarter] = useState<"Q1" | "Q2" | "Q3" | "Q4">("Q1");

  const filteredCards = state.visionCards.filter((card) => {
    const qOk = quarterFilter === "ALL" || card.quarter === quarterFilter;
    const pOk = pillarFilter === "ALL" || card.pillar === pillarFilter;
    return qOk && pOk;
  });

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created: VisionCard = {
      id: `vc-${Date.now()}`,
      pillar: newPillar,
      quarter: newQuarter,
      title: newTitle.trim(),
      affirmation:
        newAffirmation.trim() ||
        "Consistent daily rituals compound into extraordinary 2027 results.",
      metricTarget: newMetric.trim() || "2027 Milestone",
      progress: 10,
      moodTag: PILLAR_META[newPillar].label,
    };
    onUpdateVisionCards([created, ...state.visionCards]);
    setNewTitle("");
    setNewAffirmation("");
    setNewMetric("");
    setShowAddModal(false);
  };

  return (
    <section className="space-y-6">
      {/* Editorial 2027 Magazine Cover & Letter to Future Self */}
      <div className="luxury-glass relative overflow-hidden rounded-3xl p-6 md:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-luxury)] bg-[var(--gold-accent)]/12 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold-accent)]">
                <Sparkles className="h-3.5 w-3.5" />
                2027 Editorial Cover · Letter to Future Self
              </span>
            </div>

            {editingLetter ? (
              <div className="space-y-3 pt-2">
                <input
                  value={draftWord}
                  onChange={(e) => setDraftWord(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-luxury)] bg-black/20 px-4 py-2 text-sm font-semibold uppercase tracking-widest outline-none focus:border-[var(--gold-accent)]"
                  placeholder="Word of the Year"
                />
                <textarea
                  rows={3}
                  value={draftLetter}
                  onChange={(e) => setDraftLetter(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-luxury)] bg-black/20 px-4 py-2.5 text-sm outline-none focus:border-[var(--gold-accent)]"
                  placeholder="Write your December 2027 manifesto..."
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      onUpdateManifesto(draftWord, draftLetter);
                      setEditingLetter(false);
                    }}
                    className="rounded-full bg-[var(--gold-accent)] px-4 py-1.5 text-xs font-semibold text-[#110E09]"
                  >
                    Save Manifesto
                  </button>
                  <button
                    onClick={() => setEditingLetter(false)}
                    className="rounded-full border border-[var(--border-luxury)] px-4 py-1.5 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="font-editorial text-3xl font-semibold tracking-tight md:text-4xl">
                  <span className="gold-shimmer-text">{state.wordOfYear}</span>
                </h2>
                <p className="font-editorial text-lg italic leading-relaxed text-[var(--text-muted)] md:text-xl">
                  &ldquo;{state.futureLetter}&rdquo;
                </p>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                setDraftWord(state.wordOfYear);
                setDraftLetter(state.futureLetter);
                setEditingLetter((v) => !v);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-luxury)] px-4 py-2 text-xs font-semibold transition hover:bg-white/10"
            >
              <Edit3 className="h-3.5 w-3.5 text-[var(--gold-accent)]" />
              Edit Manifesto
            </button>
            <button
              onClick={onOpenStoryExport}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-luxury)] bg-[var(--gold-accent)]/15 px-4 py-2 text-xs font-semibold text-[var(--gold-accent)] transition hover:bg-[var(--gold-accent)]/25"
            >
              <Camera className="h-3.5 w-3.5" />
              IG Story Export
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-accent)] px-4 py-2 text-xs font-semibold text-[#110E09] transition hover:brightness-110"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Vision Card
            </button>
          </div>
        </div>
      </div>

      {/* Quarterly Chapters & Pillar Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", "Q1", "Q2", "Q3", "Q4"] as const).map((q) => (
            <button
              key={q}
              onClick={() => setQuarterFilter(q)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                quarterFilter === q
                  ? "bg-[var(--gold-accent)] text-[#110E09]"
                  : "border border-[var(--border-luxury)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {q === "ALL" ? "All 2027 Chapters" : `${q} 2027`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", "wealth", "physical", "mind", "family"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPillarFilter(p)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                pillarFilter === p
                  ? "border border-[var(--gold-accent)] bg-[var(--gold-accent)]/15 text-[var(--gold-accent)]"
                  : "border border-[var(--border-luxury)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {p === "ALL" ? "All Pillars" : PILLAR_META[p].label}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Tailwind 12-Col Editorial Bento Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredCards.map((card) => (
          <TiltVisionCard
            key={card.id}
            card={card}
            onProgressChange={(id, progress) =>
              onUpdateVisionCards(
                state.visionCards.map((c) => (c.id === id ? { ...c, progress } : c))
              )
            }
            onDelete={(id) =>
              onUpdateVisionCards(state.visionCards.filter((c) => c.id !== id))
            }
          />
        ))}
      </div>

      {/* Add Vision Card Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleAddCard}
            className="luxury-glass w-full max-w-md space-y-4 rounded-3xl p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl font-semibold">
                New 2027 Vision Card
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-full p-1 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">
                  Pillar
                </label>
                <select
                  value={newPillar}
                  onChange={(e) => setNewPillar(e.target.value as PillarKey)}
                  className="w-full rounded-xl border border-[var(--border-luxury)] bg-[#141216] px-3 py-2 text-sm text-[#F6F1E7] outline-none"
                >
                  <option value="wealth">Wealth & Trading</option>
                  <option value="physical">Physique & Cricket</option>
                  <option value="mind">Mind & English</option>
                  <option value="family">Family & Rest</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">
                  Chapter
                </label>
                <select
                  value={newQuarter}
                  onChange={(e) =>
                    setNewQuarter(e.target.value as "Q1" | "Q2" | "Q3" | "Q4")
                  }
                  className="w-full rounded-xl border border-[var(--border-luxury)] bg-[#141216] px-3 py-2 text-sm text-[#F6F1E7] outline-none"
                >
                  <option value="Q1">Q1 2027</option>
                  <option value="Q2">Q2 2027</option>
                  <option value="Q3">Q3 2027</option>
                  <option value="Q4">Q4 2027</option>
                </select>
              </div>
            </div>

            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Headline (e.g. Run Half Marathon & Play Weekend League)"
              className="w-full rounded-xl border border-[var(--border-luxury)] bg-black/20 px-4 py-2.5 text-sm outline-none focus:border-[var(--gold-accent)]"
            />
            <input
              value={newMetric}
              onChange={(e) => setNewMetric(e.target.value)}
              placeholder="Measurable Target (e.g. 21.1 km / ₹1,50,000 saved)"
              className="w-full rounded-xl border border-[var(--border-luxury)] bg-black/20 px-4 py-2.5 text-sm outline-none focus:border-[var(--gold-accent)]"
            />
            <textarea
              rows={2}
              value={newAffirmation}
              onChange={(e) => setNewAffirmation(e.target.value)}
              placeholder="Present-tense affirmation..."
              className="w-full rounded-xl border border-[var(--border-luxury)] bg-black/20 px-4 py-2.5 text-sm outline-none focus:border-[var(--gold-accent)]"
            />

            <button
              type="submit"
              className="w-full rounded-full bg-[var(--gold-accent)] py-2.5 text-sm font-semibold text-[#110E09] transition hover:brightness-110"
            >
              Pin to 2027 Board
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
