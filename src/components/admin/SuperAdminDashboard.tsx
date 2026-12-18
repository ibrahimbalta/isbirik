"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Users, ClipboardList, ShieldCheck, LogOut, CalendarPlus } from "lucide-react";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";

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

interface Props {
  tenants: AdminTenantRow[];
  totalUsers: number;
  totalWorkOrders: number;
  sectorCounts: Array<{ sector: string; count: number }>;
  adminEmail: string;
}

const PLAN_LABELS: Record<string, string> = {
  trial: "Deneme (14 Gün)",
  starter: "Başlangıç",
  pro: "Atölye Pro",
  enterprise: "Kurumsal",
};

export function SuperAdminDashboard({
  tenants: initialTenants,
  totalUsers,
  totalWorkOrders,
  sectorCounts,
  adminEmail,
}: Props) {
  const router = useRouter();
  const [tenants, setTenants] = useState<AdminTenantRow[]>(initialTenants);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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
