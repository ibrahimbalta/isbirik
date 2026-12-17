"use client";

import React from "react";
import { WorkspaceWorkOrder } from "./DynamicWorkspaceShell";

interface RemindersTabProps {
  tenantName: string;
  workOrders: WorkspaceWorkOrder[];
  onMarkSent: (workOrderId: string) => void;
  onNotify: (msg: string) => void;
}

function buildWaUrl(phone: string | null, text: string) {
  const digits = (phone ?? "").replace(/\D/g, "");
  const norm =
    digits.startsWith("0") && digits.length === 11
      ? `90${digits.slice(1)}`
      : digits.length === 10 && digits.startsWith("5")
        ? `90${digits}`
        : digits;
  return norm
    ? `https://wa.me/${norm}?text=${encodeURIComponent(text)}`
    : `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function RemindersTab({
  tenantName,
  workOrders,
  onMarkSent,
  onNotify,
}: RemindersTabProps) {
  const reminders = workOrders
    .filter((w) => Boolean(w.reminderDate))
    .sort(
      (a, b) =>
        new Date(a.reminderDate!).getTime() - new Date(b.reminderDate!).getTime()
    );

  async function markSent(id: string) {
    const res = await fetch(`/api/v1/work-orders/${id}/reminder`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reminderSent: true }),
    });
    if (!res.ok) {
      onNotify("Hatırlatma güncellenemedi.");
      return;
    }
    onMarkSent(id);
    onNotify("Hatırlatma gönderildi olarak işaretlendi.");
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border hairline bg-white p-5">
        <h2 className="text-[15px] font-semibold text-[#141413]">
          Bakım & Garanti Hatırlatma Listesi
        </h2>
        <p className="text-[12.5px] text-[#57534E] mt-1">
          Zamanı gelen periyodik bakım, garanti kontrolü veya sezon yenileme müşterilerine tek tıkla WhatsApp mesajı göndererek tekrar satış yakalayın.
        </p>
      </div>

      <div className="rounded-xl border hairline bg-white divide-y divide-[#E5E2DC]">
        {reminders.map((wo) => {
          const isDue =
            new Date(wo.reminderDate!).getTime() <= Date.now() && !wo.reminderSent;
          const waMsg = `Merhaba ${wo.customer.name},\n${tenantName} olarak ${wo.title} (${wo.orderNo}) için planlanan "${wo.reminderNote || "periyodik bakım / kontrol"}" zamanınızın geldiğini hatırlatmak isteriz. Randevu için bu mesaja yanıt verebilirsiniz.`;

          return (
            <div
              key={wo.id}
              className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px]"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#141413]">
                    {wo.customer.name}
                  </span>
                  <span className="text-[11px] font-mono-code text-[#78716C]">
                    {wo.orderNo}
                  </span>
                  {wo.reminderSent ? (
                    <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E] font-semibold">
                      Gönderildi
                    </span>
                  ) : isDue ? (
                    <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#C2592B]/15 text-[#C2592B] font-semibold">
                      Zamanı Geldi
                    </span>
                  ) : null}
                </div>
                <div className="text-[12px] text-[#57534E]">
                  {wo.title} · {wo.reminderNote || "Bakım hatırlatması"}
                </div>
                <div className="text-[11.5px] text-[#78716C] tabular">
                  Tarih: {new Date(wo.reminderDate!).toLocaleDateString("tr-TR")}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={buildWaUrl(wo.customer.phone, waMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[12px] font-medium"
                >
                  WhatsApp Hatırlat
                </a>
                {!wo.reminderSent && (
                  <button
                    type="button"
                    onClick={() => markSent(wo.id)}
                    className="px-3 py-1.5 rounded-md border hairline text-[12px] text-[#57534E] hover:bg-[#FAF9F6] cursor-pointer"
                  >
                    Gönderildi
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {reminders.length === 0 && (
          <div className="p-6 text-center text-[13px] text-[#78716C]">
            Henüz planlanmış bakım/garanti hatırlatması yok. Herhangi bir iş emrinin <strong>Detay</strong> ekranından +3 ay / +6 ay / +1 yıl hatırlatma ekleyebilirsiniz.
          </div>
        )}
      </div>
    </div>
  );
}
