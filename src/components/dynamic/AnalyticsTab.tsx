"use client";

import React from "react";
import { WorkspaceBlueprint } from "@/core/sector-engine/blueprint.schema";
import {
  WorkspaceCatalogItem,
  WorkspaceFinancialEntry,
  WorkspaceWorkOrder,
} from "./DynamicWorkspaceShell";

interface AnalyticsTabProps {
  blueprint: WorkspaceBlueprint;
  workOrders: WorkspaceWorkOrder[];
  catalog: WorkspaceCatalogItem[];
  finance: WorkspaceFinancialEntry[];
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (v: string | number) =>
    `"${String(v).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AnalyticsTab({
  blueprint,
  workOrders,
  catalog,
  finance,
}: AnalyticsTabProps) {
  const totalSales = workOrders.reduce((s, w) => s + w.totalAmount, 0);
  const totalCost = workOrders.reduce(
    (s, w) => s + w.items.reduce((is, it) => is + it.quantity * it.unitCost, 0),
    0
  );
  const netProfit = totalSales - totalCost;
  const avgMargin = totalSales > 0 ? Math.round((netProfit / totalSales) * 100) : 0;

  const totalCollections = finance
    .filter((f) => f.type === "COLLECTION")
    .reduce((s, f) => s + f.amount, 0);
  const totalOutflows = finance
    .filter((f) => f.type !== "COLLECTION")
    .reduce((s, f) => s + f.amount, 0);

  // Stage breakdown
  const stageStats = blueprint.workflowStages.map((stage) => {
    const matched = workOrders.filter((w) => w.stageKey === stage.key);
    return {
      key: stage.key,
      label: stage.label,
      count: matched.length,
      amount: matched.reduce((s, w) => s + w.totalAmount, 0),
    };
  });
  const maxStageCount = Math.max(1, ...stageStats.map((s) => s.count));

  // Last 6 months cashflow bar chart
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, idx) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("tr-TR", { month: "short" });
    const income = finance
      .filter((f) => f.type === "COLLECTION" && f.entryDate.startsWith(key))
      .reduce((s, f) => s + f.amount, 0);
    const expense = finance
      .filter((f) => f.type !== "COLLECTION" && f.entryDate.startsWith(key))
      .reduce((s, f) => s + f.amount, 0);
    return { key, label, income, expense };
  });
  const maxCash = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));

  // Low stock items
  const lowStock = catalog.filter((c) => c.stockQty <= c.minStockQty);

  return (
    <div className="space-y-6">
      {/* Header + CSV Export Actions */}
      <div className="rounded-xl border hairline bg-white p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold text-[#141413]">
            Analiz, Grafik & Raporlama
          </h2>
          <p className="text-[12px] text-[#78716C] mt-0.5">
            Ciro, nakit akışı, aşama yoğunluğu ve iş başı kârlılık özeti
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-[12px]">
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                `isbirik-is-emirleri-${new Date().toISOString().slice(0, 10)}.csv`,
                ["Kod", "Başlık", "Müşteri", "Aşama", "Tutar (TL)", "Tahsil Edilen", "Kalan"],
                workOrders.map((w) => [
                  w.orderNo,
                  w.title,
                  w.customer.name,
                  w.stageKey,
                  w.totalAmount,
                  w.paidAmount,
                  Math.max(0, w.totalAmount - w.paidAmount),
                ])
              )
            }
            className="px-3 py-1.5 rounded-md border hairline hover:bg-[#FAF9F6] font-medium cursor-pointer"
          >
            İş Emirleri Excel (CSV)
          </button>
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                `isbirik-finans-${new Date().toISOString().slice(0, 10)}.csv`,
                ["Tarih", "Tür", "Yöntem", "Tutar (TL)", "Açıklama"],
                finance.map((f) => [
                  new Date(f.entryDate).toLocaleDateString("tr-TR"),
                  f.type,
                  f.method,
                  f.amount,
                  f.description ?? "",
                ])
              )
            }
            className="px-3 py-1.5 rounded-md bg-[#0F3D2E] text-[#FAF9F6] font-medium cursor-pointer"
          >
            Finans Raporu (CSV)
          </button>
        </div>
      </div>

      {/* Executive 4 KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl border hairline bg-white p-4">
          <div className="text-[11px] text-[#78716C]">Toplam Sipariş Cirosu</div>
          <div className="text-[22px] font-bold tabular text-[#141413] mt-1">
            ₺{totalSales.toLocaleString("tr-TR")}
          </div>
          <div className="text-[11px] text-[#78716C] mt-0.5">
            {workOrders.length} kayıtlı iş emri
          </div>
        </div>
        <div className="rounded-xl border hairline bg-white p-4">
          <div className="text-[11px] text-[#78716C]">Tahmini Net Kâr</div>
          <div className="text-[22px] font-bold tabular text-[#0F3D2E] mt-1">
            ₺{netProfit.toLocaleString("tr-TR")}
          </div>
          <div className="text-[11px] text-[#78716C] mt-0.5">
            Ortalama marj: %{avgMargin}
          </div>
        </div>
        <div className="rounded-xl border hairline bg-white p-4">
          <div className="text-[11px] text-[#78716C]">Toplam Tahsilat (+)</div>
          <div className="text-[22px] font-bold tabular text-[#0F3D2E] mt-1">
            ₺{totalCollections.toLocaleString("tr-TR")}
          </div>
          <div className="text-[11px] text-[#78716C] mt-0.5">Kasaya giren</div>
        </div>
        <div className="rounded-xl border hairline bg-white p-4">
          <div className="text-[11px] text-[#78716C]">Gider & Tedarikçi (-)</div>
          <div className="text-[22px] font-bold tabular text-[#C2592B] mt-1">
            ₺{totalOutflows.toLocaleString("tr-TR")}
          </div>
          <div className="text-[11px] text-[#78716C] mt-0.5">
            Net nakit: ₺{(totalCollections - totalOutflows).toLocaleString("tr-TR")}
          </div>
        </div>
      </div>

      {/* 2 Side-by-Side Visual Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 6-Month Cashflow Bar Chart */}
        <div className="rounded-xl border hairline bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-semibold">
              Son 6 Ay Nakit Akışı (Tahsilat / Gider)
            </h3>
            <div className="flex items-center gap-3 text-[11px] text-[#57534E]">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0F3D2E] inline-block" />
                Tahsilat
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#C2592B] inline-block" />
                Gider
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-2 items-end h-44 pt-4 border-b hairline">
            {months.map((m) => (
              <div key={m.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="flex items-end gap-1 h-32 w-full justify-center">
                  <div
                    className="w-4 sm:w-5 rounded-t bg-[#0F3D2E] transition-all"
                    style={{
                      height: `${Math.max(4, Math.round((m.income / maxCash) * 100))}%`,
                    }}
                    title={`Tahsilat: ₺${m.income.toLocaleString("tr-TR")}`}
                  />
                  <div
                    className="w-4 sm:w-5 rounded-t bg-[#C2592B] transition-all"
                    style={{
                      height: `${Math.max(4, Math.round((m.expense / maxCash) * 100))}%`,
                    }}
                    title={`Gider: ₺${m.expense.toLocaleString("tr-TR")}`}
                  />
                </div>
                <span className="text-[11px] text-[#78716C] pb-1 capitalize">
                  {m.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Stage Distribution Horizontal Bars */}
        <div className="rounded-xl border hairline bg-white p-5 space-y-4">
          <h3 className="text-[14px] font-semibold">
            Üretim / İş Akışı Aşama Dağılımı
          </h3>
          <div className="space-y-3">
            {stageStats.map((st) => (
              <div key={st.key} className="space-y-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-[#141413]">{st.label}</span>
                  <span className="text-[#57534E] tabular">
                    {st.count} iş · ₺{st.amount.toLocaleString("tr-TR")}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#F3F1EC] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0F3D2E] transition-all"
                    style={{
                      width: `${Math.round((st.count / maxStageCount) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Critical Stock Watchlist */}
      {lowStock.length > 0 && (
        <div className="rounded-xl border border-[#C2592B]/30 bg-white p-5 space-y-2.5">
          <div className="text-[13px] font-semibold text-[#C2592B]">
            Kritik Stok Uyarı Raporu ({lowStock.length} kalem)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[12px]">
            {lowStock.map((item) => (
              <div
                key={item.id}
                className="px-3 py-2 rounded-lg bg-[#FAF9F6] border hairline flex justify-between"
              >
                <span className="font-medium">{item.name}</span>
                <span className="font-bold text-[#C2592B] tabular">
                  {item.stockQty} / min {item.minStockQty} {item.unit}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
