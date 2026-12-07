"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  HelpCircle,
  X,
  ArrowRight,
  ArrowLeft,
  Sprout,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { useGame } from "@/context/GameContext";

const TUTORIAL_STORAGE_KEY = "biowanka_tutorial_completed";

interface TourStep {
  id: number;
  title: string;
  text: string;
  targetId: string | null;
  requiredSection?: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 1,
    title: "¡Bienvenido a BioWanka!",
    text: "Convierte tu recorrido por Huancayo en una misión ecológica. Te mostramos en 5 pasos cómo usar la app para descubrir flora nativa y ganar EcoPuntos.",
    targetId: null,
  },
  {
    id: 2,
    title: "1. Explora el Mapa Satelital",
    text: "Aquí ubicas las especies nativas georreferenciadas en Huancayo (Cerrito de la Libertad, Torre Torre, Parque de la Identidad). Toca cualquier pin para leer su ficha botánica y usos medicinales.",
    targetId: "mapa-exploracion",
    requiredSection: "mapa",
  },
  {
    id: 3,
    title: "2. Cumple tareas y gana puntos",
    text: "Para ganar EcoPuntos debes validar en campo: verifica tu GPS, escanea el QR (o usa el código demo BIOWANKA), toma una foto real y responde una trivia rápida.",
    targetId: "tour-validation-card",
    requiredSection: "mapa",
  },
  {
    id: 4,
    title: "3. Mapea nuevas plantas",
    text: "¿Encontraste un ejemplar nativo que no figura en el mapa? Regístralo con foto y GPS. Funciona incluso sin señal móvil en zonas altas.",
    targetId: "tour-register-plant",
    requiredSection: "mapa",
  },
  {
    id: 5,
    title: "4. Tu Jardín, Niveles e Insignias",
    text: "Usa el menú para revisar tus misiones activas, ver las plantas coleccionadas en tu jardín virtual, desbloquear insignias y competir en el ranking de colegios y universidades.",
    targetId: "tour-nav-menu",
    requiredSection: "overview",
  },
];

