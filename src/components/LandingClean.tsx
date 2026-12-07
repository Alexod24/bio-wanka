"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Sprout, 
  ArrowRight, 
  QrCode,
  Compass,
  Award,
  Menu,
  X,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Globe,
  Leaf,
  ShieldCheck,
  MapPin,
  Play,
  Pause,
  Gamepad2,
  Sparkles
} from "lucide-react";
import { useGame } from "@/context/GameContext";
import { CommunitySection } from "@/components/CommunitySection";
import { GamesSection } from "@/components/GamesSection";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { RevealSection } from "@/components/ui/RevealSection";

interface FeatureCard {
  id: string;
  category: "valle" | "especies" | "comunidad";
  tag: string;
  title: string;
  subtitle: string;
  scientificName: string;
  points: string;
  image: string;
  linkText: string;
  href: string;
}

const FEATURE_CARDS: FeatureCard[] = [
  {
    id: "quinual-ancestral",
    category: "especies",
    tag: "Árbol Sagrado",
    title: "El Bosque de Quinuales",
    scientificName: "Polylepis racemosa",
    points: "+35 pts",
    subtitle: "El árbol milenario que cosecha el agua de las nubes y regula los manantiales en las alturas del Huaytapallana.",
    image: "/assets/quinual.jpg",
    linkText: "Explorar en el mapa",
    href: "/explora",
  },
  {
    id: "cantuta-sagrada",
    category: "especies",
    tag: "Flor Imperial",
    title: "La Flor de la Cantuta",
    scientificName: "Cantua buxifolia",
    points: "+20 pts",
    subtitle: "Emblema del antiguo Perú y medicina ancestral. Identifica sus ejemplares floreciendo en el Cerrito de la Libertad.",
    image: "/assets/cantuta.jpg",
    linkText: "Iniciar misión botánica",
    href: "/explora",
  },
  {
    id: "quishuar-protector",
    category: "valle",
    tag: "Barrera Biológica",
    title: "Quishuar de los Andes",
    scientificName: "Buddleja coriacea",
    points: "+30 pts",
    subtitle: "Guardián de suelos contra la erosión andina, madera noble y refugio de colibríes en el Parque de la Identidad.",
    image: "/assets/quishuar.jpg",
    linkText: "Ver geolocalización",
    href: "/explora",
  },
  {
    id: "muna-andina",
    category: "especies",
    tag: "Aromática & Salud",
    title: "El Secreto de la Muña",
    scientificName: "Minthostachys mollis",
    points: "+15 pts",
    subtitle: "Planta silvestre con aceites esenciales únicos para aliviar el mal de altura y proteger los cultivos del Mantaro.",
    image: "/assets/muna.jpg",
    linkText: "Ver ficha botánica",
    href: "/explora",
  },
  {
    id: "colli-andino",
    category: "valle",
    tag: "Ecosistema Altoandino",
    title: "El Colli Protector",
    scientificName: "Buddleja incana",
    points: "+25 pts",
    subtitle: "Árbol resistente a las heladas y vientos de quebrada, fundamental para la reforestación ribereña del río Shullcas.",
    image: "/assets/colli.jpg",
    linkText: "Descubrir hábitat",
    href: "/explora",
  },
  {
    id: "ciencia-ciudadana",
    category: "comunidad",
    tag: "Ciencia Ciudadana",
    title: "Guardianes de Huancayo",
    scientificName: "Red Escolar Wanka",
    points: "+50 pts",
    subtitle: "Únete a estudiantes y docentes registrando avistamientos de flora nativa con coordenadas satelitales y validación QR.",
    image: "/assets/reto-flora.jpg",
    linkText: "Sumarme a la red",
    href: "/explora",
  },
];

interface SpotlightGuardian {
  name: string;
  handle: string;
  role: string;
  bio: string;
  avatar: string;
  badgeColor: string;
  statsA: string;
  statsB: string;
  statsC: string;
}

const SPOTLIGHT_GUARDIANS: SpotlightGuardian[] = [
  {
    name: "Mateo Quispe",
    handle: "@mateo.huancayo",
    role: "Maestro Guardián",
    bio: "Lidera jornadas de reforestación de Quinuales en las quebradas del río Shullcas y valida placas QR escolares.",
    avatar: "/assets/avatar-mateo.jpg",
    badgeColor: "bg-emerald-500/20 text-emerald-300",
    statsA: "18 Plantas",
    statsB: "240 PTS",
    statsC: "Top #1",
  },
  {
    name: "Valeria Mendoza",
    handle: "@valeria.mantaro",
    role: "Guía Botánica",
    bio: "Apasionada por la fotografía de Cantutas y polinizadores andinos en el Cerrito de la Libertad y Torre Torre.",
    avatar: "/assets/member-valeria.svg",
    badgeColor: "bg-purple-500/20 text-purple-300",
    statsA: "14 Plantas",
    statsB: "195 PTS",
    statsC: "Top #2",
  },
  {
    name: "Carlos Huamán",
    handle: "@carlos.santisabel",
    role: "Explorador Escolar",
    bio: "Estudiante del Colegio Santa Isabel mapeando árboles protectores de ribera y flora medicinal en el Valle del Mantaro.",
    avatar: "/assets/member-carlos.svg",
    badgeColor: "bg-amber-500/20 text-amber-300",
    statsA: "11 Plantas",
    statsB: "160 PTS",
    statsC: "Top #3",
  },
  {
    name: "Luciana Rojas",
    handle: "@luciana.andes",
    role: "Científica Ciudadana",
    bio: "Documenta la biodiversidad de Muña y Quishuar con registros satelitales verificados para escuelas de Junín.",
    avatar: "/assets/member-luciana.svg",
    badgeColor: "bg-sky-500/20 text-sky-300",
    statsA: "9 Plantas",
    statsB: "130 PTS",
    statsC: "Top #4",
  },
];

const COLLAGE_GALLERY = [
  { src: "/assets/quinual.jpg", label: "Quinual" },
  { src: "/assets/cantuta.jpg", label: "Cantuta" },
  { src: "/assets/quishuar.jpg", label: "Quishuar" },
  { src: "/assets/muna.jpg", label: "Muña" },
  { src: "/assets/colli.jpg", label: "Colli" },
  { src: "/assets/reto-flora.jpg", label: "Red Wanka" },
  { src: "/assets/cantuta-mission.jpg", label: "Misión" },
  { src: "/assets/eco-island-3d.jpg", label: "Isla 3D" },
  { src: "/assets/floating-forest.jpg", label: "Bosque" },
  { src: "/assets/avatar-mateo.jpg", label: "Guardián" },
  { src: "/assets/quinual.jpg", label: "Huaytapallana" },
  { src: "/assets/cantuta.jpg", label: "Cerrito" },
];

