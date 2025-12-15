"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { AuthUser } from "@/types";
import { DEMO_USERS } from "@/data/users";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; message?: string; user?: AuthUser }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const STORAGE_KEY = "stor-retail-user";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // On relit l’utilisateur stocké en local pour conserver la session de démo.
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as AuthUser;
        setUser(parsed);
      } catch (error) {
        console.error("Impossible de lire l’utilisateur stocké", error);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    // Auth simplifiée : on compare juste aux identifiants définis en dur.
    const matched = DEMO_USERS.find(
      (account) =>
        account.email.toLowerCase() === email.toLowerCase() &&
        account.password === password,
    );

    if (!matched) {
      return { success: false, message: "Identifiants incorrects" };
    }

    const authUser: AuthUser = {
      email: matched.email,
      name: matched.name,
      role: matched.role,
      sector: matched.sector,
    };

    setUser(authUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser));
    return { success: true, user: authUser };
  };

  const logout = () => {
    // Reset de la session locale (context + localStorage).
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      logout,
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth doit être utilisé dans AuthProvider");
  }
  return ctx;
};

