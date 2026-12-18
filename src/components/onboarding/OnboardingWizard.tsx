"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { WorkspaceBlueprint } from "@/core/sector-engine/blueprint.schema";
import { SectorTemplateMeta } from "@/core/sector-engine/templates";

interface OnboardingWizardProps {
  templates: SectorTemplateMeta[];
  companyName?: string;
  isAuthenticated: boolean;
}

export function OnboardingWizard({
  templates,
  companyName,
  isAuthenticated,
}: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedKey, setSelectedKey] = useState<string>(
    templates[0]?.key ?? "furniture_manufacturing"
  );
  const [activeCategory, setActiveCategory] = useState<string>("Tümü");
  const [sectorSearch, setSectorSearch] = useState("");
  const [description, setDescription] = useState("");
  const [blueprint, setBlueprint] = useState<WorkspaceBlueprint | null>(null);
  const [source, setSource] = useState<"AI_GENERATED" | "TEMPLATE" | "MANUAL_EDIT">("TEMPLATE");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [newStageLabel, setNewStageLabel] = useState("");
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/onboarding/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selectedSectorKey: description.trim() ? undefined : selectedKey,
          description: description.trim() || undefined,
          companyName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Analiz başarısız oldu.");
        return;
      }
      setBlueprint(data.blueprint);
      setSource(data.source);
      setWarnings(data.warnings ?? []);
      setStep(2);
    } catch {
      setError("Sunucuya bağlanılamadı.");
    } finally {
      setLoading(false);
    }
  }

  function handleRenameStage(index: number, label: string) {
    if (!blueprint) return;
    const stages = blueprint.workflowStages.map((s, i) =>
      i === index ? { ...s, label } : s
    );
    setBlueprint({ ...blueprint, workflowStages: stages });
    setSource("MANUAL_EDIT");
  }

  function handleAddStage() {
    if (!blueprint || !newStageLabel.trim()) return;
    const key = newStageLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || `stage_${blueprint.workflowStages.length + 1}`;
    const safeKey = blueprint.workflowStages.some((s) => s.key === key)
      ? `${key}_${blueprint.workflowStages.length + 1}`
      : key;

    const stages = [
      ...blueprint.workflowStages,
      {
        key: safeKey,
        label: newStageLabel.trim(),
        order: blueprint.workflowStages.length + 1,
        isTerminal: false,
        triggersStockDeduction: false,
      },
    ];
    setBlueprint({ ...blueprint, workflowStages: stages });
    setNewStageLabel("");
    setSource("MANUAL_EDIT");
  }

  function handleRemoveStage(index: number) {
    if (!blueprint || blueprint.workflowStages.length <= 2) return;
    const stages = blueprint.workflowStages
      .filter((_, i) => i !== index)
      .map((s, i) => ({ ...s, order: i + 1 }));
    setBlueprint({ ...blueprint, workflowStages: stages });
    setSource("MANUAL_EDIT");
  }

  function handleMoveStage(fromIndex: number, toIndex: number) {
    if (
      !blueprint ||
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= blueprint.workflowStages.length ||
      toIndex >= blueprint.workflowStages.length
    ) {
      return;
    }
    const next = [...blueprint.workflowStages];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    const reordered = next.map((s, i) => ({ ...s, order: i + 1 }));
    setBlueprint({ ...blueprint, workflowStages: reordered });
    setSource("MANUAL_EDIT");
  }

  function handleAddCustomField() {
    if (!blueprint || !newFieldLabel.trim()) return;
    const key = newFieldLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || `field_${blueprint.customFields.work_orders.length + 1}`;
    const safeKey = blueprint.customFields.work_orders.some((f) => f.key === key)
      ? `${key}_${blueprint.customFields.work_orders.length + 1}`
      : key;

    setBlueprint({
      ...blueprint,
      customFields: {
        ...blueprint.customFields,
        work_orders: [
          ...blueprint.customFields.work_orders,
          {
            key: safeKey,
            label: newFieldLabel.trim(),
            type: "text",
            required: false,
          },
        ],
      },
    });
    setNewFieldLabel("");
    setSource("MANUAL_EDIT");
  }

  async function handleApply() {
    if (!blueprint) return;
    if (!isAuthenticated) {
      router.push("/kayit");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/v1/onboarding/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blueprint, source }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Yapılandırma kaydedilemedi.");
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Kaydetme sırasında bağlantı hatası oluştu.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Stepper Header */}
      <div className="flex items-center gap-6 border-b hairline pb-4 text-[13px]">
        <button
          type="button"
          onClick={() => setStep(1)}
          className={`flex items-center gap-2 cursor-pointer ${
            step === 1 ? "text-[#0F3D2E] font-semibold" : "text-[#78716C]"
          }`}
        >
          <span className="w-5 h-5 rounded-full border border-current text-[11px] flex items-center justify-center">
            1
          </span>
          <span>Sektör & Faaliyet Tanımı</span>
        </button>
        <span className="text-[#D6D3CD]">/</span>
        <span
          className={`flex items-center gap-2 ${
            step === 2 ? "text-[#0F3D2E] font-semibold" : "text-[#A8A29E]"
          }`}
        >
          <span className="w-5 h-5 rounded-full border border-current text-[11px] flex items-center justify-center">
            2
          </span>
          <span>Canlı Önizleme & Özelleştirme</span>
        </span>
      </div>

      {error && (
        <div className="p-3.5 rounded-md bg-[#C2592B]/10 border border-[#C2592B]/25 text-[13px] text-[#C2592B]">
          {error}
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6">
          <div>
            <h1 className="text-[24px] font-semibold tracking-[-0.03em] text-[#141413]">
              {companyName ? `${companyName} için panelini kuralım` : "Sektörüne özel panelini kuralım"}
            </h1>
            <p className="text-[14px] text-[#57534E] mt-1">
              Hazır bir sektör şablonu seçebilir veya işletmenin işleyişini 1–2 cümleyle yazarak yapay zekânın uyarlamasını isteyebilirsin.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                "Tümü",
                "İmalat & Atölye",
                "Servis & Saha",
                "İnşaat & Taahhüt",
                "Özel Hizmet & Sağlık",
              ].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition cursor-pointer ${
                      activeCategory === cat
                        ? "bg-[#0F3D2E] text-[#FAF9F6]"
                        : "bg-white border hairline text-[#57534E] hover:text-[#141413]"
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
            <input
              type="text"
              value={sectorSearch}
              onChange={(e) => setSectorSearch(e.target.value)}
              placeholder={`36 sektörde ara (örn. traktör, lastik, optik, veteriner, ferforje)...`}
              className="sm:w-72 rounded-md border hairline bg-white px-3 py-1.5 text-[12.5px] focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {templates
              .filter((tpl) => {
                const matchCat =
                  activeCategory === "Tümü" || tpl.category === activeCategory;
                const q = sectorSearch.trim().toLowerCase();
                const matchQuery =
                  !q ||
                  tpl.title.toLowerCase().includes(q) ||
                  tpl.shortDesc.toLowerCase().includes(q);
                return matchCat && matchQuery;
              })
              .map((tpl) => {
                const active = selectedKey === tpl.key && !description.trim();
                return (
                  <button
                    key={tpl.key}
                    type="button"
                    onClick={() => {
                      setSelectedKey(tpl.key);
                      setDescription("");
                    }}
                    className={`text-left p-4.5 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                      active
                        ? "border-[#0F3D2E] bg-white shadow-[0_6px_20px_-12px_rgba(15,61,46,0.3)]"
                        : "hairline bg-white/75 hover:bg-white"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-medium text-[#78716C]">
                          {tpl.category}
                        </span>
                        {active && (
                          <span className="w-2 h-2 rounded-full bg-[#C2592B] shrink-0" />
                        )}
                      </div>
                      <div className="text-[14px] font-semibold text-[#141413] mt-1">
                        {tpl.title}
                      </div>
                      <p className="text-[12px] text-[#78716C] mt-1 leading-relaxed">
                        {tpl.shortDesc}
                      </p>
                    </div>
                  </button>
                );
              })}
          </div>

          <div className="rounded-xl border hairline bg-white p-5 space-y-2.5">
            <label className="block text-[13px] font-semibold text-[#141413]">
              Veya faaliyet alanını kendi cümlelerinle anlat (AI Analiz)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Örn. Pelet ve döküm kuzine soba imalatı yapıyoruz; bayilere toptan satıyoruz, sac ve cam reçetesi takip ediyoruz..."
              className="w-full rounded-md border hairline px-3.5 py-2.5 text-[13px] text-[#141413] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={loading}
              onClick={handleAnalyze}
              className="px-6 py-2.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-medium transition cursor-pointer"
            >
              {loading ? "Panel Hazırlanıyor..." : "Panelimi Hazırla ve Önizle"}
            </button>
          </div>
        </div>
      )}

      {step === 2 && blueprint && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C2592B]">
                {source === "AI_GENERATED"
                  ? "Yapay Zekâ Uyarlaması"
                  : source === "MANUAL_EDIT"
                    ? "Özelleştirilmiş Yapılandırma"
                    : "Doğrulanmış Sektör Şablonu"}
              </div>
              <h2 className="text-[22px] font-semibold tracking-[-0.03em] mt-0.5">
                {blueprint.displayName}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-[12px] text-[#57534E] hover:text-[#141413] underline cursor-pointer"
            >
              Sektörü Değiştir
            </button>
          </div>

          {warnings.length > 0 && (
            <div className="p-3 rounded-md bg-[#FAF9F6] border hairline text-[12px] text-[#57534E]">
              {warnings.join(" ")}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Sidebar & KPI Preview */}
            <div className="lg:col-span-4 rounded-xl border hairline bg-white p-5 space-y-5">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#78716C] mb-2">
                  Oluşturulacak Menü
                </div>
                <ul className="space-y-1 text-[13px]">
                  {blueprint.navigation.map((nav) => (
                    <li
                      key={nav.key}
                      className="px-2.5 py-1.5 rounded bg-[#FAF9F6] text-[#141413] font-medium"
                    >
                      {nav.label}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#78716C] mb-2">
                  Dashboard KPI Kartları
                </div>
                <div className="space-y-1.5 text-[12px] text-[#57534E]">
                  {blueprint.dashboardWidgets.map((w, i) => (
                    <div
                      key={`${w.key}-${i}`}
                      className="px-2.5 py-1.5 rounded border hairline"
                    >
                      {w.label}
                    </div>
                  ))}
                </div>
              </div>

              {blueprint.customEntities && blueprint.customEntities.length > 0 && (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#C2592B] mb-2">
                    Sektöre Özel ERP Ekranları
                  </div>
                  <div className="space-y-2">
                    {blueprint.customEntities.map((ent) => (
                      <div
                        key={ent.key}
                        className="p-2.5 rounded-lg bg-[#FAF9F6] border hairline space-y-1"
                      >
                        <div className="text-[12.5px] font-semibold text-[#141413]">
                          {ent.label}
                        </div>
                        <div className="text-[11px] text-[#78716C]">
                          Alanlar: {ent.fields.map((f) => f.label).join(", ")}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Editable Stages & Custom Fields */}
            <div className="lg:col-span-8 space-y-5">
              <div className="rounded-xl border hairline bg-white p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[13px] font-semibold text-[#141413]">
                    İş / Üretim Aşamaları (Düzenlenebilir)
                  </div>
                  <span className="text-[11px] text-[#78716C]">
                    Sıralamak için tutamaçtan sürükle veya okları kullan
                  </span>
                </div>
                <div className="space-y-2">
                  {blueprint.workflowStages.map((stage, idx) => {
                    const isDragging = dragIndex === idx;
                    const isDragOver = dragOverIndex === idx && dragIndex !== idx;
                    return (
                      <div
                        key={stage.key}
                        draggable
                        onDragStart={(e) => {
                          setDragIndex(idx);
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", String(idx));
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = "move";
                          if (dragOverIndex !== idx) setDragOverIndex(idx);
                        }}
                        onDragLeave={() => {
                          if (dragOverIndex === idx) setDragOverIndex(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (dragIndex !== null && dragIndex !== idx) {
                            handleMoveStage(dragIndex, idx);
                          }
                          setDragIndex(null);
                          setDragOverIndex(null);
                        }}
                        onDragEnd={() => {
                          setDragIndex(null);
                          setDragOverIndex(null);
                        }}
                        className={`flex items-center gap-2 rounded-lg p-1 -mx-1 transition ${
                          isDragging
                            ? "opacity-45 bg-[#FAF9F6]"
                            : isDragOver
                              ? "bg-[#0F3D2E]/8 ring-1 ring-[#0F3D2E]/40"
                              : ""
                        }`}
                      >
                        <span
                          title="Sürükleyerek sırayı değiştir"
                          className="text-[#A8A29E] hover:text-[#141413] cursor-grab active:cursor-grabbing p-1 shrink-0"
                        >
                          <GripVertical className="w-4 h-4" />
                        </span>
                        <span className="text-[11px] font-mono text-[#78716C] w-5 shrink-0">
                          {idx + 1}.
                        </span>
                        <input
                          type="text"
                          value={stage.label}
                          onChange={(e) => handleRenameStage(idx, e.target.value)}
                          className="flex-1 rounded-md border hairline bg-white px-3 py-1.5 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                        />
                        {stage.triggersStockDeduction && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[#0F3D2E]/10 text-[#0F3D2E] font-medium whitespace-nowrap">
                            Stok Düşer
                          </span>
                        )}
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveStage(idx, idx - 1)}
                            title="Yukarı taşı"
                            className="p-1 rounded text-[#78716C] hover:text-[#141413] hover:bg-[#FAF9F6] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === blueprint.workflowStages.length - 1}
                            onClick={() => handleMoveStage(idx, idx + 1)}
                            title="Aşağı taşı"
                            className="p-1 rounded text-[#78716C] hover:text-[#141413] hover:bg-[#FAF9F6] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {blueprint.workflowStages.length > 2 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveStage(idx)}
                            className="text-[11px] text-[#78716C] hover:text-[#C2592B] px-2 cursor-pointer"
                          >
                            Sil
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={newStageLabel}
                    onChange={(e) => setNewStageLabel(e.target.value)}
                    placeholder="Yeni aşama ekle (örn. Kalite Kontrol)..."
                    className="flex-1 rounded-md border hairline px-3 py-1.5 text-[12px] focus:outline-none focus:border-[#0F3D2E]"
                  />
                  <button
                    type="button"
                    onClick={handleAddStage}
                    className="px-3.5 py-1.5 rounded-md border hairline text-[12px] font-medium hover:bg-[#FAF9F6] cursor-pointer"
                  >
                    + Aşama Ekle
                  </button>
                </div>
              </div>

              <div className="rounded-xl border hairline bg-white p-5 space-y-3">
                <div className="text-[13px] font-semibold text-[#141413]">
                  Sektöre Özel İş Emri Alanları
                </div>
                <div className="flex flex-wrap gap-2">
                  {blueprint.customFields.work_orders.map((f) => (
                    <span
                      key={f.key}
                      className="text-[12px] px-3 py-1 rounded-md bg-[#FAF9F6] border hairline text-[#141413]"
                    >
                      {f.label}{" "}
                      <span className="text-[10px] text-[#78716C]">
                        ({f.type})
                      </span>
                    </span>
                  ))}
                </div>

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newFieldLabel}
                    onChange={(e) => setNewFieldLabel(e.target.value)}
                    placeholder="Özel alan ekle (örn. Teslimat Katı / Garanti No)..."
                    className="flex-1 rounded-md border hairline px-3 py-1.5 text-[12px] focus:outline-none focus:border-[#0F3D2E]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomField}
                    className="px-3.5 py-1.5 rounded-md border hairline text-[12px] font-medium hover:bg-[#FAF9F6] cursor-pointer"
                  >
                    + Alan Ekle
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[12px] text-[#78716C]">
              Bu yapılandırmayı panel içinden istediğin zaman güncelleyebilirsin; mevcut verilerin korunur.
            </span>
            <button
              type="button"
              disabled={saving}
              onClick={handleApply}
              className="px-6 py-2.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-medium transition cursor-pointer"
            >
              {saving
                ? "Kaydediliyor..."
                : isAuthenticated
                  ? "Onayla ve Panelimi Kur"
                  : "Hesap Oluştur ve Uygula"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
