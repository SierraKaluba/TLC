"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import FeedbackMessage from "@/components/feedback-message";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        setError(response.status === 429
          ? "Trop de tentatives. Attendez quelques minutes avant de réessayer."
          : "Mot de passe incorrect ou administration non configurée.");
        return;
      }
      setPassword("");
      router.push("/admin/data");
    } catch {
      setError("Connexion impossible pour le moment. Vérifiez votre connexion puis réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07111f] px-4 py-16">
      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-white/10 bg-[#0b1827] p-7 shadow-xl shadow-black/20 sm:p-9">
          <div className="mb-8 flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d4af37]/20 bg-[#d4af37]/10">
              <Lock className="h-6 w-6 text-[#d4af37]" />
            </div>
          </div>

          <h1 className="mb-2 text-center text-2xl font-semibold text-white">
            Espace Administrateur
          </h1>
          <p className="mb-8 text-center text-sm text-slate-400">
            Connectez-vous pour accéder au tableau de bord
          </p>

          {error && <div className="mb-6"><FeedbackMessage kind="error" message={error} theme="dark" /></div>}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-200">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                placeholder="Entrez votre mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-white placeholder-slate-600 outline-none transition focus:border-[#d4af37]/60 focus:ring-2 focus:ring-[#d4af37]/10"
                required
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#d4af37] px-6 py-3 font-semibold text-[#14110a] transition hover:bg-[#efd779] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          <div className="mt-8 border-t border-white/[0.07] pt-6">
            <Link
              href="/community"
              className="inline-flex items-center text-sm text-slate-400 transition-colors hover:text-[#d4af37]"
            >
              ← Retour à la communauté
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
