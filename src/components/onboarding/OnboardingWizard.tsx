"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, GripVertical, Layers, Plus, Trash2 } from "lucide-react";
import {
  CustomFieldDef,
  WorkspaceBlueprint,
} from "@/core/sector-engine/blueprint.schema";
import { SectorTemplateMeta } from "@/core/sector-engine/templates";

type FieldTypeOption = CustomFieldDef["type"];

const FIELD_TYPE_LABELS: Record<FieldTypeOption, string> = {
  text: "Metin",
  textarea: "Uzun Metin",
  number: "Sayı",
  currency: "Tutar (₺)",
  date: "Tarih",
  select: "Açılır Liste",
  boolean: "Evet / Hayır",
};

function toSafeKey(raw: string, fallback: string): string {
  const trMap: Record<string, string> = {
    ç: "c",
    ğ: "g",
    ı: "i",
    ö: "o",
    ş: "s",
    ü: "u",
    Ç: "c",
    Ğ: "g",
    İ: "i",
    I: "i",
    Ö: "o",
    Ş: "s",
    Ü: "u",
  };
  const ascii = raw
    .split("")
    .map((ch) => trMap[ch] ?? ch)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);
  if (ascii.length >= 2) return ascii;
  return fallback;
}

interface DraftEntityField {
  id: string;
  label: string;
  type: FieldTypeOption;
  optionsText: string;
  required: boolean;
}

interface OnboardingWizardProps {
  templates: SectorTemplateMeta[];
  companyName?: string;
  isAuthenticated: boolean;
  initialBlueprint?: WorkspaceBlueprint | null;
}

