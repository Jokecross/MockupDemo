"use client";

import { useMemo, useState } from "react";
import { BarChart3, FileDown, SlidersHorizontal } from "lucide-react";
import { useRetail } from "@/context/RetailContext";
import { useRoleGuard } from "@/hooks/useRoleGuard";
import { PageHeader } from "@/components/ui/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { SalesTrendChart } from "@/components/charts/SalesTrendChart";
import { CategoryPieChart } from "@/components/charts/CategoryPieChart";
import { formatCurrency } from "@/lib/formatters";
import type { AppRoute } from "@/lib/roleAccess";

const boutiques = ["Toutes", "Boutique Centre-Ville", "Boutique Mall"] as const;
const periods = ["Ce mois", "Mois dernier", "90 jours"] as const;
const metrics = ["Chiffre d’affaires", "Marges", "Nombre de commandes"] as const;

const monthsAgo = (date: string, months: number) => {
  const target = new Date(date);
  const now = new Date();
  const currentMonths = now.getFullYear() * 12 + now.getMonth();
  const targetMonths = target.getFullYear() * 12 + target.getMonth();
  return currentMonths - targetMonths <= months;
};

export default function RapportsPage() {
  useRoleGuard(["/rapports"] as AppRoute[]);
  const { sales, products } = useRetail();
  const [boutique, setBoutique] = useState<(typeof boutiques)[number]>("Toutes");
  const [period, setPeriod] = useState<(typeof periods)[number]>("Ce mois");
  const [metric, setMetric] =
    useState<(typeof metrics)[number]>("Chiffre d’affaires");

  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      const matchBoutique =
        boutique === "Toutes" || sale.boutique === boutique;
      const matchPeriod =
        period === "Ce mois"
          ? monthsAgo(sale.date, 0)
          : period === "Mois dernier"
            ? monthsAgo(sale.date, 1)
            : monthsAgo(sale.date, 3);
      return matchBoutique && matchPeriod;
    });
  }, [sales, boutique, period]);

  const chiffreAffaires = filteredSales.reduce(
    (acc, sale) => acc + sale.amountTTC,
    0,
  );
  const commandes = filteredSales.length;
  const clientsActifs = new Set(
    filteredSales.map((sale) => sale.clientId ?? sale.id),
  ).size;
  const produitsVendus = filteredSales.reduce(
    (acc, sale) =>
      acc + sale.items.reduce((sum, item) => sum + item.quantity, 0),
    0,
  );
  const margeSimulee = chiffreAffaires * 0.52;

  const trendData = Array.from({ length: 6 }).map((_, index) => {
    const month = new Date();
    month.setMonth(month.getMonth() - (5 - index));
    const label = month.toLocaleDateString("fr-FR", { month: "short" });
    const total = filteredSales
      .filter(
        (sale) => new Date(sale.date).getMonth() === month.getMonth(),
      )
      .reduce((acc, sale) => acc + sale.amountTTC, 0);
    return { label, value: Math.round(total) };
  });

  const categoryLookup = useMemo(() => {
    // Relie rapidement un productId à sa catégorie pour alimenter les rapports.
    const map = new Map<string, string>();
    products.forEach((product) => map.set(product.id, product.category));
    return map;
  }, [products]);

  const pieData = useMemo(() => {
    // Répartition par familles clés demandées (Robes, Jeans, etc.).
    const categories = filteredSales.reduce<Record<string, number>>(
      (acc, sale) => {
        sale.items.forEach((item) => {
          const category = categoryLookup.get(item.productId) ?? "Autres";
          acc[category] = (acc[category] ?? 0) + item.quantity;
        });
        return acc;
      },
      {},
    );

    const ordered = ["Robes", "Jeans", "Chaussures", "Accessoires"];
    const dataset = ordered.map((category) => ({
      name: category,
      value: categories[category] ?? 0,
    }));

    const autres = Object.entries(categories)
      .filter(([category]) => !ordered.includes(category))
      .reduce((sum, [, value]) => sum + value, 0);

    if (autres > 0) {
      dataset.push({ name: "Autres", value: autres });
    }

    return dataset;
  }, [filteredSales, categoryLookup]);

  const exportData = (type: "PDF" | "CSV") => {
    alert(`Export ${type} simulé pour ${filteredSales.length} transactions.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Direction"
        title="Rapports & Analyses"
        description="Synthèse financière et opérationnelle pour la comptabilité."
        icon={<SlidersHorizontal size={18} />}
        actions={
          <div className="flex flex-wrap gap-3">
            <select
              value={boutique}
              onChange={(event) =>
                setBoutique(event.target.value as (typeof boutiques)[number])
              }
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm"
            >
              {boutiques.map((shop) => (
                <option key={shop}>{shop}</option>
              ))}
            </select>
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
            <select
              value={metric}
              onChange={(event) =>
                setMetric(event.target.value as (typeof metrics)[number])
              }
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm"
            >
              {metrics.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <KpiCard
          label="CA période"
          value={formatCurrency(chiffreAffaires)}
          sublabel={period}
          icon={<BarChart3 size={18} />}
        />
        <KpiCard
          label="Marges simulées"
          value={formatCurrency(margeSimulee)}
          sublabel="52 %"
          icon={<BarChart3 size={18} />}
          accent="emerald"
        />
        <KpiCard
          label="Clients actifs"
          value={`${clientsActifs}`}
          sublabel="commandes uniques"
          icon={<BarChart3 size={18} />}
          accent="amber"
        />
        <KpiCard
          label="Produits vendus"
          value={`${produitsVendus}`}
          sublabel="Unités"
          icon={<BarChart3 size={18} />}
          accent="rose"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Performance mensuelle</p>
              <p className="text-lg font-semibold text-slate-900">{metric}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => exportData("PDF")}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"
              >
                <FileDown size={14} />
                Export PDF
              </button>
              <button
                onClick={() => exportData("CSV")}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"
              >
                <FileDown size={14} />
                Export CSV
              </button>
            </div>
          </div>
          <SalesTrendChart data={trendData} />
        </div>
        <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-indigo-50 to-white p-5 shadow-sm">
          <p className="text-sm text-indigo-600">Répartition par catégorie</p>
          <p className="text-lg font-semibold text-slate-900">Top 5</p>
          <CategoryPieChart data={pieData} />
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">Synthèse commandes</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <p>Total commandes</p>
            <p className="text-2xl font-semibold text-slate-900">
              {commandes}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <p>Ticket moyen</p>
            <p className="text-2xl font-semibold text-slate-900">
              {formatCurrency(commandes ? chiffreAffaires / commandes : 0)}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <p>TVA collectée</p>
            <p className="text-2xl font-semibold text-slate-900">
              {formatCurrency(chiffreAffaires * 0.2)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

