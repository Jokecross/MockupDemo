"use client";

import { useState } from "react";
import { useRoleGuard } from "@/hooks/useRoleGuard";
import { PageHeader } from "@/components/ui/PageHeader";
import { DEMO_USERS } from "@/data/users";
import type { AppRoute } from "@/lib/roleAccess";

export default function ParametresPage() {
  useRoleGuard(["/parametres"] as AppRoute[]);
  const [boutique, setBoutique] = useState({
    name: "STOR Retail - Flagship",
    address: "12 rue du Commerce, 75002 Paris",
    tva: "20",
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Paramètres"
        description="Gestion des utilisateurs et informations boutique."
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-semibold text-slate-900">Utilisateurs</p>
        <p className="text-xs text-slate-500">
          Comptes disponibles pour la démonstration
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {DEMO_USERS.map((user) => (
            <div
              key={user.email}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
            >
              <p className="text-sm font-semibold text-slate-900">
                {user.name}
              </p>
              <p className="text-xs uppercase text-slate-500">
                Rôle : {user.role}
              </p>
              <p className="mt-2 text-xs text-slate-500">{user.email}</p>
              <p className="text-xs text-slate-500">
                Mot de passe : {user.password}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-semibold text-slate-900">Boutique</p>
        <p className="text-xs text-slate-500">
          Informations utilisées dans les rapports et les reçus.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="text-sm text-slate-600">
            Nom de la boutique
            <input
              value={boutique.name}
              onChange={(event) =>
                setBoutique((prev) => ({ ...prev, name: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Adresse
            <input
              value={boutique.address}
              onChange={(event) =>
                setBoutique((prev) => ({
                  ...prev,
                  address: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Taux de TVA (%)
            <input
              value={boutique.tva}
              onChange={(event) =>
                setBoutique((prev) => ({ ...prev, tva: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
            />
          </label>
        </div>
        <div className="mt-4 flex justify-end">
          <button className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
            Enregistrer (simulé)
          </button>
        </div>
      </div>
    </div>
  );
}

