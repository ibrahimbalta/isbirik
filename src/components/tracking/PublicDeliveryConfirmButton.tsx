"use client";

import React, { useState } from "react";

interface PublicDeliveryConfirmButtonProps {
  token: string;
  initialApprovedAt: string | null;
}

export function PublicDeliveryConfirmButton({
  token,
  initialApprovedAt,
}: PublicDeliveryConfirmButtonProps) {
  const [approvedAt, setApprovedAt] = useState<string | null>(initialApprovedAt);
  const [approverName, setApproverName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/public/track/${token}/confirm-delivery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approverName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Teslimat onayı kaydedilemedi.");
        return;
      }
      setApprovedAt(data.deliveryApprovedAt ?? new Date().toISOString());
    } catch {
      setError("Bağlantı hatası oluştu.");
    } finally {
      setLoading(false);
    }
  }

  if (approvedAt) {
    return (
      <div className="p-3.5 rounded-lg bg-[#0F3D2E]/10 border border-[#0F3D2E]/20 text-[12.5px] font-medium text-[#0F3D2E] text-center">
        ✓ Teslimat müşteri tarafından dijital olarak onaylandı (
        {new Date(approvedAt).toLocaleDateString("tr-TR")})
      </div>
    );
  }

  return (
    <div className="space-y-2.5 pt-2 border-t hairline">
      <div className="text-[11.5px] font-medium text-[#57534E]">
        İşiniz eksiksiz teslim edildiyse dijital onay verebilirsiniz:
      </div>
      <input
        type="text"
        value={approverName}
        onChange={(e) => setApproverName(e.target.value)}
        placeholder="Adınız Soyadınız (opsiyonel)"
        className="w-full rounded-md border hairline px-3 py-2 text-[12.5px] focus:outline-none focus:border-[#0F3D2E]"
      />
      {error && <div className="text-[12px] text-[#C2592B]">{error}</div>}
      <button
        type="button"
        disabled={loading}
        onClick={handleConfirm}
        className="w-full py-2.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-semibold transition cursor-pointer"
      >
        {loading ? "Kaydediliyor..." : "Teslimatı Onayla"}
      </button>
    </div>
  );
}
