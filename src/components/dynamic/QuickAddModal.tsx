"use client";

import React, { useState } from "react";
import { X, Zap } from "lucide-react";
import {
  WorkspaceCustomer,
  WorkspaceWorkOrder,
} from "./DynamicWorkspaceShell";

interface QuickAddModalProps {
  customerLabel: string;
  workOrderLabel: string;
  customers: WorkspaceCustomer[];
  onClose: () => void;
  onCustomerCreated: (c: WorkspaceCustomer) => void;
  onWorkOrderCreated: (wo: WorkspaceWorkOrder) => void;
  onNotify: (msg: string) => void;
}

export function QuickAddModal({
  customerLabel,
  workOrderLabel,
  customers,
  onClose,
  onCustomerCreated,
  onWorkOrderCreated,
  onNotify,
}: QuickAddModalProps) {
  const [mode, setMode] = useState<"existing" | "new">(
    customers.length > 0 ? "existing" : "new"
  );
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
  const [title, setTitle] = useState("");
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      let targetCustomerId = customerId;

      if (mode === "new") {
        if (!newCustomerName.trim()) {
          onNotify(`${customerLabel} adını girin.`);
          setSaving(false);
          return;
        }
        const custRes = await fetch("/api/v1/customers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: newCustomerName.trim(),
            phone: newCustomerPhone.trim(),
          }),
        });
        const custJson = await custRes.json();
        if (!custRes.ok) {
          onNotify(custJson?.error?.message ?? "Müşteri oluşturulamadı.");
          return;
        }
        onCustomerCreated(custJson.customer);
        targetCustomerId = custJson.customer.id;
      }

      const woRes = await fetch("/api/v1/work-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: targetCustomerId,
          title: title.trim(),
          totalAmount: Number(totalAmount) || 0,
          customData: {},
        }),
      });
      const woJson = await woRes.json();
      if (!woRes.ok) {
        onNotify(woJson?.error?.message ?? "Hızlı kayıt oluşturulamadı.");
        return;
      }

      onWorkOrderCreated({
        ...woJson.workOrder,
        dueDate: woJson.workOrder.dueDate ?? null,
        totalAmount: Number(woJson.workOrder.totalAmount),
        paidAmount: 0,
        deliveryApprovedAt: null,
        reminderDate: woJson.workOrder.reminderDate ?? null,
        reminderNote: woJson.workOrder.reminderNote ?? null,
        reminderSent: false,
        isDemo: false,
        linkedRecordId: null,
        customData: (woJson.workOrder.customData ?? {}) as Record<string, unknown>,
        items: [],
        photos: [],
      });
      onNotify(`⚡ Hızlı ${workOrderLabel.toLowerCase()} kaydedildi!`);
      onClose();
    } catch {
      onNotify("Sunucuya bağlanılamadı.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#141413]/55 backdrop-blur-[2px] p-0 sm:p-4">
      <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white border hairline shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-[#0F3D2E] text-[#FAF9F6] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-300" />
            <div>
              <h3 className="text-[15px] font-bold leading-tight">
                10 Saniyede Hızlı Kayıt
              </h3>
              <p className="text-[11px] text-emerald-100/80">
                Sadece müşteri, iş ve tutarı girin — detayları sonra eklersiniz.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Existing vs New Customer Toggle */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#F5F3EE] text-[12px] font-medium">
            <button
              type="button"
              onClick={() => setMode("existing")}
              className={`py-1.5 rounded-md cursor-pointer transition ${
                mode === "existing"
                  ? "bg-white text-[#141413] shadow-sm"
                  : "text-[#78716C]"
              }`}
            >
              Kayıtlı {customerLabel}
            </button>
            <button
              type="button"
              onClick={() => setMode("new")}
              className={`py-1.5 rounded-md cursor-pointer transition ${
                mode === "new"
                  ? "bg-white text-[#141413] shadow-sm"
                  : "text-[#78716C]"
              }`}
            >
              + Yeni {customerLabel}
            </button>
          </div>

          {mode === "existing" ? (
            <div>
              <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                {customerLabel} *
              </label>
              <select
                required
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full rounded-lg border hairline bg-white px-3 py-2.5 text-[14px] focus:outline-none focus:border-[#0F3D2E]"
              >
                <option value="">Seçiniz...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.phone ? `(${c.phone})` : ""}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                  {customerLabel} Adı *
                </label>
                <input
                  required
                  type="text"
                  placeholder="Örn. Mehmet Yılmaz"
                  value={newCustomerName}
                  onChange={(e) => setNewCustomerName(e.target.value)}
                  className="w-full rounded-lg border hairline px-3 py-2.5 text-[14px] focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                  Telefon
                </label>
                <input
                  type="tel"
                  placeholder="05XX..."
                  value={newCustomerPhone}
                  onChange={(e) => setNewCustomerPhone(e.target.value)}
                  className="w-full rounded-lg border hairline px-3 py-2.5 text-[14px] focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-[#57534E] mb-1">
              Ne İş Yapılacak? *
            </label>
            <input
              required
              autoFocus
              type="text"
              placeholder="Örn. Mutfak dolabı kapak değişimi / Bakım"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border hairline px-3 py-2.5 text-[14px] focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#57534E] mb-1">
              Tutar (₺) — İsteğe Bağlı
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              placeholder="0"
              value={totalAmount || ""}
              onChange={(e) => setTotalAmount(Number(e.target.value))}
              className="w-full rounded-lg border hairline px-3 py-2.5 text-[14px] focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <button
            disabled={saving}
            type="submit"
            className="w-full py-3 rounded-lg bg-[#C2592B] hover:bg-[#D16434] disabled:opacity-60 text-white text-[14px] font-bold shadow-sm cursor-pointer transition"
          >
            {saving ? "Kaydediliyor..." : "Hemen Kaydet"}
          </button>
        </form>
      </div>
    </div>
  );
}
