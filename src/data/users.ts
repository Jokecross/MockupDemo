import { Role, Sector, UserAccount } from "@/types";

interface RoleMetadata {
  defaultPath: string;
  label: string;
}

export const ROLE_METADATA: Record<Role, RoleMetadata> = {
  admin: { defaultPath: "/dashboard", label: "Administrateur" },
  vendeur: { defaultPath: "/dashboard", label: "Vendeur" },
  compta: { defaultPath: "/rapports", label: "Comptabilité" },
};

export const DEMO_USERS: UserAccount[] = [
  {
    name: "Amandine Lefèvre",
    email: "admin@stor-retail.fr",
    password: "admin123",
    role: "admin",
    sector: "fashion",
  },
  {
    name: "Lucas Martin",
    email: "vendeur1@stor-retail.fr",
    password: "vendeur123",
    role: "vendeur",
    sector: "fashion",
  },
  {
    name: "Sophie Bernard",
    email: "compta@stor-retail.fr",
    password: "compta123",
    role: "compta",
    sector: "fashion",
  },
  // Comptes dédiés aux autres secteurs (vape/CBD, food)
  {
    name: "Admin Vape",
    email: "admin@stor-vape.fr",
    password: "admin123",
    role: "admin",
    sector: "vape",
  },
  {
    name: "Admin Food",
    email: "admin@stor-food.fr",
    password: "admin123",
    role: "admin",
    sector: "food",
  },
];

