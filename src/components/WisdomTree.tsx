"use client";

import React, { useState } from "react";
import { Sparkles, MessageCircle, Sprout } from "lucide-react";

interface WisdomTreeProps {
  points: number;
  level: number;
  levelName: string;
}

const WISDOM_TIPS = [
  "Cada EcoPunto verificado hace crecer tu ecosistema andino en el Valle del Mantaro.",
  "Un Quinual adulto atrapa la niebla altoandina y alimenta los manantiales de Huancayo.",
  "La Cantuta es nuestra Flor Nacional: sus campanas rojas nutren a los colibríes andinos.",
  "Riega tus plantones temprano o al atardecer para evitar la evaporación solar.",
  "El mulch de ichu y piedras térmicas protege las raíces jóvenes contra las heladas.",
];

export const WisdomTree: React.FC<WisdomTreeProps> = ({
  points,
  level,
  levelName,
}) => {
  const [tipIdx, setTipIdx] = useState(0);

  // Select 3D Low-Poly Island Stage based on current level (0 to 5)
  const stageImage =
    level === 0
      ? "/assets/tree-stage-0.jpg"
      : level === 1
      ? "/assets/tree-stage-1.jpg"
      : level === 2
      ? "/assets/tree-stage-2.jpg"
      : "/assets/eco-island-3d.jpg";

  const heightLabel =
    points === 0
      ? "0 cm · Semilla"
      : points < 50
      ? `${Math.min(48, 12 + points)} cm`
      : points < 120
      ? `${(1.2 + (points - 50) * 0.03).toFixed(1)} m`
      : points < 200
      ? `${(3.5 + (points - 120) * 0.06).toFixed(1)} m`
      : `${(8.5 + (points - 200) * 0.12).toFixed(1)} m`;

  const nextMilestone =
    points < 1
      ? 1
      : points < 50
      ? 50
      : points < 120
      ? 120
      : points < 200
      ? 200
      : 300;

  return (
    <div
      onClick={() => setTipIdx((prev) => (prev + 1) % WISDOM_TIPS.length)}
      title="Haz clic para descubrir un dato botánico"
      className="relative w-full max-w-[390px] mx-auto flex flex-col items-center cursor-pointer select-none group"
    >
      {/* Clean Top Status Pills on Pure White */}
      <div className="w-full flex items-center justify-between gap-2 mb-1 px-2">
        <span className="bg-[#E3F9E5] text-[#1B4332] border border-emerald-200/80 px-3 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1.5">
          <Sprout className="w-3.5 h-3.5 text-emerald-600" />
          <span>{heightLabel}</span>
        </span>
        <span className="bg-[#F4F6F9] text-slate-600 border border-slate-200/80 px-3 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>Próx. etapa: {nextMilestone} pts</span>
        </span>
      </div>

      {/* Studio 3D Low-Poly Floating Island Stage (Seamless on White) */}
      <div className="relative w-full max-w-[340px] sm:max-w-[360px] aspect-square flex items-center justify-center my-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={stageImage}
          alt={`Isla BioWanka Nivel ${level}: ${levelName}`}
          className="w-full h-full object-contain transition-all duration-700 group-hover:scale-105 group-hover:-translate-y-1 mix-blend-multiply"
        />
      </div>

      {/* Subtle Editorial Wisdom Quote Pill */}
      <div className="w-full bg-[#F8FAF8] hover:bg-[#F1F8F3] border border-slate-200/80 rounded-2xl px-4 py-2.5 flex items-start gap-2.5 text-left transition-colors">
        <MessageCircle className="w-4 h-4 text-[#1D5B34] shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-wider text-[#1D5B34]">
            Nivel {level} · {levelName}
          </p>
          <p className="text-[11px] text-slate-600 font-medium leading-snug mt-0.5">
            “{WISDOM_TIPS[tipIdx]}”
          </p>
        </div>
      </div>
    </div>
  );
};
