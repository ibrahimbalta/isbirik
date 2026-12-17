"use client";

import React, { useState } from "react";
import {
  WorkspaceCatalogItem,
  WorkspaceCustomer,
  WorkspaceFinancialEntry,
  WorkspaceWorkOrder,
} from "./DynamicWorkspaceShell";

interface BackupTabProps {
  tenantName: string;
  customers: WorkspaceCustomer[];
  catalog: WorkspaceCatalogItem[];
  workOrders: WorkspaceWorkOrder[];
  finance: WorkspaceFinancialEntry[];
  onNotify: (msg: string) => void;
}

function exportCsvFile(filename: string, headers: string[], rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const content = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function BackupTab({
  tenantName,
  customers,
  catalog,
  workOrders,
  finance,
  onNotify,
}: BackupTabProps) {
  const [downloading, setDownloading] = useState(false);

  async function handleFullJsonBackup() {
    setDownloading(true);
    try {
      const res = await fetch("/api/v1/tenant/backup");
      if (!res.ok) {
        onNotify("Yedek alınırken yetki veya sunucu hatası oluştu.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `isbirik-tam-yedek-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onNotify("Tam veritabanı yedeği (.json) indirildi.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Full Encrypted-Channel Tenant JSON Backup */}
      <div className="rounded-xl border hairline bg-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C2592B]">
              Veri Güvenliği & Arşiv
            </div>
            <h2 className="text-[17px] font-semibold text-[#141413]">
              {tenantName} — Tam Veri Yedekleme
            </h2>
            <p className="text-[13px] text-[#57534E] max-w-xl">
              Müşteriler, tedarikçiler, stok & reçeteler, teklifler, iş emirleri
              ve tüm finansal hareketlerin yalnızca kendi işletmenize ait izole
              tam yedeğini tek tıkla bilgisayarınıza indirin.
            </p>
          </div>
          <button
            type="button"
            disabled={downloading}
            onClick={handleFullJsonBackup}
            className="px-5 py-2.5 rounded-lg bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-semibold shrink-0 cursor-pointer"
          >
            {downloading ? "Hazırlanıyor..." : "Tam Yedek İndir (.JSON)"}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t hairline text-[12px]">
          <div className="p-3 rounded-lg bg-[#FAF9F6] border hairline">
            <div className="text-[#78716C]">Müşteri / Tedarikçi</div>
            <div className="text-[18px] font-bold tabular mt-0.5">{customers.length}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#FAF9F6] border hairline">
            <div className="text-[#78716C]">Stok & Reçete</div>
            <div className="text-[18px] font-bold tabular mt-0.5">{catalog.length}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#FAF9F6] border hairline">
            <div className="text-[#78716C]">İş / Üretim Emri</div>
            <div className="text-[18px] font-bold tabular mt-0.5">{workOrders.length}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#FAF9F6] border hairline">
            <div className="text-[#78716C]">Finans Kaydı</div>
            <div className="text-[18px] font-bold tabular mt-0.5">{finance.length}</div>
          </div>
        </div>
      </div>

      {/* Excel / CSV Exports */}
      <div className="rounded-xl border hairline bg-white p-6 space-y-4">
        <div>
          <h3 className="text-[14px] font-semibold text-[#141413]">
            Excel Uyumlu Tablo Dışa Aktarım (CSV)
          </h3>
          <p className="text-[12px] text-[#78716C] mt-0.5">
            Türkçe karakter destekli (UTF-8 BOM) CSV dosyalarını doğrudan Excel’de açabilirsiniz.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[12.5px]">
          <button
            type="button"
            onClick={() => {
              exportCsvFile(
                `isbirik-musteriler-${new Date().toISOString().slice(0, 10)}.csv`,
                ["Ad", "Telefon", "Tip"],
                customers.map((c) => [c.name, c.phone ?? "", c.type])
              );
              onNotify("Müşteriler CSV indirildi.");
            }}
            className="p-3.5 rounded-lg border hairline hover:bg-[#FAF9F6] text-left font-medium cursor-pointer"
          >
            Müşteriler & Tedarikçiler (.csv)
          </button>

          <button
            type="button"
            onClick={() => {
              exportCsvFile(
                `isbirik-is-emirleri-${new Date().toISOString().slice(0, 10)}.csv`,
                ["No", "Başlık", "Müşteri", "Aşama", "Tutar", "Tahsilat"],
                workOrders.map((w) => [
                  w.orderNo,
                  w.title,
                  w.customer.name,
                  w.stageKey,
                  w.totalAmount,
                  w.paidAmount,
                ])
              );
              onNotify("İş Emirleri CSV indirildi.");
            }}
            className="p-3.5 rounded-lg border hairline hover:bg-[#FAF9F6] text-left font-medium cursor-pointer"
          >
            İş & Üretim Emirleri (.csv)
          </button>

          <button
            type="button"
            onClick={() => {
              exportCsvFile(
                `isbirik-stok-${new Date().toISOString().slice(0, 10)}.csv`,
                ["Ad", "Tür", "Stok", "Kritik Seviye", "Birim"],
                catalog.map((i) => [i.name, i.kind, i.stockQty, i.minStockQty, i.unit])
              );
              onNotify("Stok listesi CSV indirildi.");
            }}
            className="p-3.5 rounded-lg border hairline hover:bg-[#FAF9F6] text-left font-medium cursor-pointer"
          >
            Stok & Katalog (.csv)
          </button>

          <button
            type="button"
            onClick={() => {
              exportCsvFile(
                `isbirik-finans-${new Date().toISOString().slice(0, 10)}.csv`,
                ["Tarih", "Tür", "Yöntem", "Tutar", "Açıklama"],
                finance.map((f) => [
                  new Date(f.entryDate).toLocaleDateString("tr-TR"),
                  f.type,
                  f.method,
                  f.amount,
                  f.description ?? "",
                ])
              );
              onNotify("Finans CSV indirildi.");
            }}
            className="p-3.5 rounded-lg border hairline hover:bg-[#FAF9F6] text-left font-medium cursor-pointer"
          >
            Finans Hareketleri (.csv)
          </button>
        </div>
      </div>
    </div>
  );
}
