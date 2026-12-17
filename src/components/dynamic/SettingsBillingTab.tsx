"use client";

import React, { useState } from "react";
import { Building2, Upload, CheckCircle2, CreditCard, Sparkles, ShieldCheck } from "lucide-react";

export interface TenantProfileData {
  name: string;
  phone: string | null;
  address: string | null;
  iban: string | null;
  logoUrl: string | null;
  planCode: string;
  trialEndsAt: string | null;
}

interface Props {
  initialProfile: TenantProfileData;
  onProfileUpdated: (profile: TenantProfileData) => void;
}

const PACKAGES = [
  {
    code: "starter",
    name: "Başlangıç",
    price: "₺390",
    period: "/ay",
    desc: "Tek kişilik atölye ve esnaf işletmeleri için temel iş takibi.",
    features: [
      "1-2 Kullanıcı",
      "Sektöre Özel İş Emirleri & Müşteri Takibi",
      "WhatsApp Canlı Sipariş Linki",
      "PDF Teklif & İş Emri Çıktısı",
    ],
  },
  {
    code: "pro",
    name: "Atölye Pro",
    price: "₺790",
    period: "/ay",
    highlighted: true,
    desc: "Büyüyen imalat, servis ve montaj ekipleri için eksiksiz mini-ERP.",
    features: [
      "10 Kullanıcıya Kadar Ekip & Rol Yetkilendirme",
      "Sınırsız AI Sektör Uyarlama & Özel Kayıt Modülleri",
      "Stok, Reçete, Maliyet & Kârlılık Analizi",
      "Önce/Sonra Fotoğraf + Dijital Teslim Onayı",
    ],
  },
  {
    code: "enterprise",
    name: "Kurumsal",
    price: "₺1.890",
    period: "/ay",
    desc: "Çok şubeli veya yüksek hacimli üretim/servis operasyonları.",
    features: [
      "Sınırsız Kullanıcı & Gelişmiş Denetim Kaydı",
      "Özel Sektör Şablonu & Yerinde Kurulum Desteği",
      "Öncelikli WhatsApp / Telefon Destek Hattı",
      "Otomatik Günlük Yedekleme & Muhasebe Entegrasyonu",
    ],
  },
];

const PLAN_NAMES: Record<string, string> = {
  trial: "14 Günlük Ücretsiz Deneme",
  starter: "Başlangıç Paketi",
  pro: "Atölye Pro Paketi",
  enterprise: "Kurumsal Paket",
};

