"use client";

import React, { useState } from "react";

interface PublicQuoteApproveButtonProps {
  token: string;
  initialStatus: string;
}

export function PublicQuoteApproveButton({
  token,
  initialStatus,
}: PublicQuoteApproveButtonProps) {
  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleApprove() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/public/track/${token}/approve`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Onay işlemi tamamlanamadı.");
        return;
      }
      setStatus("APPROVED");
    } catch {
      setError("Bağlantı hatası oluştu.");
    } finally {
      setLoading(false);
    }
  }

  if (status === "APPROVED") {
    return (
      <div className="p-3.5 rounded-lg bg-[#0F3D2E]/10 border border-[#0F3D2E]/20 text-[13px] font-medium text-[#0F3D2E] text-center">
        ✓ Teklif onaylandı. İşletme en kısa sürede işleme alacaktır.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {error && (
        <div className="text-[12px] text-[#C2592B] text-center">{error}</div>
      )}
      <button
        type="button"
        disabled={loading}
        onClick={handleApprove}
        className="w-full py-3 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] disabled:opacity-60 text-[#FAF9F6] text-[13px] font-semibold transition cursor-pointer"
      >
        {loading ? "Onaylanıyor..." : "Teklifi Onayla"}
      </button>
    </div>
  );
}
