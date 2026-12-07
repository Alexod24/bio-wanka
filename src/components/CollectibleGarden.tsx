"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Sprout,
  Lock,
  CheckCircle2,
  MapPin,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Compass,
  Award,
  Sun,
  Flag,
} from "lucide-react";
import { useGame } from "@/context/GameContext";
import { NATIVE_PLANTS } from "@/data/mockData";

interface CollectibleSpot {
  id: string;
  name: string;
  scientificName: string;
  category: string;
  description: string;
  location: string;
  imageUrl: string;
  points: number;
  isPlanted: boolean;
  topPct: number;
  leftPct: number;
  discoveredBy?: string;
  discoveredByInstitution?: string;
}

const GARDEN_COORDS: Array<{ top: number; left: number }> = [
  { top: 44, left: 46 },
  { top: 53, left: 58 },
  { top: 48, left: 35 },
  { top: 61, left: 48 },
  { top: 38, left: 56 },
  { top: 58, left: 65 },
  { top: 42, left: 66 },
  { top: 66, left: 55 },
];

interface CollectibleGardenProps {
  onGoToMap?: () => void;
}

export const CollectibleGarden: React.FC<CollectibleGardenProps> = ({
  onGoToMap,
}) => {
  const { stats, approvedCommunityMissions, isObjectiveCompleted } = useGame();

  const spots: CollectibleSpot[] = useMemo(() => {
    const coreSpots: CollectibleSpot[] = NATIVE_PLANTS.map((plant, idx) => {
      const pos = GARDEN_COORDS[idx % GARDEN_COORDS.length];
      const planted =
        stats.discoveredPlantIds.includes(plant.id) ||
        isObjectiveCompleted(`plant-cat-${plant.id}`) ||
        isObjectiveCompleted(`${plant.id}-mission`);

      return {
        id: plant.id,
        name: plant.name,
        scientificName: plant.scientificName || "Flora Nativa",
        category: plant.category || "Especie Nativa",
        description: plant.description,
        location: plant.locationHuancayo || "Valle del Mantaro, Huancayo",
        imageUrl: plant.imageUrl,
        points: plant.pointsReward || 25,
        isPlanted: planted,
        topPct: pos.top,
        leftPct: pos.left,
      };
    });

    const communitySpots: CollectibleSpot[] = approvedCommunityMissions.map(
      (m, idx) => {
        const pos =
          GARDEN_COORDS[(NATIVE_PLANTS.length + idx) % GARDEN_COORDS.length];
        const planted =
          stats.discoveredPlantIds.includes(m.id) || isObjectiveCompleted(m.id);

        return {
          id: m.id,
          name: m.name,
          scientificName: m.scientificName,
          category: m.category,
          description: m.description,
          location: m.location,
          imageUrl: m.imageUrl,
          points: m.points || 35,
          isPlanted: planted,
          topPct: pos.top,
          leftPct: pos.left,
          discoveredBy: m.discoveredBy,
          discoveredByInstitution: m.discoveredByInstitution,
        };
      }
    );

    return [...coreSpots, ...communitySpots];
  }, [stats.discoveredPlantIds, approvedCommunityMissions, isObjectiveCompleted]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [filterMode, setFilterMode] = useState<"all" | "planted" | "locked">("all");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const motes = Array.from({ length: 26 }, (_, i) => ({
      x: ((i * 137) % 100) / 100,
      y: ((i * 73) % 100) / 100,
      r: 1.4 + (i % 3) * 0.8,
      speed: 0.00018 + (i % 4) * 0.00008,
      phase: i * 0.7,
    }));

    const drawTree = (
      x: number,
      y: number,
      scale: number,
      hue: "emerald" | "lime" | "gold"
    ) => {
      // Ground shadow
      ctx.save();
      ctx.fillStyle = "rgba(6, 36, 16, 0.28)";
      ctx.beginPath();
      ctx.ellipse(x + 14 * scale, y + 18 * scale, 34 * scale, 16 * scale, 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Trunk
      ctx.fillStyle = "#5C3D2E";
      ctx.fillRect(x - 4 * scale, y - 6 * scale, 8 * scale, 22 * scale);

      const palette =
        hue === "gold"
          ? ["#9A6B12", "#CA8A04", "#FACC15", "#FEF08A"]
          : hue === "lime"
          ? ["#1E5622", "#3E8E41", "#65B741", "#BEF264"]
          : ["#113E1B", "#1E6B31", "#34A853", "#86EFAC"];

      const clusters = [
        { dx: -14, dy: -10, r: 22, c: palette[0] },
        { dx: 14, dy: -8, r: 21, c: palette[1] },
        { dx: 0, dy: -22, r: 26, c: palette[1] },
        { dx: -6, dy: -26, r: 20, c: palette[2] },
        { dx: 8, dy: -18, r: 17, c: palette[2] },
        { dx: -4, dy: -31, r: 11, c: palette[3] },
      ];

      clusters.forEach((cl) => {
        const cx = x + cl.dx * scale;
        const cy = y + cl.dy * scale;
        const rad = cl.r * scale;
        const g = ctx.createRadialGradient(
          cx - rad * 0.3,
          cy - rad * 0.35,
          rad * 0.15,
          cx,
          cy,
          rad
        );
        g.addColorStop(0, palette[3]);
        g.addColorStop(0.45, cl.c);
        g.addColorStop(1, palette[0]);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    };

    const render = (time: number) => {
      const w = canvas.clientWidth || 1200;
      const h = canvas.clientHeight || 650;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const t = time * 0.001;

      // 1. Lush sunlit meadow base
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, "#1A4D24");
      bgGrad.addColorStop(0.5, "#3E8E3E");
      bgGrad.addColorStop(1, "#225B2D");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Stylized 3D angled grass lawn terraces
      ctx.save();
      const lawnGrad = ctx.createRadialGradient(
        w * 0.52,
        h * 0.42,
        w * 0.05,
        w * 0.52,
        h * 0.45,
        w * 0.45
      );
      lawnGrad.addColorStop(0, "#9AE656");
      lawnGrad.addColorStop(0.55, "#65B741");
      lawnGrad.addColorStop(1, "#2E7D32");
      ctx.fillStyle = lawnGrad;
      ctx.beginPath();
      ctx.ellipse(w * 0.53, h * 0.44, w * 0.36, h * 0.33, -0.08, 0, Math.PI * 2);
      ctx.fill();

      // Subtle mowed garden stripes on the central lawn
      ctx.clip();
      ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
      for (let i = -4; i < 12; i++) {
        ctx.fillRect(w * 0.15 + i * 68, h * 0.05, 34, h * 0.85);
      }
      ctx.restore();

      // 3. Winding golden-sandstone garden pathway
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(120, 88, 42, 0.35)";
      ctx.lineWidth = 42;
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.33);
      ctx.bezierCurveTo(w * 0.34, h * 0.22, w * 0.62, h * 0.52, w * 0.88, h * 0.28);
      ctx.stroke();

      const pathGrad = ctx.createLinearGradient(0, h * 0.2, w, h * 0.5);
      pathGrad.addColorStop(0, "#D4B475");
      pathGrad.addColorStop(0.5, "#F3E1AC");
      pathGrad.addColorStop(1, "#C9A563");
      ctx.strokeStyle = pathGrad;
      ctx.lineWidth = 30;
      ctx.stroke();
      ctx.restore();

      // 4. Shimmering Turquoise Game Pond in lower foreground
      ctx.save();
      // Sandy bank
      ctx.fillStyle = "#DEC284";
      ctx.beginPath();
      ctx.ellipse(w * 0.43, h * 0.92, w * 0.22, h * 0.23, -0.1, 0, Math.PI * 2);
      ctx.fill();

      const waterGrad = ctx.createRadialGradient(
        w * 0.43,
        h * 0.88,
        15,
        w * 0.43,
        h * 0.92,
        w * 0.2
      );
      waterGrad.addColorStop(0, "#2DD4BF");
      waterGrad.addColorStop(0.55, "#0891B2");
      waterGrad.addColorStop(1, "#115E59");
      ctx.fillStyle = waterGrad;
      ctx.beginPath();
      ctx.ellipse(w * 0.43, h * 0.94, w * 0.2, h * 0.2, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Animated water caustic ripples
      ctx.strokeStyle = "rgba(207, 250, 254, 0.25)";
      ctx.lineWidth = 2;
      for (let r = 0; r < 3; r++) {
        const pulse = ((t * 0.45 + r * 0.33) % 1) * 55;
        ctx.globalAlpha = Math.max(0, 0.32 - pulse / 180);
        ctx.beginPath();
        ctx.ellipse(
          w * 0.42,
          h * 0.87,
          35 + pulse,
          14 + pulse * 0.4,
          -0.1,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      ctx.restore();

      // 5. Stylized 3D Perimeter Trees (Depth-sorted top to bottom)
      const trees: Array<{ x: number; y: number; s: number; h: "emerald" | "lime" | "gold" }> = [
        { x: w * 0.08, y: h * 0.14, s: 1.35, h: "emerald" },
        { x: w * 0.2, y: h * 0.11, s: 1.15, h: "lime" },
        { x: w * 0.31, y: h * 0.16, s: 0.85, h: "gold" },
        { x: w * 0.78, y: h * 0.14, s: 1.25, h: "emerald" },
        { x: w * 0.91, y: h * 0.18, s: 1.4, h: "lime" },
        { x: w * 0.46, y: h * 0.22, s: 0.78, h: "gold" },
        { x: w * 0.07, y: h * 0.42, s: 1.25, h: "lime" },
        { x: w * 0.94, y: h * 0.45, s: 1.3, h: "emerald" },
        { x: w * 0.1, y: h * 0.78, s: 1.4, h: "emerald" },
        { x: w * 0.84, y: h * 0.82, s: 1.35, h: "lime" },
        { x: w * 0.72, y: h * 0.88, s: 1.1, h: "emerald" },
      ];
      trees.forEach((tr) => drawTree(tr.x, tr.y, tr.s, tr.h));

      // 6. Warm Sunbeam Glow & Floating Pollen Motes
      const sun = ctx.createRadialGradient(w * 0.5, h * 0.25, 20, w * 0.5, h * 0.35, w * 0.55);
      sun.addColorStop(0, "rgba(254, 240, 138, 0.2)");
      sun.addColorStop(1, "rgba(254, 240, 138, 0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);

      motes.forEach((m) => {
        const mx = ((m.x + t * m.speed) % 1) * w;
        const my = (m.y + Math.sin(t + m.phase) * 0.015) * h;
        ctx.fillStyle = "rgba(254, 249, 195, 0.55)";
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  const visibleSpots = spots.filter((s) => {
    if (filterMode === "planted") return s.isPlanted;
    if (filterMode === "locked") return !s.isPlanted;
    return true;
  });

  const activeSpot = spots[selectedIdx] || spots[0];
  const plantedCount = spots.filter((s) => s.isPlanted).length;
  const vitalityPct =
    spots.length > 0 ? Math.round((plantedCount / spots.length) * 100) : 0;

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-300">
      {/* Photorealistic 3D Garden HUD Viewport */}
      <div className="relative w-full min-h-[600px] sm:min-h-[650px] rounded-[2.2rem] overflow-hidden border border-emerald-950/30 shadow-2xl bg-gradient-to-b from-[#0E2614] via-[#1B4324] to-[#0A1C10] select-none">
        {/* Real-Time 3D Game Garden Canvas (Stylized Isometric Terraces, Shaded Trees & Animated Lagoon) */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 w-full h-full"
        />
        <div
          className="pointer-events-none hidden lg:block absolute left-[41%] top-[31%] w-[29%] h-[42%] bg-gradient-to-br from-lime-300/20 via-emerald-300/10 to-transparent border border-white/25 rounded-3xl"
          style={{ transform: "perspective(900px) rotateX(34deg) rotateZ(-8deg)" }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/35" />

        {/* TOP BAR: Translucent Glass Pills (Reference HUD Style) */}
        <div className="relative z-20 p-4 sm:p-6 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5 bg-white/10 backdrop-blur-md border border-white/15 text-white px-4 py-2 rounded-full shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#4ADE80]" />
            <span className="text-xs sm:text-sm font-black font-heading">
              Mi Jardín · Valle del Mantaro
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/15 p-1 rounded-full">
            {[
              { id: "all", label: `Todas (${spots.length})` },
              { id: "planted", label: `Descubiertas (${plantedCount})` },
              { id: "locked", label: `Por descubrir (${spots.length - plantedCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id as typeof filterMode)}
                className={`px-4 py-1.5 rounded-full text-[11px] font-extrabold transition-all cursor-pointer ${
                  filterMode === tab.id
                    ? "bg-[#FACC15] text-[#18181A] shadow-sm"
                    : "text-white/85 hover:text-white hover:bg-white/10"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* LEFT HUD COLUMN: Frosted Radial Gauge + White Pills + Sleek Black Card */}
        <div className="relative z-20 px-4 sm:px-6 flex flex-col gap-2.5 lg:w-68 pointer-events-none">
          {/* Frosted 4-Petal Circular Vitality Gauge */}
          <div className="pointer-events-auto relative w-40 h-40 mx-auto lg:mx-0 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-white/12 backdrop-blur-md border border-white/20 shadow-xl" />
            {/* 4 Subtle Metric Petals */}
            <span className="absolute top-2.5 text-[10px] font-black text-white/90">
              Nv.{stats.level}
            </span>
            <span className="absolute bottom-2.5 text-[10px] font-black text-white/90">
              {stats.points} pts
            </span>
            <span className="absolute left-3 text-[10px] font-black text-white/90">
              {plantedCount}
            </span>
            <span className="absolute right-3 text-[10px] font-black text-white/90">
              {spots.length}
            </span>
            <div className="w-18 h-18 rounded-full bg-black/35 backdrop-blur-md border border-white/25 flex flex-col items-center justify-center text-white z-10">
              <span className="text-lg font-black font-heading leading-none">
                {vitalityPct}%
              </span>
              <span className="text-[8px] font-bold uppercase text-emerald-200 mt-0.5">
                Jardín
              </span>
            </div>
          </div>

          {/* Crisp White Stat Pills (Matching Reference) */}
          <div className="pointer-events-auto flex flex-col gap-2">
            <div className="bg-white/95 backdrop-blur-md rounded-2xl px-4 py-2.5 flex items-center justify-between text-[#18181A] shadow-lg">
              <span className="text-xs font-extrabold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                Descubiertas
              </span>
              <span className="text-sm font-black font-heading">
                {plantedCount}/{spots.length}
              </span>
            </div>
            <div className="bg-white/95 backdrop-blur-md rounded-2xl px-4 py-2.5 flex items-center justify-between text-[#18181A] shadow-lg">
              <span className="text-xs font-extrabold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#FACC15]" />
                EcoPuntos
              </span>
              <span className="text-sm font-black font-heading">{stats.points}</span>
            </div>
          </div>

          {/* Sleek Black Telemetry Card (Matching Reference "Tee Shots") */}
          <div className="pointer-events-auto hidden sm:block bg-[#0B0D0C]/92 backdrop-blur-xl border border-white/10 rounded-3xl p-4 text-white shadow-2xl">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-black">Colección Viva</span>
              <span className="text-[11px] font-extrabold text-[#4ADE80]">
                {vitalityPct}%
              </span>
            </div>
            <div className="grid grid-cols-10 gap-1 mb-3">
              {Array.from({ length: 10 }).map((_, idx) => {
                const filled = (idx + 1) * 10 <= Math.max(10, vitalityPct);
                return (
                  <span
                    key={idx}
                    className={`h-3 rounded-xs ${
                      filled ? "bg-[#FACC15]" : "bg-white/12"
                    }`}
                  />
                );
              })}
            </div>
            <div className="space-y-1 text-[10px] text-zinc-300">
              <div className="flex justify-between">
                <span>Nativas base</span>
                <span className="font-bold text-white">{NATIVE_PLANTS.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Comunitarias oficiales</span>
                <span className="font-bold text-white">
                  {approvedCommunityMissions.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE COLLECTIBLE MARKERS OVER THE 3D FOREST */}
        <div className="relative lg:absolute lg:inset-0 z-10 min-h-[240px] my-4 lg:my-0 flex flex-wrap items-center justify-center">
          {visibleSpots.map((spot) => {
            const globalIndex = spots.findIndex((s) => s.id === spot.id);
            const isSelected = activeSpot?.id === spot.id;

            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => setSelectedIdx(globalIndex)}
                style={{
                  top: `${spot.topPct}%`,
                  left: `${spot.leftPct}%`,
                }}
                className={`lg:absolute lg:-translate-x-1/2 lg:-translate-y-1/2 m-2 lg:m-0 inline-flex flex-col items-center group cursor-pointer transition-all duration-300 ${
                  isSelected ? "scale-115 z-20" : "hover:scale-105 z-10"
                }`}
              >
                <div
                  className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-full p-0.5 transition-all shadow-2xl ${
                    spot.isPlanted
                      ? isSelected
                        ? "bg-[#4ADE80] ring-4 ring-white/40"
                        : "bg-[#0B0D0C]/90 ring-2 ring-[#4ADE80]"
                      : isSelected
                      ? "bg-[#FACC15] ring-4 ring-white/30"
                      : "bg-[#0B0D0C]/80 border border-white/30 backdrop-blur-md"
                  }`}
                >
                  <div className="w-full h-full rounded-full overflow-hidden bg-black/70 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={spot.imageUrl}
                      alt={spot.name}
                      className={`w-full h-full object-cover ${
                        spot.isPlanted ? "" : "grayscale opacity-40"
                      }`}
                    />
                    {!spot.isPlanted && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/35 rounded-full">
                        <Lock className="w-3.5 h-3.5 text-white" />
                      </div>
                    )}
                  </div>

                  {spot.isPlanted && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#22C55E] text-[#09090B] flex items-center justify-center ring-2 ring-[#0B0D0C] shadow-sm">
                      <Flag className="w-2.5 h-2.5 fill-current" />
                    </span>
                  )}
                </div>

                <span
                  className={`mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black shadow-md backdrop-blur-md whitespace-nowrap ${
                    isSelected
                      ? "bg-[#FACC15] text-[#18181A]"
                      : spot.isPlanted
                      ? "bg-[#0B0D0C]/90 text-white border border-white/15"
                      : "bg-black/65 text-white/75 border border-white/10"
                  }`}
                >
                  {spot.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* RIGHT HUD COLUMN: Black Inspector Card + Frosted Weather Card + Yellow Badge */}
        {activeSpot && (
          <div className="relative lg:absolute lg:right-6 lg:top-24 z-20 mx-4 mb-4 lg:m-0 lg:w-80 flex flex-col gap-3">
            {/* Sleek Black Card */}
            <div className="bg-[#0B0D0C]/92 backdrop-blur-xl text-white rounded-3xl border border-white/10 p-5 shadow-2xl">
              <div className="flex items-start gap-3.5 mb-3.5">
                <div className="w-15 h-15 rounded-2xl overflow-hidden border border-white/15 shrink-0 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeSpot.imageUrl}
                    alt={activeSpot.name}
                    className={`w-full h-full object-cover ${
                      activeSpot.isPlanted ? "" : "grayscale opacity-50"
                    }`}
                  />
                  {!activeSpot.isPlanted && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Lock className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
                      {activeSpot.category}
                    </span>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        activeSpot.isPlanted
                          ? "bg-[#22C55E]/20 text-[#4ADE80]"
                          : "bg-[#FACC15]/20 text-[#FACC15]"
                      }`}
                    >
                      {activeSpot.isPlanted ? "Descubierta" : "Bloqueada"}
                    </span>
                  </div>
                  <h4 className="text-base font-black font-heading leading-tight truncate">
                    {activeSpot.name}
                  </h4>
                  <p className="text-[11px] italic text-zinc-400 truncate">
                    {activeSpot.scientificName}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs border-t border-white/10 pt-3 mb-3.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">Hábitat</span>
                  <span className="font-bold text-white truncate max-w-[175px]">
                    {activeSpot.location}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">Recompensa</span>
                  <span className="font-black text-[#4ADE80]">
                    +{activeSpot.points} EcoPuntos
                  </span>
                </div>
                {activeSpot.discoveredBy && (
                  <div className="pt-1.5 flex items-center gap-1.5 text-[11px] text-[#FACC15] font-bold">
                    <Award className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {activeSpot.discoveredBy} · {activeSpot.discoveredByInstitution}
                    </span>
                  </div>
                )}
              </div>

              {!activeSpot.isPlanted && onGoToMap ? (
                <button
                  type="button"
                  onClick={onGoToMap}
                  className="w-full py-2.5 rounded-xl bg-[#4ADE80] hover:bg-emerald-300 text-[#09090B] text-xs font-black font-heading flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  <span>Explorar Mapa para Desbloquear</span>
                </button>
              ) : (
                <div className="w-full py-2 rounded-xl bg-white/5 border border-white/10 text-[#4ADE80] text-xs font-black flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Descubierta en tu jardín</span>
                </div>
              )}
            </div>

            {/* Frosted Glass Weather / Ecosystem Card + Yellow Emblem */}
            <div className="hidden sm:flex items-center justify-between bg-white/12 backdrop-blur-md border border-white/15 rounded-3xl px-4 py-3 text-white shadow-xl">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-200">
                  Ecosistema Huancayo
                </p>
                <p className="text-xs font-bold text-white/90 flex items-center gap-1.5 mt-0.5">
                  <Sun className="w-3.5 h-3.5 text-[#FACC15]" />
                  <span>3,250 m s.n.m. · Valle del Mantaro</span>
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#FACC15] text-[#18181A] font-black text-xs flex items-center justify-center shadow-md shrink-0">
                BWK
              </div>
            </div>
          </div>
        )}

        {/* BOTTOM CAPSULE NAVIGATOR */}
        <div className="relative lg:absolute lg:bottom-5 lg:left-1/2 lg:-translate-x-1/2 z-20 flex items-center justify-center gap-2 pb-4 lg:pb-0">
          <button
            type="button"
            onClick={() =>
              setSelectedIdx((prev) => (prev - 1 + spots.length) % spots.length)
            }
            aria-label="Especie anterior"
            className="w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="px-5 py-2 rounded-full bg-[#FACC15] text-[#18181A] text-xs font-black font-heading shadow-lg">
            Especie {selectedIdx + 1} · {activeSpot?.name}
          </div>

          <button
            type="button"
            onClick={() => setSelectedIdx((prev) => (prev + 1) % spots.length)}
            aria-label="Siguiente especie"
            className="w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
