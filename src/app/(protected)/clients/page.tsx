"use client";

import { useMemo, useState } from "react";
import { Users, Phone, Mail } from "lucide-react";
import { useRetail } from "@/context/RetailContext";
import { useRoleGuard } from "@/hooks/useRoleGuard";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { Modal } from "@/components/ui/Modal";
import { formatCurrency, formatDate } from "@/lib/formatters";
import type { AppRoute } from "@/lib/roleAccess";

export default function ClientsPage() {
  useRoleGuard(["/clients"] as AppRoute[]);
  const { clients, addClient, sales } = useRetail();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [isNewClient, setIsNewClient] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });

  const filteredClients = useMemo(() => {
    return clients.filter((client) =>
      client.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [clients, search]);

  const detailClient = clients.find((client) => client.id === detailId);
  const detailPurchases = sales.filter((sale) => sale.clientId === detailId);

  const handleSubmitNew = (event: React.FormEvent) => {
    event.preventDefault();
    addClient(form);
    setForm({ name: "", email: "", phone: "" });
    setIsNewClient(false);
  };

  const totalActive = clients.filter((client) =>
    sales.some((sale) => sale.clientId === client.id),
  ).length;

  const panierMoyen = (
    clients.reduce((acc, client) => acc + client.avgBasket, 0) / clients.length
  ).toFixed(2);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clients & CRM"
        description="Suivez les meilleurs clients et leurs historiques d’achat."
        actions={
          user?.role !== "compta" && (
            <button
              onClick={() => setIsNewClient(true)}
              className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Nouveau client
            </button>
          )
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <KpiCard
          label="Clients actifs"
          value={`${totalActive}`}
          sublabel="Acheteurs sur les 30j"
          icon={<Users size={18} />}
        />
        <KpiCard
          label="Panier moyen"
          value={`${panierMoyen} €`}
          sublabel="Sur l’ensemble du portefeuille"
          icon={<Mail size={18} />}
          accent="emerald"
        />
        <KpiCard
          label="Derniers ajouts"
          value={`+${clients.slice(0, 5).length} cette semaine`}
          sublabel="Base clients en croissance"
          icon={<Phone size={18} />}
          accent="amber"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher un client..."
            className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
          />
        </div>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs uppercase text-slate-500">
              <th className="px-5 py-3">Nom</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Téléphone</th>
              <th className="px-5 py-3">Dernière visite</th>
              <th className="px-5 py-3">Panier moyen</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.map((client) => (
              <tr
                key={client.id}
                className="border-t border-slate-100 text-slate-700"
              >
                <td className="px-5 py-3 font-semibold text-slate-900">
                  {client.name}
                </td>
                <td className="px-5 py-3">{client.email}</td>
                <td className="px-5 py-3">{client.phone}</td>
                <td className="px-5 py-3">
                  {formatDate(client.lastVisit)}
                </td>
                <td className="px-5 py-3">
                  {formatCurrency(client.avgBasket)}
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => setDetailId(client.id)}
                    className="text-sm font-semibold text-blue-600"
                  >
                    Voir fiche
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        title={detailClient ? detailClient.name : ""}
        isOpen={Boolean(detailClient)}
        onClose={() => setDetailId(null)}
      >
        {detailClient && (
          <div className="space-y-4 text-sm text-slate-600">
            <p>
              Email : <strong>{detailClient.email}</strong>
            </p>
            <p>
              Téléphone : <strong>{detailClient.phone}</strong>
            </p>
            <p>
              Dernière visite : <strong>{formatDate(detailClient.lastVisit)}</strong>
            </p>
            <p>
              Panier moyen : <strong>{formatCurrency(detailClient.avgBasket)}</strong>
            </p>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">
                Historique des achats
              </p>
              <div className="mt-3 space-y-3">
                {detailPurchases.map((sale) => (
                  <div
                    key={sale.id}
                    className="rounded-xl border border-slate-200 bg-white p-3"
                  >
                    <p className="text-xs text-slate-500">
                      {formatDate(sale.date)} - {sale.boutique}
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      {formatCurrency(sale.amountTTC)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {sale.items.map((item) => item.name).join(", ")}
                    </p>
                  </div>
                ))}
                {!detailPurchases.length && (
                  <p className="text-xs text-slate-500">
                    Aucun achat enregistré.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        title="Nouveau client"
        isOpen={isNewClient}
        onClose={() => setIsNewClient(false)}
      >
        <form onSubmit={handleSubmitNew} className="space-y-4 text-sm">
          <label className="block text-slate-600">
            Nom complet
            <input
              value={form.name}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, name: event.target.value }))
              }
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2"
              required
            />
          </label>
          <label className="block text-slate-600">
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, email: event.target.value }))
              }
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2"
              required
            />
          </label>
          <label className="block text-slate-600">
            Téléphone
            <input
              value={form.phone}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, phone: event.target.value }))
              }
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2"
              required
            />
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsNewClient(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white"
            >
              Ajouter
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

