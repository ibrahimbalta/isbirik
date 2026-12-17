"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";

export default function ResetPasswordPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const token = params?.token ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("Yeni şifre en az 6 karakter olmalıdır.");
      return;
    }
    if (password !== confirm) {
      setError("Girilen şifreler birbiriyle eşleşmiyor.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message ?? "Şifre güncellenemedi.");
        return;
      }
      setSuccess(true);
      setTimeout(() => router.push("/giris"), 1600);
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
              Yeni Şifre Belirleyin
            </h1>
            <p className="text-[13px] text-[#78716C] mt-1">
              Hesabınız için güvenli bir şifre oluşturun.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-[#C2592B]/10 border border-[#C2592B]/25 text-[12px] text-[#C2592B]">
              {error}
            </div>
          )}

          {success ? (
            <div className="p-4 rounded-md bg-[#0F3D2E]/8 border border-[#0F3D2E]/20 text-[13px] text-[#0F3D2E] space-y-2">
              <p className="font-medium">Şifreniz başarıyla güncellendi.</p>
              <p className="text-[12px]">Giriş sayfasına yönlendiriliyorsunuz...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                  Yeni Şifre
                </label>
                <input
                  required
                  minLength={6}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                  Yeni Şifre (Tekrar)
                </label>
                <input
                  required
                  minLength={6}
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>

              <button
                disabled={loading}
                type="submit"
                className="w-full py-2.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-medium transition cursor-pointer"
              >
                {loading ? "Güncelleniyor..." : "Şifreyi Güncelle"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