export function SettingsBillingTab({ initialProfile, onProfileUpdated }: Props) {
  const [name, setName] = useState(initialProfile.name);
  const [phone, setPhone] = useState(initialProfile.phone ?? "");
  const [address, setAddress] = useState(initialProfile.address ?? "");
  const [iban, setIban] = useState(initialProfile.iban ?? "");
  const [logoUrl, setLogoUrl] = useState(initialProfile.logoUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [upgradeNotice, setUpgradeNotice] = useState<string | null>(null);

  const trialDaysLeft = initialProfile.trialEndsAt
    ? Math.max(
        0,
        Math.ceil(
          (new Date(initialProfile.trialEndsAt).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : null;

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 360;
        const maxH = 140;
        const ratio = Math.min(maxW / img.width, maxH / img.height, 1);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL("image/png", 0.85);
        setLogoUrl(compressed);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/v1/tenant/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: phone.trim() || null,
          address: address.trim() || null,
          iban: iban.trim() || null,
          logoUrl: logoUrl || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message ?? "İşletme bilgileri kaydedilemedi.");
        return;
      }
      onProfileUpdated({
        ...initialProfile,
        name: json.data.name,
        phone: json.data.phone,
        address: json.data.address,
        iban: json.data.iban,
        logoUrl: json.data.logoUrl,
      });
      setSavedMsg("İşletme profili kaydedildi. PDF çıktılarında ve müşteri takip linklerinde hemen görünür.");
    } catch {
      setError("Sunucuya bağlanılamadı.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Business Profile Card */}
      <div className="rounded-xl border hairline bg-white p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[17px] font-semibold text-[#141413] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#0F3D2E]" />
              İşletme Profili, Logo & IBAN Ayarları
            </h2>
            <p className="text-[12px] text-[#78716C] mt-0.5">
              Buradaki firma logonuz, telefonunuz ve IBAN bilginiz otomatik olarak PDF iş emri/teklif çıktılarında ve müşteriye gönderdiğiniz WhatsApp takip sayfasında yer alır.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-[#C2592B]/10 border border-[#C2592B]/25 text-[12px] text-[#C2592B]">
            {error}
          </div>
        )}
        {savedMsg && (
          <div className="p-3 rounded-md bg-[#0F3D2E]/10 border border-[#0F3D2E]/20 text-[12px] text-[#0F3D2E] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{savedMsg}</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="grid md:grid-cols-2 gap-4">
          <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-lg bg-[#FAF9F6] border hairline">
            <div className="w-36 h-16 rounded-md border hairline bg-white flex items-center justify-center overflow-hidden shrink-0">
              {logoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={logoUrl}
                  alt="Firma Logosu"
                  className="max-h-14 max-w-32 object-contain"
                />
              ) : (
                <span className="text-[11px] text-[#78716C]">Logo yüklenmedi</span>
              )}
            </div>
            <div className="space-y-1.5">
              <div className="text-[13px] font-medium text-[#141413]">Firma Logosu</div>
              <p className="text-[11px] text-[#78716C]">
                PNG veya JPG yükleyin; otomatik olarak PDF ve mobil ekranlar için optimize edilir.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border hairline bg-white hover:bg-[#FAF9F6] text-[12px] font-medium cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Logo Seç
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl("")}
                    className="text-[12px] text-[#C2592B] hover:underline cursor-pointer"
                  >
                    Logoyu Kaldır
                  </button>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#57534E] mb-1">
              İşletme / Marka Adı
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#57534E] mb-1">
              İşletme Telefonu / WhatsApp
            </label>
            <input
              placeholder="05XX XXX XX XX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#57534E] mb-1">
              Ödeme IBAN Bilgisi (Teklif & Takip Linkinde Görünür)
            </label>
            <input
              placeholder="TR00 0000 0000 0000 0000 0000 00"
              value={iban}
              onChange={(e) => setIban(e.target.value)}
              className="w-full rounded-md border hairline px-3 py-2 text-[13px] font-mono focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#57534E] mb-1">
              Atölye / İşletme Adresi
            </label>
            <input
              placeholder="İlçe, İl / Sanayi Sitesi"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div className="md:col-span-2 flex justify-end pt-2">
            <button
              disabled={saving}
              type="submit"
              className="px-5 py-2 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-medium cursor-pointer"
            >
              {saving ? "Kaydediliyor..." : "İşletme Bilgilerini Kaydet"}
            </button>
          </div>
        </form>
      </div>

      {/* Subscription & Trial Card */}
      <div className="rounded-xl border hairline bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b hairline">
          <div>
            <h2 className="text-[17px] font-semibold text-[#141413] flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#C2592B]" />
              Abonelik & Paket Yönetimi
            </h2>
            <p className="text-[12px] text-[#78716C] mt-0.5">
              Aktif Paket:{" "}
              <strong className="text-[#141413]">
                {PLAN_NAMES[initialProfile.planCode] ?? initialProfile.planCode}
              </strong>
              {initialProfile.planCode === "trial" && trialDaysLeft !== null && (
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded bg-[#C2592B]/12 text-[#C2592B] font-medium">
                  {trialDaysLeft} gün kaldı
                </span>
              )}
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#57534E] bg-[#FAF9F6] border hairline px-3 py-1.5 rounded-md">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0F3D2E]" />
            iyzico / PayTR Güvenli Ödeme Altyapısı Hazır
          </div>
        </div>

        {upgradeNotice && (
          <div className="p-3.5 rounded-md bg-[#0F3D2E]/8 border border-[#0F3D2E]/20 text-[12px] text-[#0F3D2E]">
            {upgradeNotice}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-4">
          {PACKAGES.map((pkg) => {
            const isCurrent = initialProfile.planCode === pkg.code;
            return (
              <div
                key={pkg.code}
                className={`rounded-xl border p-5 flex flex-col justify-between space-y-4 ${
                  pkg.highlighted
                    ? "border-[#0F3D2E] bg-[#0F3D2E]/[0.02]"
                    : "hairline bg-white"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[15px] font-semibold text-[#141413]">
                      {pkg.name}
                    </h3>
                    {pkg.highlighted && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-[#0F3D2E] text-[#FAF9F6]">
                        <Sparkles className="w-3 h-3" /> En Popüler
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-[26px] font-bold font-mono text-[#141413]">
                      {pkg.price}
                    </span>
                    <span className="text-[12px] text-[#78716C]">{pkg.period}</span>
                  </div>
                  <p className="text-[12px] text-[#57534E]">{pkg.desc}</p>
                  <ul className="space-y-1.5 text-[12px] text-[#57534E] pt-1">
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <span className="text-[#0F3D2E] font-bold">✓</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() =>
                    setUpgradeNotice(
                      `${pkg.name} paketi (${pkg.price}${pkg.period}) seçildi. Sanal POS (iyzico / PayTR) üye işyeri anahtarları aktif edildiğinde tek tıkla kredi kartı ödemesi açılır; şimdilik platform yöneticisi /admin panelinden paketinizi anında aktive edebilir.`
                    )
                  }
                  className={`w-full py-2 rounded-md text-[12px] font-medium transition cursor-pointer ${
                    isCurrent
                      ? "bg-[#E7E5E4] text-[#78716C] cursor-default"
                      : pkg.highlighted
                        ? "bg-[#0F3D2E] hover:bg-[#0B2E22] text-[#FAF9F6]"
                        : "border hairline hover:bg-[#FAF9F6] text-[#141413]"
                  }`}
                >
                  {isCurrent ? "Mevcut Paketiniz" : `${pkg.name} Paketine Geç`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
