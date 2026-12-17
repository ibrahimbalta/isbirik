"use client";

import React, { useState } from "react";
import {
  WorkspaceCustomer,
  WorkspaceFinancialEntry,
} from "./DynamicWorkspaceShell";

interface SuppliersTabProps {
  customers: WorkspaceCustomer[];
  finance: WorkspaceFinancialEntry[];
  onSupplierCreated: (supplier: WorkspaceCustomer) => void;
  onPaymentCreated: (entry: WorkspaceFinancialEntry) => void;
  onNotify: (msg: string) => void;
}

export function SuppliersTab({
  customers,
  finance,
  onSupplierCreated,
  onPaymentCreated,
  onNotify,
}: SuppliersTabProps) {
  const suppliers = customers.filter((c) => c.type === "SUPPLIER");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [paySupplierId, setPaySupplierId] = useState(suppliers[0]?.id ?? "");
  const [payAmount, setPayAmount] = useState(0);
  const [payMethod, setPayMethod] = useState<"CASH" | "BANK" | "CARD" | "CHECK">("BANK");
  const [payDesc, setPayDesc] = useState("");

  async function handleAddSupplier(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, type: "SUPPLIER" }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data?.error?.message ?? "Tedarikçi eklenemedi.");
      return;
    }
    onSupplierCreated(data.customer);
    if (!paySupplierId) setPaySupplierId(data.customer.id);
    setName("");
    setPhone("");
    onNotify("Tedarikçi eklendi.");
  }

  async function handleSupplierPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!paySupplierId || payAmount <= 0) return;
    const supplier = suppliers.find((s) => s.id === paySupplierId);
    const res = await fetch("/api/v1/finance/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: paySupplierId,
        type: "PAYMENT",
        method: payMethod,
        amount: payAmount,
        description: payDesc || `${supplier?.name ?? "Tedarikçi"} malzeme ödemesi`,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data?.error?.message ?? "Ödeme kaydedilemedi.");
      return;
    }
    onPaymentCreated({
      id: data.entry.id,
      type: data.entry.type,
      method: data.entry.method,
      amount: Number(data.entry.amount),
      description: data.entry.description,
      entryDate: String(data.entry.entryDate),
    });
    setPayAmount(0);
    setPayDesc("");
    onNotify("Tedarikçi ödemesi kaydedildi.");
  }

  return (
    <div className="space-y-5">
      {/* Add Supplier */}
      <form
        onSubmit={handleAddSupplier}
        className="rounded-xl border hairline bg-white p-5 space-y-3"
      >
        <div className="text-[14px] font-semibold text-[#141413]">
          Yeni Tedarikçi Ekle (Hammadde / Parça / Plaka)
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            required
            type="text"
            placeholder="Tedarikçi firma adı (örn. Anadolu Sac A.Ş.)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 rounded-md border hairline px-3 py-2 text-[13px]"
          />
          <input
            type="text"
            placeholder="Telefon"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="sm:w-48 rounded-md border hairline px-3 py-2 text-[13px]"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[13px] font-medium cursor-pointer"
          >
            + Tedarikçi Ekle
          </button>
        </div>
      </form>

      {/* Supplier Payment Form */}
      {suppliers.length > 0 && (
        <form
          onSubmit={handleSupplierPayment}
          className="rounded-xl border hairline bg-[#FAF9F6] p-5 space-y-3"
        >
          <div className="text-[13px] font-semibold text-[#141413]">
            Tedarikçiye Malzeme / Fatura Ödemesi İşle
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
            <select
              required
              value={paySupplierId}
              onChange={(e) => setPaySupplierId(e.target.value)}
              className="rounded-md border hairline bg-white px-3 py-2 text-[12.5px]"
            >
              <option value="">Tedarikçi seçin...</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={payMethod}
              onChange={(e) =>
                setPayMethod(e.target.value as "CASH" | "BANK" | "CARD" | "CHECK")
              }
              className="rounded-md border hairline bg-white px-3 py-2 text-[12.5px]"
            >
              <option value="BANK">Havale / EFT</option>
              <option value="CASH">Nakit</option>
              <option value="CARD">Kredi Kartı</option>
              <option value="CHECK">Çek</option>
            </select>
            <input
              required
              type="number"
              min={1}
              step="0.01"
              placeholder="Tutar (₺)"
              value={payAmount || ""}
              onChange={(e) => setPayAmount(Number(e.target.value))}
              className="rounded-md border hairline bg-white px-3 py-2 text-[12.5px]"
            />
            <input
              type="text"
              placeholder="Not (örn. 20 tabaka sac)"
              value={payDesc}
              onChange={(e) => setPayDesc(e.target.value)}
              className="rounded-md border hairline bg-white px-3 py-2 text-[12.5px]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-[#141413] text-[#FAF9F6] text-[12.5px] font-medium cursor-pointer"
            >
              Ödeme Kaydet
            </button>
          </div>
        </form>
      )}

      {/* Supplier List */}
      <div className="rounded-xl border hairline bg-white divide-y divide-[#E5E2DC]">
        {suppliers.map((s) => {
          const paidSum = finance
            .filter(
              (f) =>
                f.type === "PAYMENT" &&
                (f.description ?? "").toLowerCase().includes(s.name.toLowerCase())
            )
            .reduce((acc, f) => acc + f.amount, 0);

          return (
            <div
              key={s.id}
              className="px-5 py-3.5 flex items-center justify-between text-[13px]"
            >
              <div>
                <div className="font-semibold text-[#141413]">{s.name}</div>
                <div className="text-[12px] text-[#78716C] tabular">
                  {s.phone || "Telefon belirtilmedi"}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-[#78716C]">Toplam Ödeme</div>
                <div className="font-semibold tabular text-[#C2592B]">
                  ₺{paidSum.toLocaleString("tr-TR")}
                </div>
              </div>
            </div>
          );
        })}
        {suppliers.length === 0 && (
          <div className="p-6 text-center text-[13px] text-[#78716C]">
            Henüz tedarikçi eklenmedi. Hammadde ve parça aldığınız firmaları
            buradan takip edebilirsiniz.
          </div>
        )}
      </div>
    </div>
  );
}
