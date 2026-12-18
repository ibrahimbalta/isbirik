"use client";

import React, { useState } from "react";
import { BookOpenCheck, MessageCircle, PlusCircle, Search, Wallet } from "lucide-react";
import {
  WorkspaceCustomer,
  WorkspaceWorkOrder,
} from "./DynamicWorkspaceShell";

interface DebtLedgerTabProps {
  tenantName: string;
  tenantIban: string | null;
  customers: WorkspaceCustomer[];
  workOrders: WorkspaceWorkOrder[];
  onQuickCollection: (
    workOrderId: string,
    customerId: string,
    amount: number,
    method: "CASH" | "BANK" | "CARD",
    description: string
  ) => Promise<void>;
  onOpenCustomer360: (customer: WorkspaceCustomer) => void;
}

function buildWaUrl(phone: string | null, text: string) {
  const digits = (phone ?? "").replace(/\D/g, "");
  const norm =
    digits.startsWith("0") && digits.length === 11
      ? `90${digits.slice(1)}`
      : digits.length === 10 && digits.startsWith("5")
        ? `90${digits}`
        : digits;
  return norm
    ? `https://wa.me/${norm}?text=${encodeURIComponent(text)}`
    : `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function DebtLedgerTab({
  tenantName,
  tenantIban,
  customers,
  workOrders,
  onQuickCollection,
  onOpenCustomer360,
}: DebtLedgerTabProps) {
  const [search, setSearch] = useState("");
  const [activePayCustomerId, setActivePayCustomerId] = useState<string | null>(
    null
  );
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<"CASH" | "BANK" | "CARD">("CASH");
  const [submitting, setSubmitting] = useState(false);

  const debtorRows = customers
    .map((c) => {
      const custOrders = workOrders.filter((w) => w.customer.id === c.id);
      const unpaidOrders = custOrders.filter(
        (w) => w.totalAmount - w.paidAmount > 0.01
      );
      const totalDebt = unpaidOrders.reduce(
        (sum, w) => sum + Math.max(0, w.totalAmount - w.paidAmount),
        0
      );
      return {
        customer: c,
        totalDebt,
        unpaidOrders,
        oldestUnpaidOrder: unpaidOrders[unpaidOrders.length - 1] ?? null,
      };
    })
    .filter((row) => row.totalDebt > 0)
    .sort((a, b) => b.totalDebt - a.totalDebt);

  const filteredRows = debtorRows.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.customer.name.toLowerCase().includes(q) ||
      (r.customer.phone ?? "").toLowerCase().includes(q)
    );
  });

  const grandTotalDebt = debtorRows.reduce((sum, r) => sum + r.totalDebt, 0);

  async function handleSubmitPayment(
    e: React.FormEvent,
    row: (typeof debtorRows)[number]
  ) {
    e.preventDefault();
    if (!row.oldestUnpaidOrder || payAmount <= 0) return;
    setSubmitting(true);
    try {
      await onQuickCollection(
        row.oldestUnpaidOrder.id,
        row.customer.id,
        payAmount,
        payMethod,
        `${row.customer.name} — Borç Defteri tahsilatı`
      );
      setActivePayCustomerId(null);
      setPayAmount(0);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Top Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-xl border hairline border-t-[3px] border-t-[#C2592B] bg-white p-4">
          <div className="flex items-center justify-between text-[12px] text-[#57534E]">
            <span>Toplam Alacak (Veresiye)</span>
            <Wallet className="w-4 h-4 text-[#C2592B]" />
          </div>
          <div className="text-[24px] font-extrabold tabular text-[#C2592B] mt-1.5">
            ₺{grandTotalDebt.toLocaleString("tr-TR")}
          </div>
        </div>

        <div className="rounded-xl border hairline border-t-[3px] border-t-[#0F3D2E] bg-white p-4">
          <div className="flex items-center justify-between text-[12px] text-[#57534E]">
            <span>Bakiyesi Kalan Müşteri</span>
            <BookOpenCheck className="w-4 h-4 text-[#0F3D2E]" />
          </div>
          <div className="text-[24px] font-extrabold tabular text-[#141413] mt-1.5">
            {debtorRows.length} kişi
          </div>
        </div>

        <div className="rounded-xl border hairline bg-white p-4 flex flex-col justify-center">
          <div className="relative">
            <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Müşteri adı veya telefon ara..."
              className="w-full rounded-lg border hairline bg-[#FAF9F6] pl-9 pr-3 py-2 text-[12.5px] focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>
        </div>
      </div>

      {/* Debtors List (Highest Debt First) */}
      <div className="rounded-xl border hairline bg-white overflow-hidden">
        <div className="px-5 py-3.5 bg-[#FAF9F6] border-b hairline flex items-center justify-between">
          <div>
            <h2 className="text-[15px] font-bold text-[#141413]">
              Veresiye / Borç Defteri
            </h2>
            <p className="text-[12px] text-[#78716C]">
              En yüksek alacağınız en üstte sıralanır. Tek tıkla tahsilat alabilir veya WhatsApp&apos;tan nazik hatırlatma gönderebilirsiniz.
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#E5E2DC]">
          {filteredRows.map((row) => {
            const isPaying = activePayCustomerId === row.customer.id;
            const waText = [
              `Merhaba ${row.customer.name},`,
              `${tenantName} olarak güncel hesap bakiyenizin ₺${row.totalDebt.toLocaleString("tr-TR")} olduğunu hatırlatmak isteriz.`,
              tenantIban ? `Havale / EFT IBAN: ${tenantIban}` : null,
              `İyi günler dileriz.`,
            ]
              .filter(Boolean)
              .join("\n");

            return (
              <div key={row.customer.id} className="p-4 sm:px-5 space-y-3 hover:bg-[#FAF9F6]/60">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenCustomer360(row.customer)}
                        className="text-[14.5px] font-bold text-[#141413] hover:text-[#0F3D2E] hover:underline cursor-pointer text-left"
                      >
                        {row.customer.name}
                      </button>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#EAE7DF] text-[#57534E]">
                        {row.unpaidOrders.length} açık iş
                      </span>
                    </div>
                    <div className="text-[12px] text-[#78716C] mt-0.5">
                      {row.customer.phone || "Telefon girilmedi"}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[17px] font-extrabold tabular text-[#C2592B] mr-1">
                      ₺{row.totalDebt.toLocaleString("tr-TR")}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        if (isPaying) {
                          setActivePayCustomerId(null);
                        } else {
                          setActivePayCustomerId(row.customer.id);
                          setPayAmount(row.totalDebt);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] text-[#FAF9F6] text-[12px] font-medium cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Tahsilat Al
                    </button>

                    <a
                      href={buildWaUrl(row.customer.phone, waText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-emerald-600/30 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[12px] font-medium"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp Hatırlat
                    </a>
                  </div>
                </div>

                {/* Inline Quick Payment Collection Form */}
                {isPaying && (
                  <form
                    onSubmit={(e) => handleSubmitPayment(e, row)}
                    className="rounded-lg border border-[#0F3D2E]/25 bg-[#0F3D2E]/[0.03] p-3 grid grid-cols-1 sm:grid-cols-4 gap-2.5"
                  >
                    <input
                      required
                      type="number"
                      min={1}
                      step="0.01"
                      value={payAmount || ""}
                      onChange={(e) => setPayAmount(Number(e.target.value))}
                      placeholder="Alınan tutar (₺)"
                      className="rounded-md border hairline bg-white px-3 py-1.5 text-[12.5px]"
                    />
                    <select
                      value={payMethod}
                      onChange={(e) =>
                        setPayMethod(e.target.value as "CASH" | "BANK" | "CARD")
                      }
                      className="rounded-md border hairline bg-white px-3 py-1.5 text-[12.5px]"
                    >
                      <option value="CASH">Nakit</option>
                      <option value="BANK">Havale / EFT</option>
                      <option value="CARD">Kredi Kartı</option>
                    </select>
                    <button
                      disabled={submitting}
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-[12.5px] font-medium cursor-pointer"
                    >
                      {submitting ? "İşleniyor..." : "Tahsilatı Kaydet"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePayCustomerId(null)}
                      className="px-3 py-1.5 rounded-md border hairline bg-white text-[12px] text-[#57534E] cursor-pointer"
                    >
                      Vazgeç
                    </button>
                  </form>
                )}
              </div>
            );
          })}

          {filteredRows.length === 0 && (
            <div className="p-8 text-center text-[13px] text-[#78716C]">
              {debtorRows.length === 0
                ? "Harika! Şu an bekleyen veresiye / alacak kaydınız bulunmuyor."
                : "Aramanızla eşleşen müşteri bulunamadı."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
