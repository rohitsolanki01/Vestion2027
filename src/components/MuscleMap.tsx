"use client";

import { MuscleGroup } from "@/types/planner";

interface MuscleMapProps {
  activeMuscles: Partial<Record<MuscleGroup, number>>;
  compact?: boolean;
}

export default function MuscleMap({
  activeMuscles,
  compact = false,
}: MuscleMapProps) {
  const fillFor = (m: MuscleGroup) => {
    const sets = activeMuscles[m] || 0;
    if (sets <= 0) return "rgba(148, 163, 184, 0.24)";
    if (sets === 1) return "rgba(52, 211, 153, 0.58)";
    return "#34d399";
  };

  const glowFor = (m: MuscleGroup) => {
    const sets = activeMuscles[m] || 0;
    if (sets <= 0) return undefined;
    return "drop-shadow(0 0 8px rgba(52, 211, 153, 0.85))";
  };

  return (
    <div className={`flex items-center justify-center ${compact ? "gap-1" : "gap-6 sm:gap-10"}`}>
      {/* FRONT FIGURE */}
      <svg
        viewBox="0 0 140 280"
        className={compact ? "h-24 w-auto" : "h-64 w-auto sm:h-72"}
        aria-label="Front muscle anatomy"
      >
        {/* Silhouette base */}
        <g fill="rgba(148,163,184,0.12)" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2">
          <circle cx="70" cy="24" r="14" />
          <path d="M58,39 L82,39 L88,52 L112,62 L122,126 L112,130 L103,78 L96,136 L98,200 L93,262 L78,262 L75,180 L65,180 L62,262 L47,262 L42,200 L44,136 L37,78 L28,130 L18,126 L28,62 L52,52 Z" />
        </g>

        {/* Shoulders (Delts) */}
        <g style={{ filter: glowFor("shoulders") }} fill={fillFor("shoulders")}>
          <ellipse cx="42" cy="64" rx="11" ry="9" />
          <ellipse cx="98" cy="64" rx="11" ry="9" />
        </g>

        {/* Chest (Pectorals) */}
        <g style={{ filter: glowFor("chest") }} fill={fillFor("chest")}>
          <path d="M50,58 Q60,55 68,62 L68,82 Q55,85 48,74 Z" />
          <path d="M90,58 Q80,55 72,62 L72,82 Q85,85 92,74 Z" />
        </g>

        {/* Biceps */}
        <g style={{ filter: glowFor("biceps") }} fill={fillFor("biceps")}>
          <ellipse cx="32" cy="88" rx="6.5" ry="13" transform="rotate(10 32 88)" />
          <ellipse cx="108" cy="88" rx="6.5" ry="13" transform="rotate(-10 108 88)" />
        </g>

        {/* Abs */}
        <g style={{ filter: glowFor("abs") }} fill={fillFor("abs")}>
          <rect x="60" y="88" width="8" height="10" rx="2.5" />
          <rect x="72" y="88" width="8" height="10" rx="2.5" />
          <rect x="60" y="101" width="8" height="10" rx="2.5" />
          <rect x="72" y="101" width="8" height="10" rx="2.5" />
          <rect x="61" y="114" width="7" height="10" rx="2.5" />
          <rect x="72" y="114" width="7" height="10" rx="2.5" />
        </g>

        {/* Quads */}
        <g style={{ filter: glowFor("quads") }} fill={fillFor("quads")}>
          <path d="M48,144 L65,146 L63,196 L47,194 Z" />
          <path d="M92,144 L75,146 L77,196 L93,194 Z" />
        </g>

        {/* Calves (front outline) */}
        <g style={{ filter: glowFor("calves") }} fill={fillFor("calves")}>
          <ellipse cx="54" cy="226" rx="6" ry="18" />
          <ellipse cx="86" cy="226" rx="6" ry="18" />
        </g>
      </svg>

      {/* BACK FIGURE (hidden in compact Today widget, visible in full Workout view) */}
      {!compact && (
        <svg
          viewBox="0 0 140 280"
          className="h-64 w-auto sm:h-72"
          aria-label="Back muscle anatomy"
        >
          <g fill="rgba(148,163,184,0.12)" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2">
            <circle cx="70" cy="24" r="14" />
            <path d="M58,39 L82,39 L88,52 L112,62 L122,126 L112,130 L103,78 L96,136 L98,200 L93,262 L78,262 L75,180 L65,180 L62,262 L47,262 L42,200 L44,136 L37,78 L28,130 L18,126 L28,62 L52,52 Z" />
          </g>

          {/* Rear Shoulders */}
          <g style={{ filter: glowFor("shoulders") }} fill={fillFor("shoulders")}>
            <ellipse cx="42" cy="64" rx="10" ry="8" />
            <ellipse cx="98" cy="64" rx="10" ry="8" />
          </g>

          {/* Upper/Mid Back (Lats & Traps) */}
          <g style={{ filter: glowFor("back") }} fill={fillFor("back")}>
            <path d="M50,55 L90,55 L85,96 L70,112 L55,96 Z" />
          </g>

          {/* Triceps */}
          <g style={{ filter: glowFor("triceps") }} fill={fillFor("triceps")}>
            <ellipse cx="31" cy="89" rx="6.5" ry="13" transform="rotate(10 31 89)" />
            <ellipse cx="109" cy="89" rx="6.5" ry="13" transform="rotate(-10 109 89)" />
          </g>

          {/* Back Calves */}
          <g style={{ filter: glowFor("calves") }} fill={fillFor("calves")}>
            <ellipse cx="54" cy="224" rx="7" ry="19" />
            <ellipse cx="86" cy="224" rx="7" ry="19" />
          </g>
        </svg>
      )}
    </div>
  );
}
