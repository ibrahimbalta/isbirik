"use client";

import React, { useState } from "react";

export interface WorkspaceMember {
  id: string;
  role: string;
  user: { id: string; fullName: string; email: string };
}

interface TeamTabProps {
  members: WorkspaceMember[];
  onMemberAdded: (member: WorkspaceMember) => void;
  onNotify: (msg: string) => void;
}

const ROLE_LABELS: Record<string, string> = {
  OWNER: "İşletme Sahibi (Tam Yetki)",
  MANAGER: "Yönetici (Operasyon & Finans)",
  STAFF: "Ofis / Satış Personeli",
  TECHNICIAN: "Usta / Saha Teknisyeni (Yalnızca İş Aşaması)",
};

export function TeamTab({ members, onMemberAdded, onNotify }: TeamTabProps) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "TECHNICIAN",
  });
  const [saving, setSaving] = useState(false);

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/v1/tenant/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data?.error?.message ?? "Ekip üyesi eklenemedi.");
        return;
      }
      onMemberAdded(data.member);
      setForm({ fullName: "", email: "", password: "", role: "TECHNICIAN" });
      onNotify("Ekip üyesi eklendi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleAddMember}
        className="rounded-xl border hairline bg-white p-5 space-y-3"
      >
        <div className="text-[14px] font-semibold text-[#141413]">
          Personel / Usta Ekle (Rol Bazlı Yetki)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            required
            type="text"
            placeholder="Ad Soyad"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="rounded-md border hairline px-3 py-2 text-[13px]"
          />
          <input
            required
            type="email"
            placeholder="E-posta"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="rounded-md border hairline px-3 py-2 text-[13px]"
          />
          <input
            required
            minLength={8}
            type="password"
            placeholder="Geçici Şifre (min 8)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="rounded-md border hairline px-3 py-2 text-[13px]"
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="rounded-md border hairline bg-white px-3 py-2 text-[13px]"
          >
            <option value="TECHNICIAN">Usta / Teknisyen</option>
            <option value="STAFF">Satış / Ofis Personeli</option>
            <option value="MANAGER">Yönetici</option>
          </select>
        </div>
        <div className="flex justify-end">
          <button
            disabled={saving}
            type="submit"
            className="px-4 py-2 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[13px] font-medium cursor-pointer"
          >
            {saving ? "Ekleniyor..." : "+ Ekibe Ekle"}
          </button>
        </div>
      </form>

      <div className="rounded-xl border hairline bg-white divide-y divide-[#E5E2DC]">
        {members.map((m) => (
          <div
            key={m.id}
            className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px]"
          >
            <div>
              <div className="font-semibold text-[#141413]">{m.user.fullName}</div>
              <div className="text-[12px] text-[#78716C]">{m.user.email}</div>
            </div>
            <span className="text-[11.5px] px-2.5 py-1 rounded-md bg-[#FAF9F6] border hairline text-[#57534E] font-medium self-start sm:self-auto">
              {ROLE_LABELS[m.role] ?? m.role}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
