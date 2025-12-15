import { Sector } from "@/types";
import { productsFashion } from "./fashion/products";
import { salesFashion } from "./fashion/sales";
import { clientsFashion } from "./fashion/clients";
import { productsVape } from "./vape/products";
import { salesVape } from "./vape/sales";
import { clientsVape } from "./vape/clients";
import { productsFood } from "./food/products";
import { salesFood } from "./food/sales";
import { clientsFood } from "./food/clients";

export const SECTOR_DATA = {
  fashion: {
    products: productsFashion,
    sales: salesFashion,
    clients: clientsFashion,
  },
  vape: {
    products: productsVape,
    sales: salesVape,
    clients: clientsVape,
  },
  food: {
    products: productsFood,
    sales: salesFood,
    clients: clientsFood,
  },
} satisfies Record<
  Sector,
  { products: typeof productsFashion; sales: typeof salesFashion; clients: typeof clientsFashion }
>;

export const SECTOR_LABELS: Record<
  Sector,
  { title: string; tagline: string }
> = {
  fashion: { title: "STOR Retail", tagline: "Prêt-à-porter & chaussures" },
  vape: { title: "STOR Vape", tagline: "E-cigarettes & CBD" },
  food: { title: "STOR Food", tagline: "Restauration rapide" },
};

