"use client";

import React, { useState } from "react";
import { WorkspaceWorkOrder } from "./DynamicWorkspaceShell";

interface WorkOrderDetailModalProps {
  workOrder: WorkspaceWorkOrder;
  tenantName: string;
  onClose: () => void;
  onCollectionAdded: (workOrderId: string, amount: number) => void;
  onCostItemAdded: (
    workOrderId: string,
    item: { id: string; name: string; quantity: number; unitCost: number }
  ) => void;
  onPhotoAdded: (
    workOrderId: string,
    photo: { id: string; label: string; dataUrl: string }
  ) => void;
  onReminderUpdated: (
    workOrderId: string,
    reminderDate: string | null,
    reminderNote: string | null,
    reminderSent: boolean
  ) => void;
  onWorkOrderUpdated: (
    workOrderId: string,
    patch: { title: string; totalAmount: number; dueDate: string | null }
  ) => void;
  onWorkOrderDeleted: (workOrderId: string) => void;
  onNotify: (msg: string) => void;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Dosya okunamadı"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Görsel yüklenemedi"));
      img.onload = () => {
        const maxDim = 900;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas desteklenmiyor"));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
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

export function WorkOrderDetailModal({
  workOrder,
  tenantName,
  onClose,
  onCollectionAdded,
  onCostItemAdded,
  onPhotoAdded,
  onReminderUpdated,
  onWorkOrderUpdated,
  onWorkOrderDeleted,
  onNotify,
}: WorkOrderDetailModalProps) {
  const [editMode, setEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState(workOrder.title);
  const [editAmount, setEditAmount] = useState(workOrder.totalAmount);
  const [editDueDate, setEditDueDate] = useState(
    workOrder.dueDate ? workOrder.dueDate.slice(0, 10) : ""
  );
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [collectAmount, setCollectAmount] = useState<number>(
    Math.max(0, workOrder.totalAmount - workOrder.paidAmount)
  );
  const [collectMethod, setCollectMethod] = useState<"CASH" | "BANK" | "CARD">("CASH");

  const [costName, setCostName] = useState("");
  const [costQty, setCostQty] = useState(1);
  const [costUnit, setCostUnit] = useState(0);

  const [photoLabel, setPhotoLabel] = useState("Öncesi");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [remDate, setRemDate] = useState(
    workOrder.reminderDate ? workOrder.reminderDate.slice(0, 10) : ""
  );
  const [remNote, setRemNote] = useState(
    workOrder.reminderNote ?? "Periyodik bakım / garanti kontrolü"
  );

  const remaining = Math.max(0, workOrder.totalAmount - workOrder.paidAmount);
  const materialCost = workOrder.items.reduce(
    (sum, it) => sum + it.quantity * it.unitCost,
    0
  );
  const netProfit = workOrder.totalAmount - materialCost;
  const marginPct =
    workOrder.totalAmount > 0
      ? Math.round((netProfit / workOrder.totalAmount) * 100)
      : 0;

  async function handleCollect(e: React.FormEvent) {
    e.preventDefault();
    if (collectAmount <= 0) return;
    const res = await fetch("/api/v1/finance/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: workOrder.customer.id,
        workOrderId: workOrder.id,
        type: "COLLECTION",
        method: collectMethod,
        amount: collectAmount,
        description: `${workOrder.orderNo} tahsilat`,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data?.error?.message ?? "Tahsilat kaydedilemedi.");
      return;
    }
    onCollectionAdded(workOrder.id, collectAmount);
    setCollectAmount(Math.max(0, remaining - collectAmount));
    onNotify(`₺${collectAmount.toLocaleString("tr-TR")} tahsilat işlendi.`);
  }

  async function handleAddCost(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/v1/work-orders/${workOrder.id}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: costName,
        quantity: costQty,
        unitCost: costUnit,
        deductFromStock: false,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data?.error?.message ?? "Maliyet kalemi eklenemedi.");
      return;
    }
    onCostItemAdded(workOrder.id, {
      id: data.item.id,
      name: data.item.name,
      quantity: Number(data.item.quantity),
      unitCost: Number(data.item.unitCost),
    });
    setCostName("");
    setCostQty(1);
    setCostUnit(0);
    onNotify("Maliyet kalemi eklendi, kârlılık güncellendi.");
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      const res = await fetch(`/api/v1/work-orders/${workOrder.id}/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: photoLabel, dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data?.error?.message ?? "Fotoğraf yüklenemedi.");
        return;
      }
      onPhotoAdded(workOrder.id, {
        id: data.photo.id,
        label: data.photo.label,
        dataUrl: data.photo.dataUrl,
      });
      onNotify("Fotoğraf iş emrine eklendi.");
    } catch {
      onNotify("Görsel sıkıştırılırken hata oluştu.");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  function applyQuickMonths(months: number) {
    const dt = new Date();
    dt.setMonth(dt.getMonth() + months);
    setRemDate(dt.toISOString().slice(0, 10));
  }

  async function handleSaveReminder(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/v1/work-orders/${workOrder.id}/reminder`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reminderDate: remDate || null,
        reminderNote: remNote || null,
        reminderSent: false,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data?.error?.message ?? "Hatırlatma kaydedilemedi.");
      return;
    }
    onReminderUpdated(
      workOrder.id,
      data.workOrder.reminderDate,
      data.workOrder.reminderNote,
      data.workOrder.reminderSent
    );
    onNotify("Bakım / garanti hatırlatması kaydedildi.");
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/v1/work-orders/${workOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          totalAmount: Number(editAmount),
          dueDate: editDueDate || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json?.error?.message ?? "İş emri güncellenemedi.");
        return;
      }
      onWorkOrderUpdated(workOrder.id, {
        title: json.workOrder.title,
        totalAmount: Number(json.workOrder.totalAmount),
        dueDate: json.workOrder.dueDate ?? null,
      });
      setEditMode(false);
      onNotify("İş emri bilgileri güncellendi.");
    } catch {
      onNotify("Sunucuya bağlanılamadı.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDeleteWorkOrder() {
    if (!window.confirm(`${workOrder.orderNo} numaralı iş emrini kalıcı olarak silmek istiyor musunuz?`)) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/work-orders/${workOrder.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json?.error?.message ?? "İş emri silinemedi.");
        return;
      }
      onWorkOrderDeleted(workOrder.id);
      onClose();
      onNotify("İş emri silindi.");
    } catch {
      onNotify("Sunucuya bağlanılamadı.");
    } finally {
      setDeleting(false);
    }
  }

  const balanceWaMsg = `Merhaba ${workOrder.customer.name},\n${tenantName} — ${workOrder.orderNo} (${workOrder.title}) siparişinizin kalan bakiyesi ₺${remaining.toLocaleString("tr-TR")} olarak görünmektedir. Bilginize sunar, iyi günler dileriz.`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/50 backdrop-blur-[2px] p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-white border hairline shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 bg-[#FAF9F6] border-b hairline flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono-code text-[#78716C]">
              <span>{workOrder.orderNo}</span>
              {workOrder.deliveryApprovedAt && (
                <span className="font-sans px-2 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E] font-semibold">
                  ✓ Müşteri Teslimat Onaylı
                </span>
              )}
            </div>
            <h3 className="text-[16px] font-semibold text-[#141413]">
              {workOrder.title} — {workOrder.customer.name}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className="px-2.5 py-1 rounded border hairline bg-white hover:bg-[#FAF9F6] text-[11.5px] font-medium text-[#141413] cursor-pointer"
            >
              {editMode ? "Vazgeç" : "Düzenle"}
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleDeleteWorkOrder}
              className="px-2.5 py-1 rounded border border-[#C2592B]/30 bg-[#C2592B]/10 hover:bg-[#C2592B]/20 text-[11.5px] font-medium text-[#C2592B] cursor-pointer"
            >
              {deleting ? "Siliniyor..." : "Sil"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-[#78716C] hover:text-[#141413] text-base px-2 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          {editMode && (
            <form
              onSubmit={handleSaveEdit}
              className="rounded-xl border border-[#0F3D2E]/30 bg-[#0F3D2E]/[0.03] p-4 space-y-3"
            >
              <div className="text-[13px] font-semibold text-[#0F3D2E]">
                İş Emri Bilgilerini Düzenle
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-3">
                  <label className="block text-[11px] text-[#57534E] mb-1">
                    İş / Sipariş Başlığı
                  </label>
                  <input
                    required
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full rounded-md border hairline bg-white px-3 py-1.5 text-[12.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1">
                    Toplam Tutar (₺)
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    step="0.01"
                    value={editAmount}
                    onChange={(e) => setEditAmount(Number(e.target.value))}
                    className="w-full rounded-md border hairline bg-white px-3 py-1.5 text-[12.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1">
                    Termin / Teslim Tarihi
                  </label>
                  <input
                    type="date"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                    className="w-full rounded-md border hairline bg-white px-3 py-1.5 text-[12.5px]"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    disabled={savingEdit}
                    type="submit"
                    className="w-full px-3 py-1.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] text-[#FAF9F6] text-[12.5px] font-medium cursor-pointer"
                  >
                    {savingEdit ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
                  </button>
                </div>
              </div>
            </form>
          )}
          {/* 1. Balance & 3. Profitability Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border hairline rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#E5E2DC] bg-[#FAF9F6]/60 text-[12px]">
            <div className="p-3">
              <div className="text-[#78716C]">Satış Tutarı</div>
              <div className="text-[16px] font-bold tabular mt-0.5">
                ₺{workOrder.totalAmount.toLocaleString("tr-TR")}
              </div>
            </div>
            <div className="p-3">
              <div className="text-[#78716C]">Kalan Alacak</div>
              <div
                className={`text-[16px] font-bold tabular mt-0.5 ${
                  remaining > 0 ? "text-[#C2592B]" : "text-[#0F3D2E]"
                }`}
              >
                ₺{remaining.toLocaleString("tr-TR")}
              </div>
            </div>
            <div className="p-3">
              <div className="text-[#78716C]">Malzeme Maliyeti</div>
              <div className="text-[16px] font-bold tabular mt-0.5">
                ₺{materialCost.toLocaleString("tr-TR")}
              </div>
            </div>
            <div className="p-3">
              <div className="text-[#78716C]">Net Kâr / Marj</div>
              <div
                className={`text-[16px] font-bold tabular mt-0.5 ${
                  netProfit >= 0 ? "text-[#0F3D2E]" : "text-[#C2592B]"
                }`}
              >
                ₺{netProfit.toLocaleString("tr-TR")} ({marginPct}%)
              </div>
            </div>
          </div>

          {/* Quick Payment Collection + WhatsApp Balance Reminder */}
          <div className="rounded-xl border hairline p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-semibold">
                Tahsilat Al & Alacak Hatırlatma
              </span>
              {remaining > 0 && (
                <a
                  href={buildWaUrl(workOrder.customer.phone, balanceWaMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11.5px] font-semibold text-[#0F3D2E] hover:underline"
                >
                  WhatsApp Bakiye Hatırlat →
                </a>
              )}
            </div>
            <form onSubmit={handleCollect} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="number"
                min={1}
                step="0.01"
                value={collectAmount || ""}
                onChange={(e) => setCollectAmount(Number(e.target.value))}
                placeholder="Tahsilat (₺)"
                className="rounded-md border hairline px-3 py-1.5 text-[12.5px]"
              />
              <select
                value={collectMethod}
                onChange={(e) =>
                  setCollectMethod(e.target.value as "CASH" | "BANK" | "CARD")
                }
                className="rounded-md border hairline bg-white px-3 py-1.5 text-[12.5px]"
              >
                <option value="CASH">Nakit</option>
                <option value="BANK">Havale / EFT</option>
                <option value="CARD">Kredi Kartı</option>
              </select>
              <button
                type="submit"
                className="sm:col-span-2 px-3 py-1.5 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[12.5px] font-medium cursor-pointer"
              >
                + Tahsilat İşle
              </button>
            </form>
          </div>

          {/* Per-Job Cost & Profitability Items */}
          <div className="rounded-xl border hairline p-4 space-y-3">
            <div className="text-[13px] font-semibold">
              İş Başı Maliyet Kalemleri (Malzeme / İşçilik)
            </div>
            {workOrder.items.length > 0 && (
              <div className="divide-y divide-[#F0EDE6] text-[12px]">
                {workOrder.items.map((it) => (
                  <div key={it.id} className="py-1.5 flex justify-between">
                    <span>
                      {it.name} × {it.quantity}
                    </span>
                    <span className="font-semibold tabular">
                      ₺{(it.quantity * it.unitCost).toLocaleString("tr-TR")}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <form onSubmit={handleAddCost} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              <input
                required
                type="text"
                placeholder="Malzeme/masraf (örn. 3mm Sac)"
                value={costName}
                onChange={(e) => setCostName(e.target.value)}
                className="sm:col-span-2 rounded-md border hairline px-2.5 py-1.5 text-[12px]"
              />
              <input
                required
                type="number"
                min={0.1}
                step="0.1"
                value={costQty}
                onChange={(e) => setCostQty(Number(e.target.value))}
                placeholder="Miktar"
                className="rounded-md border hairline px-2.5 py-1.5 text-[12px]"
              />
              <input
                required
                type="number"
                min={0}
                step="0.01"
                value={costUnit || ""}
                onChange={(e) => setCostUnit(Number(e.target.value))}
                placeholder="Birim Maliyet"
                className="rounded-md border hairline px-2.5 py-1.5 text-[12px]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-md bg-[#141413] text-[#FAF9F6] text-[12px] font-medium cursor-pointer"
              >
                + Maliyet
              </button>
            </form>
          </div>

          {/* Before / After Photos */}
          <div className="rounded-xl border hairline p-4 space-y-3">
            <div className="text-[13px] font-semibold">
              Öncesi / Sonrası Fotoğraf Kanıtı (Müşteri Takip Sayfasında Görünür)
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={photoLabel}
                onChange={(e) => setPhotoLabel(e.target.value)}
                className="rounded-md border hairline bg-white px-2.5 py-1.5 text-[12px]"
              >
                <option value="Öncesi">Öncesi</option>
                <option value="Sonrası">Sonrası</option>
                <option value="Montaj">Montaj</option>
                <option value="Arıza">Arıza</option>
              </select>
              <label className="px-3 py-1.5 rounded-md border hairline bg-[#FAF9F6] hover:bg-[#EFECE6] text-[12px] font-medium cursor-pointer">
                {uploadingPhoto ? "Yükleniyor..." : "+ Fotoğraf Seç / Çek"}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  disabled={uploadingPhoto}
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
            {workOrder.photos.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {workOrder.photos.map((p) => (
                  <div key={p.id} className="rounded-lg border hairline overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.dataUrl} alt={p.label} className="w-full h-24 object-cover" />
                    <div className="px-2 py-1 text-[11px] bg-[#FAF9F6] font-medium">
                      {p.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Maintenance / Warranty Reminder */}
          <form
            onSubmit={handleSaveReminder}
            className="rounded-xl border hairline p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-semibold">
                Bakım / Garanti Hatırlatma Planla
              </span>
              <div className="flex gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => applyQuickMonths(3)}
                  className="px-2 py-0.5 rounded border hairline hover:bg-[#FAF9F6] cursor-pointer"
                >
                  +3 Ay
                </button>
                <button
                  type="button"
                  onClick={() => applyQuickMonths(6)}
                  className="px-2 py-0.5 rounded border hairline hover:bg-[#FAF9F6] cursor-pointer"
                >
                  +6 Ay
                </button>
                <button
                  type="button"
                  onClick={() => applyQuickMonths(12)}
                  className="px-2 py-0.5 rounded border hairline hover:bg-[#FAF9F6] cursor-pointer"
                >
                  +1 Yıl
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="date"
                value={remDate}
                onChange={(e) => setRemDate(e.target.value)}
                className="rounded-md border hairline px-2.5 py-1.5 text-[12px]"
              />
              <input
                type="text"
                value={remNote}
                onChange={(e) => setRemNote(e.target.value)}
                placeholder="Hatırlatma notu"
                className="sm:col-span-2 rounded-md border hairline px-2.5 py-1.5 text-[12px]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[12px] font-medium cursor-pointer"
              >
                Kaydet
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
