"use client";

import { useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Boxes,
  BadgeEuro,
  Users,
  ReceiptText,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";
import clsx from "clsx";
import { useAuth } from "@/context/AuthContext";
import { useRetail } from "@/context/RetailContext";
import { routeAllowed } from "@/lib/roleAccess";
import { formatCurrency } from "@/lib/formatters";
import { SECTOR_LABELS } from "@/data/sectors";
import type { AppRoute } from "@/lib/roleAccess";

const NAV_ITEMS: {
  label: string;
  href: AppRoute;
  icon: LucideIcon;
  roles: string[];
}[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "vendeur"],
  },
  {
    label: "Stock",
    href: "/stock",
    icon: Boxes,
    roles: ["admin"],
  },
  {
    label: "Ventes / Caisse",
    href: "/ventes",
    icon: BadgeEuro,
    roles: ["admin", "vendeur"],
  },
  {
    label: "Clients",
    href: "/clients",
    icon: Users,
    roles: ["admin", "vendeur"],
  },
  {
    label: "Reçus",
    href: "/recus",
    icon: ReceiptText,
    roles: ["admin", "vendeur", "compta"],
  },
  {
    label: "Rapports",
    href: "/rapports",
    icon: BarChart3,
    roles: ["admin", "compta"],
  },
  {
    label: "Paramètres",
    href: "/parametres",
    icon: Settings,
    roles: ["admin"],
  },
];

export const Sidebar = () => {
  const { user, logout } = useAuth();
  const { sales, products } = useRetail();
  const pathname = usePathname();
  const router = useRouter();

  const items = useMemo(
    () =>
      // Ajuste la navigation visible selon les permissions du rôle connecté.
      NAV_ITEMS.filter((item) => routeAllowed(item.href as any, user?.role)),
    [user],
  );

  const sectorInfo =
    (user?.sector && SECTOR_LABELS[user.sector]) ?? SECTOR_LABELS["fashion"];

  const quickStats = useMemo(() => {
    const now = new Date();
    const todayCA = sales
      .filter((sale) => new Date(sale.date).toDateString() === now.toDateString())
      .reduce((acc, sale) => acc + sale.amountTTC, 0);
    const lowStock = products.filter((p) => p.status === "low").length;
    return {
      todayCA,
      lowStock,
    };
  }, [sales, products]);

  return (
    <aside className="fixed inset-y-0 left-0 flex h-screen w-64 flex-col overflow-y-auto border-r border-white/10 bg-slate-900 text-white">
      <div className="border-b border-white/10 px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 px-3 py-2 text-lg font-semibold tracking-wide">
            {sectorInfo.title.split(" ")[0]}
          </div>
          <div>
            <p className="text-sm uppercase text-white">
              {sectorInfo.title.split(" ")[1] ?? "Suite"}
            </p>
            <p className="text-xs text-slate-300">{sectorInfo.tagline}</p>
          </div>
        </div>
        <div className="mt-5 rounded-2xl bg-white/10 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-300">
            Aperçu rapide
          </p>
          <div className="mt-3 space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2">
              <span className="text-slate-200">Ventes du jour</span>
              <span className="font-semibold text-emerald-300">
                {formatCurrency(quickStats.todayCA)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2">
              <span className="text-slate-200">Stock bas</span>
              <span className="font-semibold text-amber-300">
                {quickStats.lowStock}
              </span>
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mt-3 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={clsx(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
                  isActive
                    ? "bg-white text-slate-900 shadow-lg"
                    : "text-slate-300 hover:bg-white/5 hover:text-white",
                )}
              >
                <div
                  className={clsx(
                    "flex h-8 w-8 items-center justify-center rounded-xl",
                    isActive ? "bg-orange-100 text-orange-600" : "bg-white/10",
                  )}
                >
                  <Icon size={16} />
                </div>
                <div className="flex-1 text-left">{item.label}</div>
                {isActive && (
                  <span className="h-2 w-2 rounded-full bg-orange-500" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="space-y-4 px-6 pb-6">
        <div className="rounded-lg border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-300">
            Connecté en tant que
          </p>
          <p className="text-sm font-semibold">{user?.name}</p>
          <p className="text-xs text-slate-400">{user?.role}</p>
        </div>

        <button
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm text-white transition hover:bg-white/10"
        >
          <LogOut size={16} />
          Se déconnecter
        </button>
      </div>
    </aside>
  );
};

