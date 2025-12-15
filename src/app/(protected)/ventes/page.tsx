"use client";

import clsx from "clsx";
import { useMemo, useState } from "react";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { useRetail } from "@/context/RetailContext";
import { useAuth } from "@/context/AuthContext";
import { useRoleGuard } from "@/hooks/useRoleGuard";
import { PageHeader } from "@/components/ui/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { formatCurrency } from "@/lib/formatters";
import type { AppRoute } from "@/lib/roleAccess";

interface CartLine {
  productId: string;
  quantity: number;
}

const boutiques = ["Boutique Centre-Ville", "Boutique Mall"] as const;

export default function VentesPage() {
  useRoleGuard(["/ventes"] as AppRoute[]);
  const { user } = useAuth();
  const { products, clients, createSale } = useRetail();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Tous");
  const [selectedBoutique, setSelectedBoutique] =
    useState<(typeof boutiques)[number]>("Boutique Centre-Ville");
  const [selectedClient, setSelectedClient] = useState("Client anonyme");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [confirmation, setConfirmation] = useState<{
    open: boolean;
    saleId?: string;
    total?: number;
    items?: number;
  }>({ open: false });

  const categories = ["Tous", ...Array.from(new Set(products.map((p) => p.category)))];

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesCategory =
        category === "Tous" || product.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  const cartWithDetails = cart.map((line) => {
    // On enrichit le panier avec les données produit à jour pour l’affichage.
    const product = products.find((p) => p.id === line.productId);
    return {
      ...line,
      product,
      subtotal: (product?.price ?? 0) * line.quantity,
    };
  });

  const totalHT = cartWithDetails.reduce((acc, line) => acc + line.subtotal, 0);
  const tva = +(totalHT * 0.2).toFixed(2);
  const totalTTC = +(totalHT + tva).toFixed(2);

  const handleAddToCart = (productId: string) => {
    setCart((prev) => {
      const exists = prev.find((line) => line.productId === productId);
      if (exists) {
        return prev.map((line) =>
          line.productId === productId
            ? { ...line, quantity: line.quantity + 1 }
            : line,
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line.productId === productId
            ? { ...line, quantity: Math.max(1, line.quantity + delta) }
            : line,
        )
        .filter((line) => line.quantity > 0),
    );
  };

  const removeLine = (productId: string) => {
    setCart((prev) => prev.filter((line) => line.productId !== productId));
  };

  const resetCart = () => {
    setCart([]);
    setSelectedClient("Client anonyme");
  };

  const handleValidateSale = () => {
    if (!cart.length || !user) return;
    // RetailContext s’occupe de créer la vente + décrémenter les stocks.
    const sale = createSale({
      boutique: selectedBoutique,
      seller: user.name,
      role: user.role,
      clientId:
        selectedClient === "Client anonyme"
          ? undefined
          : selectedClient,
      items: cart.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
      })),
    });

    if (!sale) return;
    setConfirmation({
      open: true,
      saleId: sale.id,
      total: sale.amountTTC,
      items: sale.items.reduce((acc, item) => acc + item.quantity, 0),
    });
    resetCart();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Point de vente"
        title="Caisse Administrateur"
        description="Accès multi-boutiques, création express et mise à jour automatique des stocks."
        icon={<ShoppingCart size={18} />}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center gap-4">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un produit par nom..."
              className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
            />
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
            >
              {categories.map((cat) => (
                <option key={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className={clsx(
                  "flex flex-col rounded-2xl border p-4",
                  product.status === "low"
                    ? "border-amber-100 bg-amber-50/70"
                    : product.status === "out"
                      ? "border-rose-100 bg-rose-50/70"
                      : "border-slate-200 bg-slate-50",
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {product.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {product.category} • Stock {product.stock}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {formatCurrency(product.price)}
                  </p>
                </div>
                <button
                  onClick={() => handleAddToCart(product.id)}
                  disabled={product.stock === 0}
                  className="mt-4 rounded-2xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                >
                  {product.stock === 0 ? "Rupture" : "Ajouter"}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-lg">
          <div className="space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Boutique
              <select
                value={selectedBoutique}
                onChange={(event) =>
                  setSelectedBoutique(
                    event.target.value as (typeof boutiques)[number],
                  )
                }
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
              >
                {boutiques.map((shop) => (
                  <option key={shop}>{shop}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Client
              <select
                value={selectedClient}
                onChange={(event) => setSelectedClient(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm"
              >
                <option>Client anonyme</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name} • {client.avgBasket}€
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-6 space-y-4">
            {cartWithDetails.map((line) => (
              <div
                key={line.productId}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {line.product?.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatCurrency(line.product?.price ?? 0)}
                    </p>
                  </div>
                  <button
                    onClick={() => removeLine(line.productId)}
                    className="rounded-full p-2 text-slate-400 hover:bg-white"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1">
                    <button onClick={() => updateQuantity(line.productId, -1)}>
                      <Minus size={14} />
                    </button>
                    <span className="text-sm font-semibold">
                      {line.quantity}
                    </span>
                    <button onClick={() => updateQuantity(line.productId, 1)}>
                      <Plus size={14} />
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {formatCurrency(line.subtotal)}
                  </p>
                </div>
              </div>
            ))}
            {!cart.length && (
              <p className="rounded-2xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
                Ajoutez des produits pour construire votre panier.
              </p>
            )}
          </div>

          <div className="mt-6 space-y-2 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Total HT</span>
              <span className="font-semibold text-slate-900">
                {formatCurrency(totalHT)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>TVA (20%)</span>
              <span className="font-semibold text-slate-900">
                {formatCurrency(tva)}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold text-slate-900">
              <span>Total TTC</span>
              <span>{formatCurrency(totalTTC)}</span>
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <button
              onClick={resetCart}
              className="flex-1 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
            >
              Annuler
            </button>
            <button
              onClick={handleValidateSale}
              disabled={!cart.length}
              className="flex-1 rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              Valider la vente
            </button>
          </div>
        </div>
      </div>

      <Modal
        title="Vente confirmée"
        isOpen={confirmation.open}
        onClose={() => setConfirmation({ open: false })}
      >
        <p className="text-sm text-slate-600">
          Votre vente #{confirmation.saleId} a été enregistrée avec succès.
        </p>
        <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
          <p>
            Montant total :{" "}
            <span className="font-semibold text-slate-900">
              {formatCurrency(confirmation.total ?? 0)}
            </span>
          </p>
          <p>
            Articles vendus :{" "}
            <span className="font-semibold text-slate-900">
              {confirmation.items ?? 0}
            </span>
          </p>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={() => setConfirmation({ open: false })}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
          >
            Imprimer le reçu
          </button>
          <button
            onClick={() => setConfirmation({ open: false })}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Nouvelle vente
          </button>
        </div>
      </Modal>
    </div>
  );
}

