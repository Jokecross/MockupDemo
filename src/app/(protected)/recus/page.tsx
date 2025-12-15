"use client";

import { useMemo, useState } from "react";
import { FileText, ReceiptText, TrendingUp, Printer } from "lucide-react";
import { useRetail } from "@/context/RetailContext";
import { useRoleGuard } from "@/hooks/useRoleGuard";
import { PageHeader } from "@/components/ui/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { Modal } from "@/components/ui/Modal";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import type { AppRoute } from "@/lib/roleAccess";

const periods = ["Aujourd’hui", "Cette semaine", "Ce mois"] as const;

const matchesPeriod = (date: string, period: (typeof periods)[number]) => {
  const now = new Date();
  const target = new Date(date);
  if (period === "Aujourd’hui") {
    return now.toDateString() === target.toDateString();
  }
  if (period === "Cette semaine") {
    const diff =
      (now.getTime() - target.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 7;
  }
  return now.getMonth() === target.getMonth();
};

export default function RecusPage() {
  useRoleGuard(["/recus"] as AppRoute[]);
  const { sales } = useRetail();
  const [period, setPeriod] = useState<(typeof periods)[number]>("Aujourd’hui");
  const [receiptId, setReceiptId] = useState<string | null>(null);

  const filteredSales = useMemo(
    () => sales.filter((sale) => matchesPeriod(sale.date, period)),
    [sales, period],
  );

  const chiffreAffaires = filteredSales.reduce(
    (acc, sale) => acc + sale.amountTTC,
    0,
  );
  const panierMoyen =
    filteredSales.length > 0
      ? chiffreAffaires / filteredSales.length
      : 0;

  const receiptSale = filteredSales.find((sale) => sale.id === receiptId);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Comptabilité"
        title="Rapports de caisse"
        description="Consultez les transactions et exportez les tickets."
        icon={<Printer size={18} />}
        actions={
          <select
            value={period}
            onChange={(event) =>
              setPeriod(event.target.value as (typeof periods)[number])
            }
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm"
          >
            {periods.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <KpiCard
          label="Chiffre d’affaires"
          value={formatCurrency(chiffreAffaires)}
          sublabel={`Période: ${period}`}
          icon={<TrendingUp size={18} />}
          accent="blue"
        />
        <KpiCard
          label="Transactions"
          value={`${filteredSales.length}`}
          sublabel="Tickets encaissés"
          icon={<ReceiptText size={18} />}
          accent="emerald"
        />
        <KpiCard
          label="Panier moyen"
          value={formatCurrency(panierMoyen)}
          sublabel="Incluant TVA"
          icon={<FileText size={18} />}
          accent="amber"
        />
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs uppercase text-slate-500">
              <th className="px-5 py-3">Date / heure</th>
              <th className="px-5 py-3">Montant TTC</th>
              <th className="px-5 py-3">Vendeur</th>
              <th className="px-5 py-3">Boutique</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filteredSales.map((sale) => (
              <tr
                key={sale.id}
                className="border-t border-slate-100 text-slate-700"
              >
                <td className="px-5 py-3">{formatDateTime(sale.date)}</td>
                <td className="px-5 py-3 font-semibold text-slate-900">
                  {formatCurrency(sale.amountTTC)}
                </td>
                <td className="px-5 py-3">{sale.seller}</td>
                <td className="px-5 py-3">{sale.boutique}</td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => setReceiptId(sale.id)}
                    className="text-sm font-semibold text-blue-600"
                  >
                    Voir reçu
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        title="Aperçu du reçu"
        isOpen={Boolean(receiptSale)}
        onClose={() => setReceiptId(null)}
        width="max-w-md"
      >
        {receiptSale && (
          <div className="space-y-3 rounded-2xl bg-slate-50 p-4 text-sm">
            <p className="text-center text-xs text-slate-500">
              Boutique {receiptSale.boutique}
            </p>
            <p className="text-center text-lg font-semibold text-slate-900">
              Reçu #{receiptSale.id}
            </p>
            <p className="text-center text-xs text-slate-500">
              {formatDateTime(receiptSale.date)}
            </p>
            <div className="border-y border-dashed border-slate-300 py-3 text-xs">
              {receiptSale.items.map((item) => (
                <div key={item.productId} className="flex justify-between">
                  <span>
                    {item.name} x {item.quantity}
                  </span>
                  <span>{formatCurrency(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="text-sm text-slate-600">
              <div className="flex justify-between">
                <span>Total HT</span>
                <span>{formatCurrency(receiptSale.amountHT)}</span>
              </div>
              <div className="flex justify-between">
                <span>TVA (20%)</span>
                <span>{formatCurrency(receiptSale.tva)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-slate-900">
                <span>Total TTC</span>
                <span>{formatCurrency(receiptSale.amountTTC)}</span>
              </div>
            </div>
            <p className="text-center text-xs text-slate-400">
              Paiement {receiptSale.paymentMethod}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

