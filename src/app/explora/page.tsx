"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { MapMissionsWorkspace } from "@/components/MapMissionsWorkspace";
import { VerificationModal } from "@/components/VerificationModal";
import { CommunitySection } from "@/components/CommunitySection";
import { GamesSection } from "@/components/GamesSection";
import { OnboardingTour } from "@/components/OnboardingTour";
import { WisdomTree, TreeLevelsPanel } from "@/components/WisdomTree";
import { AdminPanel } from "@/components/AdminPanel";
import { CollectibleGarden } from "@/components/CollectibleGarden";
import { NATIVE_PLANTS, CURRENT_MISSION } from "@/data/mockData";
import { Plant } from "@/types";
import { 
  X, 
  Lock, 
  ArrowRight, 
  Search, 
  Bell, 
  ChevronDown, 
  SlidersHorizontal, 
  MoreVertical, 
  Sprout, 
  Trophy, 
  Star, 
  CheckCircle2, 
  RotateCcw, 
  Menu,
  Info,
  LogOut,
  BarChart3,
  Megaphone,
  Target,
  Flame,
  Axe,
  AlertTriangle,
  CloudOff,
  Compass,
  Smile,
  Frown,
  Camera
} from "lucide-react";
import { useGame, DEFAULT_CREDENTIALS } from "@/context/GameContext";

