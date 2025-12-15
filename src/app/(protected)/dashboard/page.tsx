"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import {
  TrendingUp,
  AlertTriangle,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRetail } from "@/context/RetailContext";
import { formatCurrency } from "@/lib/formatters";
import { KpiCard } from "@/components/ui/KpiCard";
import { SalesTrendChart } from "@/components/charts/SalesTrendChart";
import { RecentSalesTable } from "@/components/tables/RecentSalesTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { useRoleGuard } from "@/hooks/useRoleGuard";
import type { AppRoute } from "@/lib/roleAccess";

const boutiques = ["Toutes les boutiques", "Boutique Centre-Ville", "Boutique Mall"] as const;

const isWithinDays = (date: string, days: number) => {
  const target = new Date(date).getTime();
  const now = Date.now();
  return now - target <= days * 24 * 60 * 60 * 1000;
};

export default function DashboardPage() {
  useRoleGuard(["/dashboard"] as AppRoute[]);
  const { user } = useAuth();
  const { sales, products } = useRetail();
  const [boutique, setBoutique] =
    useState<(typeof boutiques)[number]>("Toutes les boutiques");

  const filteredSales = useMemo(() => {
    if (boutique === "Toutes les boutiques") return sales;
    return sales.filter((sale) => sale.boutique === boutique);
  }, [sales, boutique]);

  const caJour = filteredSales
    .filter((sale) => isWithinDays(sale.date, 1))
    .reduce((acc, sale) => acc + sale.amountTTC, 0);

  const caSemaine = filteredSales
    .filter((sale) => isWithinDays(sale.date, 7))
    .reduce((acc, sale) => acc + sale.amountTTC, 0);

  const caMois = filteredSales
    .filter((sale) => isWithinDays(sale.date, 30))
    .reduce((acc, sale) => acc + sale.amountTTC, 0);

  const alertesStock = products.reduce(
    (acc, product) => {
      if (product.status === "low") acc.low += 1;
      if (product.status === "out") acc.out += 1;
      return acc;
    },
    { low: 0, out: 0 },
  );

  const topProducts = useMemo(() => {
    const counts: Record<string, { name: string; sold: number }> = {};
    filteredSales.forEach((sale) => {
      sale.items.forEach((item) => {
        if (!counts[item.productId]) {
          counts[item.productId] = { name: item.name, sold: 0 };
        }
        counts[item.productId].sold += item.quantity;
      });
    });
    return Object.values(counts)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5);
  }, [filteredSales]);

  const trendData = useMemo(() => {
    const days = Array.from({ length: 7 }).map((_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      const label = date.toLocaleDateString("fr-FR", {
        weekday: "short",
      });
      const total = filteredSales
        .filter(
          (sale) =>
            new Date(sale.date).toDateString() === date.toDateString(),
        )
        .reduce((acc, sale) => acc + sale.amountTTC, 0);
      return { label, value: Math.round(total) };
    });
    return days;
  }, [filteredSales]);

  const vendeurMetrics = useMemo(() => {
    if (user?.role !== "vendeur") return null;
    const ownSales = filteredSales.filter((sale) => sale.seller === user.name);
    const caJourPerso = ownSales
      .filter((sale) => isWithinDays(sale.date, 1))
      .reduce((acc, sale) => acc + sale.amountTTC, 0);
    const ventesCount = ownSales.length;
    const top3 = Object.values(
      ownSales.reduce<Record<string, { name: string; sold: number }>>(
        (acc, sale) => {
          sale.items.forEach((item) => {
            if (!acc[item.productId]) {
              acc[item.productId] = { name: item.name, sold: 0 };
            }
            acc[item.productId].sold += item.quantity;
          });
          return acc;
        },
        {},
      ),
    )
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 3);
    return { ownSales, caJourPerso, ventesCount, top3 };
  }, [filteredSales, user]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Vue multi-boutiques"
        title="Dashboard Administrateur"
        description="Analyses consolidées : ventes, performance terrain et alertes opérationnelles."
        icon={<Sparkles size={18} />}
        actions={
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-2 py-1 shadow-sm">
            {boutiques.map((shop) => {
              const active = boutique === shop;
              return (
                <button
                  key={shop}
                  onClick={() => setBoutique(shop)}
                  className={clsx(
                    "rounded-2xl px-3 py-1 text-xs font-semibold transition",
                    active
                      ? "bg-slate-900 text-white"
                      : "text-slate-500 hover:text-slate-900",
                  )}
          >
                  {shop.replace("Boutique ", "")}
                </button>
              );
            })}
          </div>
        }
      />

      {user?.role === "vendeur" ? (
        <div className="grid gap-4 md:grid-cols-3">
          <KpiCard
            label="CA du jour"
            value={formatCurrency(vendeurMetrics?.caJourPerso ?? 0)}
            icon={<TrendingUp size={18} />}
            accent="blue"
            trend="+3,2 % vs hier"
            sublabel="Objectif 1 000 €"
          />
          <KpiCard
            label="Nombre de ventes"
            value={`${vendeurMetrics?.ventesCount ?? 0}`}
            icon={<ShoppingBag size={18} />}
            accent="emerald"
            trend="+1 vente / h"
          />
          <KpiCard
            label="Boutique assignée"
            value={user?.name.includes("Lucas") ? "Centre-Ville" : "Mall"}
            icon={<AlertTriangle size={18} />}
            accent="amber"
            sublabel="Top 3 produits ci-dessous"
          />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-4">
          <KpiCard
            label="CA du jour"
            value={formatCurrency(caJour)}
            sublabel="vs. hier +4.5%"
            icon={<TrendingUp size={18} />}
            trend="+4,5 % vs. hier"
            accent="blue"
          />
          <KpiCard
            label="CA semaine"
            value={formatCurrency(caSemaine)}
            sublabel="Objectif atteint 78%"
            icon={<ShoppingBag size={18} />}
            trend="+12 % vs. semaine dernière"
            accent="emerald"
          />
          <KpiCard
            label="CA mois"
            value={formatCurrency(caMois)}
            sublabel="Budget restant 21k€"
            icon={<TrendingUp size={18} />}
            accent="amber"
            trend="+8 % vs. N-1"
          />
          <KpiCard
            label="Alertes stock"
            value={`${alertesStock.low} bas / ${alertesStock.out} rupture`}
            sublabel="Prioriser réassort"
            icon={<AlertTriangle size={18} />}
            accent="rose"
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Évolution 7 derniers jours</p>
              <p className="text-lg font-semibold text-slate-900">
                Tendances des ventes
              </p>
            </div>
            <button className="rounded-2xl border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-500 hover:text-slate-900">
              Export
            </button>
          </div>
          <SalesTrendChart data={trendData} />
        </div>

        <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-violet-50 to-white p-5 shadow-sm">
          <p className="text-sm text-violet-600">Top produits ce mois-ci</p>
          <p className="text-lg font-semibold text-slate-900">
            Classement ventes
          </p>
          <div className="mt-4 space-y-3">
            {topProducts.map((item, index) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-2xl bg-white/70 px-3 py-2 text-sm shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-2xl bg-violet-100 font-semibold text-violet-600">
                    {index + 1}
                  </span>
                <div>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      Boutiques combinées
                  </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-slate-900">
                  {item.sold} ventes
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {user?.role === "vendeur" && vendeurMetrics ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Top produits du jour</p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {vendeurMetrics.top3.map((item) => (
              <div key={item.name} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">+{item.sold} ventes</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
        <RecentSalesTable sales={filteredSales} />
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Alertes priorité</p>
            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-2xl border border-amber-100 bg-amber-50/80 p-4 text-amber-800">
                <p className="font-semibold">Réassort vestes</p>
                <p className="text-xs">4 références sous les 5 unités</p>
              </div>
              <div className="rounded-2xl border border-rose-100 bg-rose-50/80 p-4 text-rose-800">
                <p className="font-semibold">Suivi ruptures</p>
                <p className="text-xs">{alertesStock.out} produits en rupture</p>
              </div>
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/80 p-4 text-emerald-800">
                <p className="font-semibold">Boutique la plus performante</p>
                <p className="text-xs">Boutique Centre-Ville</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

