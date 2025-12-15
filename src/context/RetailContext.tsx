"use client";

import {
  ReactNode,
  createContext,
  useContext,
  useMemo,
  useState,
  useEffect,
} from "react";
import {
  Client,
  NewClientPayload,
  NewProductPayload,
  Product,
  Sale,
  SaleCreationPayload,
  StockSnapshot,
  Sector,
} from "@/types";
import { initialProducts } from "@/data/products";
import { initialClients } from "@/data/clients";
import { initialSales } from "@/data/sales";
import { useAuth } from "@/context/AuthContext";
import { SECTOR_DATA } from "@/data/sectors";

interface RetailContextValue {
  products: Product[];
  clients: Client[];
  sales: Sale[];
  addProduct: (payload: NewProductPayload) => void;
  addClient: (payload: NewClientPayload) => void;
  createSale: (payload: SaleCreationPayload) => Sale | null;
  getStockSnapshot: () => StockSnapshot;
}

const RetailContext = createContext<RetailContextValue | undefined>(undefined);

const generateId = (prefix: string) =>
  `${prefix}-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`;

const evaluateStatus = (stock: number): Product["status"] => {
  // Permet d’alimenter les badges “Stock bas / Rupture” dans toute l’app.
  if (stock <= 0) return "out";
  if (stock <= 6) return "low";
  return "ok";
};

export const RetailProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const sector: Sector = user?.sector ?? "fashion";
  const seed = SECTOR_DATA[sector] ?? SECTOR_DATA.fashion;

  const [products, setProducts] = useState<Product[]>(seed.products);
  const [clients, setClients] = useState<Client[]>(seed.clients);
  const [sales, setSales] = useState<Sale[]>(seed.sales);

  // Quand le secteur change (nouvel utilisateur), on recharge les seeds correspondants.
  useEffect(() => {
    setProducts(seed.products);
    setClients(seed.clients);
    setSales(seed.sales);
  }, [seed]);

  const addProduct = (payload: NewProductPayload) => {
    // Ajout instantané côté client pour simuler la création en back-office.
    setProducts((prev) => [
      {
        id: generateId("prod"),
        name: payload.name,
        category: payload.category,
        sku: payload.name.slice(0, 3).toUpperCase() + "-" + Date.now(),
        boutique: "Boutique Centre-Ville",
        price: payload.price,
        stock: payload.stock,
        status: evaluateStatus(payload.stock),
        variants: [
          {
            id: generateId("variant"),
            taille: "Unique",
            couleur: "Standard",
            stock: payload.stock,
          },
        ],
      },
      ...prev,
    ]);
  };

  const addClient = (payload: NewClientPayload) => {
    // CRM minimaliste : on empile simplement le client dans la liste locale.
    setClients((prev) => [
      {
        id: generateId("client"),
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        avgBasket: 0,
        lastVisit: new Date().toISOString(),
        totalOrders: 0,
      },
      ...prev,
    ]);
  };

  const createSale = (payload: SaleCreationPayload): Sale | null => {
    if (!payload.items.length) return null;

    // Reconstitue les lignes complètes (nom/prix) à partir du catalogue local.
    const mappedItems = payload.items.map((item) => {
      const product = products.find((prod) => prod.id === item.productId);
      return {
        productId: item.productId,
        name: product?.name ?? "Produit inconnu",
        quantity: item.quantity,
        unitPrice: product?.price ?? 0,
      };
    });

    const amountHT = mappedItems.reduce(
      (acc, line) => acc + line.unitPrice * line.quantity,
      0,
    );
    const tva = +(amountHT * 0.2).toFixed(2);
    const amountTTC = +(amountHT + tva).toFixed(2);

    const newSale: Sale = {
      id: generateId("sale"),
      date: new Date().toISOString(),
      boutique: payload.boutique,
      seller: payload.seller,
      role: payload.role,
      clientId: payload.clientId,
      amountHT: +amountHT.toFixed(2),
      tva,
      amountTTC,
      paymentMethod: "CB",
      items: mappedItems,
    };

    setSales((prev) => [newSale, ...prev]);

    // Après la vente, on décrémente les stocks et on recalcule le statut.
    setProducts((prev) =>
      prev.map((product) => {
        const line = payload.items.find(
          (item) => item.productId === product.id,
        );
        if (!line) return product;
        const updatedStock = Math.max(product.stock - line.quantity, 0);
        return {
          ...product,
          stock: updatedStock,
          status: evaluateStatus(updatedStock),
        };
      }),
    );

    if (payload.clientId) {
      // Mise à jour du CRM : panier moyen / dernières visites.
      setClients((prev) =>
        prev.map((client) => {
          if (client.id !== payload.clientId) return client;
          const newTotalOrders = client.totalOrders + 1;
          const newAvg =
            (client.avgBasket * client.totalOrders + amountTTC) /
            newTotalOrders;
          return {
            ...client,
            totalOrders: newTotalOrders,
            avgBasket: +newAvg.toFixed(2),
            lastVisit: newSale.date,
          };
        }),
      );
    }

    return newSale;
  };

  const getStockSnapshot = (): StockSnapshot => {
    // Résumé utilisé pour alimenter les cartes KPI de la page “Stock”.
    const totalProducts = products.length;
    const totalValue = products.reduce(
      (acc, product) => acc + product.stock * product.price,
      0,
    );

    return {
      totalProducts,
      totalValue: +totalValue.toFixed(2),
      lowStock: products.filter((p) => p.status === "low").length,
      outOfStock: products.filter((p) => p.status === "out").length,
    };
  };

  const value = useMemo(
    () => ({
      products,
      clients,
      sales,
      addProduct,
      addClient,
      createSale,
      getStockSnapshot,
    }),
    [products, clients, sales],
  );

  return (
    <RetailContext.Provider value={value}>{children}</RetailContext.Provider>
  );
};

export const useRetail = () => {
  const ctx = useContext(RetailContext);
  if (!ctx) {
    throw new Error("useRetail doit être utilisé dans RetailProvider");
  }
  return ctx;
};

