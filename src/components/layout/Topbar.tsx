"use client";

import { Bell, Search, SunMedium, LifeBuoy } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const ROLE_LABELS = {
  admin: "Administrateur",
  vendeur: "Vendeur",
  compta: "Comptabilité",
} as const;

export const Topbar = () => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/70 bg-white/90 px-8 py-4 backdrop-blur">
      <div className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-2 shadow-sm">
        <Search size={16} className="text-slate-400" />
        <input
          placeholder="Rechercher produits, clients…"
          className="flex-1 bg-transparent text-sm text-slate-700 outline-none"
        />
        <button className="rounded-xl bg-white px-3 py-1 text-xs font-semibold text-slate-500 shadow-sm transition hover:text-slate-900">
          Ctrl + K
        </button>
      </div>
      <div className="ml-6 flex items-center gap-3">
        <button className="rounded-2xl border border-slate-200 bg-white p-2 text-slate-500 shadow-sm transition hover:bg-slate-50">
          <SunMedium size={18} />
        </button>
        <button className="relative rounded-2xl border border-slate-200 bg-white p-2 text-slate-500 shadow-sm transition hover:bg-slate-50">
          <Bell size={18} />
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-rose-500" />
        </button>
        <button className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50">
          <LifeBuoy size={16} className="mr-2 inline text-orange-500" />
          Support
        </button>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm shadow-sm">
          <p className="font-semibold text-slate-900">{user?.name}</p>
          <p className="text-xs text-slate-500">{user?.email}</p>
          <p className="text-[11px] uppercase tracking-wide text-slate-400">
            {user ? ROLE_LABELS[user.role] : "Rôle inconnu"}
          </p>
        </div>
      </div>
    </header>
  );
};

