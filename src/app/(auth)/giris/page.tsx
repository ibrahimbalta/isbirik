"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";

export default function LoginPage() {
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
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Giriş yapılamadı.");
        return;
      }
      router.push("/app");
    } catch {
      setError("Sunucuya bağlanılamadı.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col justify-center px-5 py-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="flex justify-center">
          <Link href="/">
            <IsbirikLogo variant="light" />
          </Link>
        </div>

        <div className="rounded-xl border hairline bg-white p-7 space-y-5 shadow-[0_8px_30px_-20px_rgba(20,20,19,0.14)]">
          <div>
            <h1 className="text-[20px] font-semibold text-[#141413]">
              Panelinize Giriş Yapın
            </h1>
            <p className="text-[13px] text-[#78716C] mt-1">
              İşletme hesabınızla devam edin.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-[#C2592B]/10 border border-[#C2592B]/25 text-[12px] text-[#C2592B]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                E-posta
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[12px] font-medium text-[#57534E]">
                  Şifre
                </label>
                <Link
                  href="/sifremi-unuttum"
                  className="text-[11px] text-[#0F3D2E] hover:underline"
                >
                  Şifremi unuttum
                </Link>
              </div>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full py-2.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-medium transition cursor-pointer"
            >
              {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
            </button>
          </form>

          <p className="text-center text-[12px] text-[#78716C]">
            Henüz hesabın yok mu?{" "}
            <Link href="/kayit" className="text-[#0F3D2E] font-medium hover:underline">
              Ücretsiz Oluştur
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
