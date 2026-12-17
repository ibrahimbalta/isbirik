"use client";

import React, { useState } from "react";
import Link from "next/link";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [resetUrl, setResetUrl] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setResetUrl(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message ?? "İşlem gerçekleştirilemedi.");
        return;
      }
      setMessage(
        json?.data?.message ??
          "Şifre sıfırlama bağlantısı hazırlandı. Lütfen e-posta kutunuzu kontrol edin."
      );
      if (json?.data?.resetUrl) {
        setResetUrl(json.data.resetUrl);
      }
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
              Şifremi Unuttum
            </h1>
            <p className="text-[13px] text-[#78716C] mt-1">
              Kayıtlı e-posta adresinizi girin, şifre yenileme bağlantısını oluşturalım.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-[#C2592B]/10 border border-[#C2592B]/25 text-[12px] text-[#C2592B]">
              {error}
            </div>
          )}

          {message && (
            <div className="p-3.5 rounded-md bg-[#0F3D2E]/8 border border-[#0F3D2E]/20 text-[12px] text-[#0F3D2E] space-y-2">
              <p>{message}</p>
              {resetUrl && (
                <div className="pt-1">
                  <Link
                    href={resetUrl}
                    className="inline-flex items-center px-3 py-1.5 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[12px] font-medium hover:bg-[#0B2E22]"
                  >
                    Şifremi Şimdi Sıfırla →
                  </Link>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                E-posta Adresi
              </label>
              <input
                required
                type="email"
                placeholder="ornek@firmaniz.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full py-2.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-medium transition cursor-pointer"
            >
              {loading ? "Hazırlanıyor..." : "Sıfırlama Bağlantısı Oluştur"}
            </button>
          </form>

          <p className="text-center text-[12px] text-[#78716C]">
            Şifrenizi hatırladınız mı?{" "}
            <Link href="/giris" className="text-[#0F3D2E] font-medium hover:underline">
              Giriş Ekranına Dön
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
