"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  WorkspaceCatalogItem,
  WorkspaceCustomer,
  WorkspaceWorkOrder,
} from "./DynamicWorkspaceShell";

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
  const [catalogItemId, setCatalogItemId] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [vatRate, setVatRate] = useState(20);
  const [validUntil, setValidUntil] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const previewSubtotal = quantity * unitPrice;
  const previewTaxable = Math.max(0, previewSubtotal - discount);
  const previewVat = Math.round(previewTaxable * (vatRate / 100) * 100) / 100;
  const previewTotal = Math.round((previewTaxable + previewVat) * 100) / 100;

  async function handleCreateQuote(e: React.FormEvent) {
    e.preventDefault();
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
          lines: [
            {
              catalogItemId: catalogItemId || undefined,
              description,
              quantity,
              unitPrice,
            },
          ],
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
      setDescription("");
      setCatalogItemId("");
      setQuantity(1);
      setUnitPrice(0);
      setDiscount(0);
      setValidUntil("");
      setNotes("");
      onNotify(`${quoteLabel} oluşturuldu.`);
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
        <div className="text-[14px] font-semibold text-[#141413]">
          Yeni {quoteLabel}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            required
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="rounded-md border hairline bg-white px-3 py-2 text-[13px]"
          >
            <option value="">{customerLabel} seçin...</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={catalogItemId}
            onChange={(e) => {
              const id = e.target.value;
              setCatalogItemId(id);
              const found = catalog.find((c) => c.id === id);
              if (found) {
                setDescription(found.name);
                setUnitPrice(found.unitPrice);
              }
            }}
            className="rounded-md border hairline bg-white px-3 py-2 text-[13px]"
          >
            <option value="">Katalogdan seç (opsiyonel)</option>
            {catalog.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <input
            required
            type="text"
            placeholder="Kalem / Ürün açıklaması"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-md border hairline px-3 py-2 text-[13px]"
          />

          <input
            required
            type="number"
            min={0.1}
            step="0.1"
            placeholder="Adet"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="rounded-md border hairline px-3 py-2 text-[13px]"
          />

          <input
            required
            type="number"
            min={0}
            step="0.01"
            placeholder="Birim Fiyat (₺)"
            value={unitPrice || ""}
            onChange={(e) => setUnitPrice(Number(e.target.value))}
            className="rounded-md border hairline px-3 py-2 text-[13px]"
          />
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
