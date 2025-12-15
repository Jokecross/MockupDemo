"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { DEMO_USERS } from "@/data/users";
import { firstRouteForRole } from "@/lib/roleAccess";

export default function LoginPage() {
  const { login, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("admin@stor-retail.fr");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace(firstRouteForRole(user.role));
    }
  }, [user, router]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (!result.success || !result.user) {
      setError(result.message ?? "Erreur inconnue");
      return;
    }
    router.replace(firstRouteForRole(result.user.role));
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-4xl grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl bg-slate-900 p-8 text-white shadow-2xl">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
            STOR Retail
          </p>
          <h2 className="mt-4 text-3xl font-semibold">
            Connectez-vous à votre espace de gestion
          </h2>
          <p className="mt-3 text-sm text-slate-300">
            Logiciel 3-en-1 : CRM, stock, caisse et rapports pour vos boutiques
            de prêt-à-porter.
          </p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <p className="text-xs uppercase tracking-wide text-slate-300">
              Identifiants de test
            </p>
            <div className="mt-4 space-y-3">
              {DEMO_USERS.map((demo) => (
                <div
                  key={demo.email}
                  className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm"
                >
                  <p className="font-semibold">{demo.name}</p>
                  <p className="text-xs text-slate-300">{demo.role}</p>
                  <p className="mt-2 text-xs">
                    <span className="text-slate-400">Email :</span>{" "}
                    {demo.email}
                  </p>
                  <p className="text-xs">
                    <span className="text-slate-400">Mot de passe :</span>{" "}
                    {demo.password}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl"
        >
          <p className="text-sm font-medium text-slate-500">
            Bienvenue dans STOR Retail
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">
            Connexion sécurisée
          </h1>
          <div className="mt-6 space-y-5">
            <label className="block text-sm font-medium text-slate-700">
              Email professionnel
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-400"
                type="email"
                placeholder="admin@stor-retail.fr"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Mot de passe
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-400"
                type="password"
                placeholder="••••••••"
              />
            </label>
            {error && (
              <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

