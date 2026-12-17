"use client";

import React, { useState } from "react";
import { CustomEntityDef } from "@/core/sector-engine/blueprint.schema";
import { DynamicFieldInput } from "./DynamicFieldInput";

export interface WorkspaceCustomRecord {
  id: string;
  entityKey: string;
  title: string;
  status: string;
  data: Record<string, unknown>;
  createdAt: string;
}

interface CustomEntityTabProps {
  entity: CustomEntityDef;
  records: WorkspaceCustomRecord[];
  linkedWorkOrderCounts?: Record<string, number>;
  onRecordCreated: (record: WorkspaceCustomRecord) => void;
  onRecordDeleted: (id: string) => void;
  onOpenHistory?: (record: WorkspaceCustomRecord) => void;
  onNotify: (msg: string) => void;
}

export function CustomEntityTab({
  entity,
  records,
  linkedWorkOrderCounts = {},
  onRecordCreated,
  onRecordDeleted,
  onOpenHistory,
  onNotify,
}: CustomEntityTabProps) {
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("Aktif");
  const [data, setData] = useState<Record<string, unknown>>({});
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const entityRecords = records.filter((r) => {
    if (r.entityKey !== entity.key) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const blob = `${r.title} ${r.status} ${Object.values(r.data).join(" ")}`.toLowerCase();
    return blob.includes(q);
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/v1/custom-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityKey: entity.key,
          title,
          status,
          data,
        }),
      });
      const resData = await res.json();
      if (!res.ok) {
        onNotify(resData?.error?.message ?? "Kayıt eklenemedi.");
        return;
      }
      onRecordCreated({
        id: resData.record.id,
        entityKey: resData.record.entityKey,
        title: resData.record.title,
        status: resData.record.status,
        data: (resData.record.data ?? {}) as Record<string, unknown>,
        createdAt: String(resData.record.createdAt),
      });
      setTitle("");
      setStatus("Aktif");
      setData({});
      onNotify(`${entity.singularLabel} eklendi.`);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/v1/custom-records/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      onNotify("Kayıt silinemedi.");
      return;
    }
    onRecordDeleted(id);
    onNotify("Kayıt silindi.");
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-xl border hairline bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#C2592B]">
            Sektöre Özel ERP Modülü
          </div>
          <h2 className="text-[17px] font-semibold text-[#141413]">
            {entity.label}
          </h2>
          {entity.description && (
            <p className="text-[12.5px] text-[#57534E] mt-0.5">
              {entity.description}
            </p>
          )}
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`${entity.label} içinde ara...`}
          className="sm:w-64 rounded-md border hairline px-3 py-2 text-[12.5px] focus:outline-none focus:border-[#0F3D2E]"
        />
      </div>

      {/* Dynamic Creation Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-xl border hairline bg-white p-5 space-y-4"
      >
        <div className="text-[14px] font-semibold text-[#141413]">
          Yeni {entity.singularLabel} Ekle
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-[#57534E] mb-1">
              {entity.singularLabel} Adı / Başlık *
            </label>
            <input
              required
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`Örn. Yeni ${entity.singularLabel}`}
              className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#57534E] mb-1">
              Durum
            </label>
            <input
              type="text"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-md border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2 border-t hairline">
          {entity.fields.map((field) => (
            <DynamicFieldInput
              key={field.key}
              field={field}
              value={data[field.key]}
              onChange={(val) =>
                setData((prev) => ({ ...prev, [field.key]: val }))
              }
            />
          ))}
        </div>

        <div className="flex justify-end">
          <button
            disabled={saving}
            type="submit"
            className="px-4 py-2 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-medium cursor-pointer"
          >
            {saving ? "Kaydediliyor..." : `+ ${entity.singularLabel} Kaydet`}
          </button>
        </div>
      </form>

      {/* Dynamic Table */}
      <div className="rounded-xl border hairline bg-white overflow-x-auto">
        <table className="w-full text-[13px] border-collapse">
          <thead>
            <tr className="border-b hairline bg-[#FAF9F6] text-left text-[11px] font-semibold uppercase text-[#78716C]">
              <th className="px-4 py-3">{entity.singularLabel}</th>
              {entity.fields.slice(0, 5).map((f) => (
                <th key={f.key} className="px-4 py-3 whitespace-nowrap">
                  {f.label}
                </th>
              ))}
              <th className="px-4 py-3">Durum</th>
              <th className="px-4 py-3 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E2DC]">
            {entityRecords.map((rec) => (
              <tr key={rec.id} className="hover:bg-[#FAF9F6]/60">
                <td className="px-4 py-3 font-semibold text-[#141413] whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onOpenHistory?.(rec)}
                    className="hover:text-[#0F3D2E] hover:underline text-left cursor-pointer"
                  >
                    {rec.title}
                  </button>
                  {(linkedWorkOrderCounts[rec.id] ?? 0) > 0 && (
                    <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-[#EAE7DF] text-[#57534E] font-mono">
                      {linkedWorkOrderCounts[rec.id]} iş
                    </span>
                  )}
                </td>
                {entity.fields.slice(0, 5).map((f) => (
                  <td key={f.key} className="px-4 py-3 text-[#57534E]">
                    {rec.data[f.key] !== undefined && rec.data[f.key] !== ""
                      ? typeof rec.data[f.key] === "boolean"
                        ? rec.data[f.key]
                          ? "Evet"
                          : "Hayır"
                        : String(rec.data[f.key])
                      : "—"}
                  </td>
                ))}
                <td className="px-4 py-3">
                  <span className="text-[11px] px-2 py-0.5 rounded bg-[#0F3D2E]/10 text-[#0F3D2E] font-medium">
                    {rec.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap space-x-3">
                  {onOpenHistory && (
                    <button
                      type="button"
                      onClick={() => onOpenHistory(rec)}
                      className="text-[11.5px] font-medium text-[#0F3D2E] hover:underline cursor-pointer"
                    >
                      360° Geçmiş
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(rec.id)}
                    className="text-[11.5px] text-[#78716C] hover:text-[#C2592B] cursor-pointer"
                  >
                    Sil
                  </button>
                </td>
              </tr>
            ))}
            {entityRecords.length === 0 && (
              <tr>
                <td
                  colSpan={entity.fields.slice(0, 5).length + 3}
                  className="px-4 py-8 text-center text-[13px] text-[#78716C]"
                >
                  Henüz {entity.singularLabel.toLowerCase()} kaydı eklenmedi.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
