"use client";

import React, { useState } from "react";
import {
  Home,
  Camera,
  Video,
  CheckCircle2,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { useGame } from "@/context/GameContext";

interface HomeTask {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  points: number;
  tip: string;
  accentBg: string;
  accentText: string;
}

const HOME_TASKS: HomeTask[] = [
  {
    id: "home-task-first-plant",
    emoji: "🌱",
    title: "Planta tu primera planta en casa",
    subtitle:
      "Prepara una maceta o rincón de tu patio, siembra una especie nativa o aromática y sube una foto o video breve.",
    points: 45,
    tip: "Usa tierra suelta con compost y asegúrate de que la maceta tenga drenaje.",
    accentBg: "bg-[#DFF5E3]",
    accentText: "text-[#15803D]",
  },
  {
    id: "home-task-buy-plant",
    emoji: "🪴",
    title: "Compra o adopta tu primera planta",
    subtitle:
      "Consigue un plantón en un vivero local de Huancayo y registra una foto o video ubicándola en su nuevo hogar.",
    points: 35,
    tip: "Pregunta en el vivero cuántas horas de luz directa necesita tu especie.",
    accentBg: "bg-[#EDE8F8]",
    accentText: "text-[#6D28D9]",
  },
  {
    id: "home-task-home-watering",
    emoji: "💧",
    title: "Riega y cuida tus plantas en casa",
    subtitle:
      "Realiza el riego temprano en la mañana o al atardecer y comparte tu foto o video cuidando tu mini jardín.",
    points: 25,
    tip: "Evita regar al mediodía para que el sol andino no evapore el agua rápido.",
    accentBg: "bg-[#E0F2FE]",
    accentText: "text-[#0369A1]",
  },
  {
    id: "home-task-compost-pot",
    emoji: "♻️",
    title: "Maceta reciclada o compost casero",
    subtitle:
      "Reutiliza un envase como maceta o prepara abono orgánico casero y súbelo como evidencia visual.",
    points: 30,
    tip: "Cáscaras de fruta, café y hojas secas son oro puro para tus plantas.",
    accentBg: "bg-[#F8F2DC]",
    accentText: "text-[#B45309]",
  },
];

export const HomeTasksModule: React.FC = () => {
  const { isObjectiveCompleted, verifyAndCompleteObjective } = useGame();

  const [activeTask, setActiveTask] = useState<HomeTask | null>(null);
  const [mediaDataUrl, setMediaDataUrl] = useState<string>("");
  const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const completedCount = HOME_TASKS.filter((t) =>
    isObjectiveCompleted(t.id)
  ).length;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith("video/");
    setMediaType(isVideo ? "video" : "image");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setMediaDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitEvidence = () => {
    if (!activeTask || !mediaDataUrl) return;
    setSubmitting(true);
    setTimeout(() => {
      verifyAndCompleteObjective(
        activeTask.id,
        activeTask.title,
        activeTask.points,
        "photo"
      );
      setSubmitting(false);
      setActiveTask(null);
      setMediaDataUrl("");
      setMediaType(null);
      setNote("");
    }, 500);
  };

  return (
    <section className="bg-[#F8FAF8] rounded-[2rem] border border-slate-200/80 p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DFF5E3] text-[#15803D] text-[10px] font-black uppercase tracking-widest mb-2">
            <Home className="w-3.5 h-3.5" />
            <span>Módulo de Tareas en Casa · Evidencia Visual</span>
          </div>
          <h3 className="text-lg sm:text-xl font-black font-heading text-[#18181A]">
            Retos Ecológicos desde tu Hogar
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            ¿Aún no sales al campo? Completa tareas reales en casa y gana EcoPuntos subiendo una foto o video corto.
          </p>
        </div>

        <div className="shrink-0 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-center shadow-2xs">
          <span className="text-base font-black font-heading text-[#1D5B34]">
            {completedCount}/{HOME_TASKS.length}
          </span>
          <span className="block text-[10px] font-bold text-slate-400 uppercase">
            Completadas
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {HOME_TASKS.map((task) => {
          const done = isObjectiveCompleted(task.id);
          return (
            <div
              key={task.id}
              className={`rounded-3xl p-4 border flex flex-col justify-between gap-3 transition-all ${
                done
                  ? "bg-emerald-50/70 border-emerald-200"
                  : "bg-white border-slate-200/90 hover:border-emerald-300 hover:shadow-md"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`w-10 h-10 rounded-2xl ${task.accentBg} ${task.accentText} flex items-center justify-center text-lg shadow-2xs`}
                  >
                    {task.emoji}
                  </span>
                  <span
                    className={`text-[11px] font-black px-2.5 py-1 rounded-full ${
                      done
                        ? "bg-emerald-600 text-white"
                        : "bg-emerald-100 text-[#15803D]"
                    }`}
                  >
                    {done ? "✓ Logrado" : `+${task.points} pts`}
                  </span>
                </div>

                <h4 className="text-sm font-black font-heading text-[#18181A] leading-snug mb-1.5">
                  {task.title}
                </h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {task.subtitle}
                </p>
              </div>

              <button
                type="button"
                disabled={done}
                onClick={() => {
                  setActiveTask(task);
                  setMediaDataUrl("");
                  setMediaType(null);
                  setNote("");
                }}
                className={`w-full py-2.5 rounded-xl text-xs font-black font-heading flex items-center justify-center gap-1.5 transition-transform active:scale-95 ${
                  done
                    ? "bg-emerald-100 text-emerald-800 cursor-default"
                    : "bg-[#18181A] hover:bg-zinc-800 text-white cursor-pointer"
                }`}
              >
                {done ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Completada (+{task.points} pts)</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Subir Foto / Video</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Modal de Evidencia Foto / Video */}
      {activeTask && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] max-w-md w-full p-6 border border-slate-200 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setActiveTask(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <span
                className={`w-11 h-11 rounded-2xl ${activeTask.accentBg} flex items-center justify-center text-xl shrink-0`}
              >
                {activeTask.emoji}
              </span>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700">
                  Tarea en Casa · +{activeTask.points} EcoPuntos
                </span>
                <h4 className="text-base font-black font-heading text-[#18181A] leading-tight">
                  {activeTask.title}
                </h4>
              </div>
            </div>

            <div className="bg-[#F8FAF8] border border-slate-200/80 rounded-2xl p-3 text-[11px] text-slate-600 mb-4 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Consejo:</strong> {activeTask.tip}
              </span>
            </div>

            <label className="block border-2 border-dashed border-emerald-400/60 bg-emerald-50/40 hover:bg-emerald-50 rounded-2xl p-5 text-center cursor-pointer transition-colors mb-3">
              <input
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={handleFileChange}
              />
              {mediaDataUrl ? (
                <div className="flex flex-col items-center gap-2">
                  {mediaType === "video" ? (
                    <video
                      src={mediaDataUrl}
                      controls
                      className="max-h-44 rounded-xl w-full object-cover"
                    />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={mediaDataUrl}
                      alt="Evidencia"
                      className="max-h-44 rounded-xl object-cover"
                    />
                  )}
                  <span className="text-[11px] font-bold text-emerald-700">
                    Archivo listo ✓ (haz clic para cambiar)
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-emerald-800">
                  <div className="flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    <Video className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-black">
                    Seleccionar Foto o Video
                  </span>
                  <span className="text-[10px] text-slate-500">
                    JPG, PNG, MP4 o WebM desde tu galería o cámara
                  </span>
                </div>
              )}
            </label>

            <input
              type="text"
              placeholder="Agrega una nota breve (ej. Mi primera Cantuta en maceta)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveTask(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!mediaDataUrl || submitting}
                onClick={handleSubmitEvidence}
                className="px-5 py-2.5 rounded-xl bg-[#1D5B34] hover:bg-[#154527] disabled:opacity-50 text-white text-xs font-black font-heading cursor-pointer"
              >
                {submitting
                  ? "Validando..."
                  : `Reclamar +${activeTask.points} EcoPuntos`}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
