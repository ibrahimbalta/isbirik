"use client";

import React from "react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="px-4 py-2 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] text-[#FAF9F6] text-[13px] font-medium cursor-pointer print:hidden"
    >
      PDF İndir / Yazdır
    </button>
  );
}