export default function ExploraPage() {
  const { 
    isAuthenticated, 
    currentUser, 
    stats, 
    verifyAndCompleteObjective, 
    isObjectiveCompleted, 
    resetProgress,
    logout,
    updateAvatar,
    isAdmin,
    submissionRequests,
    approvedCommunityMissions
  } = useGame();

  const pendingAdminCount = submissionRequests.filter(
    (r) => r.status === "pending" || r.status === "assigned"
  ).length;

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");

  // Search & filter state for the Plant Catalog table
  const [searchQuery, setSearchQuery] = useState("");
  const [rarityFilter, setRarityFilter] = useState<"all" | "emblemática" | "nativa">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "discovered" | "pending">("all");

  // Modals state
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);
  const [verifyingPlant, setVerifyingPlant] = useState<Plant | null>(null);
  const [showMissionVerification, setShowMissionVerification] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const validTabs = new Set([
        "overview",
        "jardin",
        "mapa",
        "estadisticas",
        "catalogo",
        "comunidad",
        "juega",
        "admin",
      ]);
      const params = new URLSearchParams(window.location.search);
      const urlTab = params.get("tab");
      const savedTab = localStorage.getItem("biowanka_active_section");
      const candidate = urlTab || savedTab;
      if (candidate && validTabs.has(candidate)) {
        setActiveSection(candidate);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem("biowanka_active_section", activeSection);
      const url = new URL(window.location.href);
      url.searchParams.set("tab", activeSection);
      window.history.replaceState(null, "", url.toString());
    } catch {
      // ignore
    }
  }, [activeSection, mounted]);

  // Show friendly lock state if not logged in
  if (mounted && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#18181A] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-[2rem] shadow-2xl p-6 sm:p-8 text-center animate-in zoom-in-95">
          <div className="w-16 h-16 rounded-2xl bg-[#F4EFE0] flex items-center justify-center mx-auto mb-4 text-[#18181A]">
            <Lock className="w-8 h-8" />
          </div>

          <h2 className="text-xl sm:text-2xl font-black font-heading text-[#18181A] mb-2">
            Acceso Restringido a Exploradores
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mb-6 leading-relaxed">
            Para acceder al panel de control y al mapa satelital de Huancayo necesitas iniciar sesión con tu cuenta de BioWanka.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 mb-6 text-left text-xs">
            <span className="font-extrabold uppercase text-[10px] text-[#3E7E36] tracking-wider block mb-1">
              Credenciales de prueba del proyecto:
            </span>
            <p className="text-[11px] text-slate-600 font-mono">
              <strong>Email:</strong> {DEFAULT_CREDENTIALS.email}
            </p>
            <p className="text-[11px] text-slate-600 font-mono">
              <strong>Password:</strong> {DEFAULT_CREDENTIALS.password}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <Link
              href="/login"
              className="w-full bg-[#18181A] hover:bg-zinc-800 text-white py-3.5 rounded-full text-xs sm:text-sm font-black font-heading shadow-md active:scale-98 transition-transform flex items-center justify-center gap-2"
            >
              <span>Ir a Iniciar Sesión</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/"
              className="text-xs font-bold text-slate-500 hover:text-[#18181A] py-1"
            >
              Volver a la portada
            </Link>
          </div>
        </div>
      </div>
    );
  }

  type CatalogPlantItem = Plant & {
    discoveredBy?: string;
    discoveredByInstitution?: string;
  };

  const communityCatalogPlants: CatalogPlantItem[] = approvedCommunityMissions.map((m) => ({
    id: m.id,
    name: m.name,
    scientificName: m.scientificName,
    category: m.category,
    description: m.description,
    uses: m.description,
    locationHuancayo: m.location,
    imageUrl: m.imageUrl,
    rarity: "nativa",
    pointsReward: m.points || 35,
    discoveredBy: m.discoveredBy,
    discoveredByInstitution: m.discoveredByInstitution,
  }));

  const allCatalogPlants: CatalogPlantItem[] = [
    ...communityCatalogPlants,
    ...NATIVE_PLANTS,
  ];

  // Filter plants for the lower table
  const filteredPlants = allCatalogPlants.filter((plant) => {
    const matchesSearch =
      plant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (plant.scientificName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (plant.locationHuancayo || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRarity = rarityFilter === "all" || plant.rarity === rarityFilter;

    const isDiscovered = stats.discoveredPlantIds.includes(plant.id);
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "discovered" && isDiscovered) ||
      (statusFilter === "pending" && !isDiscovered);

    return matchesSearch && matchesRarity && matchesStatus;
  });

  // Calculate badges unlocked count
  const unlockedBadgesCount = [
    stats.points >= 20,
    stats.points >= 50,
    stats.points >= 100,
    stats.points >= 200,
  ].filter(Boolean).length;

  const isMissionDone = isObjectiveCompleted(CURRENT_MISSION.id);

  // Calculate Eco Score (0 to 100 scale like "82.01 GP SCORE" in the reference)
  const rawScorePercent = Math.min(100, (stats.points / stats.maxPoints) * 100);
  const formattedBioScore =
    stats.points === 0
      ? "0.00"
      : Math.min(100, rawScorePercent + 12.01).toFixed(2);

  const floraConservationPct = Math.round(
    (stats.knownPlantsCount / NATIVE_PLANTS.length) * 100
  );

  return (
    <div className="min-h-screen bg-[#18181A] flex flex-col md:flex-row p-0 md:p-3.5 lg:p-4 font-sans antialiased text-[#18181A] selection:bg-[#93C5FD] selection:text-[#18181A]">
      
      {/* 1. LEFT VERTICAL ICON RAIL SIDEBAR (Desktop) */}
      <div className="hidden md:flex shrink-0">
        <Sidebar 
          activeSection={activeSection} 
          onSelectSection={setActiveSection} 
        />
      </div>

      {/* Mobile Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative h-full">
            <Sidebar 
              activeSection={activeSection}
              onSelectSection={setActiveSection}
              onNavClick={() => setMobileSidebarOpen(false)} 
              forceExpanded={true}
            />
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute top-5 right-3 p-2 text-zinc-300 hover:text-white bg-zinc-800 rounded-xl shadow-lg z-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* 2. MAIN WHITE ROUNDED SHELL CONTAINER */}
      <div className="flex-1 bg-white md:rounded-[2.5rem] shadow-2xl flex flex-col justify-between min-w-0 overflow-hidden min-h-screen md:min-h-[calc(100vh-2rem)]">
        
        {/* TOP HEADER BAR */}
        <header className="w-full px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 pb-3.5 flex items-center justify-between gap-2.5 sm:gap-4 border-b border-slate-100">
          
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden w-9 h-9 rounded-2xl bg-slate-100 flex items-center justify-center text-[#18181A] shrink-0"
              aria-label="Abrir menú"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="min-w-0 flex-1">
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-bold text-slate-400 mb-0.5">
                <span>Ecosistemas</span>
                <span>›</span>
                <span className="text-slate-600">BioWanka Huancayo (BWK)</span>
              </div>
              <h1 className="text-base sm:text-2xl font-black font-heading tracking-tight text-[#18181A] truncate">
                {activeSection === "overview" && "BioWanka (BWK)"}
                {activeSection === "jardin" && "Mi Jardín Coleccionable"}
                {activeSection === "mapa" && "Mapa & Misiones"}
                {activeSection === "estadisticas" && "Mis Progresos"}
                {activeSection === "catalogo" && "Catálogo Nativo"}
                {activeSection === "comunidad" && "Comunidad & Rangos"}
                {activeSection === "juega" && "Juega · Minijuegos"}
                {activeSection === "admin" && "Panel de Administración"}
              </h1>
            </div>
          </div>

          {/* Right Header Controls: Search Circle, Bell Circle, User Pill */}
          <div className="flex items-center gap-2 sm:gap-3.5 relative shrink-0">
            
            {/* Search Input */}
            <div className="relative hidden sm:flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar planta o zona..."
                className="pl-9 pr-4 py-2 rounded-full bg-[#F4F6F9] hover:bg-slate-200/70 focus:bg-white text-xs font-semibold text-[#18181A] placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-300 transition-all w-44 lg:w-56"
              />
            </div>

            {/* Notification Bell Circle */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifDropdown(!showNotifDropdown);
                  setShowUserDropdown(false);
                }}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F4F6F9] hover:bg-slate-200/80 flex items-center justify-center text-[#18181A] transition-colors relative cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
              </button>

              {showNotifDropdown && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-3xl border border-slate-200 shadow-xl p-4 z-50 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3">
                    <span className="text-xs font-black text-[#18181A]">
                      Alertas Botánicas
                    </span>
                    <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                      Huancayo
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F4F6F9] mb-3 text-xs">
                    <p className="font-bold text-[#18181A] mb-0.5">
                      🌱 Misión en Cerrito de la Libertad
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Verifica la Cantuta con el código <code className="font-mono font-bold text-[#18181A]">BIOWANKA</code> para ganar +20 pts.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm("¿Deseas reiniciar todas tus estadísticas a 0?")) {
                        resetProgress();
                        setShowNotifDropdown(false);
                      }
                    }}
                    className="w-full py-2 rounded-xl text-[11px] font-bold text-rose-600 hover:bg-rose-50 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reiniciar estadísticas a 0</span>
                  </button>
                </div>
              )}
            </div>

            {/* User Pill */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowUserDropdown(!showUserDropdown);
                  setShowNotifDropdown(false);
                }}
                className="flex items-center gap-1.5 sm:gap-2.5 bg-[#F4F6F9] hover:bg-slate-200/80 rounded-full p-1 pr-2.5 sm:pr-3.5 transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden bg-[#D5E6FB] border border-white shadow-xs shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentUser?.avatarUrl || "/assets/avatar-default.svg"}
                    alt={currentUser?.name || "Explorador"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-[11px] sm:text-xs font-extrabold text-[#18181A] tracking-tight whitespace-nowrap max-w-[74px] sm:max-w-none truncate">
                  {currentUser?.name ? `${currentUser.name.split(" ")[0]} H.` : "Geraldine H."}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-3xl border border-slate-200 shadow-xl p-4 z-50 animate-in fade-in zoom-in-95">
                  <div className="pb-3 border-b border-slate-100 mb-2">
                    <p className="text-xs font-black text-[#18181A]">{currentUser?.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{currentUser?.email}</p>
                  </div>
                  <div className="py-1.5 flex items-center justify-between text-xs font-bold text-slate-600">
                    <span>Nivel actual:</span>
                    <span className="text-[#18181A]">Nivel {stats.level}</span>
                  </div>
                  <div className="py-1.5 flex items-center justify-between text-xs font-bold text-slate-600 mb-2">
                    <span>Puntaje verificado:</span>
                    <span className="text-emerald-600 font-black">{stats.points} pts</span>
                  </div>
                  <label className="w-full py-2 mb-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-xs font-extrabold text-emerald-800 flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Cambiar foto de perfil</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === "string") {
                            updateAvatar(reader.result);
                            setShowUserDropdown(false);
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  <button
                    onClick={logout}
                    className="w-full py-2 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-xs font-extrabold text-[#18181A] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* MAIN DASHBOARD BODY */}
        <main className="flex-1 px-4 sm:px-8 lg:px-10 py-4 sm:py-5 flex flex-col gap-5 sm:gap-6 overflow-y-auto">
          
          {/* Quick View Switcher Pills (Horizontal swipeable on mobile) */}
          <div id="tour-nav-menu" className="flex items-center gap-2 border-b border-slate-100 pb-3.5 overflow-x-auto no-scrollbar -mx-1 px-1">
            {[
              { id: "overview", label: "Resumen (Isla 3D)" },
              { id: "jardin", label: "Mi Jardín" },
              { id: "mapa", label: "Mapa & Misiones" },
              { id: "estadisticas", label: "Mis Progresos" },
              { id: "catalogo", label: "Catálogo Nativo" },
              { id: "comunidad", label: "Comunidad" },
              { id: "juega", label: "Juega · 2D" },
              ...(isAdmin
                ? [
                    {
                      id: "admin",
                      label:
                        pendingAdminCount > 0
                          ? `Vista Admin (${pendingAdminCount})`
                          : "Vista Admin",
                    },
                  ]
                : []),
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSection(tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeSection === tab.id
                    ? "bg-[#18181A] text-white shadow-xs"
                    : "bg-[#F4F6F9] text-slate-500 hover:text-[#18181A] hover:bg-slate-200/70"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ========================================================== */}
          {/* SECCIÓN 1: RESUMEN GENERAL (ESTILO ECO ISLAND 3D DE FOTO)  */}
          {/* ========================================================== */}
          {activeSection === "overview" && (
            <div className="flex-1 flex flex-col justify-between animate-in fade-in duration-300">
              
              {/* Top 12-Col Layout: Left (Scale + Floating Island + Metric Pills) | Right (Positive & Negative Activities) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-2">
                
                {/* LEFT + CENTER AREA (8 COLS): Level Badge, Vertical 0-100 Ruler + BIO SCORE + 3D Floating Island */}
                <div className="lg:col-span-8 lg:border-r lg:border-slate-100 lg:pr-8 flex flex-col justify-between">
                  
                  {/* Green Pill Badge: "LV.X - Guardián Wanka" */}
                  <div className="mb-4">
                    <div className="inline-flex items-center gap-2.5 bg-[#E3F9E5] border border-emerald-200/70 px-4 py-1.5 rounded-full">
                      <span className="w-6 h-6 rounded-full bg-[#A3E635] flex items-center justify-center text-[#1B4332]">
                        <Sprout className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                      <span className="text-xs font-extrabold text-[#1B4332] tracking-tight">
                        LV.{stats.level} - {stats.levelName}
                      </span>
                    </div>
                  </div>

                  {/* Center Showcase: Vertical Ruler (0-100) + Big Score + 3D Floating Island */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center my-2">
                    
                    {/* Vertical Ruler (100 down to 0) + BIO SCORE */}
                    <div className="md:col-span-5 flex items-center gap-4 sm:gap-7 py-2">
                      
                      {/* Vertical Scale 100 - 0 */}
                      <div className="flex flex-col justify-between h-[210px] sm:h-[300px] text-[10px] sm:text-[11px] font-bold text-slate-400 select-none">
                        {[100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0].map((val) => {
                          const isCurrentDecade =
                            Math.round(Number(formattedBioScore) / 10) * 10 === val;
                          return (
                            <div key={val} className="flex items-center gap-2.5">
                              <span
                                className={`w-6 text-right ${
                                  isCurrentDecade ? "text-[#1B4332] font-black" : ""
                                }`}
                              >
                                {val}
                              </span>
                              <span
                                className={`h-[1.5px] rounded-full transition-all ${
                                  isCurrentDecade
                                    ? "w-5 bg-[#1B4332]"
                                    : val % 20 === 0
                                    ? "w-3.5 bg-slate-300"
                                    : "w-2 bg-slate-200"
                                }`}
                              />
                            </div>
                          );
                        })}
                      </div>

                      {/* Big Score Readout + Average Dotted Line */}
                      <div className="flex-1 flex flex-col justify-center relative">
                        <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-0.5 ml-3">
                          BIO SCORE
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[#1B4332]">◀</span>
                          <span className="text-4xl sm:text-5xl font-black font-heading text-[#1B4332] tracking-tight">
                            {formattedBioScore}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-emerald-700 ml-3 mt-1">
                          {stats.points} pts verificados · {stats.knownPlantsCount}/{NATIVE_PLANTS.length} especies
                        </span>

                        {/* Dotted AVERAGE Line exactly like reference */}
                        <div className="mt-7 w-full border-b-2 border-dotted border-slate-300 relative pt-4">
                          <span className="absolute right-0 -top-1 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                            META BASE (50.0)
                          </span>
                        </div>
                      </div>

                    </div>

                    {/* Living PvZ-Style Tree of Wisdom (Grows with EcoPuntos from Level 0) */}
                    <div className="md:col-span-7 flex flex-col items-center justify-center relative gap-3">
                      <WisdomTree
                        points={stats.points}
                        level={stats.level}
                        levelName={stats.levelName}
                      />

                      <button
                        onClick={() => setActiveSection("mapa")}
                        className="bg-white/95 hover:bg-[#18181A] text-[#18181A] hover:text-white border border-slate-200/90 px-4 py-2 rounded-full text-[11px] font-extrabold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Explorar Mapa para hacer crecer tu árbol →</span>
                      </button>
                    </div>

                  </div>

                  {/* Bottom Metric Buttons ("Financial Metrics" & "Emissions Metrics" style) */}
                  <div className="flex flex-wrap items-center gap-3.5 pt-3">
                    <button
                      onClick={() => setActiveSection("estadisticas")}
                      className="inline-flex items-center gap-2.5 bg-[#E3F9E5] hover:bg-[#CFF5D3] text-[#1B4332] px-5 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer shadow-2xs"
                    >
                      <BarChart3 className="w-4 h-4 text-[#15803D]" />
                      <span>Métricas Botánicas ({stats.points} pts)</span>
                    </button>

                    <button
                      onClick={() => setActiveSection("mapa")}
                      className="inline-flex items-center gap-2.5 bg-[#E3F9E5] hover:bg-[#CFF5D3] text-[#1B4332] px-5 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer shadow-2xs"
                    >
                      <Megaphone className="w-4 h-4 text-[#15803D]" />
                      <span>Misiones de Campo & Mapa ({stats.completedMissionsCount})</span>
                    </button>

                    <button
                      onClick={() => setActiveSection("juega")}
                      className="inline-flex items-center gap-2.5 bg-slate-100 hover:bg-slate-200/80 text-[#18181A] px-5 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer"
                    >
                      <span>🕹️ Jugar en 2D</span>
                    </button>
                  </div>

                </div>

                {/* RIGHT COLUMN (4 COLS): Niveles del Árbol (Bloqueado / Desbloqueado) */}
                <div className="lg:col-span-4 flex flex-col justify-center pl-0 lg:pl-2">
                  <TreeLevelsPanel points={stats.points} level={stats.level} />
                </div>

              </div>

            </div>
          )}

          {/* ========================================================== */}
          {/* SECCIÓN 2: MAPA SATELITAL (65%) + PANEL DE MISIONES (35%)  */}
          {/* ========================================================== */}
          {activeSection === "mapa" && <MapMissionsWorkspace />}

          {/* ========================================================== */}
          {/* SECCIÓN 3: MIS PROGRESOS & ESTADÍSTICAS (3 CARDS PASTEL)   */}
          {/* ========================================================== */}
          {activeSection === "estadisticas" && (
            <div className="flex flex-col gap-6 animate-in fade-in duration-300 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-xl font-black font-heading text-[#18181A] tracking-tight">
                    Tus Estadísticas e Insignias
                  </h2>
                  <p className="text-xs text-slate-500">
                    Resumen detallado de tus puntos verificados, especies descubiertas y medallas ganadas.
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (confirm("¿Reiniciar tus puntos y plantas a 0?")) {
                      resetProgress();
                    }
                  }}
                  title="Reiniciar estadísticas"
                  className="px-3.5 py-2 rounded-full bg-slate-100 hover:bg-rose-50 text-xs font-bold text-slate-600 hover:text-rose-600 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Reiniciar a 0</span>
                </button>
              </div>

              {/* 3 PASTEL CARDS GRID (Purple, Mint Green, Cream Yellow) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:h-[320px]">
                
                {/* CARD 1: SOFT LILAC / PURPLE (#EDE8F8) -> PUNTOS TOTALES */}
                <div className="bg-[#EDE8F8] rounded-[2rem] p-6 flex flex-col justify-between relative group hover:shadow-md transition-all">
                  <div>
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <span className="text-2xl sm:text-3xl font-black font-heading text-[#18181A] tracking-tight">
                        {stats.points} PTS
                      </span>
                      <button 
                        onClick={() => setShowMissionVerification(true)}
                        className="text-slate-500 hover:text-[#18181A] p-0.5 cursor-pointer"
                        title="Sumar puntos"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs font-bold text-slate-500">
                      Meta de rango: {stats.maxPoints} pts
                    </p>

                    <div className="mt-5 w-full bg-white/60 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#7C3AED] h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min((stats.points / stats.maxPoints) * 100, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs font-extrabold text-slate-700 mt-2.5">
                      {stats.levelName}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-auto">
                    <div className="w-11 h-11 rounded-2xl bg-white shadow-xs flex items-center justify-center text-[#18181A]">
                      <Star className="w-5 h-5 fill-[#18181A] text-[#18181A]" />
                    </div>
                    <span className="text-xs font-extrabold text-[#6D28D9]">
                      Nivel {stats.level}
                    </span>
                  </div>
                </div>

                {/* CARD 2: SOFT MINT GREEN (#DFF5E3) -> PLANTAS VERIFICADAS */}
                <div className="bg-[#DFF5E3] rounded-[2rem] p-6 flex flex-col justify-between relative group hover:shadow-md transition-all">
                  <div>
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <span className="text-2xl sm:text-3xl font-black font-heading text-[#18181A] tracking-tight">
                        {stats.knownPlantsCount} / {NATIVE_PLANTS.length}
                      </span>
                      <button 
                        onClick={() => setActiveSection("catalogo")}
                        className="text-slate-500 hover:text-[#18181A] p-0.5 cursor-pointer"
                        title="Ver catálogo"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs font-bold text-slate-600">
                      Flora descubierta
                    </p>

                    <p className="text-xs text-emerald-900/75 font-medium mt-4 leading-relaxed">
                      Especies nativas registradas y verificadas en el Valle del Mantaro.
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-auto">
                    <div className="w-11 h-11 rounded-2xl bg-white shadow-xs flex items-center justify-center text-[#18181A]">
                      <Sprout className="w-5 h-5 text-[#18181A] stroke-[2.2]" />
                    </div>
                    <span className="text-xs font-extrabold text-[#15803D]">
                      +{floraConservationPct}%
                    </span>
                  </div>
                </div>

                {/* CARD 3: SOFT CREAM YELLOW (#F8F2DC) -> INSIGNIAS & LOGROS */}
                <div className="bg-[#F8F2DC] rounded-[2rem] p-6 flex flex-col justify-between relative group hover:shadow-md transition-all">
                  <div>
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <span className="text-2xl sm:text-3xl font-black font-heading text-[#18181A] tracking-tight">
                        {unlockedBadgesCount} / 4
                      </span>
                      <button 
                        onClick={() => setShowMissionVerification(true)}
                        className="text-slate-500 hover:text-[#18181A] p-0.5 cursor-pointer"
                        title="Desbloquear insignias"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs font-bold text-slate-600">
                      Insignias ganadas
                    </p>

                    <div className="grid grid-cols-4 gap-2 mt-5">
                      {[20, 50, 100, 200].map((reqPts, idx) => {
                        const unlocked = stats.points >= reqPts;
                        return (
                          <div
                            key={idx}
                            title={`Requiere ${reqPts} pts`}
                            className={`h-8 rounded-xl flex items-center justify-center border ${
                              unlocked
                                ? "bg-amber-400/30 border-amber-500 text-[#18181A]"
                                : "bg-white/50 border-stone-300/70 text-stone-400"
                            }`}
                          >
                            {unlocked ? (
                              <CheckCircle2 className="w-4 h-4 text-amber-700" />
                            ) : (
                              <Lock className="w-3.5 h-3.5" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-auto">
                    <div className="w-11 h-11 rounded-2xl bg-white shadow-xs flex items-center justify-center text-[#18181A]">
                      <Trophy className="w-5 h-5 text-[#18181A] stroke-[2.2]" />
                    </div>
                    <span className="text-xs font-extrabold text-[#B45309]">
                      +{stats.completedMissionsCount} misiones
                    </span>
                  </div>
                </div>

              </div>

              {/* CHARTS & VISUAL ANALYTICS ROW */}
              {(() => {
                const completedList = Object.values(stats.completedObjectives || {}).sort(
                  (a, b) =>
                    new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
                );

                const mapPoints = completedList
                  .filter(
                    (o) =>
                      !o.id.startsWith("arcade-") &&
                      !o.id.startsWith("quest-") &&
                      o.id !== "onboarding-welcome-bonus"
                  )
                  .reduce((acc, o) => acc + o.pointsEarned, 0);

                const gamesPoints = completedList
                  .filter(
                    (o) => o.id.startsWith("arcade-") || o.id.startsWith("quest-")
                  )
                  .reduce((acc, o) => acc + o.pointsEarned, 0);

                const bonusAndReportsPoints = Math.max(
                  0,
                  stats.points - mapPoints - gamesPoints
                );

                const barSeries = [
                  {
                    label: "Mapa y Campo",
                    pts: mapPoints,
                    color: "#16A34A",
                    bg: "bg-emerald-50",
                  },
                  {
                    label: "Juegos y Quests",
                    pts: gamesPoints,
                    color: "#7C3AED",
                    bg: "bg-purple-50",
                  },
                  {
                    label: "Reportes y Bonos",
                    pts: bonusAndReportsPoints,
                    color: "#D97706",
                    bg: "bg-amber-50",
                  },
                ];

                const maxBarVal = Math.max(50, ...barSeries.map((b) => b.pts));
                const radius = 50;
                const circumference = 2 * Math.PI * radius;
                const strokeDashoffset =
                  circumference - (floraConservationPct / 100) * circumference;

                const badgesMeta = [
                  { title: "Guardián de Hojas", req: 20 },
                  { title: "Protector de Bosques", req: 50 },
                  { title: "Flor Sagrada Inca", req: 100 },
                  { title: "Maestro Botánico", req: 200 },
                ];

                return (
                  <div className="flex flex-col gap-6 mt-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      {/* CHART 1: BAR CHART BY ACTIVITY SOURCE */}
                      <div className="lg:col-span-7 bg-[#F8FAF8] rounded-[2rem] border border-slate-200/80 p-6 flex flex-col justify-between">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                          <div>
                            <h3 className="text-base font-black font-heading text-[#18181A]">
                              EcoPuntos por Categoría
                            </h3>
                            <p className="text-xs text-slate-500">
                              Distribución real de tu puntaje según tus acciones en BioWanka
                            </p>
                          </div>
                          <span className="text-xs font-black px-3 py-1 rounded-full bg-white border border-slate-200 text-[#18181A]">
                            Total: {stats.points} pts
                          </span>
                        </div>

                        <div className="space-y-4">
                          {barSeries.map((item) => {
                            const widthPct = Math.max(
                              item.pts > 0 ? 8 : 2,
                              Math.round((item.pts / maxBarVal) * 100)
                            );
                            return (
                              <div key={item.label} className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs font-bold">
                                  <span className="text-[#18181A]">{item.label}</span>
                                  <span className="font-black text-slate-700">
                                    {item.pts} pts
                                  </span>
                                </div>
                                <div className="w-full h-4 rounded-full bg-white border border-slate-200/80 overflow-hidden p-0.5">
                                  <div
                                    className="h-full rounded-full transition-all duration-700"
                                    style={{
                                      width: `${widthPct}%`,
                                      backgroundColor: item.color,
                                    }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Level Milestone Progress Bar */}
                        <div className="mt-6 pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-600">
                            Progreso hacia Árbol Maestro (300 pts):
                          </span>
                          <span className="font-black text-emerald-700">
                            {Math.min(100, Math.round((stats.points / 300) * 100))}% completado
                          </span>
                        </div>
                      </div>

                      {/* CHART 2: SVG DONUT CHART + BADGE ROADMAP */}
                      <div className="lg:col-span-5 bg-white rounded-[2rem] border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between gap-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-base font-black font-heading text-[#18181A]">
                              Cobertura de Flora
                            </h3>
                            <p className="text-xs text-slate-500">
                              Especies nativas descubiertas
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-5">
                          <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                              <circle
                                cx="60"
                                cy="60"
                                r={radius}
                                fill="none"
                                stroke="#E2E8F0"
                                strokeWidth="12"
                              />
                              <circle
                                cx="60"
                                cy="60"
                                r={radius}
                                fill="none"
                                stroke="#16A34A"
                                strokeWidth="12"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                strokeDashoffset={strokeDashoffset}
                                className="transition-all duration-700"
                              />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                              <span className="text-xl font-black font-heading text-[#18181A]">
                                {floraConservationPct}%
                              </span>
                              <span className="text-[10px] font-bold text-slate-400">
                                {stats.knownPlantsCount}/{NATIVE_PLANTS.length}
                              </span>
                            </div>
                          </div>

                          <div className="flex-1 space-y-2">
                            {badgesMeta.map((b) => {
                              const ok = stats.points >= b.req;
                              return (
                                <div
                                  key={b.title}
                                  className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold flex items-center justify-between gap-2 ${
                                    ok
                                      ? "bg-[#DFF5E3] border-emerald-300 text-[#15803D]"
                                      : "bg-slate-50 border-slate-200 text-slate-400"
                                  }`}
                                >
                                  <span className="truncate">{b.title}</span>
                                  <span className="shrink-0 font-black">
                                    {ok ? "✓" : `${b.req}p`}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RECENT VERIFIED ACTIVITY TIMELINE */}
                    <div className="bg-white rounded-[2rem] border border-slate-200/80 p-6">
                      <h3 className="text-sm sm:text-base font-black font-heading text-[#18181A] mb-3.5">
                        Historial de Logros Verificados ({completedList.length})
                      </h3>
                      {completedList.length === 0 ? (
                        <p className="text-xs text-slate-500 py-4 text-center">
                          Aún no registras logros verificados. Explora el mapa o juega en 2D para ver tu historial aquí.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {completedList.slice(0, 6).map((obj) => (
                            <div
                              key={obj.id}
                              className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F8FAF8] border border-slate-200/70"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-black text-[#18181A] truncate">
                                  {obj.name}
                                </p>
                                <p className="text-[10px] font-semibold text-slate-500 uppercase mt-0.5">
                                  Método: {obj.verificationMethod} ·{" "}
                                  {new Date(obj.completedAt).toLocaleDateString("es-PE")}
                                </p>
                              </div>
                              <span className="shrink-0 text-xs font-black text-[#15803D] bg-[#DFF5E3] px-3 py-1 rounded-full">
                                +{obj.pointsEarned} pts
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ========================================================== */}
          {/* SECCIÓN 4: CATÁLOGO DE FLORA NATIVA                        */}
          {/* ========================================================== */}
          {activeSection === "catalogo" && (
            <div id="catalogo-plantas" className="flex flex-col justify-between pt-1 pb-6 animate-in fade-in duration-300">
              
              {/* Table Header & Filter Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-lg sm:text-xl font-black font-heading text-[#18181A] tracking-tight">
                    Catálogo de Flora Nativa ({filteredPlants.length})
                  </h3>
                </div>

                {/* Pill Dropdown Filters */}
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <select
                      value={rarityFilter}
                      onChange={(e) => setRarityFilter(e.target.value as "all" | "emblemática" | "nativa")}
                      aria-label="Filtrar por categoría"
                      className="appearance-none bg-white border border-slate-200 hover:border-slate-300 rounded-full pl-3.5 pr-8 py-1.5 text-xs font-extrabold text-[#18181A] cursor-pointer focus:outline-hidden"
                    >
                      <option value="all">Todas las especies</option>
                      <option value="emblemática">Emblemáticas</option>
                      <option value="nativa">Nativas Andinas</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  <div className="relative">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as "all" | "discovered" | "pending")}
                      aria-label="Filtrar por estado"
                      className="appearance-none bg-white border border-slate-200 hover:border-slate-300 rounded-full pl-3.5 pr-8 py-1.5 text-xs font-extrabold text-[#18181A] cursor-pointer focus:outline-hidden"
                    >
                      <option value="all">Estado: Todos</option>
                      <option value="discovered">Verificadas</option>
                      <option value="pending">Por verificar</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* E-COMMERCE BOTANICAL SHOWCASE GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPlants.map((plant) => {
                  const isDiscovered = stats.discoveredPlantIds.includes(plant.id);

                  return (
                    <div
                      key={plant.id}
                      onClick={() => setSelectedPlant(plant)}
                      className="group bg-white rounded-[2rem] border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer"
                    >
                      <div>
                        {/* Product-Style Showcase Image */}
                        <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={plant.imageUrl}
                            alt={plant.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                            <span
                              className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-sm ${
                                isDiscovered
                                  ? "bg-emerald-500 text-white"
                                  : "bg-white/92 text-[#18181A]"
                              }`}
                            >
                              {isDiscovered ? "✓ Descubierta" : plant.category}
                            </span>

                            <span className="bg-[#18181A]/90 text-[#4ADE80] px-3 py-1 rounded-full text-[11px] font-black shadow-sm">
                              +{plant.pointsReward} pts
                            </span>
                          </div>

                          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-white">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 truncate">
                              {plant.altitudeRange || "3,250 m s.n.m. · Huancayo"}
                            </p>
                            {plant.videoUrl && (
                              <span className="shrink-0 text-[10px] font-black bg-rose-600/95 text-white px-2.5 py-0.5 rounded-full shadow-xs">
                                ▶ Video
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Card Body */}
                        <div className="p-5">
                          <h4 className="text-lg font-black font-heading text-[#18181A] group-hover:text-[#1D5B34] transition-colors leading-tight">
                            {plant.name}
                          </h4>
                          <p className="text-xs italic font-semibold text-slate-400 mt-0.5 mb-2.5">
                            {plant.scientificName}
                          </p>
                          <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-3">
                            {plant.description}
                          </p>
                          <p className="text-[11px] font-bold text-slate-500 truncate">
                            📍 {plant.locationHuancayo}
                          </p>
                        </div>
                      </div>

                      {/* E-commerce Footer CTA */}
                      <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#1D5B34]">
                          Ver ficha e historia →
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isDiscovered) {
                              setVerifyingPlant(plant);
                            } else {
                              setSelectedPlant(plant);
                            }
                          }}
                          className={`px-3.5 py-2 rounded-full text-[11px] font-black font-heading transition-transform active:scale-95 cursor-pointer ${
                            isDiscovered
                              ? "bg-[#DFF5E3] text-[#15803D]"
                              : "bg-[#18181A] hover:bg-zinc-800 text-white"
                          }`}
                        >
                          {isDiscovered ? "Verificada ✓" : "Verificar"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

          {/* ========================================================== */}
          {/* SECCIÓN 5: COMUNIDAD & TOP RANGOS (VISTA DEDICADA)         */}
          {/* ========================================================== */}
          {activeSection === "comunidad" && (
            <div className="pb-6">
              <CommunitySection variant="dashboard" />
            </div>
          )}

          {/* ========================================================== */}
          {/* SECCIÓN 6: JUEGA Y APRENDE · MINIJUEGOS (VISTA DEDICADA)   */}
          {/* ========================================================== */}
          {activeSection === "jardin" && (
            <div className="pb-6">
              <CollectibleGarden onGoToMap={() => setActiveSection("mapa")} />
            </div>
          )}

          {activeSection === "juega" && (
            <div className="pb-6">
              <GamesSection variant="dashboard" />
            </div>
          )}

          {activeSection === "admin" && isAdmin && (
            <div className="animate-in fade-in duration-300">
              <AdminPanel />
            </div>
          )}

        </main>

        {/* BOTTOM FULL-WIDTH LIME GREEN STATUS BAR (Idéntico a la imagen de referencia) */}
        <footer className="w-full bg-gradient-to-r from-[#D9F99D] via-[#A3E635] to-[#86EFAC] px-6 sm:px-10 py-3.5 flex flex-wrap items-center justify-between gap-2 text-[#1B4332]">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
            <span className="font-mono text-base leading-none">;-)</span>
            <span>
              Esta comunidad genera un impacto positivo directo en los ecosistemas andinos de Huancayo.
            </span>
          </div>
          <button
            onClick={() => setActiveSection("mapa")}
            className="text-xs font-black underline hover:text-black cursor-pointer"
          >
            Ir al Mapa & Misiones →
          </button>
        </footer>

      </div>

      {/* ============================================================ */}
      {/* MODALS: PLANT SHEET & MULTIMODAL VERIFICATION (z-99999)      */}
      {/* ============================================================ */}

      {/* 1. Modal de Ficha Botánica (Estilo E-commerce Detallado) */}
      {selectedPlant && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-white rounded-[2.2rem] max-w-3xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl relative my-auto">
            <button
              onClick={() => setSelectedPlant(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Left Column: Product Showcase Image & Key Specs */}
              <div className="md:col-span-5 flex flex-col gap-3">
                <div className="relative h-60 sm:h-68 w-full rounded-3xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedPlant.imageUrl}
                    alt={selectedPlant.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 text-[10px] font-black uppercase tracking-wider text-emerald-900 bg-[#DFF5E3]/95 px-3 py-1 rounded-full shadow-xs">
                    {selectedPlant.category}
                  </span>
                </div>

                <div className="bg-[#F8FAF8] border border-slate-200/80 rounded-2xl p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-500">Altitud:</span>
                    <span className="font-black text-[#18181A]">
                      {selectedPlant.altitudeRange || "3,250 m s.n.m."}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-slate-500 shrink-0">Hábitat:</span>
                    <span className="font-bold text-slate-700 text-right">
                      {selectedPlant.locationHuancayo}
                    </span>
                  </div>
                </div>

                {(selectedPlant as CatalogPlantItem).discoveredBy && (
                  <div className="px-3.5 py-2.5 rounded-2xl bg-[#F8F2DC]/80 border border-amber-300/80 text-xs font-black text-[#78350F]">
                    🏅 Descubierto por: {(selectedPlant as CatalogPlantItem).discoveredBy} ·{" "}
                    {(selectedPlant as CatalogPlantItem).discoveredByInstitution || "Comunidad BioWanka"}
                  </div>
                )}
              </div>

              {/* Right Column: Botanical Story, Impact in Huancayo & Care */}
              <div className="md:col-span-7 flex flex-col gap-3.5">
                <div>
                  <h3 className="text-2xl font-black font-heading text-[#18181A] leading-tight">
                    {selectedPlant.name}
                  </h3>
                  <p className="text-sm italic font-semibold text-emerald-700 mt-0.5">
                    Nombre científico: {selectedPlant.scientificName}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2">
                    {selectedPlant.description}
                  </p>
                </div>

                <div className="bg-[#E7F4E4]/70 border border-emerald-200 rounded-2xl p-3.5">
                  <p className="text-[11px] font-black uppercase tracking-wider text-[#1D5B34] mb-1">
                    🌿 Impacto en nuestra ciudad de Huancayo
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {selectedPlant.huancayoImpact ||
                      "Contribuye a la biodiversidad urbana, captura de carbono y refugio de polinizadores nativos del Valle del Mantaro."}
                  </p>
                </div>

                <div className="bg-[#F8F2DC]/70 border border-amber-200 rounded-2xl p-3.5">
                  <p className="text-[11px] font-black uppercase tracking-wider text-[#92400E] mb-1">
                    📜 Historia y Cultura Andina
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {selectedPlant.history ||
                      "Especie valorada por generaciones en el Valle del Mantaro por su rol ecológico, medicinal y cultural."}
                  </p>
                </div>

                {selectedPlant.careTips && (
                  <div className="bg-[#F4F6F9] border border-slate-200/80 rounded-2xl p-3.5">
                    <p className="text-[11px] font-black uppercase tracking-wider text-[#18181A] mb-1">
                      💧 Cuidados recomendados
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {selectedPlant.careTips}
                    </p>
                  </div>
                )}

                {selectedPlant.videoUrl && (
                  <div className="bg-slate-950 rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                    <div className="px-3.5 py-2 flex items-center justify-between text-[11px] font-black text-white bg-[#18181A]">
                      <span>🎬 Video Documental · {selectedPlant.name}</span>
                    </div>
                    <div className="aspect-video w-full">
                      <iframe
                        src={selectedPlant.videoUrl}
                        title={`Video sobre ${selectedPlant.name}`}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap justify-between items-center gap-3 pt-3 border-t border-slate-100 mt-1">
                  <span className="text-xs font-black text-[#16A34A]">
                    +{selectedPlant.pointsReward} EcoPuntos por avistamiento
                  </span>

                  <div className="flex gap-2">
                    {!stats.discoveredPlantIds.includes(selectedPlant.id) && (
                      <button
                        onClick={() => {
                          setVerifyingPlant(selectedPlant);
                          setSelectedPlant(null);
                        }}
                        className="bg-[#18181A] hover:bg-zinc-800 text-white px-5 py-2.5 rounded-full text-xs font-black font-heading shadow-xs active:scale-95 transition-transform cursor-pointer"
                      >
                        Verificar Avistamiento
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedPlant(null)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2.5 rounded-full text-xs font-black font-heading active:scale-95 cursor-pointer"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Modal de Verificación para Planta del Catálogo */}
      {verifyingPlant && (
        <VerificationModal
          isOpen={Boolean(verifyingPlant)}
          onClose={() => setVerifyingPlant(null)}
          objective={{
            id: `plant-cat-${verifyingPlant.id}`,
            title: `Avistamiento de ${verifyingPlant.name}`,
            description: verifyingPlant.description,
            points: verifyingPlant.pointsReward || 25,
            expectedCode: "BIOWANKA",
            plantId: verifyingPlant.id,
            question: {
              q: `¿Cuál es el rol ecológico de ${verifyingPlant.name} en el Valle del Mantaro?`,
              options: [
                "Especie nativa adaptada a los ecosistemas andinos de Junín",
                "Alga marina de aguas profundas",
                "Árbol exclusivo de la selva amazónica baja",
              ],
              correct: 0,
            },
          }}
          onSuccess={(method) => {
            verifyAndCompleteObjective(
              `plant-cat-${verifyingPlant.id}`,
              verifyingPlant.name,
              verifyingPlant.pointsReward || 25,
              method,
              verifyingPlant.id
            );
          }}
        />
      )}

      {/* 3. Modal de Verificación para la Misión Principal (Cantuta Promo Card) */}
      {showMissionVerification && (
        <VerificationModal
          isOpen={showMissionVerification}
          onClose={() => setShowMissionVerification(false)}
          objective={{
            id: CURRENT_MISSION.id,
            title: CURRENT_MISSION.title,
            description: CURRENT_MISSION.description,
            points: CURRENT_MISSION.points,
            expectedCode: "BIOWANKA",
            plantId: "cantuta",
            question: {
              q: "¿En qué lugar de Huancayo es común observar la flor de la Cantuta?",
              options: [
                "En el Cerrito de la Libertad y Parque de la Identidad Wanka",
                "En medio de las aguas del río Mantaro",
                "En dunas desérticas costeras",
              ],
              correct: 0,
            },
          }}
          onSuccess={(method) => {
            verifyAndCompleteObjective(
              CURRENT_MISSION.id,
              CURRENT_MISSION.title,
              CURRENT_MISSION.points,
              method,
              "cantuta"
            );
          }}
        />
      )}

      {/* ============================================================ */}
      {/* TUTORIAL INTERACTIVO GUIADO (ONBOARDING TOUR + GUÍA DEMO)    */}
      {/* ============================================================ */}
      <OnboardingTour
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />

    </div>
  );
}