export function OnboardingWizard({
  templates,
  companyName,
  isAuthenticated,
  initialBlueprint = null,
}: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(initialBlueprint ? 2 : 1);
  const [selectedKey, setSelectedKey] = useState<string>(
    initialBlueprint?.sectorKey ?? templates[0]?.key ?? "furniture_manufacturing"
  );
  const [activeCategory, setActiveCategory] = useState<string>("Tümü");
  const [sectorSearch, setSectorSearch] = useState("");
  const [description, setDescription] = useState("");
  const [blueprint, setBlueprint] = useState<WorkspaceBlueprint | null>(
    initialBlueprint
  );
  const [source, setSource] = useState<"AI_GENERATED" | "TEMPLATE" | "MANUAL_EDIT">(
    initialBlueprint ? "MANUAL_EDIT" : "TEMPLATE"
  );
  const [warnings, setWarnings] = useState<string[]>([]);
  const [newStageLabel, setNewStageLabel] = useState("");

  // Work order custom field builder state
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldType, setNewFieldType] = useState<FieldTypeOption>("text");
  const [newFieldOptions, setNewFieldOptions] = useState("");
  const [newFieldRequired, setNewFieldRequired] = useState(false);

  // Custom ERP entity / tab builder state
  const [showNewEntityForm, setShowNewEntityForm] = useState(false);
  const [newEntityLabel, setNewEntityLabel] = useState("");
  const [newEntitySingular, setNewEntitySingular] = useState("");
  const [newEntityDesc, setNewEntityDesc] = useState("");
  const [draftEntityFields, setDraftEntityFields] = useState<DraftEntityField[]>([
    { id: "f1", label: "", type: "text", optionsText: "", required: false },
  ]);
  const [extraColByEntity, setExtraColByEntity] = useState<
    Record<string, { label: string; type: FieldTypeOption; optionsText: string }>
  >({});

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
    if (blueprint.workflowStages.length >= 10) {
      setError("En fazla 10 aşama ekleyebilirsiniz.");
      return;
    }
    const baseKey = toSafeKey(
      newStageLabel,
      `asama_${blueprint.workflowStages.length + 1}`
    );
    const safeKey = blueprint.workflowStages.some((s) => s.key === baseKey)
      ? `${baseKey}_${blueprint.workflowStages.length + 1}`
      : baseKey;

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
    setError(null);

    const parsedOptions = newFieldOptions
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (newFieldType === "select" && parsedOptions.length === 0) {
      setError("Açılır liste alanı için virgülle ayrılmış en az bir seçenek yazın.");
      return;
    }

    const baseKey = toSafeKey(
      newFieldLabel,
      `alan_${blueprint.customFields.work_orders.length + 1}`
    );
    const safeKey = blueprint.customFields.work_orders.some((f) => f.key === baseKey)
      ? `${baseKey}_${blueprint.customFields.work_orders.length + 1}`
      : baseKey;

    const newField: CustomFieldDef = {
      key: safeKey,
      label: newFieldLabel.trim(),
      type: newFieldType,
      required: newFieldRequired,
      ...(newFieldType === "select" ? { options: parsedOptions } : {}),
    };

    setBlueprint({
      ...blueprint,
      customFields: {
        ...blueprint.customFields,
        work_orders: [...blueprint.customFields.work_orders, newField],
      },
    });
    setNewFieldLabel("");
    setNewFieldType("text");
    setNewFieldOptions("");
    setNewFieldRequired(false);
    setSource("MANUAL_EDIT");
  }

  function handleRemoveCustomField(fieldKey: string) {
    if (!blueprint) return;
    setBlueprint({
      ...blueprint,
      customFields: {
        ...blueprint.customFields,
        work_orders: blueprint.customFields.work_orders.filter(
          (f) => f.key !== fieldKey
        ),
      },
    });
    setSource("MANUAL_EDIT");
  }

  function handleCreateCustomEntity() {
    if (!blueprint) return;
    setError(null);
    const label = newEntityLabel.trim();
    if (label.length < 2) {
      setError("Özel menü / tablo adı en az 2 karakter olmalıdır.");
      return;
    }

    const validFields: CustomFieldDef[] = [];
    const seenKeys = new Set<string>();
    for (let i = 0; i < draftEntityFields.length; i++) {
      const df = draftEntityFields[i];
      const fLabel = df.label.trim();
      if (!fLabel) continue;
      const opts = df.optionsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (df.type === "select" && opts.length === 0) {
        setError(`"${fLabel}" açılır liste alanı için en az bir seçenek yazın.`);
        return;
      }
      let fKey = toSafeKey(fLabel, `sutun_${i + 1}`);
      if (seenKeys.has(fKey)) fKey = `${fKey}_${i + 1}`;
      seenKeys.add(fKey);
      validFields.push({
        key: fKey,
        label: fLabel,
        type: df.type,
        required: df.required,
        ...(df.type === "select" ? { options: opts } : {}),
      });
    }

    if (validFields.length === 0) {
      setError("Özel menü için en az 1 sütun/alan adı girmelisiniz.");
      return;
    }

    const existingEntities = blueprint.customEntities ?? [];
    const baseEntityKey = toSafeKey(label, `modul_${existingEntities.length + 1}`);
    const safeEntityKey = existingEntities.some((e) => e.key === baseEntityKey)
      ? `${baseEntityKey}_${existingEntities.length + 1}`
      : baseEntityKey;

    setBlueprint({
      ...blueprint,
      customEntities: [
        ...existingEntities,
        {
          key: safeEntityKey,
          label,
          singularLabel: newEntitySingular.trim() || label,
          description: newEntityDesc.trim() || undefined,
          fields: validFields,
        },
      ],
    });
    setNewEntityLabel("");
    setNewEntitySingular("");
    setNewEntityDesc("");
    setDraftEntityFields([
      { id: `${Date.now()}`, label: "", type: "text", optionsText: "", required: false },
    ]);
    setShowNewEntityForm(false);
    setSource("MANUAL_EDIT");
  }

  function handleRemoveCustomEntity(entityKey: string) {
    if (!blueprint) return;
    setBlueprint({
      ...blueprint,
      customEntities: (blueprint.customEntities ?? []).filter(
        (e) => e.key !== entityKey
      ),
    });
    setSource("MANUAL_EDIT");
  }

  function handleAddFieldToEntity(entityKey: string) {
    if (!blueprint) return;
    const draft = extraColByEntity[entityKey];
    if (!draft || !draft.label.trim()) return;
    setError(null);
    const opts = draft.optionsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (draft.type === "select" && opts.length === 0) {
      setError("Açılır liste sütunu için virgülle ayrılmış seçenek girin.");
      return;
    }

    setBlueprint({
      ...blueprint,
      customEntities: (blueprint.customEntities ?? []).map((ent) => {
        if (ent.key !== entityKey) return ent;
        const baseKey = toSafeKey(draft.label, `sutun_${ent.fields.length + 1}`);
        const safeKey = ent.fields.some((f) => f.key === baseKey)
          ? `${baseKey}_${ent.fields.length + 1}`
          : baseKey;
        return {
          ...ent,
          fields: [
            ...ent.fields,
            {
              key: safeKey,
              label: draft.label.trim(),
              type: draft.type,
              required: false,
              ...(draft.type === "select" ? { options: opts } : {}),
            },
          ],
        };
      }),
    });
    setExtraColByEntity((prev) => ({
      ...prev,
      [entityKey]: { label: "", type: "text", optionsText: "" },
    }));
    setSource("MANUAL_EDIT");
  }

  function handleRemoveFieldFromEntity(entityKey: string, fieldKey: string) {
    if (!blueprint) return;
    setBlueprint({
      ...blueprint,
      customEntities: (blueprint.customEntities ?? []).map((ent) => {
        if (ent.key !== entityKey || ent.fields.length <= 1) return ent;
        return {
          ...ent,
          fields: ent.fields.filter((f) => f.key !== fieldKey),
        };
      }),
    });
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
              placeholder={`${templates.length} sektörde ara (örn. tente, kaporta, doğalgaz, emlak, kuyumcu, forklift)...`}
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

              <div className="rounded-xl border hairline bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[13px] font-semibold text-[#141413]">
                      Sektöre Özel İş Emri Alanları ({blueprint.customFields.work_orders.length})
                    </div>
                    <p className="text-[11.5px] text-[#78716C]">
                      Eklediğin her alan yeni iş formunda, Kanban kartında, hızlı aramada ve PDF çıktısında otomatik görünür.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {blueprint.customFields.work_orders.map((f) => (
                    <span
                      key={f.key}
                      className="inline-flex items-center gap-1.5 text-[12px] pl-3 pr-1.5 py-1 rounded-md bg-[#FAF9F6] border hairline text-[#141413]"
                    >
                      <span className="font-medium">
                        {f.label}
                        {f.required && <span className="text-[#C2592B] ml-0.5">*</span>}
                      </span>
                      <span className="text-[10.5px] text-[#78716C]">
                        ({FIELD_TYPE_LABELS[f.type] ?? f.type})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomField(f.key)}
                        title="Alanı kaldır (eski kayıtların verisi silinmez)"
                        className="p-0.5 rounded text-[#A8A29E] hover:text-[#C2592B] hover:bg-white cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  {blueprint.customFields.work_orders.length === 0 && (
                    <span className="text-[12px] text-[#78716C]">
                      Henüz özel alan eklenmemiş.
                    </span>
                  )}
                </div>

                <div className="rounded-lg bg-[#FAF9F6] border hairline p-3.5 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={newFieldLabel}
                      onChange={(e) => setNewFieldLabel(e.target.value)}
                      placeholder="Alan adı (örn. Teslimat Katı, Şase No, Ödeme Tipi)..."
                      className="sm:col-span-6 rounded-md border hairline bg-white px-3 py-1.5 text-[12px] focus:outline-none focus:border-[#0F3D2E]"
                    />
                    <select
                      value={newFieldType}
                      onChange={(e) =>
                        setNewFieldType(e.target.value as FieldTypeOption)
                      }
                      className="sm:col-span-3 rounded-md border hairline bg-white px-2.5 py-1.5 text-[12px]"
                    >
                      {Object.entries(FIELD_TYPE_LABELS).map(([k, lbl]) => (
                        <option key={k} value={k}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddCustomField}
                      className="sm:col-span-3 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] text-[#FAF9F6] text-[12px] font-medium cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Alan Ekle
                    </button>
                  </div>

                  {newFieldType === "select" && (
                    <input
                      type="text"
                      value={newFieldOptions}
                      onChange={(e) => setNewFieldOptions(e.target.value)}
                      placeholder="Seçenekleri virgülle ayırın (örn. Peşin, 30 Gün Vadeli, 60 Gün Vadeli)"
                      className="w-full rounded-md border hairline bg-white px-3 py-1.5 text-[12px] focus:outline-none focus:border-[#0F3D2E]"
                    />
                  )}

                  <label className="inline-flex items-center gap-2 text-[11.5px] text-[#57534E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newFieldRequired}
                      onChange={(e) => setNewFieldRequired(e.target.checked)}
                    />
                    Yeni iş eklerken bu alan zorunlu olsun
                  </label>
                </div>
              </div>

              {/* Custom ERP Entities / Tabs Builder */}
              <div className="rounded-xl border hairline bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[13px] font-semibold text-[#141413] flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-[#C2592B]" />
                      Özel Menü / Tablo Oluşturucu ({(blueprint.customEntities ?? []).length})
                    </div>
                    <p className="text-[11.5px] text-[#78716C]">
                      Sol menüye kendi işine özel yeni tablolar ekle (örn. Makinelerim, Kiralık Ekipmanlar, Garanti Kayıtları). Panelde &quot;Daha Fazla Menü → Sektöre Özel ERP&quot; altında görünür.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNewEntityForm((v) => !v)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[#C2592B]/35 bg-[#C2592B]/8 hover:bg-[#C2592B]/15 text-[#C2592B] text-[12px] font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {showNewEntityForm ? "Formu Kapat" : "Yeni Özel Menü Ekle"}
                  </button>
                </div>

                {/* New Custom Entity Form */}
                {showNewEntityForm && (
                  <div className="rounded-xl border-2 border-[#C2592B]/25 bg-[#FAF9F6] p-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        value={newEntityLabel}
                        onChange={(e) => setNewEntityLabel(e.target.value)}
                        placeholder="Menü Adı (örn. Makinelerim) *"
                        className="rounded-md border hairline bg-white px-3 py-1.5 text-[12.5px]"
                      />
                      <input
                        type="text"
                        value={newEntitySingular}
                        onChange={(e) => setNewEntitySingular(e.target.value)}
                        placeholder="Tekil Ad (örn. Makine)"
                        className="rounded-md border hairline bg-white px-3 py-1.5 text-[12.5px]"
                      />
                      <input
                        type="text"
                        value={newEntityDesc}
                        onChange={(e) => setNewEntityDesc(e.target.value)}
                        placeholder="Kısa açıklama (opsiyonel)"
                        className="rounded-md border hairline bg-white px-3 py-1.5 text-[12.5px]"
                      />
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11.5px] font-semibold text-[#57534E]">
                          Tablo Sütunları / Alanları
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftEntityFields((prev) => [
                              ...prev,
                              {
                                id: `${Date.now()}-${prev.length}`,
                                label: "",
                                type: "text",
                                optionsText: "",
                                required: false,
                              },
                            ])
                          }
                          className="text-[11.5px] text-[#0F3D2E] font-medium hover:underline cursor-pointer"
                        >
                          + Sütun Ekle
                        </button>
                      </div>

                      {draftEntityFields.map((df) => (
                        <div key={df.id} className="space-y-1.5">
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                            <input
                              type="text"
                              value={df.label}
                              onChange={(e) =>
                                setDraftEntityFields((prev) =>
                                  prev.map((row) =>
                                    row.id === df.id
                                      ? { ...row, label: e.target.value }
                                      : row
                                  )
                                )
                              }
                              placeholder="Sütun adı (örn. Seri No, Alış Tarihi, Durum)"
                              className="sm:col-span-6 rounded-md border hairline bg-white px-2.5 py-1.5 text-[12px]"
                            />
                            <select
                              value={df.type}
                              onChange={(e) =>
                                setDraftEntityFields((prev) =>
                                  prev.map((row) =>
                                    row.id === df.id
                                      ? { ...row, type: e.target.value as FieldTypeOption }
                                      : row
                                  )
                                )
                              }
                              className="sm:col-span-3 rounded-md border hairline bg-white px-2 py-1.5 text-[12px]"
                            >
                              {Object.entries(FIELD_TYPE_LABELS).map(([k, lbl]) => (
                                <option key={k} value={k}>
                                  {lbl}
                                </option>
                              ))}
                            </select>
                            <label className="sm:col-span-2 inline-flex items-center gap-1 text-[11px] text-[#57534E]">
                              <input
                                type="checkbox"
                                checked={df.required}
                                onChange={(e) =>
                                  setDraftEntityFields((prev) =>
                                    prev.map((row) =>
                                      row.id === df.id
                                        ? { ...row, required: e.target.checked }
                                        : row
                                    )
                                  )
                                }
                              />
                              Zorunlu
                            </label>
                            <div className="sm:col-span-1 flex justify-end">
                              {draftEntityFields.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraftEntityFields((prev) =>
                                      prev.filter((row) => row.id !== df.id)
                                    )
                                  }
                                  className="p-1 text-[#A8A29E] hover:text-[#C2592B] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                          {df.type === "select" && (
                            <input
                              type="text"
                              value={df.optionsText}
                              onChange={(e) =>
                                setDraftEntityFields((prev) =>
                                  prev.map((row) =>
                                    row.id === df.id
                                      ? { ...row, optionsText: e.target.value }
                                      : row
                                  )
                                )
                              }
                              placeholder="Seçenekler (virgülle ayırın: İyi, Bakım Gerekli, Arızalı)"
                              className="w-full rounded-md border hairline bg-white px-2.5 py-1.5 text-[11.5px]"
                            />
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={handleCreateCustomEntity}
                        className="px-4 py-1.5 rounded-md bg-[#C2592B] hover:bg-[#A64820] text-white text-[12px] font-semibold cursor-pointer"
                      >
                        Menüyü Oluştur
                      </button>
                    </div>
                  </div>
                )}

                {/* Existing Custom Entities List with Add/Remove Column */}
                <div className="space-y-3">
                  {(blueprint.customEntities ?? []).map((ent) => {
                    const colDraft = extraColByEntity[ent.key] ?? {
                      label: "",
                      type: "text" as FieldTypeOption,
                      optionsText: "",
                    };
                    return (
                      <div
                        key={ent.key}
                        className="rounded-lg border hairline bg-[#FAF9F6]/70 p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[13px] font-semibold text-[#141413]">
                              {ent.label}{" "}
                              <span className="text-[11px] font-normal text-[#78716C]">
                                ({ent.fields.length} sütun)
                              </span>
                            </div>
                            {ent.description && (
                              <div className="text-[11px] text-[#78716C]">
                                {ent.description}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomEntity(ent.key)}
                            className="text-[11px] text-[#78716C] hover:text-[#C2592B] cursor-pointer"
                          >
                            Menüyü Kaldır
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {ent.fields.map((f) => (
                            <span
                              key={f.key}
                              className="inline-flex items-center gap-1 text-[11px] pl-2.5 pr-1 py-0.5 rounded bg-white border hairline text-[#141413]"
                            >
                              {f.label}{" "}
                              <span className="text-[#78716C]">
                                ({FIELD_TYPE_LABELS[f.type] ?? f.type})
                              </span>
                              {ent.fields.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveFieldFromEntity(ent.key, f.key)
                                  }
                                  className="p-0.5 text-[#A8A29E] hover:text-[#C2592B] cursor-pointer"
                                >
                                  <Trash2 className="w-2.5 h-2.5" />
                                </button>
                              )}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 pt-1">
                          <input
                            type="text"
                            value={colDraft.label}
                            onChange={(e) =>
                              setExtraColByEntity((prev) => ({
                                ...prev,
                                [ent.key]: { ...colDraft, label: e.target.value },
                              }))
                            }
                            placeholder="Bu tabloya yeni sütun ekle..."
                            className="flex-1 rounded-md border hairline bg-white px-2.5 py-1 text-[11.5px]"
                          />
                          <select
                            value={colDraft.type}
                            onChange={(e) =>
                              setExtraColByEntity((prev) => ({
                                ...prev,
                                [ent.key]: {
                                  ...colDraft,
                                  type: e.target.value as FieldTypeOption,
                                },
                              }))
                            }
                            className="rounded-md border hairline bg-white px-2 py-1 text-[11.5px]"
                          >
                            {Object.entries(FIELD_TYPE_LABELS).map(([k, lbl]) => (
                              <option key={k} value={k}>
                                {lbl}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => handleAddFieldToEntity(ent.key)}
                            className="px-3 py-1 rounded-md border hairline bg-white hover:bg-[#EFECE6] text-[11.5px] font-medium cursor-pointer"
                          >
                            + Sütun
                          </button>
                        </div>
                        {colDraft.type === "select" && (
                          <input
                            type="text"
                            value={colDraft.optionsText}
                            onChange={(e) =>
                              setExtraColByEntity((prev) => ({
                                ...prev,
                                [ent.key]: {
                                  ...colDraft,
                                  optionsText: e.target.value,
                                },
                              }))
                            }
                            placeholder="Seçenekler (virgülle ayırın)"
                            className="w-full rounded-md border hairline bg-white px-2.5 py-1 text-[11.5px]"
                          />
                        )}
                      </div>
                    );
                  })}
                  {(blueprint.customEntities ?? []).length === 0 && (
                    <div className="text-[12px] text-[#78716C] py-2">
                      Henüz özel menü eklenmemiş. Üstteki &quot;+ Yeni Özel Menü Ekle&quot; butonuyla 15 saniyede oluşturabilirsiniz.
                    </div>
                  )}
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
                  ? initialBlueprint
                    ? "Değişiklikleri Kaydet ve Panele Dön"
                    : "Onayla ve Panelimi Kur"
                  : "Hesap Oluştur ve Uygula"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
