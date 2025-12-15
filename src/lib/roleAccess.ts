import { Role } from "@/types";

export type AppRoute =
  | "/dashboard"
  | "/stock"
  | "/ventes"
  | "/clients"
  | "/recus"
  | "/rapports"
  | "/parametres";

export const ROUTE_ACCESS: Record<AppRoute, Role[]> = {
  "/dashboard": ["admin", "vendeur"],
  "/stock": ["admin"],
  "/ventes": ["admin", "vendeur"],
  "/clients": ["admin", "vendeur"],
  "/recus": ["admin", "vendeur", "compta"],
  "/rapports": ["admin", "compta"],
  "/parametres": ["admin"],
};

export const routeAllowed = (route: AppRoute, role?: Role | null) => {
  if (!role) return false;
  return ROUTE_ACCESS[route].includes(role);
};

export const firstRouteForRole = (role: Role): AppRoute =>
  (Object.keys(ROUTE_ACCESS) as AppRoute[]).find((route) =>
    ROUTE_ACCESS[route].includes(role),
  ) ?? "/dashboard";

