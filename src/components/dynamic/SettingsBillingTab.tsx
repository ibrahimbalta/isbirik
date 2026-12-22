"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  Upload,
  CheckCircle2,
  Sparkles,
  Landmark,
  Copy,
  Clock,
  XCircle,
  Send,
  Globe,
  Server,
} from "lucide-react";
import {
  PLAN_LABELS,
  getBankTransferInfo,
} from "@/core/billing/plans";

export interface TenantProfileData {
  name: string;
  phone: string | null;
  address: string | null;
  iban: string | null;
  logoUrl: string | null;
  planCode: string;
  trialEndsAt: string | null;
}

interface TenantPaymentRequestItem {
  id: string;
  planCode: string;
  billingCycle: string;
  amount: number;
  senderName: string;
  referenceNo: string | null;
  note: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  adminNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

interface Props {
  initialProfile: TenantProfileData;
  onProfileUpdated: (profile: TenantProfileData) => void;
}

export function SettingsBillingTab({ initialProfile, onProfileUpdated }: Props) {
  const [name, setName] = useState(initialProfile.name);
  const [phone, setPhone] = useState(initialProfile.phone ?? "");
  const [address, setAddress] = useState(initialProfile.address ?? "");
  const [iban, setIban] = useState(initialProfile.iban ?? "");
  const [logoUrl, setLogoUrl] = useState(initialProfile.logoUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Dedicated Custom Setup & Havale/EFT state
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [senderName, setSenderName] = useState(initialProfile.name);
  const [desiredDomain, setDesiredDomain] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [note, setNote] = useState("");
  const [submittingPay, setSubmittingPay] = useState(false);
  const [payMsg, setPayMsg] = useState<string | null>(null);
  const [payError, setPayError] = useState<string | null>(null);
  const [copiedIban, setCopiedIban] = useState(false);
  const [paymentRequests, setPaymentRequests] = useState<TenantPaymentRequestItem[]>([]);
  const [bankInfo, setBankInfo] = useState<{
    bankName: string;
    accountHolder: string;
    iban: string;
    paymentNote?: string | null;
  }>(() => ({ ...getBankTransferInfo(), paymentNote: null }));

  const isCustomActive = initialProfile.planCode === "enterprise";

  useEffect(() => {
    fetch("/api/v1/tenant/payment-requests")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.requests) {
          setPaymentRequests(json.requests);
        }
        if (json?.bankInfo) {
          setBankInfo(json.bankInfo);
        }
      })
      .catch(() => {});
  }, []);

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
      const updated = json.tenant ?? json.data;
      onProfileUpdated({
        ...initialProfile,
        name: updated.name,
        phone: updated.phone,
        address: updated.address,
        iban: updated.iban,
        logoUrl: updated.logoUrl,
      });
      setSavedMsg(
        "İşletme profili kaydedildi. PDF çıktılarında ve müşteri takip linklerinde hemen görünür."
      );
    } catch {
      setError("Sunucuya bağlanılamadı.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitCustomSetup(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingPay(true);
    setPayError(null);
    setPayMsg(null);

    const combinedNote = [
      desiredDomain.trim() ? `Domain: ${desiredDomain.trim()}` : "",
      note.trim(),
    ]
      .filter(Boolean)
      .join(" | ");

    try {
      const res = await fetch("/api/v1/tenant/payment-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planCode: "enterprise",
          billingCycle: "onetime",
          customAmount: Number(paidAmount) > 0 ? Number(paidAmount) : 0,
          senderName: senderName.trim(),
          referenceNo: referenceNo.trim() || undefined,
          note: combinedNote || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setPayError(json?.error?.message ?? "Özel kurulum talebi gönderilemedi.");
        return;
      }
      setPaymentRequests((prev) => [json.request, ...prev]);
      setPayMsg(
        "Firmanıza Özel İşbirik teklif & kurulum talebiniz alındı! Ekibimiz en kısa sürede sizinle iletişime geçecektir."
      );
      setShowOrderForm(false);
      setDesiredDomain("");
      setPaidAmount("");
      setReferenceNo("");
      setNote("");
    } catch {
      setPayError("Sunucuya bağlanılamadı.");
    } finally {
      setSubmittingPay(false);
    }
  }

  function handleCopyIban() {
    navigator.clipboard?.writeText(bankInfo.iban).catch(() => {});
    setCopiedIban(true);
    setTimeout(() => setCopiedIban(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Business Profile Card */}
      <div className="rounded-xl border hairline bg-white p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[17px] font-semibold text-[#141413] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#0F3D2E]" />
              İşletme Profili, Logo &amp; IBAN Ayarları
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
                    accept="image/png,image/jpeg,image/webp"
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
              Ödeme IBAN Bilgisi (Teklif &amp; Takip Linkinde Görünür)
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

      {/* Free Cloud + Dedicated Own-Domain & Hosting Package Card */}
      <div className="rounded-xl border hairline bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b hairline">
          <div>
            <h2 className="text-[17px] font-semibold text-[#141413] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C2592B]" />
              İşbirik Paketiniz &amp; Firmanıza Özel Kurulum
            </h2>
            <p className="text-[12px] text-[#78716C] mt-0.5">
              Aktif Durum:{" "}
              <strong className="text-[#0F3D2E]">
                {isCustomActive
                  ? "Firmanıza Özel İşbirik (Aktif)"
                  : "İşbirik Bulut — Sonsuza Kadar Ücretsiz"}
              </strong>
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#0F3D2E] bg-[#0F3D2E]/8 border border-[#0F3D2E]/20 px-3 py-1.5 rounded-md font-medium self-start">
            <Landmark className="w-3.5 h-3.5" />
            Havale / EFT / FAST ile Özel Kurulum
          </div>
        </div>

        {payMsg && (
          <div className="p-3.5 rounded-lg bg-[#0F3D2E]/10 border border-[#0F3D2E]/25 text-[12.5px] text-[#0F3D2E] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{payMsg}</span>
          </div>
        )}
        {payError && (
          <div className="p-3.5 rounded-lg bg-[#C2592B]/10 border border-[#C2592B]/25 text-[12.5px] text-[#C2592B]">
            {payError}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          {/* Free Cloud Card */}
          <div className="rounded-xl border hairline bg-[#FAF9F6] p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[15.5px] font-semibold text-[#141413]">
                  İşbirik Bulut
                </h3>
                <span className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
                  {isCustomActive ? "Dahil" : "Aktif · Ücretsiz"}
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[28px] font-bold font-mono text-[#0F3D2E]">
                  ₺0
                </span>
                <span className="text-[12px] text-[#78716C]">
                  / sonsuza kadar ücretsiz
                </span>
              </div>
              <p className="text-[12px] text-[#57534E]">
                Tüm sektörel iş takip modüllerini bulutta sınırsız ve ücretsiz kullanın.
              </p>
              <ul className="space-y-1.5 text-[12px] text-[#57534E] pt-1">
                {[
                  "60+ sektör şablonu + AI kurulum & sınırsız iş emri",
                  "Borç Defteri, Çek/Senet, Günlük Kasa, Stok & Reçete",
                  "PDF Teklif/İş Emri + WhatsApp müşteri takip linki",
                  "Excel/CSV toplu aktarım & tek tıkla tam yedekleme",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="text-[#0F3D2E] font-bold">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="py-2 text-center rounded-md bg-white border hairline text-[12px] font-medium text-[#57534E]">
              {isCustomActive ? "Bulut Özellikleri Dahil" : "Mevcut Ücretsiz Paketiniz"}
            </div>
          </div>

          {/* Dedicated Custom Setup Card */}
          <div className="rounded-xl border-2 border-[#0F3D2E] bg-[#0F3D2E] text-[#FAF9F6] p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[15.5px] font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#E69A73]" />
                  Firmanıza Özel İşbirik
                </h3>
                <span className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#C2592B] text-white">
                  Kendi Domain &amp; Hostinginizde
                </span>
              </div>
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className="text-[26px] font-bold">
                  Özel Teklif
                </span>
                <span className="text-[12px] text-[#D7E4DE]">
                  / firmanıza özel anahtar teslim kurulum
                </span>
              </div>
              <p className="text-[12px] text-[#D7E4DE]">
                İşbirik&rsquo;i tamamen firmanızın adına, kendi alan adınıza ve kendi
                hosting/sunucunuza özel hale getirelim.
              </p>
              <div className="grid sm:grid-cols-2 gap-2 text-[11.5px]">
                <div className="rounded-lg bg-white/10 p-2.5 flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-[#E69A73] shrink-0" />
                  <span>panel.firmaniz.com</span>
                </div>
                <div className="rounded-lg bg-white/10 p-2.5 flex items-center gap-2">
                  <Server className="w-3.5 h-3.5 text-[#E69A73] shrink-0" />
                  <span>Kendi Hosting/Sunucunuz</span>
                </div>
              </div>
              <ul className="space-y-1.5 text-[12px] text-[#F2F6F4] pt-1">
                {[
                  "Kendi alan adınız ve kendi logonuzla %100 kurumsal görünüm",
                  "Firmanızın özel ihtiyaçlarına göre ek menü, alan ve rapor uyarlaması",
                  "Buluttaki tüm müşteri ve iş kayıtlarınızın eksiksiz taşınması",
                  "Ömür boyu veri mülkiyeti + 1 yıl birebir WhatsApp teknik destek",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="text-[#E69A73] font-bold">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              disabled={isCustomActive}
              onClick={() => {
                setShowOrderForm((v) => !v);
                setPayMsg(null);
                setPayError(null);
              }}
              className={`w-full py-2.5 rounded-lg text-[12.5px] font-semibold transition cursor-pointer ${
                isCustomActive
                  ? "bg-white/20 text-white/80 cursor-default"
                  : "bg-[#FAF9F6] text-[#0F3D2E] hover:bg-white"
              }`}
            >
              {isCustomActive
                ? "Firmanıza Özel Paket Aktif"
                : showOrderForm
                  ? "Formu Kapat"
                  : "Özel Teklif Al / Havale-EFT Bildir"}
            </button>
          </div>
        </div>

        {/* HAVALE / EFT & CUSTOM SETUP REQUEST FORM */}
        {showOrderForm && !isCustomActive && (
          <form
            onSubmit={handleSubmitCustomSetup}
            className="rounded-xl border-2 border-[#0F3D2E]/30 bg-[#FAF9F6] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b hairline">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C2592B]">
                  Firmanıza Özel İşbirik · Havale / EFT Bildirimi
                </div>
                <h3 className="text-[15.5px] font-semibold text-[#141413] mt-0.5">
                  Kendi Domain &amp; Hostinginizde Anahtar Teslim Kurulum
                </h3>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-[#78716C]">Fiyatlandırma</div>
                <div className="text-[18px] font-bold text-[#0F3D2E]">
                  Özel Teklif
                </div>
              </div>
            </div>

            {/* Bank Details Box */}
            <div className="rounded-lg bg-white border hairline p-4 grid sm:grid-cols-3 gap-3 text-[12.5px]">
              <div>
                <div className="text-[11px] text-[#78716C]">Banka</div>
                <div className="font-semibold text-[#141413]">{bankInfo.bankName}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#78716C]">Alıcı Adı</div>
                <div className="font-semibold text-[#141413]">{bankInfo.accountHolder}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#78716C]">IBAN</div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-[#0F3D2E] text-[12px] break-all">
                    {bankInfo.iban}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyIban}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border hairline text-[11px] hover:bg-[#FAF9F6] shrink-0 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedIban ? "Kopyalandı" : "Kopyala"}
                  </button>
                </div>
              </div>
              {bankInfo.paymentNote && (
                <div className="sm:col-span-3 pt-2 border-t hairline text-[11.5px] text-[#57534E]">
                  <strong className="text-[#141413]">Not:</strong> {bankInfo.paymentNote}
                </div>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#57534E] mb-1">
                  Gönderen / Yetkili Ad Soyad &amp; Firma *
                </label>
                <input
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Ad soyad veya firma unvanı"
                  className="w-full rounded-md border hairline bg-white px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#57534E] mb-1">
                  Kurulmasını İstediğiniz Domain (Örn. panel.firmaniz.com)
                </label>
                <input
                  value={desiredDomain}
                  onChange={(e) => setDesiredDomain(e.target.value)}
                  placeholder="panel.firmaniz.com"
                  className="w-full rounded-md border hairline bg-white px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#57534E] mb-1">
                  Ödenen Tutar ₺ &amp; Dekont No (Yalnızca Havale Yaptıysanız)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(e.target.value)}
                    placeholder="Tutar (Opsiyonel)"
                    className="w-full rounded-md border hairline bg-white px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                  />
                  <input
                    value={referenceNo}
                    onChange={(e) => setReferenceNo(e.target.value)}
                    placeholder="Dekont / FAST No"
                    className="w-full rounded-md border hairline bg-white px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#57534E] mb-1">
                  Firmanıza Özel İstekler &amp; Telefon Numaranız
                </label>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Örn. İhtiyaçlarınız + 05XX..."
                  className="w-full rounded-md border hairline bg-white px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowOrderForm(false)}
                className="text-[12px] text-[#78716C] hover:text-[#141413] cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                disabled={submittingPay}
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-semibold cursor-pointer transition"
              >
                <Send className="w-3.5 h-3.5" />
                {submittingPay
                  ? "Gönderiliyor..."
                  : "Özel Teklif / Kurulum Talebini Gönder"}
              </button>
            </div>
          </form>
        )}

        {/* TENANT PAYMENT REQUEST HISTORY */}
        {paymentRequests.length > 0 && (
          <div className="pt-4 border-t hairline space-y-2.5">
            <h3 className="text-[13.5px] font-semibold text-[#141413]">
              Özel Kurulum &amp; Havale / EFT Bildirimleriniz
            </h3>
            <div className="divide-y divide-[#E7E5E4] rounded-lg border hairline bg-[#FAF9F6]">
              {paymentRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px]"
                >
                  <div>
                    <span className="font-semibold text-[#141413]">
                      {PLAN_LABELS[req.planCode] ?? req.planCode}
                    </span>{" "}
                    <span className="text-[#78716C]">
                      ·{" "}
                      <strong className="font-mono text-[#141413]">
                        {req.amount > 0
                          ? `₺${req.amount.toLocaleString("tr-TR")}`
                          : "Özel Teklif Talebi"}
                      </strong>
                    </span>
                    <div className="text-[11px] text-[#78716C]">
                      Gönderen: {req.senderName}
                      {req.referenceNo ? ` · Ref: ${req.referenceNo}` : ""} ·{" "}
                      {new Date(req.createdAt).toLocaleString("tr-TR")}
                    </div>
                    {req.note && (
                      <div className="text-[11px] text-[#57534E] mt-0.5">
                        Not: {req.note}
                      </div>
                    )}
                    {req.adminNote && (
                      <div className="text-[11px] text-[#0F3D2E] mt-0.5 font-medium">
                        Yönetici Yanıtı: {req.adminNote}
                      </div>
                    )}
                  </div>
                  <div>
                    {req.status === "PENDING" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F59E0B]/15 text-[#B45309] font-semibold text-[11px]">
                        <Clock className="w-3 h-3" />
                        İnceleniyor
                      </span>
                    )}
                    {req.status === "APPROVED" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#10B981]/15 text-[#047857] font-semibold text-[11px]">
                        <CheckCircle2 className="w-3 h-3" />
                        Onaylandı
                      </span>
                    )}
                    {req.status === "REJECTED" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#C2592B]/15 text-[#C2592B] font-semibold text-[11px]">
                        <XCircle className="w-3 h-3" />
                        Reddedildi
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
