"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Sprout, 
  Lock, 
  Mail, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  KeyRound, 
  Eye,
  EyeOff,
  User,
  School,
  UserPlus,
  LogIn
} from "lucide-react";
import { useGame, DEFAULT_CREDENTIALS } from "@/context/GameContext";
import confetti from "canvas-confetti";

export default function LoginPage() {
  const router = useRouter();
  const { login, register } = useGame();

  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  // Shared fields
  const [email, setEmail] = useState(DEFAULT_CREDENTIALS.email);
  const [password, setPassword] = useState(DEFAULT_CREDENTIALS.password);
  const [showPassword, setShowPassword] = useState(false);

  // Registration fields
  const [fullName, setFullName] = useState("");
  const [school, setSchool] = useState("");

  // UI feedback
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [authSuccess, setAuthSuccess] = useState(false);

  const switchMode = (mode: "login" | "register") => {
    setAuthMode(mode);
    setErrorMessage("");
    setAuthSuccess(false);
    if (mode === "register") {
      setEmail("");
      setPassword("");
    } else {
      setEmail(DEFAULT_CREDENTIALS.email);
      setPassword(DEFAULT_CREDENTIALS.password);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    setTimeout(() => {
      const res =
        authMode === "login"
          ? login(email, password)
          : register({
              name: fullName,
              email,
              password,
              school,
            });

      setIsLoading(false);

      if (res.success) {
        setAuthSuccess(true);
        confetti({
          particleCount: 75,
          spread: 80,
          origin: { y: 0.5 },
          colors: ["#34D399", "#3E7E36", "#FBBF24"],
        });
        setTimeout(() => {
          router.push("/explora");
        }, 900);
      } else {
        setErrorMessage(res.error || "No se pudo completar la operación.");
      }
    }, 500);
  };

  const handleFillDemo = () => {
    setAuthMode("login");
    setEmail(DEFAULT_CREDENTIALS.email);
    setPassword(DEFAULT_CREDENTIALS.password);
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-white flex flex-col justify-between font-sans antialiased relative overflow-hidden">
      
      {/* Subtle Ambient Emerald Glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[720px] h-[360px] rounded-full bg-emerald-500/15 blur-[130px]" />

      {/* Top Simple Header */}
      <header className="w-full max-w-7xl mx-auto px-5 py-5 flex items-center justify-between relative z-10">
        <Link href="/" className="flex items-center gap-2.5 group cursor-pointer select-none">
          <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Sprout className="w-5 h-5 text-emerald-400" />
          </div>
          <span className="text-xl sm:text-2xl tracking-tight font-bold">
            Bio
            <span className="font-editorial italic font-normal text-2xl sm:text-[1.65rem] text-emerald-500">
              wanka
            </span>
          </span>
        </Link>

        <Link
          href="/"
          className="text-xs font-bold text-zinc-400 hover:text-white transition-colors px-4 py-2 rounded-full border border-white/10 bg-white/[0.03]"
        >
          ← Volver al inicio
        </Link>
      </header>

      {/* Main Auth Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-6 relative z-10">
        <div className="w-full max-w-md bg-[#111214] rounded-[2rem] border border-white/10 shadow-2xl p-6 sm:p-8 relative">
          
          {/* Mode Switcher Tabs: Iniciar Sesión / Crear Cuenta Gratis */}
          <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-full bg-white/[0.04] border border-white/10 mb-6">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`py-2.5 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                authMode === "login"
                  ? "bg-white text-[#09090B] shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Iniciar Sesión</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`py-2.5 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                authMode === "register"
                  ? "bg-emerald-400 text-[#09090B] shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Crear Cuenta Gratis</span>
            </button>
          </div>

          {/* Card Title */}
          <div className="text-center mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {authMode === "login" ? (
                <>
                  Bienvenido{" "}
                  <span className="font-editorial italic font-normal text-emerald-400">
                    Explorador
                  </span>
                </>
              ) : (
                <>
                  Únete gratis a{" "}
                  <span className="font-editorial italic font-normal text-emerald-400">
                    BioWanka
                  </span>
                </>
              )}
            </h1>
            <p className="text-xs text-zinc-400 mt-1.5">
              {authMode === "login"
                ? "Ingresa con tu cuenta para continuar sumando puntos en Huancayo."
                : "Crea tu cuenta personal gratis en segundos y comienza a acumular puntos."}
            </p>
          </div>

          {/* Quick Demo Credentials Box (only shown in Login mode) */}
          {authMode === "login" && (
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5 mb-5 text-left text-xs">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold uppercase text-[10px] text-emerald-400 tracking-wider flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" /> Cuenta Demo del Jurado
                </span>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="text-[10px] font-bold text-emerald-300 hover:underline cursor-pointer"
                >
                  Autocompletar
                </button>
              </div>
              <div className="text-[11px] text-zinc-400 space-y-0.5 font-mono">
                <p><strong className="text-zinc-200">Correo:</strong> {DEFAULT_CREDENTIALS.email}</p>
                <p><strong className="text-zinc-200">Clave:</strong> {DEFAULT_CREDENTIALS.password}</p>
              </div>
            </div>
          )}

          {/* Error Alert */}
          {errorMessage && (
            <div className="mb-4 p-3 bg-rose-500/15 border border-rose-500/30 text-rose-300 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Success Banner */}
          {authSuccess && (
            <div className="mb-4 p-3 bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2 animate-in zoom-in-95">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {authMode === "login"
                  ? "¡Sesión iniciada! Cargando tu Bio Score..."
                  : "¡Cuenta creada gratis! Iniciando con 0 pts listos para sumar..."}
              </span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            
            {authMode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                    Nombre completo:
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ej. Lucía Quispe"
                      className="w-full text-xs pl-10 pr-3.5 py-3 rounded-2xl border border-white/10 bg-white/[0.04] text-white placeholder-zinc-500 focus:outline-hidden focus:border-emerald-400 transition-all"
                    />
                    <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                    Colegio, Universidad o Barrio (opcional):
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      placeholder="Ej. Colegio Santa Isabel / El Tambo"
                      className="w-full text-xs pl-10 pr-3.5 py-3 rounded-2xl border border-white/10 bg-white/[0.04] text-white placeholder-zinc-500 focus:outline-hidden focus:border-emerald-400 transition-all"
                    />
                    <School className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                Correo Electrónico:
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu.correo@ejemplo.com"
                  className="w-full text-xs pl-10 pr-3.5 py-3 rounded-2xl border border-white/10 bg-white/[0.04] text-white placeholder-zinc-500 focus:outline-hidden focus:border-emerald-400 transition-all"
                />
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                Contraseña:
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={authMode === "register" ? "Mínimo 4 caracteres" : "••••••••"}
                  className="w-full text-xs pl-10 pr-10 py-3 rounded-2xl border border-white/10 bg-white/[0.04] text-white placeholder-zinc-500 focus:outline-hidden focus:border-emerald-400 transition-all font-mono"
                />
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-0.5 cursor-pointer"
                  aria-label="Ver contraseña"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || authSuccess}
              className="mt-2 w-full bg-emerald-400 hover:bg-emerald-300 disabled:opacity-60 text-[#09090B] py-3.5 rounded-full text-xs sm:text-sm font-extrabold shadow-lg transition-all flex items-center justify-center gap-2 active:scale-98 cursor-pointer"
            >
              {isLoading ? (
                <span>{authMode === "login" ? "Verificando..." : "Creando cuenta..."}</span>
              ) : (
                <>
                  <span>
                    {authMode === "login"
                      ? "Ingresar al Dashboard"
                      : "Crear Cuenta Gratis y Empezar"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Switch hint */}
          <div className="mt-6 pt-4 border-t border-white/10 text-center">
            <p className="text-[11px] text-zinc-400">
              {authMode === "login" ? (
                <>
                  ¿Eres nuevo en BioWanka?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("register")}
                    className="text-emerald-400 font-bold hover:underline cursor-pointer"
                  >
                    Crea tu cuenta gratis aquí
                  </button>
                </>
              ) : (
                <>
                  ¿Ya tienes cuenta?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="text-emerald-400 font-bold hover:underline cursor-pointer"
                  >
                    Inicia sesión
                  </button>
                </>
              )}
            </p>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-4 text-[11px] font-semibold text-zinc-500">
        BioWanka · Huancayo, Junín · Sistema de Ciencia Ciudadana
      </footer>

    </div>
  );
}
