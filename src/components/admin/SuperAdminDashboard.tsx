"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Users,
  ClipboardList,
  ShieldCheck,
  LogOut,
  CalendarPlus,
  Landmark,
  CheckCircle2,
  XCircle,
  Clock,
  Save,
} from "lucide-react";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";
import type { PlatformBillingSettings } from "@/core/billing/platform-settings";

export interface AdminTenantRow {
  id: string;
  name: string;
  slug: string;
  planCode: string;
  status: string;
  trialEndsAt: string | null;
  createdAt: string;
  sectorName: string;
  ownerEmail: string;
  memberCount: number;
  workOrderCount: number;
  customerCount: number;
}

export interface AdminPaymentRequestRow {
  id: string;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  requesterEmail: string;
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
  tenants: AdminTenantRow[];
  paymentRequests: AdminPaymentRequestRow[];
  initialBillingSettings: PlatformBillingSettings;
  totalUsers: number;
  totalWorkOrders: number;
  sectorCounts: Array<{ sector: string; count: number }>;
  adminEmail: string;
}

const PLAN_LABELS: Record<string, string> = {
  trial: "Bulut (Ücretsiz)",
  starter: "Bulut (Ücretsiz)",
  pro: "Bulut (Ücretsiz)",
  enterprise: "Firmanıza Özel Kurulum",
};

