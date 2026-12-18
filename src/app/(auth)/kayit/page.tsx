"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    companyName: "",
    email: "",
    phone: "",
    password: "",
  });
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!acceptedLegal) {
      setError("Devam etmek için Kullanım Koşulları ve KVKK onayını işaretlemelisiniz.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Kayıt tamamlanamadı.");
        return;
      }
      router.push("/onboarding");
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
              İşletmeni Oluştur
            </h1>
            <p className="text-[13px] text-[#78716C] mt-1">
              Sektörüne özel panelin bir sonraki adımda hazırlanacak.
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
                İşletme Adı
              </label>
              <input
                required
                type="text"
                value={form.companyName}
                onChange={(e) =>
                  setForm({ ...form, companyName: e.target.value })
                }
                placeholder="Örn. Aksoy Mobilya Atölyesi"
                className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                Ad Soyad
              </label>
              <input
                required
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Adınız Soyadınız"
                className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                E-posta
              </label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="ornek@firma.com"
                className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                Şifre (en az 8 karakter)
              </label>
              <input
                required
                minLength={8}
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>

            <label className="flex items-start gap-2.5 pt-1 text-[12px] text-[#57534E] leading-relaxed cursor-pointer">
              <input
                type="checkbox"
                required
                checked={acceptedLegal}
                onChange={(e) => setAcceptedLegal(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#D6D3CD] accent-[#0F3D2E] shrink-0"
              />
              <span>
                <Link
                  href="/kullanim-kosullari"
                  target="_blank"
                  className="text-[#0F3D2E] font-medium hover:underline"
                >
                  Kullanım Koşulları
                </Link>
                &rsquo;nı ve{" "}
                <Link
                  href="/gizlilik"
                  target="_blank"
                  className="text-[#0F3D2E] font-medium hover:underline"
                >
                  Gizlilik Politikası
                </Link>
                &rsquo;nı okudum, kabul ediyorum;{" "}
                <Link
                  href="/kvkk"
                  target="_blank"
                  className="text-[#0F3D2E] font-medium hover:underline"
                >
                  KVKK Aydınlatma Metni
                </Link>{" "}
                kapsamında bilgilendirildim.
              </span>
            </label>

            <button
              disabled={loading}
              type="submit"
              className="w-full py-2.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-medium transition cursor-pointer"
            >
              {loading ? "Oluşturuluyor..." : "Hesap Oluştur ve Devam Et"}
            </button>
          </form>

          <p className="text-center text-[12px] text-[#78716C]">
            Zaten hesabın var mı?{" "}
            <Link href="/giris" className="text-[#0F3D2E] font-medium hover:underline">
              Giriş Yap
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
