"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock } from "lucide-react";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Giriş başarısız.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Sunucuya bağlanılamadı.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#141413] text-[#FAF9F6] flex flex-col justify-center px-5 py-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="flex flex-col items-center gap-3">
          <IsbirikLogo variant="dark" />
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] px-3 py-1 rounded-full bg-white/10 text-[#A7F3D0]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Platform Yönetici Girişi
          </span>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#1C1B1A] p-7 space-y-5 shadow-2xl">
          <div>
            <h1 className="text-[19px] font-semibold text-[#FAF9F6] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#DF7443]" />
              Süper Admin Paneli
            </h1>
            <p className="text-[12.5px] text-[#A8A29E] mt-1">
              Bu ekran yalnızca İşbirik platform yöneticisi içindir.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-[#C2592B]/15 border border-[#C2592B]/40 text-[12px] text-[#FCA5A5]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[12px] font-medium text-[#D6D3CD] mb-1">
                Yönetici E-posta
              </label>
              <input
                required
                type="email"
                autoComplete="username"
                placeholder="admin@isbirik.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#141413] px-3.5 py-2.5 text-[13px] text-[#FAF9F6] placeholder:text-[#78716C] focus:outline-none focus:border-[#DF7443]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#D6D3CD] mb-1">
                Yönetici Şifresi
              </label>
              <input
                required
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#141413] px-3.5 py-2.5 text-[13px] text-[#FAF9F6] focus:outline-none focus:border-[#DF7443]"
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#0F3D2E] hover:bg-[#14523E] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-semibold transition cursor-pointer"
            >
              {loading ? "Doğrulanıyor..." : "Yönetim Paneline Gir"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
