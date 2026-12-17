"use client";

import React from "react";
import Link from "next/link";
import { Plus, X, FileText, Camera, ClipboardList } from "lucide-react";
import { WorkspaceCustomer, WorkspaceWorkOrder } from "./DynamicWorkspaceShell";
import { WorkspaceQuote } from "./QuotesTab";
import { WorkspaceCustomRecord } from "./CustomEntityTab";

export type History360Target =
  | { type: "customer"; customer: WorkspaceCustomer }
  | {
      type: "record";
      record: WorkspaceCustomRecord;
      entityLabel: string;
      fieldLabels: Record<string, string>;
    };

interface History360ModalProps {
  target: History360Target;
  workOrders: WorkspaceWorkOrder[];
  quotes: WorkspaceQuote[];
  stageLabels: Record<string, string>;
  workOrderLabel: string;
  onClose: () => void;
  onSelectWorkOrder: (workOrderId: string) => void;
  onCreateWorkOrderForTarget: (prefill: {
    customerId?: string;
    linkedRecordId?: string;
    titleHint?: string;
  }) => void;
}

export function History360Modal({
  target,
  workOrders,
  quotes,
  stageLabels,
  workOrderLabel,
  onClose,
  onSelectWorkOrder,
  onCreateWorkOrderForTarget,
}: History360ModalProps) {
  const relatedWorkOrders =
    target.type === "customer"
      ? workOrders.filter((w) => w.customer.id === target.customer.id)
      : workOrders.filter((w) => w.linkedRecordId === target.record.id);

  const relatedQuotes =
    target.type === "customer"
      ? quotes.filter((q) => q.customer.id === target.customer.id)
      : [];

  const allPhotos = relatedWorkOrders.flatMap((w) =>
    w.photos.map((p) => ({ ...p, orderNo: w.orderNo, workOrderId: w.id }))
  );

  const totalRevenue = relatedWorkOrders.reduce(
    (sum, w) => sum + w.totalAmount,
    0
  );
  const totalCollected = relatedWorkOrders.reduce(
    (sum, w) => sum + w.paidAmount,
    0
  );
  const remainingBalance = Math.max(0, totalRevenue - totalCollected);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/50 backdrop-blur-[2px] p-4 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-2xl bg-white border hairline shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 bg-[#FAF9F6] border-b hairline flex items-start justify-between gap-4">
          <div className="space-y-0.5">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#C2592B]">
              {target.type === "customer"
                ? "Müşteri 360° Geçmiş Kartı"
                : `${target.entityLabel} · 360° Geçmiş Kartı`}
            </div>
            <h3 className="text-[18px] font-semibold text-[#141413]">
              {target.type === "customer"
                ? target.customer.name
                : target.record.title}
            </h3>
            {target.type === "customer" && target.customer.phone && (
              <div className="text-[12px] text-[#57534E] font-mono">
                {target.customer.phone}
              </div>
            )}
            {target.type === "record" && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="text-[11px] px-2 py-0.5 rounded bg-[#0F3D2E]/10 text-[#0F3D2E] font-medium">
                  {target.record.status}
                </span>
                {Object.entries(target.record.data)
                  .filter(([, v]) => v !== undefined && v !== "")
                  .slice(0, 4)
                  .map(([k, v]) => (
                    <span
                      key={k}
                      className="text-[11px] px-2 py-0.5 rounded bg-white border hairline text-[#57534E]"
                    >
                      {target.fieldLabels[k] ?? k}:{" "}
                      <strong className="text-[#141413] font-medium">
                        {typeof v === "boolean" ? (v ? "Evet" : "Hayır") : String(v)}
                      </strong>
                    </span>
                  ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (target.type === "customer") {
                  onCreateWorkOrderForTarget({ customerId: target.customer.id });
                } else {
                  onCreateWorkOrderForTarget({
                    linkedRecordId: target.record.id,
                    titleHint: `${target.record.title} — `,
                  });
                }
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] text-[#FAF9F6] text-[12px] font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Yeni {workOrderLabel}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[#78716C] hover:text-[#141413] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          {/* 360 KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border hairline rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#E5E2DC] bg-[#FAF9F6]/60 text-[12px]">
            <div className="p-3.5">
              <div className="text-[#78716C]">Toplam İş</div>
              <div className="text-[18px] font-bold tabular mt-0.5 text-[#141413]">
                {relatedWorkOrders.length}
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-[#78716C]">Toplam Ciro</div>
              <div className="text-[18px] font-bold tabular mt-0.5 text-[#141413]">
                ₺{totalRevenue.toLocaleString("tr-TR")}
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-[#78716C]">Alınan Tahsilat</div>
              <div className="text-[18px] font-bold tabular mt-0.5 text-[#0F3D2E]">
                ₺{totalCollected.toLocaleString("tr-TR")}
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-[#78716C]">Kalan Bakiye</div>
              <div
                className={`text-[18px] font-bold tabular mt-0.5 ${
                  remainingBalance > 0 ? "text-[#C2592B]" : "text-[#0F3D2E]"
                }`}
              >
                ₺{remainingBalance.toLocaleString("tr-TR")}
              </div>
            </div>
          </div>

          {/* Work Orders History */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[#141413]">
              <ClipboardList className="w-4 h-4 text-[#0F3D2E]" />
              Geçmiş İş Emirleri ({relatedWorkOrders.length})
            </div>
            {relatedWorkOrders.length > 0 ? (
              <div className="rounded-xl border hairline divide-y divide-[#E5E2DC]">
                {relatedWorkOrders.map((wo) => {
                  const rem = Math.max(0, wo.totalAmount - wo.paidAmount);
                  return (
                    <div
                      key={wo.id}
                      className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12.5px] hover:bg-[#FAF9F6]"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-[#78716C]">
                            {wo.orderNo}
                          </span>
                          <span className="font-semibold text-[#141413]">
                            {wo.title}
                          </span>
                          <span className="text-[10.5px] px-2 py-0.5 rounded bg-[#EAE7DF] text-[#57534E]">
                            {stageLabels[wo.stageKey] ?? wo.stageKey}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#78716C]">
                          Müşteri: {wo.customer.name}
                          {wo.dueDate &&
                            ` · Termin: ${new Date(wo.dueDate).toLocaleDateString("tr-TR")}`}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right tabular">
                          <div className="font-semibold text-[#141413]">
                            ₺{wo.totalAmount.toLocaleString("tr-TR")}
                          </div>
                          {rem > 0 && (
                            <div className="text-[10.5px] text-[#C2592B]">
                              Kalan: ₺{rem.toLocaleString("tr-TR")}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectWorkOrder(wo.id);
                          }}
                          className="px-2.5 py-1 rounded border hairline text-[11.5px] font-medium hover:bg-white cursor-pointer"
                        >
                          Detay
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border hairline p-5 text-center text-[12.5px] text-[#78716C]">
                Henüz bu kayda bağlı iş emri bulunmuyor.
              </div>
            )}
          </div>

          {/* Quotes History (Customer mode) */}
          {target.type === "customer" && relatedQuotes.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#141413]">
                <FileText className="w-4 h-4 text-[#C2592B]" />
                Verilen Teklifler ({relatedQuotes.length})
              </div>
              <div className="rounded-xl border hairline divide-y divide-[#E5E2DC]">
                {relatedQuotes.map((q) => (
                  <div
                    key={q.id}
                    className="px-4 py-2.5 flex items-center justify-between text-[12.5px]"
                  >
                    <div>
                      <span className="font-mono text-[11px] text-[#78716C] mr-2">
                        {q.quoteNo}
                      </span>
                      <span className="font-medium text-[#141413]">
                        {q.lines[0]?.description ?? "Teklif"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold tabular">
                        ₺{q.total.toLocaleString("tr-TR")}
                      </span>
                      <Link
                        href={`/app/print/quote/${q.id}`}
                        target="_blank"
                        className="text-[11.5px] text-[#0F3D2E] hover:underline font-medium"
                      >
                        PDF →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Uploaded Photos Gallery */}
          {allPhotos.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#141413]">
                <Camera className="w-4 h-4 text-[#0F3D2E]" />
                İş & Servis Fotoğrafları ({allPhotos.length})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {allPhotos.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-lg border hairline overflow-hidden bg-[#FAF9F6]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.dataUrl}
                      alt={p.label}
                      className="w-full h-24 object-cover"
                    />
                    <div className="px-2 py-1 text-[10.5px] flex items-center justify-between text-[#57534E]">
                      <span className="font-medium">{p.label}</span>
                      <span className="font-mono">{p.orderNo}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
