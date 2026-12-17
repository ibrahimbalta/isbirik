"use client";

import React, { useState } from "react";
import { WorkspaceBlueprint } from "@/core/sector-engine/blueprint.schema";
import { WorkspaceWorkOrder } from "./DynamicWorkspaceShell";

interface CalendarTabProps {
  blueprint: WorkspaceBlueprint;
  workOrders: WorkspaceWorkOrder[];
  onSelectWorkOrder: (id: string) => void;
}

const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export function CalendarTab({
  blueprint,
  workOrders,
  onSelectWorkOrder,
}: CalendarTabProps) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const stageLabelMap = Object.fromEntries(
    blueprint.workflowStages.map((s) => [s.key, s.label])
  );
  const terminalSet = new Set(
    blueprint.workflowStages.filter((s) => s.isTerminal).map((s) => s.key)
  );

  const scheduled = workOrders
    .filter((w) => Boolean(w.dueDate))
    .sort(
      (a, b) =>
        new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime()
    );

  // Build monthly grid
  const firstDay = new Date(viewYear, viewMonth, 1);
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0

  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function ordersOnDay(day: number) {
    return scheduled.filter((w) => {
      const d = new Date(w.dueDate!);
      return (
        d.getFullYear() === viewYear &&
        d.getMonth() === viewMonth &&
        d.getDate() === day
      );
    });
  }

  function changeMonth(delta: number) {
    const dt = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
  }

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    "tr-TR",
    { month: "long", year: "numeric" }
  );

  return (
    <div className="space-y-5">
      {/* Header + Month Switcher */}
      <div className="rounded-xl border hairline bg-white p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold text-[#141413]">
            Montaj, Randevu & Sevkiyat Takvimi
          </h2>
          <p className="text-[12px] text-[#78716C] mt-0.5">
            Termin tarihi girilen tüm iş emirleri takvimde otomatik görünür.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[12.5px]">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className="px-3 py-1.5 rounded-md border hairline hover:bg-[#FAF9F6] cursor-pointer"
          >
            ← Önceki
          </button>
          <span className="font-semibold capitalize min-w-[130px] text-center">
            {monthTitle}
          </span>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            className="px-3 py-1.5 rounded-md border hairline hover:bg-[#FAF9F6] cursor-pointer"
          >
            Sonraki →
          </button>
        </div>
      </div>

      {/* Desktop / Tablet Monthly Grid */}
      <div className="hidden sm:block rounded-xl border hairline bg-white overflow-hidden">
        <div className="grid grid-cols-7 border-b hairline bg-[#FAF9F6] text-[11px] font-semibold text-[#57534E]">
          {WEEKDAYS.map((d) => (
            <div key={d} className="px-3 py-2 text-center">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 divide-x divide-y divide-[#E5E2DC]">
          {cells.map((day, idx) => {
            const dayOrders = day ? ordersOnDay(day) : [];
            const isToday =
              day === today.getDate() &&
              viewMonth === today.getMonth() &&
              viewYear === today.getFullYear();

            return (
              <div
                key={idx}
                className={`min-h-[96px] p-2 space-y-1 ${
                  day ? "bg-white" : "bg-[#FAF9F6]/60"
                }`}
              >
                {day && (
                  <div
                    className={`text-[11px] font-semibold tabular inline-flex w-6 h-6 items-center justify-center rounded-full ${
                      isToday
                        ? "bg-[#0F3D2E] text-white"
                        : "text-[#57534E]"
                    }`}
                  >
                    {day}
                  </div>
                )}
                <div className="space-y-1">
                  {dayOrders.map((wo) => {
                    const overdue =
                      !terminalSet.has(wo.stageKey) &&
                      new Date(wo.dueDate!).getTime() < Date.now();
                    return (
                      <button
                        key={wo.id}
                        type="button"
                        onClick={() => onSelectWorkOrder(wo.id)}
                        className={`w-full text-left px-1.5 py-1 rounded text-[10.5px] font-medium truncate block cursor-pointer ${
                          overdue
                            ? "bg-[#C2592B]/15 text-[#C2592B]"
                            : "bg-[#0F3D2E]/10 text-[#0F3D2E]"
                        }`}
                        title={`${wo.orderNo} — ${wo.title} (${wo.customer.name})`}
                      >
                        {wo.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile-Friendly Chronological Agenda List */}
      <div className="rounded-xl border hairline bg-white divide-y divide-[#E5E2DC]">
        <div className="px-5 py-3 bg-[#FAF9F6] text-[12px] font-semibold text-[#57534E]">
          Yaklaşan & Planlanan İşler ({scheduled.length})
        </div>
        {scheduled.map((wo) => {
          const overdue =
            !terminalSet.has(wo.stageKey) &&
            new Date(wo.dueDate!).getTime() < Date.now();
          return (
            <button
              key={wo.id}
              type="button"
              onClick={() => onSelectWorkOrder(wo.id)}
              className="w-full text-left px-5 py-3.5 hover:bg-[#FAF9F6] transition flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-code text-[11px] text-[#78716C]">
                    {wo.orderNo}
                  </span>
                  <span className="text-[13px] font-semibold text-[#141413]">
                    {wo.title}
                  </span>
                  {overdue && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#C2592B]/15 text-[#C2592B] font-semibold">
                      Gecikti
                    </span>
                  )}
                </div>
                <div className="text-[12px] text-[#57534E] mt-0.5">
                  {wo.customer.name} · {stageLabelMap[wo.stageKey] ?? wo.stageKey}
                </div>
              </div>
              <div className="text-[12px] font-semibold tabular text-[#0F3D2E]">
                {new Date(wo.dueDate!).toLocaleDateString("tr-TR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </div>
            </button>
          );
        })}
        {scheduled.length === 0 && (
          <div className="p-6 text-center text-[13px] text-[#78716C]">
            Henüz termin tarihi belirlenmiş iş emri yok. Yeni iş emri açarken{" "}
            <strong>Termin / Teslim Tarihi</strong> seçtiğinizde burada görünür.
          </div>
        )}
      </div>
    </div>
  );
}
