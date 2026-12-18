"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Car,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  Flame,
  GripVertical,
  Hammer,
  MessageCircle,
  Plus,
  Printer,
  RotateCcw,
  Wallet,
  X,
} from "lucide-react";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";
import {
  DEMO_SECTORS,
  DemoCashEntry,
  DemoCheckItem,
  DemoQuote,
  DemoSectorId,
  DemoWorkOrder,
} from "./demo-data";

type DemoTab = "kanban" | "debts" | "checks" | "cash" | "quotes";

const SECTOR_BUTTONS: { id: DemoSectorId; label: string; icon: typeof Hammer }[] = [
  { id: "mobilya", label: "Mobilya", icon: Hammer },
  { id: "oto_servis", label: "Oto Servis", icon: Car },
  { id: "soba_imalat", label: "Soba İmalat", icon: Flame },
];

function formatTry(val: number) {
  return `₺${Math.round(val).toLocaleString("tr-TR")}`;
}

export function LiveDemoWorkspace({
  initialSector = "mobilya",
}: {
  initialSector?: DemoSectorId;
}) {
  const [sectorId, setSectorId] = useState<DemoSectorId>(initialSector);
  const [activeTab, setActiveTab] = useState<DemoTab>("kanban");
  const [workOrders, setWorkOrders] = useState<DemoWorkOrder[]>(
    () => DEMO_SECTORS[initialSector].workOrders
  );
  const [checks, setChecks] = useState<DemoCheckItem[]>(
    () => DEMO_SECTORS[initialSector].checks
  );
  const [cashEntries, setCashEntries] = useState<DemoCashEntry[]>(
    () => DEMO_SECTORS[initialSector].cashEntries
  );
  const [draggedOrderId, setDraggedOrderId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickForm, setQuickForm] = useState({
    customerName: "",
    title: "",
    totalAmount: "",
  });
  const [previewQuote, setPreviewQuote] = useState<DemoQuote | null>(null);

  const sector = DEMO_SECTORS[sectorId];

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  }

  function switchSector(nextId: DemoSectorId) {
    setSectorId(nextId);
    setWorkOrders(DEMO_SECTORS[nextId].workOrders);
    setChecks(DEMO_SECTORS[nextId].checks);
    setCashEntries(DEMO_SECTORS[nextId].cashEntries);
    setPreviewQuote(null);
    setShowQuickAdd(false);
    notify(`${DEMO_SECTORS[nextId].companyName} demo paneline geçildi.`);
  }

  function resetCurrentSector() {
    setWorkOrders(sector.workOrders);
    setChecks(sector.checks);
    setCashEntries(sector.cashEntries);
    notify("Örnek veriler başlangıç durumuna sıfırlandı.");
  }

  function moveWorkOrder(orderId: string, targetStageKey: string) {
    const order = workOrders.find((o) => o.id === orderId);
    if (!order || order.stageKey === targetStageKey) return;
    const stage = sector.stages.find((s) => s.key === targetStageKey);
    setWorkOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, stageKey: targetStageKey } : o))
    );
    if (stage) {
      notify(`${order.orderNo} → "${stage.label}" aşamasına taşındı.`);
    }
  }

  function handleQuickAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!quickForm.customerName.trim() || !quickForm.title.trim()) return;
    const amount = Number(quickForm.totalAmount) || 0;
    const newOrder: DemoWorkOrder = {
      id: `demo-${Date.now()}`,
      orderNo: `DM-${Math.floor(100 + Math.random() * 900)}`,
      customerName: quickForm.customerName.trim(),
      customerPhone: "905320000000",
      title: quickForm.title.trim(),
      stageKey: sector.stages[0].key,
      totalAmount: amount,
      paidAmount: 0,
      dueDateLabel: "Yeni eklendi",
      isTodayDue: true,
      meta: [{ label: "Kaynak", value: "Canlı Demo" }],
    };
    setWorkOrders((prev) => [newOrder, ...prev]);
    setQuickForm({ customerName: "", title: "", totalAmount: "" });
    setShowQuickAdd(false);
    setActiveTab("kanban");
    notify(`"${newOrder.title}" iş panosuna eklendi.`);
  }

  function collectDebt(orderId: string, amount: number) {
    const order = workOrders.find((o) => o.id === orderId);
    if (!order || amount <= 0) return;
    setWorkOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, paidAmount: Math.min(o.totalAmount, o.paidAmount + amount) }
          : o
      )
    );
    setCashEntries((prev) => [
      {
        id: `cash-${Date.now()}`,
        type: "COLLECTION",
        amount,
        description: `${order.customerName} — ${order.orderNo} Tahsilat`,
        method: "Havale / EFT",
        timeLabel: "Az önce",
      },
      ...prev,
    ]);
    notify(`${order.customerName} hesabından ${formatTry(amount)} tahsilat işlendi.`);
  }

  function markCheckCollected(checkId: string) {
    const item = checks.find((c) => c.id === checkId);
    if (!item) return;
    setChecks((prev) =>
      prev.map((c) => (c.id === checkId ? { ...c, status: "TAHSIL_EDILDI" } : c))
    );
    notify(`${item.customerName} (${formatTry(item.amount)}) tahsil edildi olarak işaretlendi.`);
  }

  const metrics = useMemo(() => {
    const todayDue = workOrders.filter((w) => w.isTodayDue).length;
    const overdue = workOrders.filter((w) => w.isOverdue).length;
    const pendingChecks = checks.filter((c) => c.status === "BEKLIYOR");
    const totalReceivable = workOrders.reduce(
      (sum, w) => sum + Math.max(0, w.totalAmount - w.paidAmount),
      0
    );
    const cashIn = cashEntries
      .filter((c) => c.type === "COLLECTION")
      .reduce((s, c) => s + c.amount, 0);
    const cashOut = cashEntries
      .filter((c) => c.type === "EXPENSE")
      .reduce((s, c) => s + c.amount, 0);
    return {
      todayDue,
      overdue,
      pendingChecksCount: pendingChecks.length,
      totalReceivable,
      cashIn,
      cashOut,
      cashNet: cashIn - cashOut,
    };
  }, [workOrders, checks, cashEntries]);

  const debtors = useMemo(
    () =>
      workOrders
        .map((w) => ({ ...w, remaining: Math.max(0, w.totalAmount - w.paidAmount) }))
        .filter((w) => w.remaining > 0)
        .sort((a, b) => b.remaining - a.remaining),
    [workOrders]
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413] flex flex-col">
      {/* STICKY DEMO CONTROL BAR */}
      <div className="sticky top-0 z-40 bg-[#141413] text-[#FAF9F6] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="shrink-0">
              <IsbirikLogo variant="dark" />
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#C2592B]/25 text-[#F6B89A] border border-[#C2592B]/40">
              CANLI DEMO · ÜYESİZ
            </span>
          </div>

          {/* Sector Switcher */}
          <div className="flex items-center gap-1.5 bg-white/8 p-1 rounded-lg">
            {SECTOR_BUTTONS.map((btn) => {
              const Icon = btn.icon;
              const active = sectorId === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => switchSector(btn.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12px] font-medium transition cursor-pointer ${
                    active
                      ? "bg-[#FAF9F6] text-[#0F3D2E] font-semibold shadow-xs"
                      : "text-[#D6D3CD] hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{btn.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetCurrentSector}
              title="Demo verilerini sıfırla"
              className="hidden md:inline-flex items-center gap-1 text-[12px] text-[#D6D3CD] hover:text-white px-2.5 py-1.5 rounded-md border border-white/15 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Sıfırla</span>
            </button>
            <Link
              href="/kayit"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0F3D2E] hover:bg-[#14503C] text-[#FAF9F6] text-[12.5px] font-semibold transition border border-white/15"
            >
              <span>Kendi Panelini Kur</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-[#0F3D2E] text-[#FAF9F6] px-4 py-3 text-[13px] font-medium shadow-xl border border-white/15 flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* MAIN EXECUTIVE SHELL */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 space-y-5">
        {/* Executive Pine Header */}
        <div className="rounded-2xl bg-gradient-to-r from-[#0F3D2E] to-[#164E3B] text-[#FAF9F6] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_20px_50px_-28px_rgba(15,61,46,0.65)]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A7F3D0]">
              <span>{sector.sectorTitle}</span>
              <span>·</span>
              <span>Aktif Panel</span>
            </div>
            <h1 className="text-[22px] sm:text-[26px] font-bold tracking-[-0.02em]">
              {sector.companyName}
            </h1>
            <p className="text-[12.5px] text-[#D1E7DD]">
              Kartları sütunlar arasında sürükleyin, borç tahsil edin veya teklif
              PDF&rsquo;ini önizleyin — yaptığınız tüm işlemler bu tarayıcıda canlı
              çalışır.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowQuickAdd((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF9F6] text-[#0F3D2E] hover:bg-white text-[13px] font-semibold transition cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Hızlı İş Ekle (10 sn)</span>
            </button>
          </div>
        </div>

        {/* QUICK ADD INLINE FORM */}
        {showQuickAdd && (
          <form
            onSubmit={handleQuickAdd}
            className="rounded-2xl border-2 border-[#0F3D2E]/25 bg-white p-4 sm:p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end shadow-sm"
          >
            <div>
              <label className="block text-[11.5px] font-semibold text-[#57534E] mb-1">
                Müşteri Adı *
              </label>
              <input
                required
                type="text"
                value={quickForm.customerName}
                onChange={(e) =>
                  setQuickForm({ ...quickForm, customerName: e.target.value })
                }
                placeholder="Örn. Kemal Aydın"
                className="w-full rounded-lg border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11.5px] font-semibold text-[#57534E] mb-1">
                İş / Sipariş Başlığı *
              </label>
              <input
                required
                type="text"
                value={quickForm.title}
                onChange={(e) =>
                  setQuickForm({ ...quickForm, title: e.target.value })
                }
                placeholder="Örn. Özel ölçü vestiyer veya araç bakım işi"
                className="w-full rounded-lg border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-[11.5px] font-semibold text-[#57534E] mb-1">
                  Tutar (₺)
                </label>
                <input
                  type="number"
                  min={0}
                  value={quickForm.totalAmount}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, totalAmount: e.target.value })
                  }
                  placeholder="25000"
                  className="w-full rounded-lg border hairline px-3 py-2 text-[13px] focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-[13px] font-semibold cursor-pointer self-end h-[38px]"
              >
                Ekle
              </button>
            </div>
          </form>
        )}

        {/* BUGÜN NE VAR? DAILY SUMMARY STRIP */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("kanban")}
            className="text-left rounded-xl border hairline bg-white p-4 hover:border-[#0F3D2E]/40 transition cursor-pointer"
          >
            <div className="text-[11.5px] font-medium text-[#78716C]">
              Bugün Teslim / Termin
            </div>
            <div className="text-[24px] font-bold text-[#0F3D2E] mt-1 tabular">
              {metrics.todayDue}
            </div>
            <div className="text-[11px] text-[#57534E] mt-0.5">
              Aktif {sector.workOrderLabel.toLowerCase()}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("kanban")}
            className="text-left rounded-xl border hairline bg-white p-4 hover:border-[#C2592B]/40 transition cursor-pointer"
          >
            <div className="text-[11.5px] font-medium text-[#78716C]">
              Geciken Termin
            </div>
            <div className="text-[24px] font-bold text-[#C2592B] mt-1 tabular">
              {metrics.overdue}
            </div>
            <div className="text-[11px] text-[#57534E] mt-0.5">
              Öncelikli takip gerekli
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("checks")}
            className="text-left rounded-xl border hairline bg-white p-4 hover:border-[#D97706]/40 transition cursor-pointer"
          >
            <div className="text-[11.5px] font-medium text-[#78716C]">
              Bekleyen Çek / Senet
            </div>
            <div className="text-[24px] font-bold text-[#B45309] mt-1 tabular">
              {metrics.pendingChecksCount}
            </div>
            <div className="text-[11px] text-[#57534E] mt-0.5">
              Vade takibi açık
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("debts")}
            className="text-left rounded-xl border hairline bg-white p-4 hover:border-[#0F3D2E]/40 transition cursor-pointer"
          >
            <div className="text-[11.5px] font-medium text-[#78716C]">
              Toplam Kalan Alacak
            </div>
            <div className="text-[24px] font-bold text-[#141413] mt-1 tabular">
              {formatTry(metrics.totalReceivable)}
            </div>
            <div className="text-[11px] text-[#0F3D2E] font-medium mt-0.5">
              Borç defterine git →
            </div>
          </button>
        </div>

        {/* NAVIGATION TABS */}
        <div className="flex flex-wrap items-center gap-2 border-b hairline pb-3">
          {(
            [
              {
                id: "kanban",
                label: sector.workOrderLabel,
                icon: ClipboardList,
                count: workOrders.length,
              },
              {
                id: "debts",
                label: "Borç Defteri",
                icon: CreditCard,
                count: debtors.length,
              },
              {
                id: "checks",
                label: "Çek & Senet",
                icon: CalendarClock,
                count: metrics.pendingChecksCount,
              },
              {
                id: "cash",
                label: "Günlük Kasa",
                icon: Wallet,
                count: cashEntries.length,
              },
              {
                id: "quotes",
                label: "Teklifler & PDF",
                icon: FileText,
                count: sector.quotes.length,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#0F3D2E] text-[#FAF9F6] shadow-xs"
                    : "bg-white border hairline text-[#57534E] hover:text-[#141413]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-[#F3F1EC] text-[#57534E]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: DRAG & DROP KANBAN */}
        {activeTab === "kanban" && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {sector.stages.map((stage, stageIdx) => {
              const items = workOrders.filter((w) => w.stageKey === stage.key);
              const isOver = dragOverStage === stage.key;
              return (
                <div
                  key={stage.key}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverStage(stage.key);
                  }}
                  onDragLeave={() => setDragOverStage(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverStage(null);
                    const id =
                      e.dataTransfer.getData("text/plain") || draggedOrderId;
                    if (id) moveWorkOrder(id, stage.key);
                    setDraggedOrderId(null);
                  }}
                  className={`rounded-2xl border p-3.5 space-y-3 transition min-h-[260px] ${
                    isOver
                      ? "border-[#0F3D2E] bg-[#0F3D2E]/5 ring-2 ring-[#0F3D2E]/20"
                      : "hairline bg-[#F5F3EE]"
                  }`}
                >
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: stage.color }}
                      />
                      <span className="text-[13px] font-bold text-[#141413]">
                        {stage.label}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border hairline text-[#57534E]">
                      {items.length}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {items.map((wo) => {
                      const remaining = Math.max(0, wo.totalAmount - wo.paidAmount);
                      const nextStage = sector.stages[stageIdx + 1];
                      return (
                        <div
                          key={wo.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/plain", wo.id);
                            setDraggedOrderId(wo.id);
                          }}
                          className="rounded-xl border hairline bg-white p-3.5 space-y-2.5 shadow-[0_2px_8px_-4px_rgba(20,20,19,0.1)] cursor-grab active:cursor-grabbing hover:border-[#0F3D2E]/40 transition"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-mono font-semibold text-[#78716C] flex items-center gap-1">
                              <GripVertical className="w-3.5 h-3.5 text-[#A8A29E]" />
                              {wo.orderNo}
                            </span>
                            <span
                              className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full ${
                                wo.isOverdue
                                  ? "bg-[#C2592B]/12 text-[#C2592B]"
                                  : wo.isTodayDue
                                  ? "bg-[#0F3D2E]/10 text-[#0F3D2E]"
                                  : "bg-[#F3F1EC] text-[#57534E]"
                              }`}
                            >
                              {wo.dueDateLabel}
                            </span>
                          </div>

                          <div>
                            <div className="text-[13.5px] font-semibold text-[#141413] leading-snug">
                              {wo.title}
                            </div>
                            <div className="text-[12px] text-[#57534E] mt-0.5">
                              {wo.customerName}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {wo.meta.map((m) => (
                              <span
                                key={m.label}
                                className="text-[11px] px-2 py-0.5 rounded bg-[#FAF9F6] border hairline text-[#57534E]"
                              >
                                <strong className="text-[#141413] font-medium">
                                  {m.label}:
                                </strong>{" "}
                                {m.value}
                              </span>
                            ))}
                          </div>

                          <div className="pt-2 border-t hairline flex items-center justify-between text-[12px]">
                            <span className="font-bold text-[#141413] tabular">
                              {formatTry(wo.totalAmount)}
                            </span>
                            {remaining > 0 ? (
                              <span className="text-[#C2592B] font-semibold tabular">
                                Kalan: {formatTry(remaining)}
                              </span>
                            ) : (
                              <span className="text-[#0F3D2E] font-semibold">
                                Ödendi
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 pt-1">
                            {nextStage && (
                              <button
                                type="button"
                                onClick={() => moveWorkOrder(wo.id, nextStage.key)}
                                className="flex-1 py-1.5 px-2 rounded-lg bg-[#0F3D2E]/8 hover:bg-[#0F3D2E] text-[#0F3D2E] hover:text-white text-[11.5px] font-semibold transition cursor-pointer"
                              >
                                {nextStage.label} →
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                notify(
                                  `WhatsApp mesajı hazır: "${wo.customerName}, ${wo.orderNo} siparişiniz '${stage.label}' aşamasındadır."`
                                )
                              }
                              title="Müşteriye WhatsApp'tan Haber Ver"
                              className="inline-flex items-center gap-1 py-1.5 px-2.5 rounded-lg bg-[#16A34A]/10 hover:bg-[#16A34A] text-[#15803D] hover:text-white text-[11.5px] font-semibold transition cursor-pointer"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: BORÇ DEFTERİ */}
        {activeTab === "debts" && (
          <div className="rounded-2xl border hairline bg-white overflow-hidden">
            <div className="p-5 border-b hairline flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-bold text-[#141413]">
                  Veresiye &amp; Borç Defteri
                </h2>
                <p className="text-[12.5px] text-[#78716C]">
                  En yüksek borçtan başlayarak sıralanır. Tek tıkla tahsilat alıp
                  kasaya işleyebilirsiniz.
                </p>
              </div>
              <div className="text-right">
                <div className="text-[11px] uppercase tracking-wider text-[#78716C]">
                  Toplam Alacak
                </div>
                <div className="text-[20px] font-bold text-[#C2592B] tabular">
                  {formatTry(metrics.totalReceivable)}
                </div>
              </div>
            </div>

            {debtors.length === 0 ? (
              <div className="p-10 text-center text-[13.5px] text-[#0F3D2E] font-medium">
                Tüm alacaklar tahsil edildi!
              </div>
            ) : (
              <div className="divide-y divide-[#E5E2DC]">
                {debtors.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-[14.5px] font-semibold text-[#141413]">
                        {d.customerName}
                      </div>
                      <div className="text-[12.5px] text-[#57534E]">
                        {d.orderNo} · {d.title}
                      </div>
                      <div className="text-[11.5px] text-[#78716C] mt-0.5 tabular">
                        Toplam: {formatTry(d.totalAmount)} · Ödenen:{" "}
                        {formatTry(d.paidAmount)}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="text-right mr-2">
                        <div className="text-[11px] text-[#78716C]">Kalan</div>
                        <div className="text-[17px] font-bold text-[#C2592B] tabular">
                          {formatTry(d.remaining)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          collectDebt(d.id, Math.min(10000, d.remaining))
                        }
                        className="px-3 py-2 rounded-lg bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-[12px] font-semibold cursor-pointer transition"
                      >
                        {d.remaining <= 10000
                          ? "Tamamını Tahsil Et"
                          : "+ ₺10.000 Tahsil Et"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          notify(
                            `WhatsApp IBAN hatırlatması hazır: ${d.customerName} · Kalan ${formatTry(
                              d.remaining
                            )} · IBAN: ${sector.iban}`
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#16A34A]/30 bg-[#16A34A]/8 text-[#15803D] hover:bg-[#16A34A] hover:text-white text-[12px] font-semibold cursor-pointer transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>IBAN Hatırlat</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ÇEK & SENET */}
        {activeTab === "checks" && (
          <div className="rounded-2xl border hairline bg-white overflow-hidden">
            <div className="p-5 border-b hairline">
              <h2 className="text-[16px] font-bold text-[#141413]">
                Çek &amp; Senet Vade Takibi
              </h2>
              <p className="text-[12.5px] text-[#78716C]">
                Vadesi yaklaşan çek ve senetler otomatik olarak &ldquo;Bugün Ne
                Var?&rdquo; kutusunda uyarılır.
              </p>
            </div>
            <div className="divide-y divide-[#E5E2DC]">
              {checks.map((c) => (
                <div
                  key={c.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[14.5px] font-semibold text-[#141413]">
                        {c.customerName}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F3F1EC] text-[#57534E]">
                        {c.kind}
                      </span>
                    </div>
                    <div className="text-[12.5px] text-[#57534E]">
                      {c.bankOrNote} ·{" "}
                      <span
                        className={
                          c.dueSoon ? "text-[#C2592B] font-semibold" : ""
                        }
                      >
                        {c.dueLabel}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[17px] font-bold text-[#141413] tabular">
                      {formatTry(c.amount)}
                    </span>
                    {c.status === "BEKLIYOR" ? (
                      <button
                        type="button"
                        onClick={() => markCheckCollected(c.id)}
                        className="px-3.5 py-2 rounded-lg bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-[12px] font-semibold cursor-pointer transition"
                      >
                        Tahsil Edildi İşaretle
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#10B981]/12 text-[#047857] text-[12px] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Tahsil Edildi
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: GÜNLÜK KASA */}
        {activeTab === "cash" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border hairline bg-white p-4">
                <div className="text-[12px] text-[#78716C]">Bugün Giren</div>
                <div className="text-[22px] font-bold text-[#0F3D2E] tabular mt-1">
                  +{formatTry(metrics.cashIn)}
                </div>
              </div>
              <div className="rounded-xl border hairline bg-white p-4">
                <div className="text-[12px] text-[#78716C]">Bugün Çıkan</div>
                <div className="text-[22px] font-bold text-[#C2592B] tabular mt-1">
                  -{formatTry(metrics.cashOut)}
                </div>
              </div>
              <div className="rounded-xl border hairline bg-[#0F3D2E] text-white p-4">
                <div className="text-[12px] text-[#D1E7DD]">Günlük Net Kasa</div>
                <div className="text-[22px] font-bold tabular mt-1">
                  {formatTry(metrics.cashNet)}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border hairline bg-white divide-y divide-[#E5E2DC]">
              {cashEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-[13.5px] font-semibold text-[#141413]">
                      {entry.description}
                    </div>
                    <div className="text-[12px] text-[#78716C]">
                      {entry.method} · {entry.timeLabel}
                    </div>
                  </div>
                  <div
                    className={`text-[15px] font-bold tabular ${
                      entry.type === "COLLECTION"
                        ? "text-[#0F3D2E]"
                        : "text-[#C2592B]"
                    }`}
                  >
                    {entry.type === "COLLECTION" ? "+" : "-"}
                    {formatTry(entry.amount)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: TEKLİFLER & PDF ÖNİZLEME */}
        {activeTab === "quotes" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {sector.quotes.map((q) => {
              const subtotal = q.lines.reduce(
                (s, l) => s + l.qty * l.unitPrice,
                0
              );
              const vat = subtotal * (q.vatRate / 100);
              const grandTotal = subtotal + vat;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border hairline bg-white p-5 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-mono font-semibold text-[#78716C]">
                        {q.quoteNo}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          q.status === "APPROVED"
                            ? "bg-[#10B981]/12 text-[#047857]"
                            : "bg-[#F59E0B]/15 text-[#B45309]"
                        }`}
                      >
                        {q.status === "APPROVED" ? "Müşteri Onayladı" : "Onay Bekliyor"}
                      </span>
                    </div>
                    <h3 className="text-[16px] font-bold text-[#141413]">
                      {q.title}
                    </h3>
                    <div className="text-[12.5px] text-[#57534E]">
                      Müşteri: <strong>{q.customerName}</strong> · Geçerlilik:{" "}
                      {q.validUntil}
                    </div>
                    <div className="pt-2 space-y-1 text-[12.5px] text-[#57534E]">
                      {q.lines.map((l) => (
                        <div
                          key={l.name}
                          className="flex items-center justify-between gap-2"
                        >
                          <span>
                            {l.name} ({l.qty} {l.unit})
                          </span>
                          <span className="font-semibold text-[#141413] tabular">
                            {formatTry(l.qty * l.unitPrice)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t hairline flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] text-[#78716C]">
                        KDV Dahil (%{q.vatRate})
                      </div>
                      <div className="text-[18px] font-bold text-[#0F3D2E] tabular">
                        {formatTry(grandTotal)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewQuote(q)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-[12.5px] font-semibold cursor-pointer transition"
                    >
                      <Printer className="w-4 h-4" />
                      <span>A4 PDF Önizle</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* A4 QUOTE PDF PREVIEW MODAL */}
      {previewQuote && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border hairline p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between border-b hairline pb-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C2592B]">
                  FİYAT TEKLİFİ · {previewQuote.quoteNo}
                </div>
                <h3 className="text-[20px] font-bold text-[#141413] mt-1">
                  {sector.companyName}
                </h3>
                <div className="text-[12px] text-[#78716C]">
                  Tel: {sector.phone} · IBAN: {sector.iban}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewQuote(null)}
                className="p-1.5 rounded-lg hover:bg-[#F3F1EC] text-[#57534E] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-[13px] bg-[#FAF9F6] p-4 rounded-xl border hairline">
              <div>
                <div className="text-[11px] text-[#78716C]">Sayın Müşteri</div>
                <div className="font-semibold text-[#141413]">
                  {previewQuote.customerName}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-[#78716C]">Geçerlilik Tarihi</div>
                <div className="font-semibold text-[#141413]">
                  {previewQuote.validUntil}
                </div>
              </div>
            </div>

            <table className="w-full text-[13px] border-collapse">
              <thead>
                <tr className="border-b hairline text-left text-[#78716C] text-[11.5px]">
                  <th className="py-2">Kalem / Açıklama</th>
                  <th className="py-2 text-right">Miktar</th>
                  <th className="py-2 text-right">Birim</th>
                  <th className="py-2 text-right">Toplam</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DC]">
                {previewQuote.lines.map((l) => (
                  <tr key={l.name}>
                    <td className="py-2.5 font-medium text-[#141413]">{l.name}</td>
                    <td className="py-2.5 text-right tabular">
                      {l.qty} {l.unit}
                    </td>
                    <td className="py-2.5 text-right tabular">
                      {formatTry(l.unitPrice)}
                    </td>
                    <td className="py-2.5 text-right font-semibold tabular">
                      {formatTry(l.qty * l.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {(() => {
              const sub = previewQuote.lines.reduce(
                (s, l) => s + l.qty * l.unitPrice,
                0
              );
              const vat = sub * (previewQuote.vatRate / 100);
              return (
                <div className="border-t hairline pt-4 space-y-1.5 text-[13px] max-w-xs ml-auto">
                  <div className="flex justify-between text-[#57534E]">
                    <span>Ara Toplam</span>
                    <span className="tabular">{formatTry(sub)}</span>
                  </div>
                  <div className="flex justify-between text-[#57534E]">
                    <span>KDV (%{previewQuote.vatRate})</span>
                    <span className="tabular">{formatTry(vat)}</span>
                  </div>
                  <div className="flex justify-between text-[16px] font-bold text-[#0F3D2E] pt-1 border-t hairline">
                    <span>Genel Toplam</span>
                    <span className="tabular">{formatTry(sub + vat)}</span>
                  </div>
                </div>
              );
            })()}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t hairline">
              <span className="text-[12px] text-[#78716C]">
                Kendi panelinizde kendi logonuz ve IBAN&rsquo;ınızla tek tıkla PDF
                indirilir.
              </span>
              <Link
                href="/kayit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-[12.5px] font-semibold"
              >
                <span>Kendi Teklifini Hazırla</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
