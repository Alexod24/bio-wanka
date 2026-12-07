"use client";

import React from "react";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  MapPin,
  Clock,
  Droplets,
  Sprout,
  Ruler,
  User,
} from "lucide-react";
import { useGame } from "@/context/GameContext";

export const AdminPanel: React.FC = () => {
  const { isAdmin, submissionRequests, reviewPlantRequest, approvedCommunityMissions } =
    useGame();

  if (!isAdmin) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-[2rem] p-8 text-center">
        <p className="text-sm font-black text-rose-800">
          Acceso exclusivo para administradores de BioWanka.
        </p>
      </div>
    );
  }

  const pendingRequests = submissionRequests.filter((r) => r.status === "pending");
  const reviewedRequests = submissionRequests.filter((r) => r.status !== "pending");

  const getTypeBadge = (type: string) => {
    if (type === "urgent_watering") {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-black bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
          <Droplets className="w-3 h-3" /> Riego Urgente
        </span>
      );
    }
    if (type === "care_task") {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-black bg-sky-100 text-sky-900 px-2.5 py-1 rounded-full">
          <Ruler className="w-3 h-3" /> Tarea de Cuidado
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-black bg-[#DFF5E3] text-[#15803D] px-2.5 py-1 rounded-full">
        <Sprout className="w-3 h-3" /> Nueva Planta
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300 pb-8">
      
      {/* Top Admin Header Summary */}
      <div className="bg-[#18181A] text-white rounded-[2rem] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-2.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Panel Exclusivo de Moderación · Admin</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black font-heading">
            Revisión de Solicitudes Ciudadanas
          </h2>
          <p className="text-xs text-zinc-400 mt-1 max-w-xl">
            Aprueba nuevas plantas, reportes de riego urgente o tareas de cuidado enviadas por la comunidad. Al aprobar, se crea automáticamente una nueva misión en el mapa para todos los usuarios.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-white/10 rounded-2xl px-4 py-3 text-center">
            <span className="text-2xl font-black text-amber-300 block leading-none">
              {pendingRequests.length}
            </span>
            <span className="text-[10px] font-bold text-zinc-300 uppercase">
              Pendientes
            </span>
          </div>
          <div className="bg-white/10 rounded-2xl px-4 py-3 text-center">
            <span className="text-2xl font-black text-emerald-400 block leading-none">
              {approvedCommunityMissions.length}
            </span>
            <span className="text-[10px] font-bold text-zinc-300 uppercase">
              Publicadas
            </span>
          </div>
        </div>
      </div>

      {/* Pending Requests List */}
      <div>
        <h3 className="text-sm sm:text-base font-black font-heading text-[#18181A] mb-3.5">
          Solicitudes por Confirmar ({pendingRequests.length})
        </h3>

        {pendingRequests.length === 0 ? (
          <div className="bg-[#F8FAF8] border border-slate-200 rounded-[2rem] p-8 text-center">
            <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-black text-[#18181A]">
              ¡Todo al día! No hay solicitudes pendientes.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Cuando un usuario envíe una nueva planta o tarea desde el mapa, aparecerá aquí para que la apruebes.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-[2rem] border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={req.photoUrl || "/assets/cantuta-mission.jpg"}
                    alt={req.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      {getTypeBadge(req.requestType)}
                      <span className="text-[10px] font-black text-[#15803D] bg-[#DFF5E3] px-2 py-0.5 rounded-full">
                        +{req.points} pts
                      </span>
                    </div>

                    <h4 className="text-base font-black font-heading text-[#18181A] truncate">
                      {req.name}
                    </h4>

                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {req.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 mt-2.5 text-[11px] font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <User className="w-3 h-3" /> {req.submittedByName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-emerald-600" /> {req.lat.toFixed(4)}, {req.lng.toFixed(4)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Admin Action Buttons */}
                <div className="flex items-center gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => reviewPlantRequest(req.id, "approved")}
                    className="flex-1 bg-[#1D5B34] hover:bg-[#154527] text-white py-2.5 rounded-xl text-xs font-black font-heading flex items-center justify-center gap-1.5 shadow-xs cursor-pointer active:scale-98"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Aprobar y Crear Misión</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewPlantRequest(req.id, "rejected")}
                    className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Rechazar</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reviewed History */}
      {reviewedRequests.length > 0 && (
        <div>
          <h3 className="text-sm font-black font-heading text-slate-500 mb-3">
            Historial de Revisiones ({reviewedRequests.length})
          </h3>
          <div className="flex flex-col gap-2">
            {reviewedRequests.map((req) => (
              <div
                key={req.id}
                className="bg-slate-50 border border-slate-200/70 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {getTypeBadge(req.requestType)}
                  <span className="font-bold text-[#18181A] truncate">{req.name}</span>
                  <span className="text-slate-400 hidden sm:inline">· por {req.submittedByName}</span>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-black shrink-0 ${
                    req.status === "approved"
                      ? "bg-[#DFF5E3] text-[#15803D]"
                      : "bg-rose-100 text-rose-700"
                  }`}
                >
                  {req.status === "approved" ? "✓ Aprobada" : "✕ Rechazada"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
