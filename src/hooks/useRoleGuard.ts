"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AppRoute, routeAllowed, firstRouteForRole } from "@/lib/roleAccess";

export const useRoleGuard = (allowed?: AppRoute[]) => {
  // Garde front : si la route n’est pas autorisée pour le rôle courant,
  // on redirige automatiquement vers la première page disponible.
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    if (
      allowed &&
      !allowed.some((route) => routeAllowed(route, user.role)) &&
      pathname !== "/"
    ) {
      router.replace(firstRouteForRole(user.role));
    }
  }, [user, loading, router, allowed, pathname]);

  return { user, loading };
};