interface OnboardingTourProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  onSelectSection,
}) => {
  const { stats, verifyAndCompleteObjective, isObjectiveCompleted } = useGame();

  const [isOpen, setIsOpen] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [targetRect, setTargetRect] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);
  const [showBonusToast, setShowBonusToast] = useState(false);

  // Auto-open on first visit to /explora
  useEffect(() => {
    if (typeof window === "undefined") return;
    const completed = localStorage.getItem(TUTORIAL_STORAGE_KEY);
    if (completed !== "true") {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 450);
      return () => clearTimeout(timer);
    }
  }, []);

  const currentStep = TOUR_STEPS[stepIdx];

  // Switch dashboard section when needed and measure spotlight target
  const measureTarget = useCallback(() => {
    if (!isOpen) return;
    const step = TOUR_STEPS[stepIdx];
    if (!step.targetId) {
      setTargetRect(null);
      return;
    }

    const el = document.getElementById(step.targetId);
    if (!el) {
      setTargetRect(null);
      return;
    }

    el.scrollIntoView({ behavior: "smooth", block: "center" });

    const rect = el.getBoundingClientRect();
    const pad = 6;
    setTargetRect({
      top: Math.max(4, rect.top - pad),
      left: Math.max(4, rect.left - pad),
      width: Math.min(window.innerWidth - 8, rect.width + pad * 2),
      height: rect.height + pad * 2,
    });
  }, [isOpen, stepIdx]);

  useEffect(() => {
    if (!isOpen) return;
    const step = TOUR_STEPS[stepIdx];
    if (step.requiredSection) {
      onSelectSection(step.requiredSection);
    }

    // Give React/Leaflet a moment to mount the target section before measuring
    const timer = setTimeout(measureTarget, 180);
    const remeasureTimer = setTimeout(measureTarget, 450);

    window.addEventListener("resize", measureTarget);
    window.addEventListener("scroll", measureTarget, { passive: true });
    return () => {
      clearTimeout(timer);
      clearTimeout(remeasureTimer);
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("scroll", measureTarget);
    };
  }, [isOpen, stepIdx, onSelectSection, measureTarget]);

  const handleClose = (completedTour: boolean) => {
    setIsOpen(false);
    setTargetRect(null);
    if (typeof window !== "undefined") {
      localStorage.setItem(TUTORIAL_STORAGE_KEY, "true");
    }

    if (
      completedTour &&
      stats.points === 0 &&
      !isObjectiveCompleted("onboarding-welcome-bonus")
    ) {
      verifyAndCompleteObjective(
        "onboarding-welcome-bonus",
        "Bono de Bienvenida BioWanka",
        50,
        "quiz"
      );
      setShowBonusToast(true);
      setTimeout(() => setShowBonusToast(false), 5000);
    }
  };

  const handleNext = () => {
    if (stepIdx + 1 < TOUR_STEPS.length) {
      setStepIdx(stepIdx + 1);
    } else {
      handleClose(true);
    }
  };

  const handlePrev = () => {
    if (stepIdx > 0) {
      setStepIdx(stepIdx - 1);
    }
  };

  const handleReopenTour = () => {
    setStepIdx(0);
    setIsOpen(true);
  };

  // Compute smart responsive position for the tooltip card so it never covers targetRect
  const getTooltipStyle = (): React.CSSProperties => {
    if (!targetRect || typeof window === "undefined") {
      return {};
    }

    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const isMobile = vw < 640;

    if (isMobile) {
      // On mobile, anchor cleanly at bottom or top opposite the spotlighted element
      const targetCenterY = targetRect.top + targetRect.height / 2;
      if (targetCenterY < vh * 0.48) {
        return {
          position: "fixed",
          bottom: "16px",
          left: "16px",
          right: "16px",
          zIndex: 100001,
        };
      }
      return {
        position: "fixed",
        top: "16px",
        left: "16px",
        right: "16px",
        zIndex: 100001,
      };
    }

    // Desktop positioning: prefer below, fallback above, else centered bottom
    const spaceBelow = vh - (targetRect.top + targetRect.height);
    const spaceAbove = targetRect.top;
    const clampedLeft = Math.max(
      16,
      Math.min(vw - 400, targetRect.left)
    );

    if (spaceBelow >= 230) {
      return {
        position: "fixed",
        top: `${targetRect.top + targetRect.height + 14}px`,
        left: `${clampedLeft}px`,
        width: "380px",
        zIndex: 100001,
      };
    }

    if (spaceAbove >= 230) {
      return {
        position: "fixed",
        bottom: `${vh - targetRect.top + 14}px`,
        left: `${clampedLeft}px`,
        width: "380px",
        zIndex: 100001,
      };
    }

    return {
      position: "fixed",
      bottom: "24px",
      right: "24px",
      width: "380px",
      zIndex: 100001,
    };
  };

  return (
    <>
      {/* Discrete Floating "Guía Demo" Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={handleReopenTour}
          title="Abrir Guía Interactiva"
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 bg-[#18181A] hover:bg-[#1D5B34] text-white px-4 py-2.5 rounded-full text-xs font-extrabold shadow-xl border border-white/15 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 text-emerald-400" />
          <span>Guía Demo</span>
        </button>
      )}

      {/* Celebratory +50 EcoPuntos Welcome Toast */}
      {showBonusToast && (
        <div className="fixed top-5 right-4 left-4 sm:left-auto sm:w-96 z-100002 bg-[#18181A] text-white border border-emerald-400/50 rounded-2xl p-4 shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4 duration-300">
          <div className="w-10 h-10 rounded-xl bg-emerald-400 text-[#09090B] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-black text-emerald-300 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>¡+50 EcoPuntos de Bienvenida!</span>
            </p>
            <p className="text-[11px] text-zinc-300 leading-snug mt-0.5">
              Has completado el recorrido inicial. Tu Bio Score y nivel se acaban de actualizar.
            </p>
          </div>
          <button
            onClick={() => setShowBonusToast(false)}
            className="text-zinc-400 hover:text-white p-1"
            aria-label="Cerrar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tour Overlay + Spotlight */}
      {isOpen && (
        <div className="fixed inset-0 z-100000 pointer-events-auto">
          {/* Dark Backdrop (Full screen when centered, or Spotlight hole around targetRect) */}
          {targetRect ? (
            <div
              className="fixed rounded-3xl pointer-events-none transition-all duration-300 ease-out ring-4 ring-emerald-400/90"
              style={{
                top: targetRect.top,
                left: targetRect.left,
                width: targetRect.width,
                height: targetRect.height,
                boxShadow: "0 0 0 9999px rgba(9, 9, 11, 0.75)",
              }}
            />
          ) : (
            <div className="fixed inset-0 bg-black/75 backdrop-blur-[2px]" />
          )}

          {/* Tour Step Card */}
          <div
            style={targetRect ? getTooltipStyle() : undefined}
            className={
              !targetRect
                ? "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] max-w-md z-100001"
                : "max-w-[calc(100vw-2rem)]"
            }
          >
            <div className="bg-white text-[#18181A] rounded-[1.75rem] border border-emerald-200 shadow-2xl p-5 sm:p-6 animate-in zoom-in-95 duration-200">
              
              {/* Top Progress & Close Row */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-xl bg-[#DFF5E3] text-[#1D5B34] flex items-center justify-center">
                    <Sprout className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#1D5B34] bg-[#DFF5E3] px-2.5 py-0.5 rounded-full">
                    Paso {stepIdx + 1} de {TOUR_STEPS.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleClose(false)}
                  className="text-xs font-bold text-slate-400 hover:text-[#18181A] px-2 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  Omitir
                </button>
              </div>

              {/* Progress Dots */}
              <div className="flex items-center gap-1.5 mb-4">
                {TOUR_STEPS.map((s, idx) => (
                  <div
                    key={s.id}
                    className={`h-1.5 flex-1 rounded-full transition-all ${
                      idx <= stepIdx ? "bg-[#1D5B34]" : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>

              {/* Title & Body */}
              <h3 className="text-lg sm:text-xl font-black font-heading text-[#18181A] leading-tight mb-2">
                {currentStep.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                {currentStep.text}
              </p>

              {/* Controls: Anterior / Siguiente or ¡Empezar a explorar! */}
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={stepIdx === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Anterior</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 bg-[#1D5B34] hover:bg-[#154527] text-white px-5 py-2.5 rounded-full text-xs font-black font-heading shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  <span>
                    {stepIdx + 1 === TOUR_STEPS.length
                      ? "¡Empezar a explorar!"
                      : "Siguiente"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
};
