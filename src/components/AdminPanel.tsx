"use client";

import React, { useState } from "react";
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
  UserCheck,
  QrCode,
  Calendar,
  Award,
} from "lucide-react";
import { useGame, type PlantSubmissionRequest } from "@/context/GameContext";

export const AdminPanel: React.FC = () => {
  const {
    isAdmin,
    submissionRequests,
    assignFieldVerification,
    approveOfficialPlant,
    rejectPlantRequest,
    approvedCommunityMissions,
  } = useGame();

  const [assigningId, setAssigningId] = useState<string | null>(null);
  const [inspectorInput, setInspectorInput] = useState("Ing. Rosa Quispe (Equipo BioWanka)");

  const [approvingReq, setApprovingReq] = useState<PlantSubmissionRequest | null>(null);
  const [sciNameInput, setSciNameInput] = useState("");
  const [familyInput, setFamilyInput] = useState("Fabaceae");
  const [qrInput, setQrInput] = useState("BWK-TARA-01");

  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  if (!isAdmin) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-[2rem] p-8 text-center">
        <p className="text-sm font-black text-rose-800">
          Acceso exclusivo para administradores de BioWanka. Inicia sesión con la cuenta de Geraldine.
        </p>
      </div>
    );
  }

  const activeQueue = submissionRequests.filter(
    (r) => r.status === "pending" || r.status === "assigned"
  );
  const reviewedQueue = submissionRequests.filter(
    (r) => r.status === "official" || r.status === "rejected"
  );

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
        <Sprout className="w-3 h-3" /> Nuevo Mapeo
      </span>
    );
  };

  const openApproveForm = (req: PlantSubmissionRequest) => {
    setApprovingReq(req);
    setSciNameInput(
      req.scientificName.replace(" (por confirmar)", "") || "Caesalpinia spinosa"
    );
    setFamilyInput(req.botanicalFamily || "Fabaceae");
    const slug = req.name
      .split(" ")[0]
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);
    setQrInput(`BWK-${slug || "PLANTA"}-01`);
    setAssigningId(null);
    setRejectingId(null);
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300 pb-8">
      {/* Top Admin Header Summary */}
      <div className="bg-[#18181A] text-white rounded-[2rem] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-2.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Curaduría Botánica · Vista Admin</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black font-heading">
            Panel de Curaduría y Verificación en Campo
          </h2>
          <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
            Asigna inspectores en campo, confirma taxonomía y código QR, y aprueba ejemplares oficiales. Al aprobar, el descubridor recibe{" "}
            <strong className="text-emerald-300">+150 EcoPuntos</strong> y sus créditos permanentes en la ficha oficial.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-white/10 rounded-2xl px-4 py-3 text-center">
            <span className="text-2xl font-black text-amber-300 block leading-none">
              {activeQueue.length}
            </span>
            <span className="text-[10px] font-bold text-zinc-300 uppercase">
              Por Curar
            </span>
          </div>
          <div className="bg-white/10 rounded-2xl px-4 py-3 text-center">
            <span className="text-2xl font-black text-emerald-400 block leading-none">
              {approvedCommunityMissions.length}
            </span>
            <span className="text-[10px] font-bold text-zinc-300 uppercase">
              Oficiales
            </span>
          </div>
        </div>
      </div>

      {/* Active Queue (Pending & Assigned) */}
      <div>
        <h3 className="text-sm sm:text-base font-black font-heading text-[#18181A] mb-3.5">
          Reportes en Curaduría ({activeQueue.length})
        </h3>

        {activeQueue.length === 0 ? (
          <div className="bg-[#F8FAF8] border border-slate-200 rounded-[2rem] p-8 text-center">
            <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-black text-[#18181A]">
              ¡Todo al día! No hay ejemplares pendientes de curaduría.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Cuando un usuario envíe un nuevo reporte desde + Registrar Planta, aparecerá aquí.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {activeQueue.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-[2rem] border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={req.photoUrl || "/assets/cantuta-mission.jpg"}
                    alt={req.name}
                    className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      {getTypeBadge(req.requestType)}
                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                          req.status === "assigned"
                            ? "bg-sky-100 text-sky-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {req.status === "assigned"
                          ? `🔍 Inspección asignada: ${req.assignedInspector}`
                          : "⏳ En revisión"}
                      </span>
                    </div>

                    <h4 className="text-base font-black font-heading text-[#18181A] truncate">
                      {req.name}
                    </h4>

                    <p className="text-xs text-slate-600 mt-1">
                      {req.description}
                    </p>

                    {req.traditionalUses && (
                      <p className="text-[11px] text-emerald-800 bg-emerald-50/70 px-2.5 py-1 rounded-lg mt-1.5">
                        <strong>Usos/Notas:</strong> {req.traditionalUses}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2.5 text-[11px] font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-1 text-[#18181A] font-bold">
                        <User className="w-3 h-3 text-emerald-700" />
                        {req.discoveredBy || req.submittedByName} ·{" "}
                        <span className="font-normal text-slate-500">
                          {req.discoveredByInstitution}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-emerald-600" />
                        {req.zoneReference || "Huancayo"} ({req.lat.toFixed(4)}, {req.lng.toFixed(4)})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {new Date(req.createdAt).toLocaleDateString("es-PE")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Inline Mini-Form: Assign Field Inspector */}
                {assigningId === req.id && (
                  <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 flex flex-col gap-2">
                    <label className="text-[11px] font-black text-sky-900">
                      Miembro del equipo asignado para verificación y placa QR:
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={inspectorInput}
                        onChange={(e) => setInspectorInput(e.target.value)}
                        placeholder="Ej: Ing. Rosa Quispe"
                        className="flex-1 text-xs px-3 py-2 rounded-xl border border-sky-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          assignFieldVerification(req.id, inspectorInput);
                          setAssigningId(null);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-black cursor-pointer"
                      >
                        Asignar
                      </button>
                    </div>
                  </div>
                )}

                {/* Inline Mini-Form: Approve as Official Specimen */}
                {approvingReq?.id === req.id && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                        <QrCode className="w-3.5 h-3.5 text-emerald-700" />
                        Confirmar Datos Oficiales (+150 EcoPuntos al descubridor)
                      </span>
                      <button
                        type="button"
                        onClick={() => setApprovingReq(null)}
                        className="text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Cerrar
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={sciNameInput}
                        onChange={(e) => setSciNameInput(e.target.value)}
                        placeholder="Nombre científico"
                        className="text-xs px-2.5 py-2 rounded-xl border border-emerald-200 bg-white"
                      />
                      <input
                        type="text"
                        value={familyInput}
                        onChange={(e) => setFamilyInput(e.target.value)}
                        placeholder="Familia botánica"
                        className="text-xs px-2.5 py-2 rounded-xl border border-emerald-200 bg-white"
                      />
                      <input
                        type="text"
                        value={qrInput}
                        onChange={(e) => setQrInput(e.target.value)}
                        placeholder="Código QR asignado"
                        className="text-xs px-2.5 py-2 rounded-xl border border-emerald-200 bg-white font-mono uppercase"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        approveOfficialPlant(req.id, {
                          scientificName: sciNameInput,
                          botanicalFamily: familyInput,
                          qrCode: qrInput,
                        });
                        setApprovingReq(null);
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#1D5B34] hover:bg-[#154527] text-white text-xs font-black cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirmar Oficial y Otorgar +150 pts</span>
                    </button>
                  </div>
                )}

                {/* Inline Mini-Form: Reject with reason */}
                {rejectingId === req.id && (
                  <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 flex flex-col gap-2">
                    <label className="text-[11px] font-black text-rose-900">
                      Motivo de rechazo / observación:
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Ej: Especie no nativa o registro duplicado"
                        className="flex-1 text-xs px-3 py-2 rounded-xl border border-rose-200 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          rejectPlantRequest(req.id, rejectReason);
                          setRejectingId(null);
                          setRejectReason("");
                        }}
                        className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer"
                      >
                        Confirmar
                      </button>
                    </div>
                  </div>
                )}

                {/* Main Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setAssigningId(assigningId === req.id ? null : req.id);
                      setApprovingReq(null);
                      setRejectingId(null);
                    }}
                    className="px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 text-[11px] font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Asignar verificación</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openApproveForm(req)}
                    className="flex-1 bg-[#1D5B34] hover:bg-[#154527] text-white py-2 px-3 rounded-xl text-[11px] font-black font-heading flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Aprobar Oficial (+150 pts)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRejectingId(rejectingId === req.id ? null : req.id);
                      setAssigningId(null);
                      setApprovingReq(null);
                    }}
                    className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Rechazar</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reviewed / Official History */}
      {reviewedQueue.length > 0 && (
        <div>
          <h3 className="text-sm font-black font-heading text-slate-600 mb-3">
            Historial de Curaduría ({reviewedQueue.length})
          </h3>
          <div className="space-y-2.5">
            {reviewedQueue.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={req.photoUrl || "/assets/cantuta-mission.jpg"}
                    alt={req.name}
                    className="w-11 h-11 rounded-xl object-cover shrink-0 border border-slate-200"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-black text-[#18181A] truncate">
                      {req.name}{" "}
                      {req.scientificName && (
                        <span className="italic font-normal text-slate-500">
                          ({req.scientificName})
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      🏅 Descubierto por: <strong>{req.discoveredBy}</strong> ·{" "}
                      {req.discoveredByInstitution}
                      {req.assignedQrCode ? ` · QR: ${req.assignedQrCode}` : ""}
                      {req.rejectionReason ? ` · Motivo: ${req.rejectionReason}` : ""}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 text-[10px] font-black px-3 py-1 rounded-full inline-flex items-center gap-1 ${
                    req.status === "official"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rose-100 text-rose-700"
                  }`}
                >
                  {req.status === "official" ? (
                    <>
                      <Award className="w-3 h-3" />
                      <span>Oficial en Mapa</span>
                    </>
                  ) : (
                    <span>Observada</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
