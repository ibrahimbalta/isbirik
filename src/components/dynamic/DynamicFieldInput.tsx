"use client";

import React from "react";
import { CustomFieldDef } from "@/core/sector-engine/blueprint.schema";

interface DynamicFieldInputProps {
  field: CustomFieldDef;
  value: unknown;
  onChange: (value: unknown) => void;
}

export function DynamicFieldInput({
  field,
  value,
  onChange,
}: DynamicFieldInputProps) {
  const stringVal = value === undefined || value === null ? "" : String(value);

  const baseClass =
    "w-full rounded-md border hairline bg-white px-3 py-2 text-[13px] text-[#141413] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#0F3D2E]";

  return (
    <div>
      <label className="block text-[12px] font-medium text-[#57534E] mb-1">
        {field.label}
        {field.required && <span className="text-[#C2592B] ml-0.5">*</span>}
      </label>

      {field.type === "textarea" ? (
        <textarea
          rows={2}
          required={field.required}
          value={stringVal}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={baseClass}
        />
      ) : field.type === "select" ? (
        <select
          required={field.required}
          value={stringVal}
          onChange={(e) => onChange(e.target.value)}
          className={baseClass}
        >
          <option value="">Seçiniz...</option>
          {(field.options ?? []).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : field.type === "boolean" ? (
        <label className="inline-flex items-center gap-2 text-[13px] text-[#141413]">
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            className="accent-[#0F3D2E]"
          />
          <span>Evet</span>
        </label>
      ) : (
        <input
          type={
            field.type === "number" || field.type === "currency"
              ? "number"
              : field.type === "date"
                ? "date"
                : "text"
          }
          step={field.type === "currency" ? "0.01" : undefined}
          required={field.required}
          value={stringVal}
          placeholder={field.placeholder}
          onChange={(e) =>
            onChange(
              field.type === "number" || field.type === "currency"
                ? e.target.value === ""
                  ? ""
                  : Number(e.target.value)
                : e.target.value
            )
          }
          className={baseClass}
        />
      )}
    </div>
  );
}
