"use client";

import { AuthProvider } from "@/context/AuthContext";
import { RetailProvider } from "@/context/RetailContext";

export const Providers = ({ children }: { children: React.ReactNode }) => (
  <AuthProvider>
    <RetailProvider>{children}</RetailProvider>
  </AuthProvider>
);

