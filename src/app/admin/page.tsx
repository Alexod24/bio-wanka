"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AdminPanel } from "@/components/AdminPanel";
import { useGame } from "@/context/GameContext";

export default function AdminPage() {
  const { isAuthenticated, isAdmin } = useGame();

  return (
    <div className="min-h-screen bg-[#18181A] p-3 sm:p-6 font-sans antialiased">
      <div className="max-w-6xl mx-auto bg-white rounded-[2.2rem] p-5 sm:p-8 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <Link
              href="/explora"
              className="px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-black text-[#18181A] flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver a /explora</span>
            </Link>
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#1D5B34] bg-[#DFF5E3] px-3 py-1.5 rounded-full">
              <ShieldCheck className="w-4 h-4" />
              <span>BioWanka · /admin</span>
            </span>
          </div>
        </div>

        {!isAuthenticated || !isAdmin ? (
          <div className="bg-amber-50 border border-amber-200 rounded-3xl p-8 text-center">
            <p className="text-sm font-black text-amber-900 mb-3">
              Inicia sesión con la cuenta de administradora (geraldine@biowanka.edu.pe) para acceder a la Curaduría Botánica.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#18181A] text-white text-xs font-black"
            >
              Ir a Iniciar Sesión
            </Link>
          </div>
        ) : (
          <AdminPanel />
        )}
      </div>
    </div>
  );
}
