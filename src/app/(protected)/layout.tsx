"use client";

import { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useRoleGuard } from "@/hooks/useRoleGuard";

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useRoleGuard();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-500">
        Chargement de votre espace...
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <AppShell>{children}</AppShell>;
}

