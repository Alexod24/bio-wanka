"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  MapPin,
  ArrowRight,
  CheckCircle2,
  Award,
  Sparkles,
  Plus,
} from "lucide-react";
import { MapExplorer } from "@/components/MapExplorer";
import { HomeTasksModule } from "@/components/HomeTasksModule";
import {
  CATEGORY_GUIDES,
  HUANCAYO_MISSIONS,
  type MissionCategory,
  type PlantMarkerData,
} from "@/data/mapMissions";
import { getDistanceMeters } from "@/lib/geo";
import { useGame } from "@/context/GameContext";

export const MapMissionsWorkspace: React.FC = () => {
  const { isObjectiveCompleted, approvedCommunityMissions } = useGame();

  const [activeCategory, setActiveCategory] =
    useState<MissionCategory>("exploracion");
  const [guideOpen, setGuideOpen] = useState(true);
  const [liveGps, setLiveGps] = useState<{
    lat: number;
    lng: number;
    accuracy: number;
  } | null>(null);
  const [focusedMission, setFocusedMission] = useState<{
    marker: PlantMarkerData;
    triggerId: number;
    openVerify?: boolean;
  } | null>(null);

  const currentGuide = CATEGORY_GUIDES[activeCategory];

  const allMissions = [...HUANCAYO_MISSIONS, ...approvedCommunityMissions];

  const filteredMissions = allMissions.filter(
    (m) => m.type !== "player" && m.missionCategory === activeCategory
  );

  const formatDistance = (lat: number, lng: number) => {
    const refLat = liveGps?.lat ?? -12.0651;
    const refLng = liveGps?.lng ?? -75.2049;
    const meters = Math.round(getDistanceMeters(refLat, refLng, lat, lng));
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${meters} m`;
  };

  const handleGoToMission = (mission: PlantMarkerData) => {
    setFocusedMission({
      marker: mission,
      triggerId: Date.now(),
      openVerify: true,
    });
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300 pb-6">
      <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 items-stretch">
      
      {/* LEFT COLUMN (65% ON DESKTOP): INTERACTIVE SATELLITE MAP */}
      <div className="w-full lg:w-[65%] flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black font-heading text-[#18181A] tracking-tight">
              Mapa Satelital de Huancayo
            </h2>
            <p className="text-xs text-slate-500">
              Pines filtrados por: <strong className="text-[#1D5B34]">{currentGuide.emoji} {currentGuide.tabLabel}</strong>. Toca un pin o usa el panel derecho.
            </p>
          </div>
          <span className="text-[11px] font-extrabold bg-[#DFF5E3] text-[#15803D] px-3 py-1 rounded-full">
            GPS en Vivo · Valle del Mantaro
          </span>
        </div>

        <MapExplorer
          activeCategory={activeCategory}
          focusedMission={focusedMission}
          onLiveGpsChange={setLiveGps}
          heightClassName="h-[350px] sm:h-[430px] lg:h-[620px]"
        />
      </div>

      {/* RIGHT COLUMN (35% ON DESKTOP): GUIDED MISSIONS PANEL */}
      <div
        id="tour-validation-card"
        className="w-full lg:w-[35%] bg-[#F8FAF8] rounded-[2rem] border border-slate-200/80 p-4 sm:p-5 flex flex-col gap-4 shadow-sm"
      >
        
        {/* 1. 4-CATEGORY TABS SELECTOR */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200/80">
          {(Object.keys(CATEGORY_GUIDES) as MissionCategory[]).map((catKey) => {
            const cat = CATEGORY_GUIDES[catKey];
            const isActive = activeCategory === catKey;
            const count = allMissions.filter(
              (m) => m.type !== "player" && m.missionCategory === catKey
            ).length;
            const urgentCount =
              catKey === "riego"
                ? allMissions.filter(
                    (m) =>
                      m.missionCategory === "riego" &&
                      !isObjectiveCompleted(m.id)
                  ).length
                : 0;

            return (
              <button
                key={catKey}
                type="button"
                onClick={() => setActiveCategory(catKey)}
                className={`relative px-3 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center justify-between gap-1.5 cursor-pointer ${
                  isActive
                    ? "bg-[#1D5B34] text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-[#18181A]"
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <span>{cat.emoji}</span>
                  <span className="truncate">{cat.tabLabel}</span>
                </span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                    urgentCount > 0 && !isActive
                      ? "bg-amber-500 text-white"
                      : isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 2. COLLAPSIBLE INTUITIVE EXPLANATION CARD */}
        <div
          className={`rounded-2xl border ${currentGuide.accentBorder} ${currentGuide.accentBg} p-4 transition-all`}
        >
          <button
            type="button"
            onClick={() => setGuideOpen(!guideOpen)}
            className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base">{currentGuide.emoji}</span>
              <h3 className={`text-xs sm:text-sm font-black font-heading truncate ${currentGuide.accentText}`}>
                {currentGuide.title}
              </h3>
            </div>
            <span className={`p-1 rounded-lg bg-white/70 ${currentGuide.accentText}`}>
              {guideOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </span>
          </button>

          {guideOpen && (
            <div className="mt-3 pt-3 border-t border-black/10 flex flex-col gap-2.5 text-xs">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                  ¿En qué consiste?
                </span>
                <p className="text-slate-700 leading-relaxed mt-0.5">
                  {currentGuide.whatIsIt}
                </p>
              </div>

              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-1">
                  ¿Cómo completarla?
                </span>
                <ul className="space-y-1 text-[11px] font-semibold text-slate-800">
                  {currentGuide.steps.map((st, idx) => (
                    <li key={idx} className="leading-snug">
                      {st}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white/80 rounded-xl px-3 py-2 flex items-center gap-2 text-[11px] font-extrabold text-[#1D5B34]">
                <Award className="w-4 h-4 shrink-0 text-amber-500" />
                <span>{currentGuide.rewardText}</span>
              </div>
            </div>
          )}
        </div>

        {/* 3. FILTERED AVAILABLE MISSIONS LIST */}
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-black font-heading text-[#18181A]">
            Misiones disponibles ({filteredMissions.length})
          </span>
          {activeCategory === "mapeo" && (
            <button
              type="button"
              onClick={() => {
                document.getElementById("tour-register-plant")?.click();
              }}
              className="text-[11px] font-extrabold text-[#1D5B34] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Mapear en mi GPS</span>
            </button>
          )}
        </div>

        <div className="flex flex-col gap-3 lg:max-h-[340px] lg:overflow-y-auto pr-0.5">
          {filteredMissions.map((mission) => {
            const isDone = isObjectiveCompleted(mission.id);
            const badgeTone =
              mission.urgentBadge?.tone === "orange"
                ? "bg-amber-100 text-amber-900 border-amber-300"
                : mission.urgentBadge?.tone === "purple"
                ? "bg-purple-100 text-purple-900 border-purple-300"
                : mission.urgentBadge?.tone === "blue"
                ? "bg-sky-100 text-sky-900 border-sky-300"
                : "bg-[#DFF5E3] text-[#15803D] border-emerald-300";

            return (
              <div
                key={mission.id}
                className={`bg-white rounded-2xl border p-3.5 transition-all flex flex-col gap-3 shadow-2xs hover:shadow-md ${
                  isDone ? "border-emerald-300/80 bg-emerald-50/30" : "border-slate-200/90"
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mission.imageUrl}
                    alt={mission.name}
                    className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-black font-heading text-[#18181A] truncate">
                        {mission.name}
                      </h4>
                      <span className="text-[11px] font-black text-[#15803D] shrink-0">
                        +{mission.points} pts
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{mission.location}</span>
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      {mission.urgentBadge && (
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${badgeTone}`}
                        >
                          {mission.urgentBadge.label}
                        </span>
                      )}
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        📍 A {formatDistance(mission.lat, mission.lng)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Primary CTA: Ir a misión */}
                <button
                  type="button"
                  onClick={() => handleGoToMission(mission)}
                  className={`w-full py-2.5 rounded-xl text-xs font-black font-heading flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-98 ${
                    isDone
                      ? "bg-[#DFF5E3] text-[#15803D]"
                      : "bg-[#18181A] hover:bg-[#1D5B34] text-white shadow-xs"
                  }`}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Misión Completada (+{mission.points} pts)</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Ir a misión</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

      </div>

      </div>

      {/* MÓDULO DE TAREAS EN CASA (FOTO / VIDEO) */}
      <HomeTasksModule />
    </div>
  );
};