export const LandingClean: React.FC = () => {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [activeTab, setActiveTab] = useState<"all" | "especies" | "valle" | "comunidad">("all");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState<string>("inicio");
  const [landingView, setLandingView] = useState<"home" | "comunidad" | "juega">("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [spotlightOffset, setSpotlightOffset] = useState(0);
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [selectedGameIdx, setSelectedGameIdx] = useState(0);
  const [speciesIdx, setSpeciesIdx] = useState(0);
  const [videoOpen, setVideoOpen] = useState(false);

  const LANDING_GAMES_SHOWCASE = [
    {
      badge: "Simulador 2D · Físicas",
      titleStart: "Taller de Siembra ",
      italicWord: "Quinual 2D",
      desc: "Excava un hoyo de 35 cm en tierra andina, vierte compost, trasplanta un Quinual y protégelo con ichu contra las heladas.",
      pts: "+35 pts",
      controls: "Mouse / Táctil",
      image: "/assets/game-2d-vector.jpg",
      accent: "text-emerald-400",
      glow: "from-emerald-500/20 via-transparent to-transparent",
    },
    {
      badge: "Arcade 2D · 60 FPS",
      titleStart: "Atrapa la ",
      italicWord: "Lluvia Andina",
      desc: "Muévete por el Valle del Mantaro recogiendo gotas de agua, semillas nativas y sol mientras esquivas la helada y la basura.",
      pts: "+30 pts",
      controls: "Teclado A-D / Táctil",
      image: "/assets/quinual.jpg",
      accent: "text-purple-400",
      glow: "from-purple-500/20 via-transparent to-transparent",
    },
    {
      badge: "Defensa & Quests",
      titleStart: "Defensor de ",
      italicWord: "la Cantuta",
      desc: "Protege la flor nacional en tiempo real neutralizando plagas y granizo durante 25 segundos, o resuelve Quests por clics.",
      pts: "+25 pts",
      controls: "Reflejos + Quests",
      image: "/assets/cantuta.jpg",
      accent: "text-amber-400",
      glow: "from-amber-500/20 via-transparent to-transparent",
    },
  ];
  const [pitchPlaying, setPitchPlaying] = useState(true);
  const [pitchScene, setPitchScene] = useState(0);
  const [mounted, setMounted] = useState(false);

  const PITCH_REEL_SCENES = [
    {
      title: "01 · El Desafío en el Valle del Mantaro",
      subtitle: "Nuestros bosques de Quinual, Cantuta y Quishuar necesitan monitoreo escolar y ciudadano constante.",
      image: "/assets/quinual.jpg",
      badge: "Huancayo · 3,250 m s.n.m.",
    },
    {
      title: "02 · Mapa Satelital & Modo Offline-First",
      subtitle: "Registra especies con GPS en vivo incluso sin señal en Torre Torre gracias a nuestra PWA e IndexedDB.",
      image: "/assets/cantuta.jpg",
      badge: "GPS + IndexedDB Sync",
    },
    {
      title: "03 · Validación Multimodal & Juegos 2D",
      subtitle: "Escanea placas QR, toma evidencia real con tu cámara y entrena en nuestros simuladores 2D antes de salir al campo.",
      image: "/assets/game-2d-preview.jpg",
      badge: "Motor 2D · Bio Score",
    },
  ];

  useEffect(() => {
    if (!videoOpen || !pitchPlaying) return;
    const timer = setInterval(() => {
      setPitchScene((prev) => (prev + 1) % PITCH_REEL_SCENES.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [videoOpen, pitchPlaying, PITCH_REEL_SCENES.length]);

  const FEATURED_CASES = [
    {
      eyebrow: "ODS 15 · VIDA DE ECOSISTEMAS TERRESTRES",
      titleStart: "Protegemos los bosques",
      titleEnd: "nativos para ",
      italicWord: "florecer.",
      desc: "Alineados al ODS 15 de la ONU, frenamos la pérdida de biodiversidad en el Valle del Mantaro mapeando y conservando especies clave como el Quinual, la Cantuta y el Quishuar.",
      cta: "Ver especies en el mapa",
    },
    {
      eyebrow: "ODS 13 · ACCIÓN POR EL CLIMA",
      titleStart: "Cosecha de agua",
      titleEnd: "y resiliencia ",
      italicWord: "andina.",
      desc: "Nuestros bosques altoandinos regulan el ciclo hídrico frente al cambio climático. Con modo offline-first y GPS, registramos zonas críticas incluso sin señal en Torre Torre.",
      cta: "Explorar monitoreo GPS",
    },
    {
      eyebrow: "ODS 4 · EDUCACIÓN AMBIENTAL DE CALIDAD",
      titleStart: "Ciencia ciudadana",
      titleEnd: "que enseña a ",
      italicWord: "cuidar.",
      desc: "Cumplimos la meta 4.7 de desarrollo sostenible formando a estudiantes y familias de Huancayo con simuladores 2D, trivias botánicas y misiones verificables.",
      cta: "Probar juegos educativos",
    },
  ];

  const { isAuthenticated, stats } = useGame();

  const isDark = theme === "dark";

  // Persist user's theme preference & mark client mounted to prevent SSR hydration mismatch
  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("biowanka_landing_theme");
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
    }
  }, []);

  const toggleTheme = () => {
    const next = isDark ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("biowanka_landing_theme", next);
  };

  // Detect scroll for navbar floating transition and active section spy
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);

      if (landingView === "comunidad") {
        setActiveNav("comunidad-guardianes");
        return;
      }
      if (landingView === "juega") {
        setActiveNav("seccion-juega");
        return;
      }

      const sections = [
        "resultados",
        "comunidad-guardianes",
        "seccion-juega",
        "especies",
        "aprende",
      ];
      let found = "inicio";
      for (const secId of sections) {
        const el = document.getElementById(secId);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 180) {
            found = secId;
            break;
          }
        }
      }
      setActiveNav(found);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [landingView]);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setActiveNav(id);

    if (landingView !== "home") {
      setLandingView("home");
      setTimeout(() => {
        if (id === "inicio") {
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        const element = document.getElementById(id);
        if (element) {
          const yOffset = -84;
          const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
          window.scrollTo({ top: y, behavior: "smooth" });
        }
      }, 60);
      return;
    }

    if (id === "inicio") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -84;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const filteredCards = FEATURE_CARDS.filter(
    (card) => activeTab === "all" || card.category === activeTab
  );

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setSubscribed(true);
      setNewsletterEmail("");
    }
  };

  // Visible 3 spotlight cards in carousel
  const visibleSpotlight = [0, 1, 2].map(
    (offset) => SPOTLIGHT_GUARDIANS[(spotlightOffset + offset) % SPOTLIGHT_GUARDIANS.length]
  );

  return (
    <div
      className={`min-h-screen flex flex-col font-sans antialiased ${
        isDark
          ? "bg-[#09090B] text-white selection:bg-emerald-400 selection:text-[#09090B]"
          : "bg-white text-[#18181A] selection:bg-[#1E4D2B] selection:text-white"
      }`}
    >
      
      {/* ============================================================ */}
      {/* 1. TOP EDITORIAL NAVBAR CON TOGGLE OSCURO / CLARO            */}
      {/* ============================================================ */}
      <header
        className={`w-full sticky top-0 z-50 transition-all duration-300 ${
          isDark
            ? isScrolled
              ? "py-3 px-4 sm:px-8 bg-[#09090B]/85 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
              : "py-5 px-5 sm:px-10 lg:px-16 bg-[#09090B]/70 backdrop-blur-md border-b border-white/5"
            : isScrolled
            ? "py-3 px-4 sm:px-8 bg-white/85 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border-b border-slate-200/70"
            : "py-5 px-5 sm:px-10 lg:px-16 bg-white/95 backdrop-blur-md border-b border-slate-100/80"
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          
          {/* Left: Wordmark mixing clean sans + italic editorial serif ("artfolio" style) */}
          <a
            href="#inicio"
            onClick={(e) => scrollToSection(e, "inicio")}
            className="flex items-center gap-2.5 group cursor-pointer shrink-0"
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${
                isDark ? "bg-white/10 border border-white/15" : "bg-[#18181A]"
              }`}
            >
              <Sprout className={`w-4 h-4 ${isDark ? "text-emerald-400" : "text-[#F4EFE0]"}`} />
            </div>
            <span className="text-xl sm:text-2xl tracking-tight font-bold">
              Bio
              <span className="font-editorial italic font-normal text-2xl sm:text-[1.65rem] text-emerald-500">
                wanka
              </span>
            </span>
          </a>

          {/* Center: Floating Glassmorphic Pill Navigation */}
          <nav
            className={`hidden md:flex items-center gap-1 p-1.5 rounded-full border transition-colors ${
              isDark
                ? "bg-white/[0.04] border-white/10 backdrop-blur-md"
                : "bg-slate-100/80 border-slate-200/60"
            }`}
          >
            {[
              { id: "inicio", label: "Inicio" },
              { id: "aprende", label: "Aprende" },
              { id: "especies", label: "Especies" },
              { id: "seccion-juega", label: "Juega" },
              { id: "comunidad-guardianes", label: "Comunidad" },
              { id: "resultados", label: "Impacto" },
            ].map((item) => {
              const active = activeNav === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => scrollToSection(e, item.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 cursor-pointer ${
                    active
                      ? isDark
                        ? "bg-white text-[#09090B] shadow-xs"
                        : "bg-[#18181A] text-white shadow-xs"
                      : isDark
                      ? "text-zinc-400 hover:text-white hover:bg-white/5"
                      : "text-slate-500 hover:text-[#18181A] hover:bg-white/60"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <Link
              href="/explora"
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
                isDark
                  ? "text-emerald-300 hover:bg-emerald-500/15"
                  : "text-[#1D5B34] hover:bg-[#DFF5E3]/70"
              }`}
            >
              Dashboard
            </Link>
          </nav>

          {/* Right: Theme Switcher (Dark/Light) + Auth CTAs + Mobile Hamburger */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            
            {/* Magic UI Animated Theme Toggler */}
            <AnimatedThemeToggler
              theme={theme}
              onThemeChange={(next) => {
                setTheme(next);
                localStorage.setItem("biowanka_landing_theme", next);
              }}
              variant="circle"
              duration={550}
              aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              title={isDark ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
              className={`h-9 w-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                isDark
                  ? "bg-white/[0.06] hover:bg-white/15 border-white/15 text-amber-300"
                  : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-[#18181A]"
              }`}
            />

            {mounted && isAuthenticated ? (
              <Link
                href="/explora"
                className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full text-xs font-bold tracking-tight transition-all active:scale-95 ${
                  isDark
                    ? "bg-white text-[#09090B] hover:bg-zinc-200"
                    : "bg-[#18181A] text-white hover:bg-zinc-800"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Dashboard ({stats.points} pts)</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`hidden sm:inline-block text-xs font-semibold px-3 py-2 transition-colors ${
                    isDark ? "text-zinc-300 hover:text-white" : "text-slate-600 hover:text-[#18181A]"
                  }`}
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/explora"
                  className={`inline-flex items-center justify-center px-4 sm:px-5 py-2 rounded-full text-xs font-bold tracking-tight transition-all active:scale-95 ${
                    isDark
                      ? "bg-white text-[#09090B] hover:bg-zinc-200"
                      : "bg-[#18181A] text-white hover:bg-zinc-800"
                  }`}
                >
                  Comenzar
                </Link>
              </>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Abrir menú de navegación"
              className={`md:hidden w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isDark ? "bg-white/10 text-white hover:bg-white/20" : "bg-slate-100 text-[#18181A] hover:bg-slate-200"
              }`}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>

        </div>

        {/* Mobile Sliding Drawer Menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            mobileMenuOpen ? "max-h-96 opacity-100 pt-4 pb-2" : "max-h-0 opacity-0"
          }`}
        >
          <div
            className={`flex flex-col gap-1.5 p-3 rounded-3xl border ${
              isDark ? "bg-[#121215] border-white/10" : "bg-slate-50 border-slate-200/80"
            }`}
          >
            {[
              { id: "inicio", label: "Inicio" },
              { id: "aprende", label: "Aprende · Metodología" },
              { id: "especies", label: "Especies Nativas" },
              { id: "seccion-juega", label: "Juega · Minijuegos" },
              { id: "comunidad-guardianes", label: "Comunidad & Top Rangos" },
              { id: "resultados", label: "Impacto · ODS 15" },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => scrollToSection(e, item.id)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-colors ${
                  activeNav === item.id
                    ? isDark
                      ? "bg-white text-[#09090B]"
                      : "bg-[#18181A] text-white"
                    : isDark
                    ? "text-zinc-400 hover:bg-white/5 hover:text-white"
                    : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                {item.label}
              </a>
            ))}
            <div className={`h-[1px] my-1 ${isDark ? "bg-white/10" : "bg-slate-200"}`} />
            <div className="flex items-center gap-2 pt-1">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex-1 text-center py-2.5 rounded-full border text-xs font-bold ${
                  isDark ? "border-white/20 text-white" : "border-slate-300 text-[#18181A]"
                }`}
              >
                Iniciar sesión
              </Link>
              <Link
                href="/explora"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full bg-emerald-500 text-[#09090B] text-xs font-extrabold"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* NON-LINEAR VIEWS: COMUNIDAD OR JUEGA                         */}
      {/* ============================================================ */}
      {landingView === "comunidad" ? (
        <main className="flex-1 flex flex-col bg-[#FAFAFA] text-[#18181A] animate-in fade-in duration-300">
          <div className="max-w-6xl mx-auto w-full px-4 sm:px-8 pt-6">
            <button
              onClick={() => {
                setLandingView("home");
                setActiveNav("inicio");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-600 hover:text-[#18181A] bg-white px-4 py-2 rounded-full border border-slate-200 shadow-2xs transition-colors cursor-pointer"
            >
              <span>← Volver a la portada principal</span>
            </button>
          </div>
          <CommunitySection variant="landing" />
        </main>
      ) : landingView === "juega" ? (
        <main className="flex-1 flex flex-col bg-[#FAFAFA] text-[#18181A] animate-in fade-in duration-300">
          <div className="max-w-6xl mx-auto w-full px-4 sm:px-8 pt-6">
            <button
              onClick={() => {
                setLandingView("home");
                setActiveNav("inicio");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-600 hover:text-[#18181A] bg-white px-4 py-2 rounded-full border border-slate-200 shadow-2xs transition-colors cursor-pointer"
            >
              <span>← Volver a la portada principal</span>
            </button>
          </div>
          <GamesSection variant="landing" />
        </main>
      ) : (
        <>
          {/* ============================================================ */}
          {/* 2. HERO SECTION ("Built for the thinkers" / FLORA MANTARO)   */}
          {/* ============================================================ */}
          <section
            className={`relative w-full overflow-hidden flex flex-col justify-between ${
              isDark
                ? "min-h-[84vh] bg-[#09090B] text-white"
                : "min-h-[80vh] bg-white text-[#18181A]"
            }`}
          >
            {/* Background Artwork Layer (Identical structure in Dark & Light modes) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={isDark ? "/assets/hero-mantaro-flora.jpg" : "/assets/hero-mantaro-flora-light.jpg"}
              alt="Flora nativa del Valle del Mantaro"
              className="absolute inset-0 w-full h-full object-cover object-bottom pointer-events-none select-none opacity-95 animate-bio-zoom-slow"
            />
            {isDark ? (
              <>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09090B] via-[#09090B]/35 to-[#09090B]/85" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#09090B] to-transparent" />
              </>
            ) : (
              <>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white via-white/40 to-white/75" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
              </>
            )}

            {/* Center Editorial Headline + Glowing Pill */}
            <div className="relative z-10 max-w-4xl mx-auto px-4 pt-16 sm:pt-24 pb-8 text-center flex flex-col items-center my-auto">
              <h1
                className={`text-4xl sm:text-6xl md:text-[4.25rem] font-semibold tracking-tight leading-[1.08] mb-4 animate-bio-fade-up ${
                  isDark ? "text-white" : "text-[#18181A]"
                }`}
              >
                Resc
                <span className="font-editorial italic font-normal">a</span>
                tando el
              </h1>

              {/* Glowing Pill Container ("thinkers" style) */}
              <div
                style={{ animationDelay: "120ms" }}
                className={`inline-flex items-center justify-center rounded-full px-5 sm:px-12 py-2 sm:py-3 border backdrop-blur-md transition-all max-w-full animate-bio-fade-up animate-bio-float-slow ${
                  isDark
                    ? "border-white/25 bg-white/[0.04] shadow-[0_0_50px_rgba(255,255,255,0.12),inset_0_-1px_12px_rgba(255,255,255,0.18)]"
                    : "border-[#1D5B34]/25 bg-white/80 shadow-[0_12px_40px_rgba(29,91,52,0.12)]"
                }`}
              >
                <span
                  className={`font-editorial text-[1.95rem] sm:text-6xl md:text-[4.25rem] leading-none tracking-tight ${
                    isDark ? "text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.35)]" : "text-[#1D5B34]"
                  }`}
                >
                  Valle del <span className="italic">Mantaro</span>
                </span>
              </div>

              <p
                style={{ animationDelay: "220ms" }}
                className={`text-xs sm:text-sm max-w-md mt-5 leading-relaxed animate-bio-fade-up ${
                  isDark ? "text-zinc-300/90" : "text-slate-600"
                }`}
              >
                Ciencia ciudadana, mapa satelital y juegos 2D para proteger la flora nativa de Huancayo.
              </p>
            </div>

            {/* Bottom Luminous Frosted CTA Pill over the Meadow */}
            <div
              style={{ animationDelay: "320ms" }}
              className="relative z-10 w-full max-w-6xl mx-auto px-5 pb-12 pt-16 sm:pt-24 flex flex-col items-center animate-bio-fade-up"
            >
              <div className="relative group mb-3">
                {/* Soft Iridescent / Emerald Aura behind button */}
                <div className="pointer-events-none absolute -inset-2 rounded-full bg-gradient-to-r from-emerald-400/40 via-sky-300/40 to-purple-400/40 blur-xl opacity-80 group-hover:opacity-100 transition-opacity animate-bio-pulse-glow" />
                <Link
                  href="/explora"
                  className={`relative inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full text-xs sm:text-sm font-bold tracking-tight backdrop-blur-xl transition-all group-hover:scale-[1.03] active:scale-95 shadow-2xl ${
                    isDark
                      ? "bg-white/85 hover:bg-white text-[#09090B] border border-white"
                      : "bg-[#18181A] hover:bg-zinc-800 text-white border border-[#18181A]"
                  }`}
                >
                  <span>Explorar la flora ahora</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>

              <span
                className={`text-[11px] font-semibold px-3.5 py-1 rounded-full backdrop-blur-xs ${
                  isDark
                    ? "text-zinc-200 bg-black/30"
                    : "text-[#18181A] bg-white/75 border border-white/60 shadow-2xs"
                }`}
              >
                Cada especie registrada protege un ecosistema vivo en Huancayo
              </span>
            </div>
          </section>

          {/* ============================================================ */}
          {/* 2. METODOLOGÍA BIOWANKA (Justo debajo del Hero: Solución)    */}
          {/* ============================================================ */}
          <section
            id="aprende"
            className={`w-full py-16 sm:py-20 px-4 sm:px-8 border-y ${
              isDark ? "bg-[#0D0D10] border-white/10" : "bg-[#FAFAFA] border-slate-100"
            }`}
          >
            <RevealSection className="max-w-6xl mx-auto">
              <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-14">
                <span
                  className={`text-[11px] font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full ${
                    isDark
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20"
                      : "bg-[#DFF5E3] text-[#1D5B34]"
                  }`}
                >
                  La Solución BioWanka
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-4 mb-3">
                  Ciencia ciudadana en{" "}
                  <span className="font-editorial italic font-normal text-emerald-500">
                    tres pasos
                  </span>{" "}
                  reales
                </h2>
                <p className={`text-sm sm:text-base ${isDark ? "text-zinc-400" : "text-slate-500"}`}>
                  Todas las estadísticas inician en cero. Cada punto e insignia representa un hallazgo botánico verificado en Huancayo.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    step: "Paso 01 · Geolocalización",
                    title: "Explora el Mapa Satelital",
                    desc: "Ubica ejemplares reales de Quinual, Cantuta, Quishuar, Colli y Muña en el Cerrito de la Libertad y Parque de la Identidad.",
                    icon: Compass,
                    lightBg: "bg-[#DFF5E3] text-[#18181A]",
                    darkBg: "bg-white/[0.03] border border-white/10 text-white",
                    accent: "text-emerald-500",
                  },
                  {
                    step: "Paso 02 · Verificación en Campo",
                    title: "Valida tu Avistamiento",
                    desc: "Escanea el código QR de la placa botánica, ingresa el código oficial BIOWANKA, sube una foto o responde la trivia en sitio.",
                    icon: QrCode,
                    lightBg: "bg-[#EDE8F8] text-[#18181A]",
                    darkBg: "bg-white/[0.03] border border-white/10 text-white",
                    accent: "text-purple-400",
                  },
                  {
                    step: "Paso 03 · Impacto & Mérito",
                    title: "Desbloquea Insignias",
                    desc: "Acumula puntos de conservación, juega nuestros simuladores 2D y sube de rango desde Explorador Novato hasta Maestro Guardián.",
                    icon: Award,
                    lightBg: "bg-[#F8F2DC] text-[#18181A]",
                    darkBg: "bg-white/[0.03] border border-white/10 text-white",
                    accent: "text-amber-400",
                  },
                ].map((card, i) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={i}
                      className={`rounded-[2rem] p-7 flex flex-col justify-between min-h-[250px] transition-transform hover:-translate-y-1 ${
                        isDark ? card.darkBg : card.lightBg
                      }`}
                    >
                      <div>
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${
                            isDark ? "bg-white/10" : "bg-white shadow-xs"
                          }`}
                        >
                          <Icon className={`w-6 h-6 ${card.accent}`} />
                        </div>
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${card.accent}`}>
                          {card.step}
                        </span>
                        <h3 className="text-xl font-bold mt-1 mb-2.5">{card.title}</h3>
                        <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? "text-zinc-400" : "text-slate-700"}`}>
                          {card.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </RevealSection>
          </section>

          {/* ============================================================ */}
          {/* 3. CARRUSEL INMERSIVO DE ESPECIES NATIVAS (Reference Style)  */}
          {/* ============================================================ */}
          <section
            id="especies"
            className="w-full relative overflow-hidden min-h-[560px] sm:min-h-[620px] flex flex-col justify-between bg-[#09090B] text-white"
          >
            {/* Full-Bleed Active Species Background (Desaturated + Blur for Text Contrast) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={FEATURE_CARDS[speciesIdx].image}
              alt={FEATURE_CARDS[speciesIdx].title}
              className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 scale-110 blur-md brightness-[0.48] saturate-[0.65]"
            />
            {/* Cinematic Dark Gradient Overlay */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/45" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/55" />

            <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-10 py-14 sm:py-16 flex-1 flex flex-col justify-between">
              
              {/* Top Section Eyebrow */}
              <div className="flex items-center justify-between mb-6">
                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-300">
                  Biodiversidad del Mantaro · Especies Nativas
                </span>
                <span className="hidden sm:inline-block text-xs font-bold text-white/70">
                  Haz clic en una tarjeta para explorar
                </span>
              </div>

              {/* Main 12-Col Split: Left Active Species Info | Right Vertical Cards Carousel */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto">
                
                {/* Left Column: Active Species Showcase */}
                <div className="lg:col-span-5 flex flex-col items-start">
                  <div className="w-8 h-[2px] bg-white/80 mb-3" />
                  <span className="text-xs sm:text-sm font-medium text-zinc-200 tracking-wide mb-1">
                    {FEATURE_CARDS[speciesIdx].tag} · {FEATURE_CARDS[speciesIdx].scientificName}
                  </span>

                  <h2 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-black font-heading uppercase tracking-tight leading-[0.98] text-white mb-4">
                    {FEATURE_CARDS[speciesIdx].title}
                  </h2>

                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed max-w-md mb-7">
                    {FEATURE_CARDS[speciesIdx].subtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-3.5">
                    <span className="px-4 py-2.5 rounded-full bg-amber-400 text-[#09090B] flex items-center justify-center text-xs font-black whitespace-nowrap shadow-lg shrink-0">
                      ★ {FEATURE_CARDS[speciesIdx].points}
                    </span>
                    <Link
                      href="/explora"
                      className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full border border-white/50 hover:border-white bg-white/10 hover:bg-white text-white hover:text-[#09090B] text-xs font-bold uppercase tracking-wider backdrop-blur-md transition-all active:scale-95"
                    >
                      <span>{FEATURE_CARDS[speciesIdx].linkText}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Right Column: 2 Cards on Mobile, 3 Cards on Tablet/Desktop (Zero Clipping) */}
                <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-2 pb-2">
                  {[1, 2, 3].map((offset, idx) => {
                    const cardIndex = (speciesIdx + offset) % FEATURE_CARDS.length;
                    const item = FEATURE_CARDS[cardIndex];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSpeciesIdx(cardIndex)}
                        className={`group relative w-full aspect-3/4 rounded-2xl overflow-hidden border border-white/20 hover:border-emerald-400 shadow-2xl transition-all duration-300 hover:-translate-y-2 text-left cursor-pointer ${
                          idx === 2 ? "hidden sm:block" : ""
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

                        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-xs text-emerald-300 px-2 py-0.5 rounded-full text-[10px] font-bold">
                          {item.points}
                        </div>

                        <div className="absolute inset-x-0 bottom-0 p-4">
                          <div className="w-4 h-[1.5px] bg-white/70 mb-1.5" />
                          <span className="text-[10px] text-zinc-300 block truncate">
                            {item.tag}
                          </span>
                          <h3 className="text-sm sm:text-base font-black font-heading uppercase tracking-tight text-white leading-tight mt-0.5">
                            {item.title}
                          </h3>
                        </div>
                      </button>
                    );
                  })}
                </div>

              </div>

              {/* Bottom Controls Bar: <  >  Progress Line  01 */}
              <div className="flex items-center justify-between gap-6 pt-8 mt-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setSpeciesIdx((prev) => (prev - 1 + FEATURE_CARDS.length) % FEATURE_CARDS.length)
                    }
                    aria-label="Especie anterior"
                    className="w-10 h-10 rounded-full border border-white/30 bg-white/10 hover:bg-white hover:text-[#09090B] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpeciesIdx((prev) => (prev + 1) % FEATURE_CARDS.length)}
                    aria-label="Siguiente especie"
                    className="w-10 h-10 rounded-full border border-white/30 bg-white/10 hover:bg-white hover:text-[#09090B] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Progress Track */}
                <div className="flex-1 h-[2px] bg-white/20 rounded-full overflow-hidden max-w-md hidden sm:block">
                  <div
                    className="h-full bg-amber-400 transition-all duration-500"
                    style={{
                      width: `${((speciesIdx + 1) / FEATURE_CARDS.length) * 100}%`,
                    }}
                  />
                </div>

                {/* Big Slide Number */}
                <span className="text-3xl sm:text-4xl font-black font-heading tracking-tight text-white">
                  0{speciesIdx + 1}
                </span>
              </div>

            </div>
          </section>

          {/* ============================================================ */}
          {/* 4B. JUEGA Y APRENDE (SHOWCASE EDITORIAL PARA LANDING)        */}
          {/* ============================================================ */}
          <section
            id="seccion-juega"
            className={`w-full py-16 sm:py-20 px-4 sm:px-8 border-y ${
              isDark ? "bg-[#0D0D10] border-white/10" : "bg-[#FAFAFA] border-slate-100"
            }`}
          >
            <RevealSection className="max-w-6xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                <div>
                  <span
                    className={`text-[11px] font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full ${
                      isDark
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20"
                        : "bg-[#DFF5E3] text-[#1D5B34]"
                    }`}
                  >
                    Educación Gamificada · 2D & Quests
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-4">
                    Aprende{" "}
                    <span className="font-editorial italic font-normal text-emerald-500">
                      jugando
                    </span>{" "}
                    antes de salir al campo
                  </h2>
                  <p className={`text-sm mt-2 max-w-xl ${isDark ? "text-zinc-400" : "text-slate-500"}`}>
                    Simuladores interactivos en 2D y misiones guiadas diseñadas para niños, jóvenes y adultos del Valle del Mantaro.
                  </p>
                </div>

                <Link
                  href="/explora"
                  className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold transition-all active:scale-95 shrink-0 ${
                    isDark
                      ? "bg-white text-[#09090B] hover:bg-zinc-200"
                      : "bg-[#18181A] text-white hover:bg-zinc-800"
                  }`}
                >
                  <span>Abrir consola de juegos</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Featured 2D Game Interactive Showcase Banner */}
              <div
                className={`group relative rounded-[2.25rem] overflow-hidden border mb-8 transition-all duration-500 shadow-2xl ${
                  isDark
                    ? "border-white/15 bg-zinc-900/90"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="relative aspect-16/9 sm:aspect-21/9 w-full overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={LANDING_GAMES_SHOWCASE[selectedGameIdx].image}
                    alt={LANDING_GAMES_SHOWCASE[selectedGameIdx].titleStart}
                    className="w-full h-full object-cover object-center transition-all duration-700 group-hover:scale-[1.03]"
                  />
                  {/* Gradient overlay for crisp HUD legibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/15" />

                  {/* Top-left floating Game HUD Pills */}
                  <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 bg-black/70 backdrop-blur-md text-emerald-300 border border-emerald-400/30 px-3.5 py-1 rounded-full text-[11px] font-bold">
                      <Gamepad2 className="w-3.5 h-3.5" />
                      <span>Motor 2D · 60 FPS</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-black/70 backdrop-blur-md text-amber-300 border border-amber-400/30 px-3.5 py-1 rounded-full text-[11px] font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{LANDING_GAMES_SHOWCASE[selectedGameIdx].pts} por partida</span>
                    </span>
                  </div>

                  {/* Bottom overlay title + Play CTA */}
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                        {LANDING_GAMES_SHOWCASE[selectedGameIdx].badge} · {LANDING_GAMES_SHOWCASE[selectedGameIdx].controls}
                      </span>
                      <h3 className="text-2xl sm:text-4xl font-bold text-white tracking-tight mt-0.5">
                        {LANDING_GAMES_SHOWCASE[selectedGameIdx].titleStart}
                        <span className="font-editorial italic font-normal text-emerald-300">
                          {LANDING_GAMES_SHOWCASE[selectedGameIdx].italicWord}
                        </span>
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-200 max-w-xl mt-1.5">
                        {LANDING_GAMES_SHOWCASE[selectedGameIdx].desc}
                      </p>
                    </div>

                    <Link
                      href="/explora"
                      className="inline-flex items-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-[#09090B] px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold shadow-lg transition-all shrink-0 self-start sm:self-end active:scale-95"
                    >
                      <span>Jugar ahora</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Interactive 3-Card Game Selector */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {LANDING_GAMES_SHOWCASE.map((item, idx) => {
                  const isSelected = selectedGameIdx === idx;
                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedGameIdx(idx)}
                      className={`group relative rounded-[2rem] border p-6 sm:p-7 flex flex-col justify-between overflow-hidden transition-all duration-300 cursor-pointer ${
                        isSelected
                          ? isDark
                            ? "bg-white/[0.07] border-emerald-400/60 shadow-[0_0_30px_rgba(52,211,153,0.12)] -translate-y-1"
                            : "bg-white border-emerald-500 shadow-xl -translate-y-1"
                          : isDark
                          ? "bg-white/[0.02] border-white/10 hover:border-white/25"
                          : "bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-md"
                      }`}
                    >
                      <div
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${item.glow} ${
                          isSelected ? "opacity-100" : "opacity-40 group-hover:opacity-80"
                        } transition-opacity`}
                      />

                      <div className="relative z-10">
                        <div className="flex items-center justify-between gap-2 mb-5">
                          <span className={`text-[11px] font-bold uppercase tracking-wider ${item.accent}`}>
                            {item.badge}
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                              isDark ? "bg-white/10 text-white" : "bg-slate-100 text-[#18181A]"
                            }`}
                          >
                            {item.pts}
                          </span>
                        </div>

                        <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2.5">
                          {item.titleStart}
                          <span className={`font-editorial italic font-normal ${item.accent}`}>
                            {item.italicWord}
                          </span>
                        </h3>

                        <p className={`text-xs sm:text-sm leading-relaxed mb-5 ${isDark ? "text-zinc-400" : "text-slate-600"}`}>
                          {item.desc}
                        </p>
                      </div>

                      <div
                        className={`relative z-10 pt-4 border-t flex items-center justify-between text-xs font-bold ${
                          isDark ? "border-white/10 text-zinc-300" : "border-slate-100 text-[#18181A]"
                        }`}
                      >
                        <span className="opacity-75">{item.controls}</span>
                        <Link
                          href="/explora"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 hover:text-emerald-400 transition-colors"
                        >
                          <span>Jugar en la app</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </RevealSection>
          </section>

          {/* ============================================================ */}
          {/* 5. COMUNIDAD: "EQUIPO PEQUEÑO, BIO WANKA" (7 INTEGRANTES)    */}
          {/* ============================================================ */}
          <section
            id="comunidad-guardianes"
            className={`w-full relative overflow-hidden py-20 sm:py-28 px-4 sm:px-8 ${
              isDark ? "bg-[#09090B] text-white" : "bg-[#FAF9F5] text-[#18181A]"
            }`}
          >
            <RevealSection className="max-w-6xl mx-auto flex flex-col items-center text-center">
              
              {/* Top Heading */}
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-500 mb-2">
                Nuestro Equipo Fundador · BioWanka
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-8 sm:mb-10">
                Equipo pequeño,{" "}
                <span className="font-editorial italic font-normal text-emerald-500">
                  gran impacto
                </span>
              </h2>

              {/* Mobile-First Team Grid (< sm) */}
              <div className="sm:hidden w-full mb-6">
                <div
                  aria-hidden="true"
                  className={`font-heading font-black tracking-tighter leading-[0.85] text-center mb-4 select-none ${
                    isDark ? "text-zinc-800/80" : "text-stone-300/80"
                  }`}
                >
                  <span className="text-5xl">Bio Wanka</span>
                </div>
                <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                  {[
                    { name: "Integrante 01", role: "Exploración", avatar: "/assets/team-4.jpg", grad: "from-emerald-500 to-teal-700" },
                    { name: "Integrante 02", role: "Botánica", avatar: "/assets/team-3.jpg", grad: "from-amber-400 to-orange-600" },
                    { name: "Integrante 03", role: "Fundadora", avatar: "/assets/team-2.jpg", grad: "from-orange-500 to-rose-600" },
                    { name: "Integrante 04", role: "Desarrollo 2D", avatar: "/assets/team-1.jpg", grad: "from-rose-500 to-amber-500" },
                    { name: "Integrante 05", role: "Educación ODS", avatar: "/assets/team-5.png", grad: "from-purple-500 to-indigo-700" },
                  ].map((m, idx) => (
                    <div
                      key={idx}
                      className={`rounded-2xl overflow-hidden bg-gradient-to-br ${m.grad} p-1 shadow-lg border border-white/25 ${
                        idx === 4 ? "col-span-2 w-1/2 mx-auto" : ""
                      }`}
                    >
                      <div className="aspect-square rounded-xl overflow-hidden relative bg-zinc-900">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={m.avatar} alt={m.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/85 to-transparent text-left">
                          <p className="text-[11px] font-black text-white leading-tight">{m.name}</p>
                          <p className="text-[9px] font-bold text-emerald-300">{m.role}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Desktop Giant "Bio Wanka" Typography + 5 Floating Real Photo Cards (sm+) */}
              <div className="hidden sm:flex relative w-full max-w-5xl mx-auto py-14 flex-col items-center justify-center select-none">
                
                {/* Giant Background Text: Bio / Wanka */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none font-heading font-black tracking-tighter leading-[0.82] text-center ${
                    isDark ? "text-zinc-800/75" : "text-stone-300/80"
                  }`}
                >
                  <span className="block text-[6.5rem] sm:text-[11rem] md:text-[14rem]">
                    Bio
                  </span>
                  <span className="block text-[5.5rem] sm:text-[9.5rem] md:text-[12.5rem]">
                    Wanka
                  </span>
                </div>

                {/* 5 Floating Tilted Real Photo Cards Layered Over Giant Text */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-full h-full max-w-4xl mx-auto flex items-center justify-center">
                    {[
                      {
                        name: "Integrante 01",
                        role: "Exploración & Campo",
                        avatar: "/assets/team-4.jpg",
                        pos: "left-[4%] sm:left-[7%] top-[24%] w-24 h-28 sm:w-32 sm:h-38 -rotate-6 z-10",
                        grad: "from-emerald-500 to-teal-700",
                      },
                      {
                        name: "Integrante 02",
                        role: "Líder Botánico",
                        avatar: "/assets/team-3.jpg",
                        pos: "left-[19%] sm:left-[22%] bottom-[10%] w-28 h-32 sm:w-40 sm:h-44 -rotate-3 z-30",
                        grad: "from-amber-400 to-orange-600",
                      },
                      {
                        name: "Integrante 03",
                        role: "Fundadora BioWanka",
                        avatar: "/assets/team-2.jpg",
                        pos: "left-[40%] sm:left-[41%] top-[22%] w-26 h-30 sm:w-36 sm:h-42 rotate-2 z-20",
                        grad: "from-orange-500 to-rose-600",
                      },
                      {
                        name: "Integrante 04",
                        role: "Desarrollo & 2D",
                        avatar: "/assets/team-1.jpg",
                        pos: "right-[18%] sm:right-[20%] top-[14%] w-28 h-32 sm:w-40 sm:h-44 rotate-4 z-30",
                        grad: "from-rose-500 to-amber-500",
                      },
                      {
                        name: "Integrante 05",
                        role: "Educación ODS 15",
                        avatar: "/assets/team-5.png",
                        pos: "right-[4%] sm:right-[6%] bottom-[18%] w-24 h-28 sm:w-32 sm:h-38 -rotate-4 z-20",
                        grad: "from-purple-500 to-indigo-700",
                      },
                    ].map((member, idx) => (
                      <div
                        key={idx}
                        className={`group absolute ${member.pos} rounded-2xl overflow-hidden bg-gradient-to-br ${member.grad} p-1 shadow-2xl border border-white/30 transition-all duration-300 hover:scale-110 hover:rotate-0 hover:z-40 cursor-pointer`}
                      >
                        <div className="w-full h-full rounded-xl overflow-hidden relative bg-zinc-900">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={member.avatar}
                            alt={member.name}
                            className="w-full h-full object-cover"
                          />
                          {/* Hover Name & Role Overlay */}
                          <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/90 via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity text-left">
                            <p className="text-[10px] sm:text-xs font-black text-white leading-tight truncate">
                              {member.name}
                            </p>
                            <p className="text-[9px] font-bold text-emerald-300 truncate">
                              {member.role}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Subtitle + CTA */}
              <p className={`text-xs sm:text-sm max-w-md mt-6 mb-6 ${isDark ? "text-zinc-400" : "text-slate-600"}`}>
                Somos 7 jóvenes de Huancayo uniendo tecnología, mapas satelitales y educación para rescatar la flora del Valle del Mantaro.
              </p>

              <button
                onClick={() => {
                  setLandingView("comunidad");
                  setActiveNav("comunidad-guardianes");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-md ${
                  isDark
                    ? "bg-white text-[#09090B] hover:bg-zinc-200"
                    : "bg-[#18181A] text-white hover:bg-zinc-800"
                }`}
              >
                <span>Ver Top Rangos de la Comunidad</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </RevealSection>
          </section>

          {/* ============================================================ */}
          {/* 5B. FEATURED EDITORIAL BANNER ("Rooted in vision" style)     */}
          {/* ============================================================ */}
          <section className="w-full px-4 sm:px-8 py-12">
            <div className="max-w-6xl mx-auto relative rounded-[2.25rem] overflow-hidden border border-white/10 bg-[#070B08] text-white shadow-2xl min-h-[380px] sm:min-h-[440px] flex items-center">
              {/* Background Volumetric Sunbeam Flora Photo */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/featured-flora-beams.jpg"
                alt="Flora silvestre andina bajo rayos de luz"
                className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none opacity-95"
              />
              {/* Left-to-right gradient for crisp text contrast */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070B08] via-[#070B08]/80 to-transparent" />

              {/* Left Editorial Content */}
              <div className="relative z-10 w-full p-7 sm:p-12 lg:p-16 flex flex-col justify-between min-h-[360px]">
                <div className="max-w-lg my-auto">
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-zinc-400 block mb-4">
                    {FEATURED_CASES[featuredIdx].eyebrow}
                  </span>

                  <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-white mb-4">
                    {FEATURED_CASES[featuredIdx].titleStart}
                    <br />
                    {FEATURED_CASES[featuredIdx].titleEnd}
                    <span className="font-editorial italic font-normal text-[#A3E635]">
                      {FEATURED_CASES[featuredIdx].italicWord}
                    </span>
                  </h2>

                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-md mb-7">
                    {FEATURED_CASES[featuredIdx].desc}
                  </p>

                  <Link
                    href="/explora"
                    className="inline-flex items-center gap-3 text-xs sm:text-sm font-bold text-white border-b border-white/40 hover:border-[#A3E635] pb-1 transition-colors group"
                  >
                    <span>{FEATURED_CASES[featuredIdx].cta}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>

                {/* Bottom-Left Controls: ( <- ) ( -> ) 01 / 03 */}
                <div className="flex items-center gap-3 pt-8">
                  <button
                    onClick={() =>
                      setFeaturedIdx((prev) => (prev - 1 + FEATURED_CASES.length) % FEATURED_CASES.length)
                    }
                    aria-label="Caso anterior"
                    className="w-10 h-10 rounded-full border border-white/20 bg-white/[0.04] hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      setFeaturedIdx((prev) => (prev + 1) % FEATURED_CASES.length)
                    }
                    aria-label="Siguiente caso"
                    className="w-10 h-10 rounded-full border border-white/20 bg-white/[0.04] hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono text-zinc-400 ml-2">
                    0{featuredIdx + 1} / 0{FEATURED_CASES.length}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* ============================================================ */}
          {/* 5C. VIDEO DEMO + 3 FROSTED STAT CARDS (Full-Width, Sin Caja) */}
          {/* ============================================================ */}
          <section
            className={`w-full relative overflow-hidden py-16 sm:py-24 px-4 sm:px-8 ${
              isDark ? "bg-[#09090B] text-white" : "bg-[#0A130D] text-white"
            }`}
          >
            {/* Full-bleed subtle botanical dark background */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/featured-flora-beams.jpg"
              alt="Fondo botánico BioWanka"
              className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none select-none"
            />
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${
                isDark
                  ? "from-[#09090B] via-[#08120B]/70 to-[#09090B]"
                  : "from-black/80 via-[#08120B]/75 to-black/85"
              }`}
            />

            <div className="max-w-6xl mx-auto relative z-10">
                {/* Top Header Row: Left Title + Right Description */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mb-8">
                  <div className="lg:col-span-7">
                    <h2 className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
                      Transformamos el cuidado de la{" "}
                      <span className="font-editorial italic font-normal text-emerald-300">
                        flora andina
                      </span>{" "}
                      en una experiencia viva
                    </h2>
                  </div>
                  <div className="lg:col-span-5 lg:pt-1">
                    <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                      Incluso la ciencia ciudadana merece herramientas modernas: combinamos mapas satelitales, validación offline en campo y simuladores 2D para las escuelas de Huancayo.
                    </p>
                  </div>
                </div>

                {/* Main Content Row: Left Video Card (8 cols) + Right 3 Frosted Stat Cards (4 cols) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  
                  {/* Left: Rounded YouTube Video Player (0cx-QpvABts) */}
                  <div className="lg:col-span-8 group relative rounded-[1.75rem] overflow-hidden border border-white/15 bg-black aspect-16/9 lg:min-h-[340px] shadow-xl">
                    {videoOpen ? (
                      <iframe
                        src="https://www.youtube.com/embed/0cx-QpvABts?autoplay=1&rel=0"
                        title="Video BioWanka"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setVideoOpen(true)}
                        className="relative w-full h-full block cursor-pointer text-left"
                        aria-label="Reproducir video de BioWanka en YouTube"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="https://img.youtube.com/vi/0cx-QpvABts/maxresdefault.jpg"
                          onError={(e) => {
                            e.currentTarget.src = "/assets/game-2d-preview.jpg";
                          }}
                          alt="Ver video demostrativo de BioWanka"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors" />

                        {/* Centered Translucent Play Ring */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-white/80 bg-white/15 backdrop-blur-md flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                            <Play className="w-7 h-7 sm:w-8 sm:h-8 text-white fill-white ml-1" />
                          </div>
                          <span className="text-[11px] font-bold uppercase tracking-widest text-white/90 bg-black/55 backdrop-blur-xs px-3.5 py-1 rounded-full">
                            Reproducir Video · BioWanka
                          </span>
                        </div>
                      </button>
                    )}
                  </div>

                  {/* Right: 3 Stacked Frosted Glass Stat Cards */}
                  <div className="lg:col-span-4 flex flex-col justify-between gap-4">
                    {[
                      {
                        value: "5+",
                        label: "especies nativas clave mapeadas en Huancayo",
                      },
                      {
                        value: "100%",
                        label: "offline-first con GPS en vivo e IndexedDB",
                      },
                      {
                        value: "ODS 15",
                        label: "educación ambiental gamificada en 2D",
                      },
                    ].map((stat, idx) => (
                      <div
                        key={idx}
                        className="flex-1 rounded-3xl border border-white/15 bg-white/[0.08] backdrop-blur-md px-6 py-5 flex items-center gap-4 hover:bg-white/[0.12] transition-colors"
                      >
                        <span className="text-2xl sm:text-3xl font-black font-heading text-white tracking-tight shrink-0">
                          {stat.value}
                        </span>
                        <span className="text-xs sm:text-sm text-zinc-200 leading-snug">
                          {stat.label}
                        </span>
                      </div>
                    ))}
                  </div>

                </div>
              </div>
          </section>

          {/* ============================================================ */}
          {/* 6. CTA FINAL DE ALTO IMPACTO (GRAN FINAL TRANSFORMACCIÓN)    */}
          {/* ============================================================ */}
          <section id="resultados" className="w-full px-4 sm:px-8 pt-12 pb-16">
            <RevealSection
              className={`max-w-6xl mx-auto relative rounded-[2.5rem] border overflow-hidden p-8 sm:p-14 lg:p-16 text-center flex flex-col items-center ${
                isDark
                  ? "bg-gradient-to-b from-emerald-950/55 via-[#0C120E] to-[#09090B] border-emerald-500/25 shadow-[0_0_80px_rgba(16,185,129,0.12)]"
                  : "bg-gradient-to-b from-[#E7F7EB] via-[#F5FBF6] to-white border-emerald-200 shadow-xl"
              }`}
            >
              {/* Subtle Ambient Emerald Glow */}
              <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[260px] rounded-full bg-emerald-400/20 blur-[100px]" />

              <div className="relative z-10 flex flex-col items-center max-w-2xl">
                <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
                  <span
                    className={`px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest border ${
                      isDark
                        ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                        : "bg-white border-emerald-200 text-[#1D5B34]"
                    }`}
                  >
                    TransformAcción Local UC · Gran Final
                  </span>
                  <span
                    className={`px-3.5 py-1 rounded-full text-[11px] font-bold border ${
                      isDark
                        ? "bg-white/5 border-white/10 text-zinc-300"
                        : "bg-white border-slate-200 text-slate-600"
                    }`}
                  >
                    ODS 15 · ODS 13 · ODS 4
                  </span>
                </div>

                <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] mb-4">
                  Haz que cada planta{" "}
                  <span className="font-editorial italic font-normal text-emerald-500">
                    cuente
                  </span>{" "}
                  en Huancayo
                </h2>

                <p className={`text-xs sm:text-base leading-relaxed mb-8 ${isDark ? "text-zinc-300" : "text-slate-600"}`}>
                  Explora el mapa satelital, registra ejemplares incluso sin conexión en Torre Torre y valida tu impacto ambiental con el código{" "}
                  <code className={`font-mono font-bold px-2 py-0.5 rounded-md ${isDark ? "bg-white/10 text-emerald-300" : "bg-emerald-100 text-[#1D5B34]"}`}>
                    BIOWANKA
                  </code>
                  .
                </p>

                {/* Primary & Secondary CTAs */}
                <div className="flex flex-wrap items-center justify-center gap-3.5 mb-8">
                  <Link
                    href="/explora"
                    className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full text-xs sm:text-sm font-extrabold bg-emerald-400 hover:bg-emerald-300 text-[#09090B] shadow-lg transition-all active:scale-95"
                  >
                    <span>Abrir Mapa & Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/login"
                    className={`px-7 py-4 rounded-full text-xs sm:text-sm font-bold border transition-all active:scale-95 ${
                      isDark
                        ? "border-white/15 bg-white/[0.04] text-white hover:bg-white/10"
                        : "border-slate-300 bg-white text-[#18181A] hover:bg-slate-50"
                    }`}
                  >
                    Acceso Escolar
                  </Link>
                </div>

                {/* Quick Tech Highlights Strip */}
                <div className={`flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-semibold ${isDark ? "text-zinc-400" : "text-slate-500"}`}>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    PWA Offline-First (IndexedDB)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    GPS Haversine en Vivo
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Simuladores 2D a 60 FPS
                  </span>
                </div>
              </div>
            </RevealSection>
          </section>
        </>
      )}

      {/* ============================================================ */}
      {/* 7. FOOTER EDITORIAL ESTRUCTURADO                             */}
      {/* ============================================================ */}
      <footer
        className={`w-full border-t px-4 sm:px-8 pt-12 pb-10 mt-auto ${
          isDark ? "border-white/10 bg-[#09090B]" : "border-slate-200 bg-slate-50/70"
        }`}
      >
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            
            {/* Brand & Mission (5 cols) */}
            <div className="md:col-span-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 mb-3">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      isDark ? "bg-white/10 border border-white/15" : "bg-[#18181A]"
                    }`}
                  >
                    <Sprout className={`w-4 h-4 ${isDark ? "text-emerald-400" : "text-[#F4EFE0]"}`} />
                  </div>
                  <span className="text-xl font-bold tracking-tight">
                    Bio
                    <span className="font-editorial italic font-normal text-2xl text-emerald-500">
                      wanka
                    </span>
                  </span>
                </div>
                <p className={`text-xs max-w-sm leading-relaxed ${isDark ? "text-zinc-400" : "text-slate-600"}`}>
                  Plataforma de ciencia ciudadana, educación ambiental gamificada y conservación de flora nativa para Huancayo y el Valle del Mantaro.
                </p>
              </div>
              <span className={`text-[11px] font-semibold ${isDark ? "text-zinc-500" : "text-slate-500"}`}>
                Huancayo, Junín · Perú · 3,250 m s.n.m.
              </span>
            </div>

            {/* Quick Navigation (3 cols) */}
            <div className="md:col-span-3">
              <p className={`text-[11px] font-bold uppercase tracking-widest mb-3.5 ${isDark ? "text-zinc-500" : "text-slate-400"}`}>
                Navegación
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                {[
                  { label: "Inicio", href: "#inicio" },
                  { label: "Aprende", href: "#aprende" },
                  { label: "Especies", href: "#especies" },
                  { label: "Juega 2D", href: "#seccion-juega" },
                  { label: "Comunidad", href: "#comunidad-guardianes" },
                  { label: "Dashboard", href: "/explora" },
                ].map((item) =>
                  item.href.startsWith("#") ? (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={(e) => scrollToSection(e, item.href.slice(1))}
                      className={`py-1 transition-colors ${
                        isDark ? "text-zinc-300 hover:text-emerald-400" : "text-slate-600 hover:text-[#1D5B34]"
                      }`}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={`py-1 transition-colors ${
                        isDark ? "text-emerald-400 hover:text-emerald-300" : "text-[#1D5B34] hover:underline"
                      }`}
                    >
                      {item.label}
                    </Link>
                  )
                )}
              </div>
            </div>

            {/* Newsletter & Institutional Contact (4 cols) */}
            <div className="md:col-span-4 flex flex-col justify-between gap-4">
              <div>
                <p className={`text-[11px] font-bold uppercase tracking-widest mb-2 ${isDark ? "text-zinc-500" : "text-slate-400"}`}>
                  Boletín Botánico Escolar
                </p>
                <p className={`text-xs mb-3 ${isDark ? "text-zinc-400" : "text-slate-600"}`}>
                  Recibe retos ambientales y reportes de flora nativa en tu institución.
                </p>
                <form onSubmit={handleSubscribe} className="flex items-center gap-2">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Tu correo institucional"
                    className={`flex-1 rounded-full px-4 py-2.5 text-xs border focus:outline-hidden ${
                      isDark
                        ? "bg-white/[0.04] border-white/15 text-white placeholder-zinc-500 focus:border-emerald-400"
                        : "bg-white border-slate-200 text-[#18181A] placeholder-slate-400 focus:border-[#18181A]"
                    }`}
                  />
                  <button
                    type="submit"
                    aria-label="Suscribirse"
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer ${
                      isDark ? "bg-emerald-400 text-[#09090B]" : "bg-[#18181A] text-white"
                    }`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
                {subscribed && (
                  <span className="text-[11px] text-emerald-400 font-bold mt-2 block">
                    ¡Gracias por sumarte a BioWanka!
                  </span>
                )}
              </div>
            </div>

          </div>

          {/* Bottom Copyright Row */}
          <div className={`pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] ${isDark ? "text-zinc-500" : "text-slate-500"}`}>
            <span>© 2026 BioWanka · Ciencia Ciudadana del Valle del Mantaro</span>
            <div className="flex items-center gap-4">
              <Link href="/explora" className="hover:text-emerald-400 transition-colors">
                Mapa Satelital
              </Link>
              <Link href="/login" className="hover:text-emerald-400 transition-colors">
                Portal Escolar
              </Link>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
};
