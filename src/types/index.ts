export type Role = "admin" | "vendeur" | "compta";

export type Sector = "fashion" | "vape" | "food";

export interface AuthUser {
  name: string;
  email: string;
  role: Role;
  sector: Sector;
}

export interface UserAccount extends AuthUser {
  password: string;
}

export interface ProductVariant {
  id: string;
  taille: string;
  couleur: string;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  sku: string;
  boutique: "Boutique Centre-Ville" | "Boutique Mall";
  price: number;
  stock: number;
  status: "ok" | "low" | "out";
  variants: ProductVariant[];
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  lastVisit: string;
  avgBasket: number;
  totalOrders: number;
}

export interface SaleItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Sale {
  id: string;
  date: string;
  boutique: "Boutique Centre-Ville" | "Boutique Mall";
  seller: string;
  role: Role;
  clientId?: string;
  amountHT: number;
  tva: number;
  amountTTC: number;
  paymentMethod: "CB" | "Espèces" | "Mobile";
  items: SaleItem[];
}

export interface StockSnapshot {
  totalProducts: number;
  totalValue: number;
  lowStock: number;
  outOfStock: number;
}

export interface NewProductPayload {
  name: string;
  category: string;
  price: number;
  stock: number;
  variants: string;
}

export interface NewClientPayload {
  name: string;
  email: string;
  phone: string;
}

export interface SaleCreationPayload {
  boutique: "Boutique Centre-Ville" | "Boutique Mall";
  seller: string;
  role: Role;
  clientId?: string;
  items: {
    productId: string;
    quantity: number;
  }[];
}

