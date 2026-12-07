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
  Pause
} from "lucide-react";
import { useGame } from "@/context/GameContext";
import { CommunitySection } from "@/components/CommunitySection";
import { GamesSection } from "@/components/GamesSection";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";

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
  const [videoOpen, setVideoOpen] = useState(false);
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
      eyebrow: "PROYECTO DESTACADO · VALLE DEL MANTARO",
      titleStart: "Arraigados en visión,",
      titleEnd: "hechos para ",
      italicWord: "crecer.",
      desc: "Una experiencia digital offline-first que une la belleza de la flora nativa de Huancayo con geolocalización GPS en vivo.",
      cta: "Explorar el Mapa Satelital",
    },
    {
      eyebrow: "CIENCIA CIUDADANA · TORRE TORRE",
      titleStart: "Protegiendo el",
      titleEnd: "futuro del ",
      italicWord: "Quinual.",
      desc: "Registra ejemplares sin señal de internet gracias a nuestra PWA e IndexedDB y sincroniza al volver a la ciudad.",
      cta: "Probar Verificación Multimodal",
    },
    {
      eyebrow: "EDUCACIÓN GAMIFICADA · ODS 15",
      titleStart: "Aprender jugando,",
      titleEnd: "sembrar para ",
      italicWord: "vivir.",
      desc: "Simuladores 2D y retos escolares diseñados para formar a la nueva generación de guardianes ambientales Wanka.",
      cta: "Abrir Consola de Juegos",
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
              className="absolute inset-0 w-full h-full object-cover object-bottom pointer-events-none select-none opacity-95"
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
                className={`text-4xl sm:text-6xl md:text-[4.25rem] font-semibold tracking-tight leading-[1.08] mb-4 ${
                  isDark ? "text-white" : "text-[#18181A]"
                }`}
              >
                Resc
                <span className="font-editorial italic font-normal">a</span>
                tando el
              </h1>

              {/* Glowing Pill Container ("thinkers" style) */}
              <div
                className={`inline-flex items-center justify-center rounded-full px-8 sm:px-12 py-2 sm:py-3 border backdrop-blur-md transition-all ${
                  isDark
                    ? "border-white/25 bg-white/[0.04] shadow-[0_0_50px_rgba(255,255,255,0.12),inset_0_-1px_12px_rgba(255,255,255,0.18)]"
                    : "border-[#1D5B34]/25 bg-white/80 shadow-[0_12px_40px_rgba(29,91,52,0.12)]"
                }`}
              >
                <span
                  className={`font-editorial text-4xl sm:text-6xl md:text-[4.25rem] leading-none tracking-tight ${
                    isDark ? "text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.35)]" : "text-[#1D5B34]"
                  }`}
                >
                  Valle del <span className="italic">Mantaro</span>
                </span>
              </div>

              <p
                className={`text-xs sm:text-sm max-w-md mt-5 leading-relaxed ${
                  isDark ? "text-zinc-300/90" : "text-slate-600"
                }`}
              >
                Ciencia ciudadana, mapa satelital y juegos 2D para proteger la flora nativa de Huancayo.
              </p>
            </div>

            {/* Bottom Luminous Frosted CTA Pill over the Meadow */}
            <div className="relative z-10 w-full max-w-6xl mx-auto px-5 pb-12 pt-16 sm:pt-24 flex flex-col items-center">
              <div className="relative group mb-3">
                {/* Soft Iridescent / Emerald Aura behind button */}
                <div className="pointer-events-none absolute -inset-2 rounded-full bg-gradient-to-r from-emerald-400/40 via-sky-300/40 to-purple-400/40 blur-xl opacity-80 group-hover:opacity-100 transition-opacity" />
                <Link
                  href="/explora"
                  className={`relative inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full text-xs sm:text-sm font-bold tracking-tight backdrop-blur-xl transition-all active:scale-95 shadow-2xl ${
                    isDark
                      ? "bg-white/85 hover:bg-white text-[#09090B] border border-white"
                      : "bg-[#18181A] hover:bg-zinc-800 text-white border border-[#18181A]"
                  }`}
                >
                  <span>Explorar la flora ahora</span>
                  <ArrowRight className="w-4 h-4" />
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
            <div className="max-w-6xl mx-auto">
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
            </div>
          </section>

          {/* ============================================================ */}
          {/* 3. CATÁLOGO EDITORIAL DE ESPECIES NATIVAS                    */}
          {/* ============================================================ */}
          <section id="especies" className="w-full py-16 sm:py-20 px-4 sm:px-8">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-500">
                    Biodiversidad del Mantaro
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
                    Especies nativas{" "}
                    <span className="font-editorial italic font-normal text-emerald-500">
                      que protegemos
                    </span>
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: "all", label: "Todas" },
                    { id: "especies", label: "Flora Emblemática" },
                    { id: "valle", label: "Árboles Protectores" },
                    { id: "comunidad", label: "Comunidad" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as "all" | "especies" | "valle" | "comunidad")}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        activeTab === tab.id
                          ? isDark
                            ? "bg-white text-[#09090B]"
                            : "bg-[#18181A] text-white"
                          : isDark
                          ? "bg-white/5 text-zinc-400 hover:text-white border border-white/10"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCards.map((card) => (
                  <div
                    key={card.id}
                    className={`group rounded-[2rem] border p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                      isDark
                        ? "bg-white/[0.03] border-white/10 hover:border-emerald-500/40"
                        : "bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-lg"
                    }`}
                  >
                    <div>
                      <div className="relative aspect-16/10 rounded-2xl overflow-hidden mb-5 bg-zinc-900">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={card.image}
                          alt={card.title}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-xs px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-wider">
                          {card.tag}
                        </div>
                        <div className="absolute top-3 right-3 bg-emerald-400 text-[#09090B] px-2.5 py-1 rounded-full text-[10px] font-extrabold">
                          {card.points}
                        </div>
                      </div>

                      <div className="mb-2">
                        <span className="text-[11px] font-editorial italic text-emerald-500">
                          {card.scientificName}
                        </span>
                        <h3 className="text-lg sm:text-xl font-bold tracking-tight">
                          {card.title}
                        </h3>
                      </div>

                      <p className={`text-xs sm:text-sm leading-relaxed mb-5 ${isDark ? "text-zinc-400" : "text-slate-500"}`}>
                        {card.subtitle}
                      </p>
                    </div>

                    <Link
                      href={card.href}
                      className={`inline-flex items-center justify-between pt-3.5 border-t text-xs font-bold transition-colors ${
                        isDark
                          ? "border-white/10 text-zinc-200 group-hover:text-emerald-400"
                          : "border-slate-100 text-[#18181A] group-hover:text-[#1D5B34]"
                      }`}
                    >
                      <span>{card.linkText}</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ============================================================ */}
          {/* 4. COLLAGE VISUAL DE FLORA & ECOSISTEMA                      */}
          {/* ============================================================ */}
          <section className="w-full py-10 sm:py-12 overflow-hidden relative">
            <div
              className={`pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-32 z-10 bg-gradient-to-r ${
                isDark ? "from-[#09090B] to-transparent" : "from-white to-transparent"
              }`}
            />
            <div
              className={`pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-32 z-10 bg-gradient-to-l ${
                isDark ? "from-[#09090B] to-transparent" : "from-white to-transparent"
              }`}
            />

            <div className="max-w-7xl mx-auto px-4">
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4">
                {COLLAGE_GALLERY.map((item, idx) => (
                  <Link
                    key={idx}
                    href="/explora"
                    className={`group relative aspect-square rounded-2xl overflow-hidden border transition-all duration-300 hover:scale-[1.03] ${
                      isDark ? "border-white/10 bg-zinc-900" : "border-slate-200 bg-slate-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.src}
                      alt={item.label}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/75 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-[10px] font-bold text-white">{item.label}</span>
                    </div>
                  </Link>
                ))}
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
            <div className="max-w-6xl mx-auto">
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

              {/* Featured 2D Game Visual Showcase Banner */}
              <Link
                href="/explora"
                className={`group block relative rounded-[2.25rem] overflow-hidden border mb-8 transition-all duration-300 hover:shadow-2xl ${
                  isDark
                    ? "border-white/15 bg-zinc-900/80 hover:border-emerald-500/40"
                    : "border-slate-200 bg-white hover:border-emerald-400 shadow-lg"
                }`}
              >
                <div className="relative aspect-16/9 sm:aspect-21/9 w-full overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/game-2d-preview.jpg"
                    alt="Vista previa del simulador 2D de siembra de Quinual en BioWanka"
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-700"
                  />
                  {/* Gradient overlay for crisp HUD legibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                  {/* Top-left floating Game HUD Pills */}
                  <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex flex-wrap items-center gap-2">
                    <span className="bg-black/70 backdrop-blur-md text-emerald-300 border border-emerald-400/30 px-3.5 py-1 rounded-full text-[11px] font-bold">
                      🕹️ Motor 2D · 60 FPS
                    </span>
                    <span className="bg-black/70 backdrop-blur-md text-amber-300 border border-amber-400/30 px-3.5 py-1 rounded-full text-[11px] font-bold">
                      ★ +35 PTS por siembra
                    </span>
                  </div>

                  {/* Bottom overlay title + Play CTA */}
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                        Experiencia Interactiva Destacada
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-0.5">
                        Taller de Siembra{" "}
                        <span className="font-editorial italic font-normal text-emerald-300">
                          Quinual 2D
                        </span>
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-200 max-w-xl mt-1">
                        Excava la tierra andina, agrega compost, planta el Quinual y protégelo de las heladas con físicas reales en tiempo real.
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-2 bg-emerald-400 group-hover:bg-emerald-300 text-[#09090B] px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold shadow-lg transition-all shrink-0 self-start sm:self-end">
                      <span>Jugar ahora</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    badge: "Simulador 2D · Físicas",
                    title: "Siembra tu ",
                    italic: "Planta en 2D",
                    desc: "Cava un hoyo de 35 cm, vierte compost, trasplanta un Quinual y protégelo con ichu contra las heladas andinas.",
                    pts: "+35 pts",
                    glow: "from-emerald-500/20 via-transparent to-transparent",
                    accent: "text-emerald-400",
                    tag: "Mouse / Táctil",
                  },
                  {
                    badge: "Arcade 2D · 60 FPS",
                    title: "Atrapa la ",
                    italic: "Lluvia Andina",
                    desc: "Recoge gotas de agua, semillas nativas y sol del Mantaro mientras esquivas heladas y residuos.",
                    pts: "+30 pts",
                    glow: "from-purple-500/20 via-transparent to-transparent",
                    accent: "text-purple-400",
                    tag: "Teclado ⬅️ ➡️ / Táctil",
                  },
                  {
                    badge: "Defensa & Quests",
                    title: "Defensor de ",
                    italic: "la Cantuta",
                    desc: "Protege la flor sagrada de plagas y heladas en tiempo real o resuelve las Quests guiadas por clics.",
                    pts: "+25 pts",
                    glow: "from-amber-500/20 via-transparent to-transparent",
                    accent: "text-amber-400",
                    tag: "Reflejos + Quests",
                  },
                ].map((item, idx) => (
                  <Link
                    key={idx}
                    href="/explora"
                    className={`group relative rounded-[2rem] border p-7 flex flex-col justify-between overflow-hidden transition-all duration-300 hover:-translate-y-1 ${
                      isDark
                        ? "bg-white/[0.03] border-white/10 hover:border-emerald-500/40"
                        : "bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-xl"
                    }`}
                  >
                    {/* Subtle Ambient Glow */}
                    <div
                      className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${item.glow} opacity-60 group-hover:opacity-100 transition-opacity`}
                    />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-2 mb-6">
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

                      <h3 className="text-2xl font-bold tracking-tight mb-3">
                        {item.title}
                        <span className={`font-editorial italic font-normal ${item.accent}`}>
                          {item.italic}
                        </span>
                      </h3>

                      <p className={`text-xs sm:text-sm leading-relaxed mb-6 ${isDark ? "text-zinc-400" : "text-slate-600"}`}>
                        {item.desc}
                      </p>
                    </div>

                    <div
                      className={`relative z-10 pt-4 border-t flex items-center justify-between text-xs font-bold ${
                        isDark ? "border-white/10 text-zinc-300" : "border-slate-100 text-[#18181A]"
                      }`}
                    >
                      <span className="opacity-75">{item.tag}</span>
                      <span className="inline-flex items-center gap-1 group-hover:text-emerald-400 transition-colors">
                        <span>Jugar en la app</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* ============================================================ */}
          {/* 5. GUARDIANES DESTACADOS (COMUNIDAD EN LA LANDING)           */}
          {/* ============================================================ */}
          <section id="comunidad-guardianes" className="w-full pt-14 pb-10 px-4 sm:px-8">
            <div className="max-w-5xl mx-auto text-center flex flex-col items-center">
              <div
                className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-[11px] font-semibold tracking-wide mb-3 ${
                  isDark
                    ? "bg-white/[0.04] border-white/10 text-zinc-300"
                    : "bg-slate-100 border-slate-200 text-slate-600"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Comunidad Activa · Top Rangos</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                Guardianes del{" "}
                <span className="font-editorial italic font-normal text-emerald-500">
                  Valle del Mantaro
                </span>
              </h2>

              <div className="relative w-full max-w-5xl mx-auto mt-2">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                  {visibleSpotlight.map((g, idx) => {
                    const isCenter = idx === 1;
                    return (
                      <div
                        key={`${g.handle}-${idx}`}
                        className={`relative rounded-[1.75rem] border p-6 flex flex-col justify-between text-left transition-all duration-500 ${
                          isCenter
                            ? isDark
                              ? "bg-gradient-to-b from-emerald-950/75 via-[#111914] to-[#0D0E0D] border-emerald-500/35 shadow-[0_0_50px_rgba(16,185,129,0.16)] md:scale-[1.03] z-10"
                              : "bg-gradient-to-b from-[#DFF5E3] to-white border-emerald-300 shadow-xl md:scale-[1.03] z-10"
                            : isDark
                            ? "bg-white/[0.03] border-white/10 hover:border-white/20"
                            : "bg-slate-50/80 border-slate-200/80 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-5">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-7 h-7 rounded-full border flex items-center justify-center ${
                                isDark ? "border-white/15 bg-white/5 text-zinc-300" : "border-slate-200 bg-white text-slate-600"
                              }`}
                            >
                              <Leaf className="w-3.5 h-3.5" />
                            </span>
                            <span
                              className={`w-7 h-7 rounded-full border flex items-center justify-center ${
                                isDark ? "border-white/15 bg-white/5 text-zinc-300" : "border-slate-200 bg-white text-slate-600"
                              }`}
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                            </span>
                          </div>
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${g.badgeColor}`}>
                            {g.role}
                          </span>
                        </div>

                        <div className="flex flex-col items-center text-center mb-5">
                          <div
                            className={`w-16 h-16 rounded-full overflow-hidden border-2 mb-3 shadow-md ${
                              isCenter
                                ? "border-emerald-400"
                                : isDark
                                ? "border-white/20"
                                : "border-white"
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={g.avatar}
                              alt={g.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <h3 className="text-base font-bold tracking-tight">
                            {g.name}
                          </h3>
                          <span className={`text-[11px] ${isDark ? "text-zinc-400" : "text-slate-500"}`}>
                            {g.handle}
                          </span>
                          <p
                            className={`text-xs leading-relaxed mt-3 line-clamp-3 ${
                              isDark ? "text-zinc-300" : "text-slate-600"
                            }`}
                          >
                            {g.bio}
                          </p>
                        </div>

                        <div className="flex items-center justify-center gap-2 pt-3 border-t border-white/10">
                          {[g.statsA, g.statsB, g.statsC].map((st) => (
                            <span
                              key={st}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                isDark
                                  ? "bg-white/[0.04] border-white/10 text-zinc-300"
                                  : "bg-white border-slate-200 text-slate-700"
                              }`}
                            >
                              {st}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={() =>
                    setSpotlightOffset(
                      (prev) => (prev - 1 + SPOTLIGHT_GUARDIANS.length) % SPOTLIGHT_GUARDIANS.length
                    )
                  }
                  aria-label="Guardián anterior"
                  className={`hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border items-center justify-center shadow-lg transition-all cursor-pointer z-20 ${
                    isDark
                      ? "bg-[#18181B] border-white/15 text-white hover:bg-zinc-800"
                      : "bg-white border-slate-200 text-[#18181A] hover:bg-slate-50"
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    setSpotlightOffset((prev) => (prev + 1) % SPOTLIGHT_GUARDIANS.length)
                  }
                  aria-label="Siguiente guardián"
                  className={`hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border items-center justify-center shadow-lg transition-all cursor-pointer z-20 ${
                    isDark
                      ? "bg-[#18181B] border-white/15 text-white hover:bg-zinc-800"
                      : "bg-white border-slate-200 text-[#18181A] hover:bg-slate-50"
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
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
          {/* 6. "ÚNETE A LA COMUNIDAD" CTA (Artfolio Stamp Style)         */}
          {/* ============================================================ */}
          <section id="resultados" className="w-full px-4 sm:px-8 py-14 sm:py-20">
            <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
              
              {/* Left Circular Stamp Badge */}
              <div className="flex flex-col items-start gap-4">
                <span className={`text-xs font-semibold ${isDark ? "text-zinc-400" : "text-slate-500"}`}>
                  [bw] Únete ahora · ODS 15
                </span>
                <div
                  className={`w-36 h-36 rounded-full border flex flex-col items-center justify-center relative ${
                    isDark
                      ? "border-white/15 bg-white/[0.02]"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div
                    className={`w-24 h-24 rounded-full border border-dashed flex items-center justify-center ${
                      isDark ? "border-emerald-500/40" : "border-emerald-700/30"
                    }`}
                  >
                    <span className="font-editorial italic text-2xl">bw</span>
                  </div>
                  <span className={`text-[9px] font-bold uppercase tracking-widest mt-1 ${isDark ? "text-zinc-500" : "text-slate-400"}`}>
                    Huancayo · Perú
                  </span>
                </div>
              </div>

              {/* Right Editorial CTA */}
              <div className="text-center md:text-right flex flex-col items-center md:items-end">
                <span className={`text-sm font-medium mb-1 ${isDark ? "text-zinc-400" : "text-slate-500"}`}>
                  Comencemos hoy
                </span>
                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-none mb-6">
                  Únete a la{" "}
                  <span className="block font-editorial italic font-normal text-emerald-400 mt-1">
                    Comunidad
                  </span>
                </h2>
                <div className="flex flex-wrap items-center justify-center md:justify-end gap-3">
                  <Link
                    href="/explora"
                    className={`inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-xs sm:text-sm font-bold transition-all active:scale-95 ${
                      isDark
                        ? "bg-white text-[#09090B] hover:bg-zinc-200"
                        : "bg-[#18181A] text-white hover:bg-zinc-800"
                    }`}
                  >
                    <span>Explorar el mapa</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => {
                      setLandingView("comunidad");
                      setActiveNav("comunidad-guardianes");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`px-6 py-3 rounded-full text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                      isDark
                        ? "border-white/15 bg-white/5 text-white hover:bg-white/10"
                        : "border-slate-200 bg-white text-[#18181A] hover:bg-slate-50"
                    }`}
                  >
                    Ver Top Rangos
                  </button>
                </div>
              </div>

            </div>
          </section>
        </>
      )}

      {/* ============================================================ */}
      {/* 7. BENTO FOOTER (2-Column Artfolio Layout)                   */}
      {/* ============================================================ */}
      <footer className="w-full px-4 sm:px-8 pb-10 pt-4 mt-auto">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          {/* Left Wide Bento Card */}
          <div
            className={`lg:col-span-8 rounded-[2rem] border p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden min-h-[220px] ${
              isDark
                ? "bg-white/[0.02] border-white/10"
                : "bg-slate-50 border-slate-200/80"
            }`}
          >
            {/* Subtle giant watermark */}
            <span
              className={`pointer-events-none select-none font-editorial italic text-[9rem] leading-none absolute right-6 -bottom-6 ${
                isDark ? "text-white/[0.03]" : "text-slate-900/[0.04]"
              }`}
            >
              bw
            </span>

            <div>
              <span className="text-xl font-bold tracking-tight">
                Bio
                <span className="font-editorial italic font-normal text-2xl text-emerald-500">
                  wanka
                </span>
              </span>
              <p className={`text-xs max-w-sm mt-2 leading-relaxed ${isDark ? "text-zinc-400" : "text-slate-500"}`}>
                Empoderamos a estudiantes y ciudadanos del Valle del Mantaro para{" "}
                <strong className={isDark ? "text-white" : "text-[#18181A]"}>conservar</strong> y{" "}
                <strong className={isDark ? "text-white" : "text-[#18181A]"}>conectar</strong> con nuestra flora andina.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-8 relative z-10">
              <span className={`text-[11px] ${isDark ? "text-zinc-500" : "text-slate-400"}`}>
                © 2026 BioWanka · Huancayo, Junín
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { label: "Inicio", href: "/" },
                  { label: "Dashboard", href: "/explora" },
                  { label: "Acceso", href: "/login" },
                ].map((lnk) => (
                  <Link
                    key={lnk.label}
                    href={lnk.href}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold border transition-colors ${
                      isDark
                        ? "border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/10"
                        : "border-slate-200 bg-white text-slate-600 hover:text-[#18181A]"
                    }`}
                  >
                    {lnk.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right Bento Card: Socials + Newsletter */}
          <div
            className={`lg:col-span-4 rounded-[2rem] border p-7 flex flex-col justify-between gap-6 ${
              isDark
                ? "bg-white/[0.02] border-white/10"
                : "bg-slate-50 border-slate-200/80"
            }`}
          >
            <div>
              <p className="text-sm font-bold mb-3">
                Explora la Red{" "}
                <span className="font-editorial italic font-normal text-emerald-500">
                  BioWanka
                </span>
              </p>
              <div className="flex items-center gap-2">
                {[
                  { icon: Globe, label: "Web" },
                  { icon: MapPin, label: "Huancayo" },
                  { icon: Sprout, label: "ODS 15" },
                ].map((s, i) => {
                  const Icon = s.icon;
                  return (
                    <Link
                      key={i}
                      href="/explora"
                      title={s.label}
                      className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
                        isDark
                          ? "border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10"
                          : "border-slate-200 bg-white text-slate-600 hover:text-[#18181A]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </Link>
                  );
                })}
              </div>
            </div>

            <div>
              <span className={`text-[11px] font-semibold block mb-2 ${isDark ? "text-zinc-400" : "text-slate-500"}`}>
                Boletín Botánico Escolar
              </span>
              <form onSubmit={handleSubscribe} className="flex items-center gap-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Tu correo institucional"
                  className={`flex-1 rounded-full px-4 py-2 text-xs border focus:outline-hidden ${
                    isDark
                      ? "bg-white/[0.04] border-white/10 text-white placeholder-zinc-500 focus:border-emerald-400"
                      : "bg-white border-slate-200 text-[#18181A] placeholder-slate-400 focus:border-[#18181A]"
                  }`}
                />
                <button
                  type="submit"
                  aria-label="Suscribirse"
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer ${
                    isDark ? "bg-white text-[#09090B]" : "bg-[#18181A] text-white"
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
      </footer>

    </div>
  );
};
