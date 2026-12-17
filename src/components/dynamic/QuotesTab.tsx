"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import {
  WorkspaceCatalogItem,
  WorkspaceCustomer,
  WorkspaceWorkOrder,
} from "./DynamicWorkspaceShell";

interface DraftQuoteLine {
  key: string;
  catalogItemId: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

function createEmptyLine(): DraftQuoteLine {
  return {
    key: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    catalogItemId: "",
    description: "",
    quantity: 1,
    unitPrice: 0,
  };
}

export interface WorkspaceQuote {
  id: string;
  quoteNo: string;
  status: string;
  total: number;
  customer: { id: string; name: string; phone: string | null };
  lines: { id: string; description: string; quantity: number; unitPrice: number }[];
  workOrder: { id: string; orderNo: string } | null;
}

interface QuotesTabProps {
  customerLabel: string;
  quoteLabel: string;
  workOrderLabel: string;
  customers: WorkspaceCustomer[];
  catalog: WorkspaceCatalogItem[];
  quotes: WorkspaceQuote[];
  onQuoteCreated: (quote: WorkspaceQuote) => void;
  onQuoteConverted: (quoteId: string, wo: WorkspaceWorkOrder) => void;
  onShareModal: (data: {
    trackingUrl: string;
    whatsappUrl: string;
    message: string;
  }) => void;
  onNotify: (msg: string) => void;
}

export function QuotesTab({
  customerLabel,
  quoteLabel,
  workOrderLabel,
  customers,
  catalog,
  quotes,
  onQuoteCreated,
  onQuoteConverted,
  onShareModal,
  onNotify,
}: QuotesTabProps) {
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [lines, setLines] = useState<DraftQuoteLine[]>([createEmptyLine()]);
  const [discount, setDiscount] = useState(0);
  const [vatRate, setVatRate] = useState(20);
  const [validUntil, setValidUntil] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const previewSubtotal = lines.reduce(
    (sum, l) => sum + (Number(l.quantity) || 0) * (Number(l.unitPrice) || 0),
    0
  );
  const previewTaxable = Math.max(0, previewSubtotal - discount);
  const previewVat = Math.round(previewTaxable * (vatRate / 100) * 100) / 100;
  const previewTotal = Math.round((previewTaxable + previewVat) * 100) / 100;

  function updateLine(key: string, patch: Partial<DraftQuoteLine>) {
    setLines((prev) =>
      prev.map((l) => (l.key === key ? { ...l, ...patch } : l))
    );
  }

  function addLine() {
    setLines((prev) => [...prev, createEmptyLine()]);
  }

  function removeLine(key: string) {
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.key !== key) : prev));
  }

  async function handleCreateQuote(e: React.FormEvent) {
    e.preventDefault();
    const validLines = lines.filter((l) => l.description.trim().length > 0);
    if (validLines.length === 0) {
      onNotify("En az bir teklif kalemi girmelisiniz.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          discount,
          vatRate,
          validUntil: validUntil || undefined,
          notes: notes.trim() || undefined,
          lines: validLines.map((l) => ({
            catalogItemId: l.catalogItemId || undefined,
            description: l.description.trim(),
            quantity: Number(l.quantity) || 1,
            unitPrice: Number(l.unitPrice) || 0,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data?.error?.message ?? "Teklif oluşturulamadı.");
        return;
      }
      const customer = customers.find((c) => c.id === customerId) ?? {
        id: customerId,
        name: "Müşteri",
        phone: null,
      };
      onQuoteCreated({
        id: data.quote.id,
        quoteNo: data.quote.quoteNo,
        status: data.quote.status,
        total: Number(data.quote.total),
        customer,
        lines: data.quote.lines.map(
          (l: { id: string; description: string; quantity: unknown; unitPrice: unknown }) => ({
            id: l.id,
            description: l.description,
            quantity: Number(l.quantity),
            unitPrice: Number(l.unitPrice),
          })
        ),
        workOrder: null,
      });
      setLines([createEmptyLine()]);
      setDiscount(0);
      setValidUntil("");
      setNotes("");
      onNotify(`${quoteLabel} oluşturuldu (${validLines.length} kalem).`);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConvert(quoteId: string) {
    const res = await fetch(`/api/v1/quotes/${quoteId}/convert`, {
      method: "POST",
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data?.error?.message ?? "İş emrine dönüştürülemedi.");
      return;
    }
    const quote = quotes.find((q) => q.id === quoteId);
    onQuoteConverted(quoteId, {
      id: data.workOrder.id,
      orderNo: data.workOrder.orderNo,
      title: data.workOrder.title,
      stageKey: data.workOrder.stageKey,
      dueDate: data.workOrder.dueDate ?? null,
      totalAmount: Number(data.workOrder.totalAmount),
      paidAmount: 0,
      stockDeducted: data.workOrder.stockDeducted,
      deliveryApprovedAt: null,
      reminderDate: null,
      reminderNote: null,
      reminderSent: false,
      customer: quote?.customer ?? { id: "", name: "Müşteri", phone: null },
      customData: (data.workOrder.customData ?? {}) as Record<string, unknown>,
      items: (data.workOrder.items ?? []).map(
        (it: { id: string; name: string; quantity: unknown; unitCost: unknown }) => ({
          id: it.id,
          name: it.name,
          quantity: Number(it.quantity),
          unitCost: Number(it.unitCost),
        })
      ),
      photos: [],
    });
    onNotify(`${workOrderLabel} oluşturuldu (${data.workOrder.orderNo}).`);
  }

  async function handleQuoteShare(quoteId: string) {
    const res = await fetch(`/api/v1/quotes/${quoteId}/tracking-link`, {
      method: "POST",
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data?.error?.message ?? "Onay linki oluşturulamadı.");
      return;
    }
    onShareModal({
      trackingUrl: data.trackingUrl,
      whatsappUrl: data.whatsappUrl,
      message: data.message,
    });
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleCreateQuote}
        className="rounded-xl border hairline bg-white p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-[14px] font-semibold text-[#141413]">
            Yeni {quoteLabel}
          </div>
          <select
            required
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="sm:w-72 rounded-md border hairline bg-white px-3 py-2 text-[13px]"
          >
            <option value="">{customerLabel} seçin...</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Multi-line quote rows */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-medium text-[#57534E]">
              Teklif Kalemleri ({lines.length} satır)
            </span>
            <button
              type="button"
              onClick={addLine}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border hairline bg-[#FAF9F6] hover:bg-[#EFECE6] text-[12px] font-medium text-[#0F3D2E] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Yeni Satır Ekle
            </button>
          </div>

          {lines.map((line, idx) => {
            const lineTotal =
              (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0);
            return (
              <div
                key={line.key}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded-lg bg-[#FAF9F6]/70 border hairline"
              >
                <div className="sm:col-span-3">
                  <select
                    value={line.catalogItemId}
                    onChange={(e) => {
                      const id = e.target.value;
                      const found = catalog.find((c) => c.id === id);
                      updateLine(line.key, {
                        catalogItemId: id,
                        ...(found
                          ? { description: found.name, unitPrice: found.unitPrice }
                          : {}),
                      });
                    }}
                    className="w-full rounded-md border hairline bg-white px-2.5 py-1.5 text-[12.5px]"
                  >
                    <option value="">Katalogdan seç (opsiyonel)</option>
                    {catalog.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <input
                    required
                    type="text"
                    placeholder={`${idx + 1}. Kalem / Ürün veya işçilik açıklaması`}
                    value={line.description}
                    onChange={(e) =>
                      updateLine(line.key, { description: e.target.value })
                    }
                    className="w-full rounded-md border hairline bg-white px-2.5 py-1.5 text-[12.5px]"
                  />
                </div>

                <div className="sm:col-span-1">
                  <input
                    required
                    type="number"
                    min={0.1}
                    step="0.1"
                    placeholder="Adet"
                    value={line.quantity}
                    onChange={(e) =>
                      updateLine(line.key, { quantity: Number(e.target.value) })
                    }
                    className="w-full rounded-md border hairline bg-white px-2 py-1.5 text-[12.5px]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <input
                    required
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Birim Fiyat (₺)"
                    value={line.unitPrice || ""}
                    onChange={(e) =>
                      updateLine(line.key, { unitPrice: Number(e.target.value) })
                    }
                    className="w-full rounded-md border hairline bg-white px-2.5 py-1.5 text-[12.5px]"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-2">
                  <span className="text-[12px] font-semibold tabular text-[#141413]">
                    ₺{lineTotal.toLocaleString("tr-TR")}
                  </span>
                  {lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLine(line.key)}
                      title="Satırı sil"
                      className="p-1 text-[#78716C] hover:text-[#C2592B] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
          <div>
            <label className="block text-[11px] text-[#78716C] mb-1">İskonto (₺)</label>
            <input
              type="number"
              min={0}
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
              className="w-full rounded-md border hairline px-3 py-1.5 text-[12.5px]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#78716C] mb-1">KDV Oranı</label>
            <select
              value={vatRate}
              onChange={(e) => setVatRate(Number(e.target.value))}
              className="w-full rounded-md border hairline bg-white px-3 py-1.5 text-[12.5px]"
            >
              <option value={20}>%20 KDV</option>
              <option value={10}>%10 KDV</option>
              <option value={1}>%1 KDV</option>
              <option value={0}>KDV Hariç / %0</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[#78716C] mb-1">Geçerlilik Tarihi</label>
            <input
              type="date"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              className="w-full rounded-md border hairline px-3 py-1.5 text-[12.5px]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#78716C] mb-1">Teklif Notu (Opsiyonel)</label>
            <input
              type="text"
              placeholder="Örn. %50 peşin, 10 iş günü teslim"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-md border hairline px-3 py-1.5 text-[12.5px]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t hairline">
          <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#57534E]">
            <span>Ara Toplam: ₺{previewSubtotal.toLocaleString("tr-TR")}</span>
            <span>KDV (%{vatRate}): ₺{previewVat.toLocaleString("tr-TR")}</span>
            <span className="font-bold text-[#0F3D2E] text-[13.5px] tabular">
              Genel Toplam: ₺{previewTotal.toLocaleString("tr-TR")}
            </span>
          </div>
          <button
            disabled={submitting}
            type="submit"
            className="px-4 py-2 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-medium cursor-pointer"
          >
            {submitting ? "Kaydediliyor..." : `+ ${quoteLabel} Oluştur`}
          </button>
        </div>
      </form>

      <div className="rounded-xl border hairline bg-white divide-y divide-[#E5E2DC]">
        {quotes.map((q) => (
          <div
            key={q.id}
            className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px]"
          >
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-mono-code text-[12px] text-[#78716C]">
                  {q.quoteNo}
                </span>
                <span className="font-semibold text-[#141413]">
                  {q.customer.name}
                </span>
                <span
                  className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full ${
                    q.status === "APPROVED"
                      ? "bg-[#0F3D2E]/10 text-[#0F3D2E]"
                      : "bg-[#EAE7DF] text-[#57534E]"
                  }`}
                >
                  {q.status === "APPROVED" ? "Onaylandı" : "Taslak"}
                </span>
              </div>
              <div className="text-[12px] text-[#57534E]">
                {q.lines[0]?.description ?? "—"}
                {q.lines.length > 1 && (
                  <span className="ml-1.5 text-[11px] px-1.5 py-0.5 rounded bg-[#FAF9F6] border hairline text-[#78716C]">
                    +{q.lines.length - 1} kalem daha
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-bold tabular text-[14px]">
                ₺{q.total.toLocaleString("tr-TR")}
              </span>
              <Link
                href={`/app/print/quote/${q.id}`}
                target="_blank"
                className="px-3 py-1.5 rounded-md border hairline text-[12px] font-medium text-[#141413] hover:bg-[#FAF9F6]"
              >
                PDF / Yazdır
              </Link>
              <button
                type="button"
                onClick={() => handleQuoteShare(q.id)}
                className="px-3 py-1.5 rounded-md border hairline text-[12px] font-medium text-[#0F3D2E] hover:bg-[#FAF9F6] cursor-pointer"
              >
                WhatsApp Onay Linki
              </button>
              {q.workOrder ? (
                <span className="text-[12px] font-mono-code text-[#78716C]">
                  → {q.workOrder.orderNo}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleConvert(q.id)}
                  className="px-3 py-1.5 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[12px] font-medium cursor-pointer"
                >
                  İş Emrine Dönüştür
                </button>
              )}
            </div>
          </div>
        ))}
        {quotes.length === 0 && (
          <div className="p-6 text-center text-[13px] text-[#78716C]">
            Henüz teklif oluşturulmadı.
          </div>
        )}
      </div>
    </div>
  );
}
