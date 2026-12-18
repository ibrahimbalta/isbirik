"use client";

import React, { useState } from "react";
import { AlertTriangle, CalendarClock, CheckCircle2, FileSpreadsheet, Plus, Trash2 } from "lucide-react";
import { WorkspaceCustomRecord } from "./CustomEntityTab";

interface ChecksTabProps {
  records: WorkspaceCustomRecord[];
  onRecordCreated: (record: WorkspaceCustomRecord) => void;
  onRecordUpdated: (id: string, status: string) => void;
  onRecordDeleted: (id: string) => void;
  onNotify: (msg: string) => void;
}

export function ChecksTab({
  records,
  onRecordCreated,
  onRecordUpdated,
  onRecordDeleted,
  onNotify,
}: ChecksTabProps) {
  const [direction, setDirection] = useState<"RECEIVABLE" | "PAYABLE">("RECEIVABLE");
  const [docKind, setDocKind] = useState<"Çek" | "Senet">("Çek");
  const [partyName, setPartyName] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [dueDate, setDueDate] = useState("");
  const [bankOrRef, setBankOrRef] = useState("");
  const [filterStatus, setFilterStatus] = useState<"ALL" | "PENDING" | "DONE">("PENDING");
  const [saving, setSaving] = useState(false);

  const checkRecords = records
    .filter((r) => r.entityKey === "__checks")
    .map((r) => {
      const d = r.data as {
        direction?: "RECEIVABLE" | "PAYABLE";
        docKind?: string;
        amount?: number;
        dueDate?: string;
        bankOrRef?: string;
      };
      return {
        ...r,
        direction: d.direction ?? "RECEIVABLE",
        docKind: d.docKind ?? "Çek",
        amount: Number(d.amount ?? 0),
        dueDate: d.dueDate ?? "",
        bankOrRef: d.bankOrRef ?? "",
      };
    })
    .sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));

  const nowMs = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

  const pendingChecks = checkRecords.filter((c) => c.status === "Bekliyor");
  const totalReceivableChecks = pendingChecks
    .filter((c) => c.direction === "RECEIVABLE")
    .reduce((sum, c) => sum + c.amount, 0);
  const totalPayableChecks = pendingChecks
    .filter((c) => c.direction === "PAYABLE")
    .reduce((sum, c) => sum + c.amount, 0);
  const dueSoonChecks = pendingChecks.filter((c) => {
    if (!c.dueDate) return false;
    const t = new Date(c.dueDate).getTime();
    return t <= nowMs + sevenDaysMs;
  });

  const visibleChecks = checkRecords.filter((c) => {
    if (filterStatus === "PENDING") return c.status === "Bekliyor";
    if (filterStatus === "DONE") return c.status !== "Bekliyor";
    return true;
  });

  async function handleAddCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!partyName.trim() || amount <= 0 || !dueDate) return;
    setSaving(true);
    try {
      const res = await fetch("/api/v1/custom-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityKey: "__checks",
          title: partyName.trim(),
          status: "Bekliyor",
          data: {
            direction,
            docKind,
            amount,
            dueDate,
            bankOrRef: bankOrRef.trim(),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json?.error?.message ?? "Çek / senet kaydedilemedi.");
        return;
      }
      onRecordCreated({
        id: json.record.id,
        entityKey: json.record.entityKey,
        title: json.record.title,
        status: json.record.status,
        data: (json.record.data ?? {}) as Record<string, unknown>,
        createdAt: String(json.record.createdAt),
      });
      setPartyName("");
      setAmount(0);
      setDueDate("");
      setBankOrRef("");
      onNotify(`${docKind} vade takibine eklendi.`);
    } finally {
      setSaving(false);
    }
  }

  async function handleMarkDone(id: string, nextStatus: string) {
    const res = await fetch(`/api/v1/custom-records/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      onNotify("Durum güncellenemedi.");
      return;
    }
    onRecordUpdated(id, nextStatus);
    onNotify(`Evrak "${nextStatus}" olarak işaretlendi.`);
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/v1/custom-records/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      onNotify("Evrak silinemedi.");
      return;
    }
    onRecordDeleted(id);
    onNotify("Evrak silindi.");
  }

  return (
    <div className="space-y-5">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-xl border hairline border-t-[3px] border-t-[#0F3D2E] bg-white p-4">
          <div className="flex items-center justify-between text-[12px] text-[#57534E]">
            <span>Alınan Çek / Senet (Bekleyen)</span>
            <FileSpreadsheet className="w-4 h-4 text-[#0F3D2E]" />
          </div>
          <div className="text-[24px] font-extrabold tabular text-[#0F3D2E] mt-1.5">
            ₺{totalReceivableChecks.toLocaleString("tr-TR")}
          </div>
        </div>

        <div className="rounded-xl border hairline border-t-[3px] border-t-[#C2592B] bg-white p-4">
          <div className="flex items-center justify-between text-[12px] text-[#57534E]">
            <span>Verilen Çek / Senet (Ödenecek)</span>
            <CalendarClock className="w-4 h-4 text-[#C2592B]" />
          </div>
          <div className="text-[24px] font-extrabold tabular text-[#C2592B] mt-1.5">
            ₺{totalPayableChecks.toLocaleString("tr-TR")}
          </div>
        </div>

        <div className="rounded-xl border hairline border-t-[3px] border-t-amber-500 bg-white p-4">
          <div className="flex items-center justify-between text-[12px] text-[#57534E]">
            <span>7 Gün İçinde / Vadesi Geçen</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-[24px] font-extrabold tabular text-[#141413] mt-1.5">
            {dueSoonChecks.length} evrak
          </div>
        </div>
      </div>

      {/* Add Check / Promissory Note Form */}
      <form
        onSubmit={handleAddCheck}
        className="rounded-xl border hairline bg-white p-5 space-y-3.5"
      >
        <div className="text-[14px] font-bold text-[#141413] flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#0F3D2E]" />
          Yeni Çek / Senet Ekle
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5">
          <select
            value={direction}
            onChange={(e) =>
              setDirection(e.target.value as "RECEIVABLE" | "PAYABLE")
            }
            className="rounded-md border hairline bg-white px-2.5 py-2 text-[12.5px]"
          >
            <option value="RECEIVABLE">Alınan (+)</option>
            <option value="PAYABLE">Verilen (-)</option>
          </select>

          <select
            value={docKind}
            onChange={(e) => setDocKind(e.target.value as "Çek" | "Senet")}
            className="rounded-md border hairline bg-white px-2.5 py-2 text-[12.5px]"
          >
            <option value="Çek">Çek</option>
            <option value="Senet">Senet</option>
          </select>

          <input
            required
            type="text"
            placeholder="Kimden / Kime (Firma / Kişi)"
            value={partyName}
            onChange={(e) => setPartyName(e.target.value)}
            className="sm:col-span-2 rounded-md border hairline px-3 py-2 text-[12.5px]"
          />

          <input
            required
            type="number"
            min={1}
            step="0.01"
            placeholder="Tutar (₺)"
            value={amount || ""}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="rounded-md border hairline px-3 py-2 text-[12.5px]"
          />

          <input
            required
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-md border hairline px-3 py-2 text-[12.5px]"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <input
            type="text"
            placeholder="Banka / Şube / Evrak No (opsiyonel — örn. Ziraat #4821)"
            value={bankOrRef}
            onChange={(e) => setBankOrRef(e.target.value)}
            className="flex-1 rounded-md border hairline px-3 py-2 text-[12.5px]"
          />
          <button
            disabled={saving}
            type="submit"
            className="px-4 py-2 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-medium cursor-pointer"
          >
            {saving ? "Kaydediliyor..." : "+ Evrakı Kaydet"}
          </button>
        </div>
      </form>

      {/* Checks Portfolio List */}
      <div className="rounded-xl border hairline bg-white overflow-hidden">
        <div className="px-5 py-3 bg-[#FAF9F6] border-b hairline flex flex-wrap items-center justify-between gap-2">
          <span className="text-[13.5px] font-bold text-[#141413]">
            Çek / Senet Portföyü ({visibleChecks.length})
          </span>
          <div className="flex items-center gap-1.5 text-[11.5px]">
            {[
              { id: "PENDING", label: "Bekleyenler" },
              { id: "DONE", label: "Tahsil / Ödenenler" },
              { id: "ALL", label: "Tümü" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() =>
                  setFilterStatus(t.id as "ALL" | "PENDING" | "DONE")
                }
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition ${
                  filterStatus === t.id
                    ? "bg-[#0F3D2E] text-white"
                    : "bg-white border hairline text-[#57534E]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#E5E2DC]">
          {visibleChecks.map((c) => {
            const dueMs = c.dueDate ? new Date(c.dueDate).getTime() : 0;
            const isPending = c.status === "Bekliyor";
            const isOverdue = isPending && dueMs > 0 && dueMs < nowMs;
            const isSoon =
              isPending &&
              dueMs >= nowMs &&
              dueMs <= nowMs + sevenDaysMs;
            const doneLabel =
              c.direction === "RECEIVABLE" ? "Tahsil Edildi" : "Ödendi";

            return (
              <div
                key={c.id}
                className={`px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isOverdue ? "bg-[#C2592B]/[0.04]" : ""
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10.5px] font-bold px-2 py-0.5 rounded ${
                        c.direction === "RECEIVABLE"
                          ? "bg-[#0F3D2E]/12 text-[#0F3D2E]"
                          : "bg-[#C2592B]/15 text-[#C2592B]"
                      }`}
                    >
                      {c.direction === "RECEIVABLE" ? "Alınan" : "Verilen"}{" "}
                      {c.docKind}
                    </span>
                    <span className="text-[14px] font-bold text-[#141413]">
                      {c.title}
                    </span>
                    {isOverdue && (
                      <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#C2592B] text-white">
                        Vadesi Geçti!
                      </span>
                    )}
                    {isSoon && (
                      <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        Vade Yaklaşıyor
                      </span>
                    )}
                    {!isPending && (
                      <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        ✓ {c.status}
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] text-[#78716C]">
                    Vade:{" "}
                    <strong className="text-[#141413] tabular">
                      {c.dueDate
                        ? new Date(c.dueDate).toLocaleDateString("tr-TR")
                        : "—"}
                    </strong>
                    {c.bankOrRef && ` · ${c.bankOrRef}`}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`text-[16px] font-extrabold tabular ${
                      c.direction === "RECEIVABLE"
                        ? "text-[#0F3D2E]"
                        : "text-[#C2592B]"
                    }`}
                  >
                    {c.direction === "RECEIVABLE" ? "+" : "-"}₺
                    {c.amount.toLocaleString("tr-TR")}
                  </span>

                  {isPending && (
                    <button
                      type="button"
                      onClick={() => handleMarkDone(c.id, doneLabel)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-[11.5px] font-medium cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {doneLabel}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    title="Sil"
                    className="p-1.5 text-[#78716C] hover:text-[#C2592B] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          {visibleChecks.length === 0 && (
            <div className="p-7 text-center text-[13px] text-[#78716C]">
              Bu listede çek veya senet kaydı bulunmuyor.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
