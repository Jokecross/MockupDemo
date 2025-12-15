"use client";

import clsx from "clsx";
import { FormEvent, useMemo, useState } from "react";
import {
  Plus,
  Package,
  AlertTriangle,
  CircleDollarSign,
  Layers3,
} from "lucide-react";
import { useRetail } from "@/context/RetailContext";
import { useRoleGuard } from "@/hooks/useRoleGuard";
import { KpiCard } from "@/components/ui/KpiCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCurrency } from "@/lib/formatters";
import type { AppRoute } from "@/lib/roleAccess";

const boutiques = ["Toutes", "Boutique Centre-Ville", "Boutique Mall"] as const;
const categories = ["Toutes", "Robes", "Jeans", "Chaussures", "Accessoires", "Vestes", "Maille", "Chemises"] as const;
const statuses = ["Tous", "Stock bas", "Rupture"] as const;

export default function StockPage() {
  useRoleGuard(["/stock"] as AppRoute[]);
  const { products, getStockSnapshot, addProduct } = useRetail();
  const [boutique, setBoutique] = useState<(typeof boutiques)[number]>("Toutes");
  const [category, setCategory] = useState<(typeof categories)[number]>("Toutes");
  const [status, setStatus] = useState<(typeof statuses)[number]>("Tous");
  const [isModalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "Robes",
    price: "79",
    stock: "10",
    variants: "Taille 38 - Noir",
  });

  const snapshot = getStockSnapshot();

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const boutiqueOk =
        boutique === "Toutes" || product.boutique === boutique;
      const categoryOk =
        category === "Toutes" || product.category === category;
      const statusOk =
        status === "Tous" ||
        (status === "Stock bas" && product.status === "low") ||
        (status === "Rupture" && product.status === "out");
      return boutiqueOk && categoryOk && statusOk;
    });
  }, [products, boutique, category, status]);

  const handleCreateProduct = (event: FormEvent) => {
    event.preventDefault();
    addProduct({
      name: form.name,
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      variants: form.variants,
    });
    setModalOpen(false);
    setForm({
      name: "",
      category: "Robes",
      price: "79",
      stock: "10",
      variants: "",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Pilotage supply"
        title="Stock Administrateur"
        description="Suivi temps réel des références et des boutiques."
        icon={<Layers3 size={18} />}
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-sm"
          >
            <Plus size={16} />
            Nouveau produit
          </button>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <KpiCard
          label="Total produits"
          value={`${snapshot.totalProducts}`}
          sublabel="Références actives"
          icon={<Package size={18} />}
          accent="blue"
        />
        <KpiCard
          label="Valeur du stock"
          value={formatCurrency(snapshot.totalValue)}
          sublabel="Estimation TTC"
          icon={<CircleDollarSign size={18} />}
          accent="emerald"
        />
        <KpiCard
          label="Stock bas"
          value={`${snapshot.lowStock}`}
          sublabel="< 6 unités"
          icon={<AlertTriangle size={18} />}
          accent="amber"
        />
        <KpiCard
          label="Ruptures"
          value={`${snapshot.outOfStock}`}
          sublabel="À relancer"
          icon={<AlertTriangle size={18} />}
          accent="rose"
        />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
          <div>
            <p className="text-xs uppercase text-slate-400">Boutique</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {boutiques.map((shop) => (
                <button
                  key={shop}
                  onClick={() =>
                    setBoutique(shop as (typeof boutiques)[number])
                  }
                  className={clsx(
                    "rounded-full px-4 py-2 text-xs font-semibold shadow-sm",
                    boutique === shop
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-500 hover:text-slate-900",
                  )}
                >
                  {shop.replace("Boutique ", "")}
                </button>
              ))}
            </div>
          </div>
          <label className="text-sm text-slate-500">
            Catégorie
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as (typeof categories)[number])
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
            >
              {categories.map((cat) => (
                <option key={cat}>{cat}</option>
              ))}
            </select>
          </label>
          <label className="text-sm text-slate-500">
            Statut
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as (typeof statuses)[number])
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
            >
              {statuses.map((stat) => (
                <option key={stat}>{stat}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className={clsx(
              "rounded-3xl border bg-white p-5 shadow-sm",
              product.status === "low"
                ? "border-amber-100 bg-gradient-to-br from-amber-50 to-white"
                : product.status === "out"
                  ? "border-rose-100 bg-gradient-to-br from-rose-50 to-white"
                  : "border-slate-200",
            )}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {product.name}
                </p>
                <p className="text-xs text-slate-500">
                  {product.category} • {product.sku}
                </p>
              </div>
              <StatusBadge
                label={
                  product.status === "low"
                    ? "Stock bas"
                    : product.status === "out"
                      ? "Rupture"
                      : "Disponible"
                }
                status={
                  product.status === "low"
                    ? "warning"
                    : product.status === "out"
                      ? "danger"
                      : "info"
                }
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-sm text-slate-500">
              <div>
                <p className="text-xs uppercase">Boutique</p>
                <p className="font-semibold text-slate-900">
                  {product.boutique}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase">Stock total</p>
                <p className="font-semibold text-slate-900">
                  {product.stock} pcs
                </p>
              </div>
              <div>
                <p className="text-xs uppercase">Prix vente</p>
                <p className="font-semibold text-slate-900">
                  {formatCurrency(product.price)}
                </p>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
              Variantes principales :
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <span
                    key={variant.id}
                    className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold"
                  >
                    {variant.taille} • {variant.couleur} ({variant.stock})
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button className="text-sm font-semibold text-blue-600 underline-offset-4 hover:underline">
                Voir détail
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        title="Ajouter un produit"
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleCreateProduct} className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Nom du produit
            <input
              value={form.name}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, name: event.target.value }))
              }
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
              required
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Catégorie
            <select
              value={form.category}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, category: event.target.value }))
              }
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
            >
              {categories
                .filter((cat) => cat !== "Toutes")
                .map((cat) => (
                  <option key={cat}>{cat}</option>
                ))}
            </select>
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Prix TTC (€)
              <input
                type="number"
                value={form.price}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, price: event.target.value }))
                }
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Stock initial
              <input
                type="number"
                value={form.stock}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, stock: event.target.value }))
                }
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
              />
            </label>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Variantes (texte libre)
            <textarea
              value={form.variants}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, variants: event.target.value }))
              }
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
              rows={3}
            />
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