export function SuperAdminDashboard({
  tenants: initialTenants,
  paymentRequests: initialPaymentRequests,
  initialBillingSettings,
  totalUsers,
  totalWorkOrders,
  sectorCounts,
  adminEmail,
}: Props) {
  const router = useRouter();
  const [tenants, setTenants] = useState<AdminTenantRow[]>(initialTenants);
  const [paymentRequests, setPaymentRequests] = useState<AdminPaymentRequestRow[]>(
    initialPaymentRequests
  );
  const [bankForm, setBankForm] = useState({
    bankName: initialBillingSettings.bankName,
    accountHolder: initialBillingSettings.accountHolder,
    iban: initialBillingSettings.iban,
    paymentNote: initialBillingSettings.paymentNote ?? "",
  });
  const [savingBank, setSavingBank] = useState(false);
  const [payFilter, setPayFilter] = useState<"PENDING" | "ALL">("PENDING");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function saveBankSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingBank(true);
    setNotice(null);
    try {
      const res = await fetch("/api/v1/admin/billing-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bankName: bankForm.bankName.trim(),
          accountHolder: bankForm.accountHolder.trim(),
          iban: bankForm.iban.trim(),
          paymentNote: bankForm.paymentNote.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setNotice(json?.error?.message ?? "Banka bilgileri kaydedilemedi.");
        return;
      }
      setBankForm({
        bankName: json.settings.bankName,
        accountHolder: json.settings.accountHolder,
        iban: json.settings.iban,
        paymentNote: json.settings.paymentNote ?? "",
      });
      setNotice(
        "Havale / EFT banka ve IBAN bilgileri güncellendi! Tüm işletme panellerinde anında görünür."
      );
    } catch {
      setNotice("Sunucuya bağlanılamadı.");
    } finally {
      setSavingBank(false);
    }
  }

  async function reviewPaymentRequest(
    req: AdminPaymentRequestRow,
    action: "APPROVE" | "REJECT"
  ) {
    setBusyId(req.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/v1/admin/payment-requests/${req.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) {
        setNotice(json?.error?.message ?? "Ödeme bildirimi işlenemedi.");
        return;
      }
      setPaymentRequests((prev) =>
        prev.map((item) =>
          item.id === req.id
            ? {
                ...item,
                status: json.request.status,
                adminNote: json.request.adminNote,
                reviewedAt: json.request.reviewedAt,
              }
            : item
        )
      );
      if (action === "APPROVE" && json.tenant) {
        setTenants((prev) =>
          prev.map((t) =>
            t.id === req.tenantId
              ? {
                  ...t,
                  planCode: json.tenant.planCode,
                  status: json.tenant.status,
                  trialEndsAt: json.tenant.trialEndsAt,
                }
              : t
          )
        );
        setNotice(
          `${req.tenantName} ödemesi onaylandı ve ${PLAN_LABELS[req.planCode] ?? req.planCode} paketi aktif edildi.`
        );
      } else {
        setNotice(`${req.tenantName} ödeme bildirimi reddedildi.`);
      }
    } catch {
      setNotice("Sunucuya bağlanılamadı.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleAdminLogout() {
    await fetch("/api/v1/admin/auth/logout", { method: "POST" });
    router.push("/admin/giris");
    router.refresh();
  }

  async function updateTenant(
    id: string,
    payload: { planCode?: string; status?: string; extendTrialDays?: number }
  ) {
    setBusyId(id);
    setNotice(null);
    try {
      const res = await fetch(`/api/v1/admin/tenants/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setNotice(json?.error?.message ?? "Güncelleme başarısız.");
        return;
      }
      setTenants((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                planCode: json.data.planCode,
                status: json.data.status,
                trialEndsAt: json.data.trialEndsAt,
              }
            : t
        )
      );
      setNotice(`${json.data.name} işletmesi güncellendi.`);
    } catch {
      setNotice("Sunucuya bağlanılamadı.");
    } finally {
      setBusyId(null);
    }
  }

  const filtered = tenants.filter((t) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.ownerEmail.toLowerCase().includes(q) ||
      t.sectorName.toLowerCase().includes(q)
    );
  });

  const activeCount = tenants.filter((t) => t.status === "active").length;
  const paidCount = tenants.filter((t) => t.planCode !== "trial").length;
  const pendingPayments = paymentRequests.filter((p) => p.status === "PENDING");
  const approvedTotalRevenue = paymentRequests
    .filter((p) => p.status === "APPROVED")
    .reduce((sum, p) => sum + p.amount, 0);
  const visiblePayments =
    payFilter === "PENDING" ? pendingPayments : paymentRequests;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413]">
      <header className="h-16 border-b hairline bg-white px-5 md:px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <IsbirikLogo variant="light" />
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded bg-[#0F3D2E]/10 text-[#0F3D2E]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Platform Yönetimi
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-[12px] text-[#78716C]">{adminEmail}</span>
          <button
            type="button"
            onClick={handleAdminLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#C2592B]/30 text-[#C2592B] text-[12px] font-medium hover:bg-[#C2592B]/10 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Çıkış Yap
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 md:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-semibold tracking-tight">
              İşbirik Platform Özeti
            </h1>
            <p className="text-[13px] text-[#78716C]">
              Kayıtlı işletmeleri, aktif sektör dağılımını ve abonelik paketlerini buradan yönetin.
            </p>
          </div>
          {notice && (
            <div className="px-3.5 py-2 rounded-md bg-[#0F3D2E]/10 border border-[#0F3D2E]/20 text-[12px] text-[#0F3D2E] font-medium">
              {notice}
            </div>
          )}
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border hairline bg-white p-5">
            <div className="flex items-center justify-between text-[#78716C] text-[12px]">
              <span>Toplam İşletme</span>
              <Building2 className="w-4 h-4 text-[#0F3D2E]" />
            </div>
            <div className="mt-2 text-[26px] font-semibold font-mono">{tenants.length}</div>
            <div className="text-[11px] text-[#78716C] mt-0.5">
              {activeCount} aktif · {paidCount} ücretli paket
            </div>
          </div>

          <div className="rounded-xl border hairline bg-white p-5">
            <div className="flex items-center justify-between text-[#78716C] text-[12px]">
              <span>Toplam Kullanıcı</span>
              <Users className="w-4 h-4 text-[#0F3D2E]" />
            </div>
            <div className="mt-2 text-[26px] font-semibold font-mono">{totalUsers}</div>
            <div className="text-[11px] text-[#78716C] mt-0.5">Tüm işletmeler genelinde</div>
          </div>

          <div className="rounded-xl border hairline bg-white p-5">
            <div className="flex items-center justify-between text-[#78716C] text-[12px]">
              <span>Toplam İş Emri</span>
              <ClipboardList className="w-4 h-4 text-[#C2592B]" />
            </div>
            <div className="mt-2 text-[26px] font-semibold font-mono">{totalWorkOrders}</div>
            <div className="text-[11px] text-[#78716C] mt-0.5">Platform genelinde üretilen</div>
          </div>

          <div className="rounded-xl border hairline bg-white p-5">
            <div className="text-[#78716C] text-[12px]">En Popüler Sektörler</div>
            <div className="mt-2 space-y-1">
              {sectorCounts.slice(0, 3).map((s) => (
                <div key={s.sector} className="flex items-center justify-between text-[12px]">
                  <span className="truncate pr-2 text-[#141413]">{s.sector}</span>
                  <span className="font-mono text-[#0F3D2E] font-medium">{s.count}</span>
                </div>
              ))}
              {sectorCounts.length === 0 && (
                <div className="text-[12px] text-[#78716C]">Henüz kurulum yok</div>
              )}
            </div>
          </div>
        </div>

        {/* Havale / EFT Banka & IBAN Ayarları */}
        <form
          onSubmit={saveBankSettings}
          className="rounded-xl border hairline bg-white p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b hairline">
            <div>
              <h2 className="text-[15px] font-semibold flex items-center gap-2 text-[#141413]">
                <Landmark className="w-4 h-4 text-[#C2592B]" />
                Havale / EFT Banka &amp; IBAN Bilgileri
              </h2>
              <p className="text-[12px] text-[#78716C] mt-0.5">
                Burada kaydettiğiniz banka ve IBAN bilgileri tüm müşterilerin Abonelik &amp; Ödeme ekranında anında güncellenir.
              </p>
            </div>
            <button
              disabled={savingBank}
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-white text-[12px] font-semibold cursor-pointer self-start sm:self-auto"
            >
              <Save className="w-3.5 h-3.5" />
              {savingBank ? "Kaydediliyor..." : "Banka Bilgilerini Kaydet"}
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11.5px] font-medium text-[#57534E] mb-1">
                Banka Adı *
              </label>
              <input
                required
                value={bankForm.bankName}
                onChange={(e) =>
                  setBankForm({ ...bankForm, bankName: e.target.value })
                }
                placeholder="Örn. Ziraat Bankası / FAST"
                className="w-full rounded-md border hairline px-3 py-2 text-[12.5px] focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-[#57534E] mb-1">
                Alıcı Ad Soyad / Firma *
              </label>
              <input
                required
                value={bankForm.accountHolder}
                onChange={(e) =>
                  setBankForm({ ...bankForm, accountHolder: e.target.value })
                }
                placeholder="Örn. İbrahim Baltacıoğlu"
                className="w-full rounded-md border hairline px-3 py-2 text-[12.5px] focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-[#57534E] mb-1">
                IBAN *
              </label>
              <input
                required
                value={bankForm.iban}
                onChange={(e) =>
                  setBankForm({ ...bankForm, iban: e.target.value })
                }
                placeholder="TR00 0000 0000 0000 0000 0000 00"
                className="w-full rounded-md border hairline px-3 py-2 text-[12.5px] font-mono focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-[#57534E] mb-1">
                Ödeme Açıklama Notu (Opsiyonel)
              </label>
              <input
                value={bankForm.paymentNote}
                onChange={(e) =>
                  setBankForm({ ...bankForm, paymentNote: e.target.value })
                }
                placeholder="Örn. Açıklamaya firma adınızı yazın"
                className="w-full rounded-md border hairline px-3 py-2 text-[12.5px] focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </div>
        </form>

        {/* Havale / EFT Ödeme Bildirimleri */}
        <div className="rounded-xl border hairline bg-white overflow-hidden">
          <div className="p-4 border-b hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Landmark className="w-4 h-4 text-[#0F3D2E]" />
              <h2 className="text-[15px] font-semibold">
                Havale / EFT Ödeme Bildirimleri
              </h2>
              {pendingPayments.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#C2592B] text-white text-[11px] font-bold">
                  {pendingPayments.length} Bekleyen
                </span>
              )}
              <span className="hidden md:inline text-[11.5px] text-[#78716C] ml-2">
                Onaylanan Toplam:{" "}
                <strong className="font-mono text-[#0F3D2E]">
                  ₺{approvedTotalRevenue.toLocaleString("tr-TR")}
                </strong>
              </span>
            </div>

            <div className="inline-flex items-center gap-1 p-0.5 rounded-md bg-[#FAF9F6] border hairline self-start">
              <button
                type="button"
                onClick={() => setPayFilter("PENDING")}
                className={`px-2.5 py-1 rounded text-[11.5px] font-medium cursor-pointer ${
                  payFilter === "PENDING"
                    ? "bg-[#0F3D2E] text-white"
                    : "text-[#57534E]"
                }`}
              >
                Bekleyenler ({pendingPayments.length})
              </button>
              <button
                type="button"
                onClick={() => setPayFilter("ALL")}
                className={`px-2.5 py-1 rounded text-[11.5px] font-medium cursor-pointer ${
                  payFilter === "ALL"
                    ? "bg-[#0F3D2E] text-white"
                    : "text-[#57534E]"
                }`}
              >
                Tümü ({paymentRequests.length})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-[#FAF9F6] text-[#78716C] border-b hairline">
                <tr>
                  <th className="py-2.5 px-4 font-medium">İşletme &amp; Gönderen</th>
                  <th className="py-2.5 px-4 font-medium">Paket &amp; Dönem</th>
                  <th className="py-2.5 px-4 font-medium">Tutar</th>
                  <th className="py-2.5 px-4 font-medium">Dekont / Not</th>
                  <th className="py-2.5 px-4 font-medium">Tarih</th>
                  <th className="py-2.5 px-4 font-medium">Durum / İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5E4]">
                {visiblePayments.map((req) => {
                  const isBusy = busyId === req.id;
                  return (
                    <tr key={req.id} className="hover:bg-[#FAF9F6]/60">
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#141413]">
                          {req.tenantName}
                        </div>
                        <div className="text-[11px] text-[#78716C]">
                          Gönderen: {req.senderName} ({req.requesterEmail})
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-[#141413]">
                          {PLAN_LABELS[req.planCode] ?? req.planCode}
                        </span>
                        <div className="text-[11px] text-[#78716C]">
                          {req.billingCycle === "onetime"
                            ? "Tek Seferlik Özel Kurulum (1 Yıl Destek)"
                            : req.billingCycle === "annual"
                              ? "Yıllık (365g)"
                              : "Aylık (30g)"}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-[#0F3D2E]">
                        {req.amount > 0
                          ? `₺${req.amount.toLocaleString("tr-TR")}`
                          : "Özel Teklif"}
                      </td>
                      <td className="py-3 px-4 text-[11px] text-[#57534E] max-w-[220px]">
                        {req.referenceNo && (
                          <div className="font-mono text-[#141413]">
                            Ref: {req.referenceNo}
                          </div>
                        )}
                        {req.note && <div className="truncate">{req.note}</div>}
                        {!req.referenceNo && !req.note && "—"}
                      </td>
                      <td className="py-3 px-4 text-[11px] text-[#57534E]">
                        {new Date(req.createdAt).toLocaleString("tr-TR")}
                      </td>
                      <td className="py-3 px-4">
                        {req.status === "PENDING" ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              disabled={isBusy}
                              type="button"
                              onClick={() => reviewPaymentRequest(req, "APPROVE")}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-[11px] font-semibold cursor-pointer disabled:opacity-60"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Onayla &amp; Aktif Et
                            </button>
                            <button
                              disabled={isBusy}
                              type="button"
                              onClick={() => reviewPaymentRequest(req, "REJECT")}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#C2592B]/30 text-[#C2592B] hover:bg-[#C2592B]/10 text-[11px] font-medium cursor-pointer disabled:opacity-60"
                            >
                              <XCircle className="w-3 h-3" />
                              Reddet
                            </button>
                          </div>
                        ) : req.status === "APPROVED" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#047857] text-[11px] font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            Onaylandı
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C2592B]/15 text-[#C2592B] text-[11px] font-semibold">
                            <Clock className="w-3 h-3" />
                            Reddedildi
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {visiblePayments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-7 text-center text-[#78716C]">
                      {payFilter === "PENDING"
                        ? "Şu an onay bekleyen Havale / EFT bildirimi yok."
                        : "Henüz ödeme bildirimi gönderilmemiş."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tenant Table */}
        <div className="rounded-xl border hairline bg-white overflow-hidden">
          <div className="p-4 border-b hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold">Kayıtlı İşletmeler ({filtered.length})</h2>
            <input
              type="text"
              placeholder="Firma adı, e-posta veya sektör ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-72 rounded-md border hairline px-3 py-1.5 text-[12px] focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-[#FAF9F6] text-[#78716C] border-b hairline">
                <tr>
                  <th className="py-2.5 px-4 font-medium">İşletme & Yönetici</th>
                  <th className="py-2.5 px-4 font-medium">Sektör</th>
                  <th className="py-2.5 px-4 font-medium">Kullanım</th>
                  <th className="py-2.5 px-4 font-medium">Paket</th>
                  <th className="py-2.5 px-4 font-medium">Deneme Bitiş</th>
                  <th className="py-2.5 px-4 font-medium">Durum / İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5E4]">
                {filtered.map((t) => {
                  const isBusy = busyId === t.id;
                  return (
                    <tr key={t.id} className="hover:bg-[#FAF9F6]/60">
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#141413]">{t.name}</div>
                        <div className="text-[11px] text-[#78716C]">{t.ownerEmail}</div>
                      </td>
                      <td className="py-3 px-4 text-[#57534E]">{t.sectorName}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-[#57534E]">
                        {t.workOrderCount} iş · {t.customerCount} müşteri · {t.memberCount} kişi
                      </td>
                      <td className="py-3 px-4">
                        <select
                          disabled={isBusy}
                          value={t.planCode}
                          onChange={(e) => updateTenant(t.id, { planCode: e.target.value })}
                          className="rounded border hairline bg-white px-2 py-1 text-[11px] font-medium text-[#141413]"
                        >
                          {Object.entries(PLAN_LABELS).map(([k, label]) => (
                            <option key={k} value={k}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-[11px] text-[#57534E]">
                        {t.trialEndsAt
                          ? new Date(t.trialEndsAt).toLocaleDateString("tr-TR")
                          : "—"}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            disabled={isBusy}
                            type="button"
                            onClick={() => updateTenant(t.id, { extendTrialDays: 14 })}
                            title="14 gün deneme ekle"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border hairline text-[11px] hover:bg-[#FAF9F6] cursor-pointer"
                          >
                            <CalendarPlus className="w-3 h-3" />
                            +14g
                          </button>
                          <button
                            disabled={isBusy}
                            type="button"
                            onClick={() =>
                              updateTenant(t.id, {
                                status: t.status === "active" ? "suspended" : "active",
                              })
                            }
                            className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                              t.status === "active"
                                ? "bg-[#0F3D2E]/10 text-[#0F3D2E] hover:bg-[#0F3D2E]/20"
                                : "bg-[#C2592B]/15 text-[#C2592B] hover:bg-[#C2592B]/25"
                            }`}
                          >
                            {t.status === "active" ? "Aktif" : "Askıda"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#78716C]">
                      Eşleşen işletme bulunamadı.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
