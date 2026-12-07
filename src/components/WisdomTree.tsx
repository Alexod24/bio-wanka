"use client";

import React, { useState } from "react";
import { Sparkles, MessageCircle, Sprout, Lock, CheckCircle2 } from "lucide-react";

interface TreeStage {
  level: number;
  name: string;
  minPoints: number;
  imageUrl: string;
  heightHint: string;
}

const TREE_STAGES: TreeStage[] = [
  {
    level: 0,
    name: "Semilla Dormida",
    minPoints: 0,
    imageUrl: "/assets/tree-stage-0.jpg",
    heightHint: "0 cm",
  },
  {
    level: 1,
    name: "Brote Despierto",
    minPoints: 1,
    imageUrl: "/assets/tree-stage-1.jpg",
    heightHint: "12–48 cm",
  },
  {
    level: 2,
    name: "Árbol de la Sabiduría",
    minPoints: 50,
    imageUrl: "/assets/tree-stage-2.jpg",
    heightHint: "1.2–3.2 m",
  },
  {
    level: 3,
    name: "Quinual en Flor",
    minPoints: 120,
    imageUrl: "/assets/eco-island-3d.jpg",
    heightHint: "3.5–8.0 m",
  },
  {
    level: 4,
    name: "Guardián Ancestral",
    minPoints: 200,
    imageUrl: "/assets/eco-island-3d.jpg",
    heightHint: "8.5–20 m",
  },
  {
    level: 5,
    name: "Árbol Maestro",
    minPoints: 300,
    imageUrl: "/assets/eco-island-3d.jpg",
    heightHint: "20+ m",
  },
];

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

interface TreeLevelsPanelProps {
  points: number;
  level: number;
}

export const TreeLevelsPanel: React.FC<TreeLevelsPanelProps> = ({
  points,
  level,
}) => {
  const unlockedCount = TREE_STAGES.filter((s) => points >= s.minPoints).length;

  return (
    <div className="w-full bg-[#F8FAF8] border border-slate-200/80 rounded-[2rem] p-5 text-left">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-[#DFF5E3] text-[#1D5B34] flex items-center justify-center">
            <Sprout className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-sm font-black font-heading text-[#18181A] leading-tight">
              Niveles del Árbol
            </h3>
            <p className="text-[10px] font-bold text-slate-500">
              {unlockedCount}/{TREE_STAGES.length} etapas desbloqueadas
            </p>
          </div>
        </div>
        <span className="text-[11px] font-black text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
          {points} pts
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {TREE_STAGES.map((stage) => {
          const isUnlocked = points >= stage.minPoints;
          const isCurrent = level === stage.level;
          const missingPts = Math.max(0, stage.minPoints - points);

          return (
            <div
              key={stage.level}
              title={
                isUnlocked
                  ? `Nivel ${stage.level}: ${stage.name} (Desbloqueado)`
                  : `Nivel ${stage.level}: ${stage.name} · Faltan ${missingPts} EcoPuntos`
              }
              className={`relative rounded-2xl p-3 border flex flex-col items-center text-center transition-all ${
                isCurrent
                  ? "bg-white border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm"
                  : isUnlocked
                  ? "bg-white border-emerald-200"
                  : "bg-slate-50/80 border-slate-200/80 opacity-80"
              }`}
            >
              <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-white border border-slate-100 mb-2 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={stage.imageUrl}
                  alt={`Nivel ${stage.level} ${stage.name}`}
                  className={`w-full h-full object-contain mix-blend-multiply transition-all ${
                    isUnlocked ? "" : "grayscale contrast-75 opacity-40"
                  }`}
                />
                {!isUnlocked && (
                  <div className="absolute inset-0 bg-slate-900/15 flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-slate-900/85 text-white flex items-center justify-center shadow-xs">
                      <Lock className="w-3 h-3" />
                    </div>
                  </div>
                )}
                {isUnlocked && (
                  <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>

              <span
                className={`text-[11px] font-black leading-tight ${
                  isCurrent
                    ? "text-emerald-800"
                    : isUnlocked
                    ? "text-[#18181A]"
                    : "text-slate-500"
                }`}
              >
                Nv.{stage.level} · {stage.name}
              </span>

              <span className="text-[9px] font-semibold text-slate-400 mt-0.5">
                {stage.heightHint}
              </span>

              <span
                className={`text-[9px] font-extrabold mt-1.5 px-2 py-0.5 rounded-full ${
                  isCurrent
                    ? "bg-emerald-600 text-white"
                    : isUnlocked
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-200/90 text-slate-600"
                }`}
              >
                {isCurrent
                  ? "Actual"
                  : isUnlocked
                  ? "Desbloqueado"
                  : `🔒 ${stage.minPoints} pts`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
