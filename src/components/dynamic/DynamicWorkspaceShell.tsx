"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  DatabaseBackup,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import { WorkspaceBlueprint } from "@/core/sector-engine/blueprint.schema";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";
import { DynamicFieldInput } from "./DynamicFieldInput";
import { QuotesTab, WorkspaceQuote } from "./QuotesTab";
import { InventoryTab } from "./InventoryTab";
import { TeamTab, WorkspaceMember } from "./TeamTab";
import { WorkOrderDetailModal } from "./WorkOrderDetailModal";
import { RemindersTab } from "./RemindersTab";
import { CalendarTab } from "./CalendarTab";
import { SuppliersTab } from "./SuppliersTab";
import { AnalyticsTab } from "./AnalyticsTab";
import { BackupTab } from "./BackupTab";
import { CustomEntityTab, WorkspaceCustomRecord } from "./CustomEntityTab";
import { SettingsBillingTab, TenantProfileData } from "./SettingsBillingTab";
import { History360Modal, History360Target } from "./History360Modal";

export interface WorkspaceCustomer {
  id: string;
  name: string;
  phone: string | null;
  type: string;
  isDemo?: boolean;
}

export interface WorkspaceCatalogItem {
  id: string;
  name: string;
  kind: string;
  unit: string;
  stockQty: number;
  minStockQty: number;
  unitPrice: number;
  recipes?: {
    id: string;
    quantity: number;
    componentItem: { id: string; name: string; unit: string };
  }[];
}

export interface WorkspaceWorkOrder {
  id: string;
  orderNo: string;
  title: string;
  stageKey: string;
  dueDate: string | null;
  totalAmount: number;
  paidAmount: number;
  stockDeducted: boolean;
  deliveryApprovedAt: string | null;
  reminderDate: string | null;
  reminderNote: string | null;
  reminderSent: boolean;
  isDemo?: boolean;
  linkedRecordId?: string | null;
  customer: { id: string; name: string; phone: string | null };
  customData: Record<string, unknown>;
  items: { id: string; name: string; quantity: number; unitCost: number }[];
  photos: { id: string; label: string; dataUrl: string }[];
}

export interface WorkspaceFinancialEntry {
  id: string;
  type: string;
  method: string;
  amount: number;
  description: string | null;
  entryDate: string;
}

interface DynamicWorkspaceShellProps {
  tenantName: string;
  tenantProfile: TenantProfileData;
  userFullName: string;
  userRole: string;
  canManageTeam: boolean;
  isSuperAdmin: boolean;
  configVersion: number;
  blueprint: WorkspaceBlueprint;
  initialCustomers: WorkspaceCustomer[];
  initialCatalog: WorkspaceCatalogItem[];
  initialQuotes: WorkspaceQuote[];
  initialWorkOrders: WorkspaceWorkOrder[];
  initialFinance: WorkspaceFinancialEntry[];
  initialMembers: WorkspaceMember[];
  initialCustomRecords: WorkspaceCustomRecord[];
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: "Nakit",
  BANK: "Havale / EFT",
  CARD: "Kredi Kartı",
  CHECK: "Çek",
};

const FINANCE_TYPE_LABELS: Record<string, string> = {
  COLLECTION: "Tahsilat",
  PAYMENT: "Ödeme",
  EXPENSE: "Gider",
};

const ROLE_SHORT_LABELS: Record<string, string> = {
  OWNER: "İşletme Sahibi",
  MANAGER: "Yönetici",
  STAFF: "Personel",
  TECHNICIAN: "Usta / Teknisyen",
};

export function DynamicWorkspaceShell({
  tenantName,
  tenantProfile: initialTenantProfile,
  userFullName,
  userRole,
  canManageTeam,
  isSuperAdmin,
  configVersion,
  blueprint,
  initialCustomers,
  initialCatalog,
  initialQuotes,
  initialWorkOrders,
  initialFinance,
  initialMembers,
  initialCustomRecords,
}: DynamicWorkspaceShellProps) {
  const router = useRouter();
  const [profile, setProfile] = useState<TenantProfileData>(initialTenantProfile);
  const [activeNav, setActiveNav] = useState<string>(
    blueprint.navigation[0]?.key ?? "dashboard"
  );
  const [customers, setCustomers] = useState(initialCustomers);
  const [catalog, setCatalog] = useState(initialCatalog);
  const [quotes, setQuotes] = useState(initialQuotes);
  const [workOrders, setWorkOrders] = useState(initialWorkOrders);
  const [finance, setFinance] = useState(initialFinance);
  const [members, setMembers] = useState(initialMembers);
  const [customRecords, setCustomRecords] = useState(initialCustomRecords);
  const [workOrderSearch, setWorkOrderSearch] = useState("");
  const [clearingDemo, setClearingDemo] = useState(false);
  const [draggingWorkOrderId, setDraggingWorkOrderId] = useState<string | null>(
    null
  );
  const [dragOverStageKey, setDragOverStageKey] = useState<string | null>(null);
  const [historyTarget, setHistoryTarget] = useState<History360Target | null>(
    null
  );
  const [stageNotifyPrompt, setStageNotifyPrompt] = useState<{
    workOrderId: string;
    orderNo: string;
    customerName: string;
    stageLabel: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [shareModal, setShareModal] = useState<{
    trackingUrl: string;
    whatsappUrl: string;
    message: string;
  } | null>(null);
  const [selectedWorkOrderId, setSelectedWorkOrderId] = useState<string | null>(
    null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [newCustomer, setNewCustomer] = useState({ name: "", phone: "" });
  const [newWorkOrder, setNewWorkOrder] = useState<{
    customerId: string;
    title: string;
    dueDate: string;
    totalAmount: number;
    linkedRecordId: string;
    customData: Record<string, unknown>;
  }>({
    customerId: initialCustomers[0]?.id ?? "",
    title: "",
    dueDate: "",
    totalAmount: 0,
    linkedRecordId: "",
    customData: {},
  });
  const [newFinance, setNewFinance] = useState({
    type: "COLLECTION",
    method: "CASH",
    amount: 0,
    description: "",
  });

  function notify(msg: string) {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3200);
  }

  async function handleLogout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/giris");
    router.refresh();
  }

  async function handleCreateCustomer(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCustomer),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data?.error?.message ?? "Müşteri eklenemedi.");
      return;
    }
    setCustomers([data.customer, ...customers]);
    if (!newWorkOrder.customerId) {
      setNewWorkOrder((prev) => ({ ...prev, customerId: data.customer.id }));
    }
    setNewCustomer({ name: "", phone: "" });
    notify(`${blueprint.terminology.customer} eklendi.`);
  }

  async function handleClearDemoData() {
    setClearingDemo(true);
    try {
      const res = await fetch("/api/v1/tenant/demo-data", { method: "DELETE" });
      if (!res.ok) {
        notify("Örnek veriler temizlenemedi.");
        return;
      }
      setWorkOrders((prev) => prev.filter((w) => !w.isDemo));
      setCustomers((prev) => prev.filter((c) => !c.isDemo));
      notify("Örnek veriler temizlendi. Artık gerçek kayıtlarınızla devam edebilirsiniz.");
    } catch {
      notify("Sunucuya bağlanılamadı.");
    } finally {
      setClearingDemo(false);
    }
  }

  async function handleCreateWorkOrder(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/work-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newWorkOrder,
        linkedRecordId: newWorkOrder.linkedRecordId || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data?.error?.message ?? "İş emri oluşturulamadı.");
      return;
    }
    const created: WorkspaceWorkOrder = {
      ...data.workOrder,
      dueDate: data.workOrder.dueDate ?? null,
      totalAmount: Number(data.workOrder.totalAmount),
      paidAmount: 0,
      deliveryApprovedAt: null,
      reminderDate: data.workOrder.reminderDate ?? null,
      reminderNote: data.workOrder.reminderNote ?? null,
      reminderSent: false,
      isDemo: false,
      linkedRecordId: data.workOrder.linkedRecordId ?? null,
      customData: (data.workOrder.customData ?? {}) as Record<string, unknown>,
      items: (data.workOrder.items ?? []).map(
        (it: { id: string; name: string; quantity: unknown; unitCost: unknown }) => ({
          id: it.id,
          name: it.name,
          quantity: Number(it.quantity),
          unitCost: Number(it.unitCost),
        })
      ),
      photos: [],
    };
    setWorkOrders([created, ...workOrders]);
    setNewWorkOrder((prev) => ({
      ...prev,
      title: "",
      dueDate: "",
      totalAmount: 0,
      linkedRecordId: "",
      customData: {},
    }));
    notify(`${blueprint.terminology.workOrder} oluşturuldu.`);
  }

  async function handleStageChange(workOrderId: string, stageKey: string) {
    const res = await fetch(`/api/v1/work-orders/${workOrderId}/stage`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stageKey }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data?.error?.message ?? "Aşama güncellenemedi.");
      return;
    }
    setWorkOrders((prev) =>
      prev.map((wo) =>
        wo.id === workOrderId
          ? {
              ...wo,
              stageKey: data.workOrder.stageKey,
              stockDeducted: data.workOrder.stockDeducted,
            }
          : wo
      )
    );
    const movedWo = workOrders.find((w) => w.id === workOrderId);
    const nextStageLabel =
      blueprint.workflowStages.find((s) => s.key === stageKey)?.label ??
      stageKey;
    if (movedWo) {
      setStageNotifyPrompt({
        workOrderId,
        orderNo: movedWo.orderNo,
        customerName: movedWo.customer.name,
        stageLabel: nextStageLabel,
      });
    } else {
      notify("Aşama güncellendi.");
    }
  }

  async function handleShareTrackingLink(workOrderId: string) {
    const res = await fetch(`/api/v1/work-orders/${workOrderId}/tracking-link`, {
      method: "POST",
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data?.error?.message ?? "Takip linki oluşturulamadı.");
      return;
    }
    setShareModal({
      trackingUrl: data.trackingUrl,
      whatsappUrl: data.whatsappUrl,
      message: data.message,
    });
  }

  async function handleCreateFinance(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/finance/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newFinance),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data?.error?.message ?? "Finans kaydı eklenemedi.");
      return;
    }
    setFinance([
      {
        ...data.entry,
        amount: Number(data.entry.amount),
        entryDate: String(data.entry.entryDate),
      },
      ...finance,
    ]);
    setNewFinance({
      type: "COLLECTION",
      method: "CASH",
      amount: 0,
      description: "",
    });
    notify("Finans kaydı işlendi.");
  }

  function computeWidgetValue(
    widget: WorkspaceBlueprint["dashboardWidgets"][number]
  ) {
    if (widget.key === "stage_count") {
      const stageKey = String(widget.config.stageKey ?? "");
      return `${workOrders.filter((w) => w.stageKey === stageKey).length}`;
    }
    if (widget.key === "low_stock_count") {
      return `${catalog.filter((c) => c.stockQty <= c.minStockQty).length}`;
    }
    if (widget.key === "open_quotes_total") {
      const sum = quotes
        .filter((q) => !q.workOrder)
        .reduce((acc, q) => acc + q.total, 0);
      return `₺${sum.toLocaleString("tr-TR")}`;
    }
    if (widget.key === "monthly_collections") {
      const sum = finance
        .filter((f) => f.type === "COLLECTION")
        .reduce((acc, f) => acc + f.amount, 0);
      return `₺${sum.toLocaleString("tr-TR")}`;
    }
    return `${workOrders.length}`;
  }

  const terminalStageKeys = new Set(
    blueprint.workflowStages.filter((s) => s.isTerminal).map((s) => s.key)
  );
  const nowMs = Date.now();
  const overdueOrders = workOrders.filter(
    (w) =>
      w.dueDate &&
      !terminalStageKeys.has(w.stageKey) &&
      new Date(w.dueDate).getTime() < nowMs
  );
  const dueSoonOrders = workOrders.filter(
    (w) =>
      w.dueDate &&
      !terminalStageKeys.has(w.stageKey) &&
      new Date(w.dueDate).getTime() >= nowMs &&
      new Date(w.dueDate).getTime() <= nowMs + 7 * 86400 * 1000
  );
  const totalReceivable = workOrders.reduce(
    (sum, w) => sum + Math.max(0, w.totalAmount - w.paidAmount),
    0
  );
  const pendingRemindersCount = workOrders.filter(
    (w) => w.reminderDate && !w.reminderSent
  ).length;
  const selectedWorkOrder =
    workOrders.find((w) => w.id === selectedWorkOrderId) ?? null;

  const hasInventoryModule = blueprint.enabledModules.includes("inventory");
  const customEntities = blueprint.customEntities ?? [];
  const activeCustomEntity =
    customEntities.find((e) => `entity:${e.key}` === activeNav) ?? null;

  const hasDemoData =
    workOrders.some((w) => w.isDemo) || customers.some((c) => c.isDemo);
  const trialDaysLeft =
    profile.planCode === "trial" && profile.trialEndsAt
      ? Math.max(
          0,
          Math.ceil(
            (new Date(profile.trialEndsAt).getTime() - nowMs) /
              (1000 * 60 * 60 * 24)
          )
        )
      : null;

  const customRecordById = new Map(customRecords.map((r) => [r.id, r]));
  const stageLabels = Object.fromEntries(
    blueprint.workflowStages.map((s) => [s.key, s.label])
  );
  const linkedWorkOrderCounts = workOrders.reduce<Record<string, number>>(
    (acc, w) => {
      if (w.linkedRecordId) {
        acc[w.linkedRecordId] = (acc[w.linkedRecordId] ?? 0) + 1;
      }
      return acc;
    },
    {}
  );

  function openRecordHistory(rec: WorkspaceCustomRecord) {
    const ent = customEntities.find((e) => e.key === rec.entityKey);
    const fieldLabels = Object.fromEntries(
      (ent?.fields ?? []).map((f) => [f.key, f.label])
    );
    setHistoryTarget({
      type: "record",
      record: rec,
      entityLabel: ent?.singularLabel ?? rec.entityKey,
      fieldLabels,
    });
  }

  function handlePrefillNewWorkOrder(prefill: {
    customerId?: string;
    linkedRecordId?: string;
    titleHint?: string;
  }) {
    setNewWorkOrder((prev) => ({
      ...prev,
      customerId: prefill.customerId ?? prev.customerId,
      linkedRecordId: prefill.linkedRecordId ?? prev.linkedRecordId,
      title: prefill.titleHint ?? prev.title,
    }));
    setActiveNav("work_orders");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const filteredWorkOrders = workOrders.filter((w) => {
    const q = workOrderSearch.trim().toLowerCase();
    if (!q) return true;
    const linkedTitle = w.linkedRecordId
      ? (customRecordById.get(w.linkedRecordId)?.title ?? "")
      : "";
    const customValues = Object.values(w.customData ?? {})
      .map((v) => String(v ?? ""))
      .join(" ");
    return (
      w.orderNo.toLowerCase().includes(q) ||
      w.title.toLowerCase().includes(q) ||
      w.customer.name.toLowerCase().includes(q) ||
      linkedTitle.toLowerCase().includes(q) ||
      customValues.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413] flex flex-col">
      {/* Topbar */}
      <header className="sticky top-0 z-30 border-b hairline bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <IsbirikLogo variant="light" />
            <span className="hidden sm:inline-block text-[12px] px-2.5 py-0.5 rounded bg-[#EAE7DF] text-[#57534E] font-medium">
              {tenantName}
            </span>
            <span className="hidden md:inline-block text-[11px] text-[#78716C]">
              {blueprint.displayName} · v{configVersion}
            </span>
          </div>

          <div className="flex items-center gap-3 text-[12px]">
            {isSuperAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#0F3D2E]/10 text-[#0F3D2E] font-medium hover:bg-[#0F3D2E]/15"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}
            <Link
              href="/onboarding"
              className="px-2.5 py-1.5 rounded-md border hairline hover:bg-[#FAF9F6] text-[#57534E]"
            >
              Paneli Özelleştir
            </Link>
            <span className="hidden sm:inline text-[#78716C]">
              {userFullName} ({ROLE_SHORT_LABELS[userRole] ?? userRole})
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="text-[#C2592B] font-medium hover:underline cursor-pointer"
            >
              Çıkış
            </button>
          </div>
        </div>
      </header>

      {/* Main Dynamic Layout */}
      <div className="max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Dynamic Sidebar (Desktop) */}
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 border-r hairline bg-[#FCFBFA] p-4 space-y-5">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A8A29E] px-2.5 mb-2">
              Sektör Menüsü
            </div>
            <nav className="flex flex-col gap-1 text-[13px]">
              {blueprint.navigation.map((item) => {
                const active = activeNav === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveNav(item.key)}
                    className={`px-3 py-2 rounded-md text-left whitespace-nowrap flex items-center justify-between transition cursor-pointer ${
                      active
                        ? "bg-[#0F3D2E] text-[#FAF9F6] font-medium"
                        : "text-[#57534E] hover:bg-[#EAE7DF]/60"
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {customEntities.length > 0 && (
            <div className="pt-4 border-t hairline">
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C2592B] px-2.5 mb-2">
                Sektöre Özel ERP
              </div>
              <nav className="flex flex-col gap-1 text-[13px]">
                {customEntities.map((ent) => {
                  const navKey = `entity:${ent.key}`;
                  const active = activeNav === navKey;
                  const count = customRecords.filter(
                    (r) => r.entityKey === ent.key
                  ).length;
                  return (
                    <button
                      key={ent.key}
                      type="button"
                      onClick={() => setActiveNav(navKey)}
                      className={`px-3 py-2 rounded-md text-left flex items-center justify-between transition cursor-pointer ${
                        active
                          ? "bg-[#0F3D2E] text-[#FAF9F6] font-medium"
                          : "text-[#57534E] hover:bg-[#EAE7DF]/60"
                      }`}
                    >
                      <span className="truncate">{ent.label}</span>
                      <span
                        className={`text-[10.5px] tabular ${
                          active ? "text-[#FAF9F6]/80" : "text-[#78716C]"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>
          )}

          <div className="pt-4 border-t hairline">
            <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A8A29E] px-2.5 mb-2">
              Planlama & Yönetim
            </div>
            <nav className="flex flex-col gap-1 text-[13px]">
              <button
                type="button"
                onClick={() => setActiveNav("calendar")}
                className={`px-3 py-2 rounded-md text-left flex items-center gap-2 transition cursor-pointer ${
                  activeNav === "calendar"
                    ? "bg-[#0F3D2E] text-[#FAF9F6] font-medium"
                    : "text-[#57534E] hover:bg-[#EAE7DF]/60"
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                <span>Takvim</span>
              </button>

              {hasInventoryModule && (
                <button
                  type="button"
                  onClick={() => setActiveNav("suppliers")}
                  className={`px-3 py-2 rounded-md text-left flex items-center gap-2 transition cursor-pointer ${
                    activeNav === "suppliers"
                      ? "bg-[#0F3D2E] text-[#FAF9F6] font-medium"
                      : "text-[#57534E] hover:bg-[#EAE7DF]/60"
                  }`}
                >
                  <Truck className="w-3.5 h-3.5 shrink-0" />
                  <span>Tedarikçiler</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveNav("analytics")}
                className={`px-3 py-2 rounded-md text-left flex items-center gap-2 transition cursor-pointer ${
                  activeNav === "analytics"
                    ? "bg-[#0F3D2E] text-[#FAF9F6] font-medium"
                    : "text-[#57534E] hover:bg-[#EAE7DF]/60"
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5 shrink-0" />
                <span>Analiz & Rapor</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveNav("reminders")}
                className={`px-3 py-2 rounded-md text-left flex items-center justify-between transition cursor-pointer ${
                  activeNav === "reminders"
                    ? "bg-[#0F3D2E] text-[#FAF9F6] font-medium"
                    : "text-[#57534E] hover:bg-[#EAE7DF]/60"
                }`}
              >
                <span>Bakım & Hatırlatma</span>
                {pendingRemindersCount > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#C2592B] text-white font-semibold">
                    {pendingRemindersCount}
                  </span>
                )}
              </button>

              {canManageTeam && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveNav("backup")}
                    className={`px-3 py-2 rounded-md text-left flex items-center gap-2 transition cursor-pointer ${
                      activeNav === "backup"
                        ? "bg-[#0F3D2E] text-[#FAF9F6] font-medium"
                        : "text-[#57534E] hover:bg-[#EAE7DF]/60"
                    }`}
                  >
                    <DatabaseBackup className="w-3.5 h-3.5 shrink-0" />
                    <span>Yedekleme</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveNav("team")}
                    className={`px-3 py-2 rounded-md text-left flex items-center justify-between transition cursor-pointer ${
                      activeNav === "team"
                        ? "bg-[#0F3D2E] text-[#FAF9F6] font-medium"
                        : "text-[#57534E] hover:bg-[#EAE7DF]/60"
                    }`}
                  >
                    <span>Ekip & Yetkiler</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveNav("settings")}
                    className={`px-3 py-2 rounded-md text-left flex items-center gap-2 transition cursor-pointer ${
                      activeNav === "settings"
                        ? "bg-[#0F3D2E] text-[#FAF9F6] font-medium"
                        : "text-[#57534E] hover:bg-[#EAE7DF]/60"
                    }`}
                  >
                    <Settings className="w-3.5 h-3.5 shrink-0" />
                    <span>Ayarlar & Paket</span>
                  </button>
                </>
              )}
            </nav>
          </div>
        </aside>

        {/* Workspace Content */}
        <main className="lg:col-span-9 xl:col-span-10 p-4 sm:p-7 pb-24 lg:pb-7 space-y-6">
          {/* 14-Day Trial Banner */}
          {trialDaysLeft !== null && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0F3D2E]/20 bg-[#0F3D2E]/[0.04] px-4 py-2.5 text-[12px]">
              <div className="flex items-center gap-2 text-[#141413]">
                <Sparkles className="w-4 h-4 text-[#0F3D2E] shrink-0" />
                <span>
                  <strong>14 Günlük Ücretsiz Deneme:</strong> Deneme sürenizin bitmesine{" "}
                  <strong className="text-[#0F3D2E]">{trialDaysLeft} gün</strong> kaldı.
                </span>
              </div>
              {canManageTeam && (
                <button
                  type="button"
                  onClick={() => setActiveNav("settings")}
                  className="px-3 py-1 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] text-[#FAF9F6] text-[11.5px] font-medium cursor-pointer"
                >
                  Paketleri İncele →
                </button>
              )}
            </div>
          )}

          {/* Smart Demo Seed Clear Banner */}
          {hasDemoData && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C2592B]/25 bg-[#C2592B]/[0.06] px-4 py-2.5 text-[12px]">
              <div className="text-[#141413]">
                Paneli hemen keşfedebilmeniz için sektörünüze uygun{" "}
                <strong>örnek kayıtlar</strong> eklendi. Gerçek işlerinize geçerken tek tıkla temizleyebilirsiniz.
              </div>
              <button
                type="button"
                disabled={clearingDemo}
                onClick={handleClearDemoData}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#C2592B] hover:bg-[#A64820] text-white text-[11.5px] font-medium cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {clearingDemo ? "Temizleniyor..." : "Örnek Verileri Temizle"}
              </button>
            </div>
          )}

          {/* Overdue / Upcoming Due / Receivable Alert Strip */}
          {(overdueOrders.length > 0 ||
            dueSoonOrders.length > 0 ||
            totalReceivable > 0) && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border hairline bg-white px-4 py-3 text-[12.5px]">
              <div className="flex flex-wrap items-center gap-3">
                {overdueOrders.length > 0 && (
                  <span className="px-2.5 py-1 rounded-md bg-[#C2592B]/12 text-[#C2592B] font-semibold">
                    Geciken Termin: {overdueOrders.length} iş
                  </span>
                )}
                {dueSoonOrders.length > 0 && (
                  <span className="px-2.5 py-1 rounded-md bg-[#0F3D2E]/10 text-[#0F3D2E] font-medium">
                    7 Gün İçinde Teslim: {dueSoonOrders.length} iş
                  </span>
                )}
              </div>
              {totalReceivable > 0 && (
                <div className="text-[#57534E]">
                  Toplam Kalan Alacak:{" "}
                  <strong className="text-[#C2592B] tabular">
                    ₺{totalReceivable.toLocaleString("tr-TR")}
                  </strong>
                </div>
              )}
            </div>
          )}

          {/* Dynamic KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border hairline rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#E5E2DC] bg-white">
            {blueprint.dashboardWidgets.map((w, idx) => (
              <div key={`${w.key}-${idx}`} className="p-4">
                <div className="text-[11px] text-[#78716C]">{w.label}</div>
                <div
                  className={`text-[22px] font-semibold tabular mt-1 ${
                    w.key === "low_stock_count"
                      ? "text-[#C2592B]"
                      : "text-[#141413]"
                  }`}
                >
                  {computeWidgetValue(w)}
                </div>
              </div>
            ))}
          </div>

          {/* DASHBOARD / WORK ORDERS VIEW */}
          {(activeNav === "dashboard" || activeNav === "work_orders") && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateWorkOrder}
                className="rounded-xl border hairline bg-white p-5 space-y-4"
              >
                <div className="text-[14px] font-semibold text-[#141413]">
                  Yeni {blueprint.terminology.workOrder}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                  <div>
                    <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                      {blueprint.terminology.customer} *
                    </label>
                    <select
                      required
                      value={newWorkOrder.customerId}
                      onChange={(e) =>
                        setNewWorkOrder({
                          ...newWorkOrder,
                          customerId: e.target.value,
                        })
                      }
                      className="w-full rounded-md border hairline bg-white px-3 py-2 text-[13px]"
                    >
                      <option value="">Seçiniz...</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                      İş / Sipariş Başlığı *
                    </label>
                    <input
                      required
                      type="text"
                      value={newWorkOrder.title}
                      onChange={(e) =>
                        setNewWorkOrder({
                          ...newWorkOrder,
                          title: e.target.value,
                        })
                      }
                      className="w-full rounded-md border hairline px-3 py-2 text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                      Toplam Tutar (₺)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={newWorkOrder.totalAmount}
                      onChange={(e) =>
                        setNewWorkOrder({
                          ...newWorkOrder,
                          totalAmount: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-md border hairline px-3 py-2 text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                      Termin / Teslim Tarihi
                    </label>
                    <input
                      type="date"
                      value={newWorkOrder.dueDate}
                      onChange={(e) =>
                        setNewWorkOrder({
                          ...newWorkOrder,
                          dueDate: e.target.value,
                        })
                      }
                      className="w-full rounded-md border hairline px-3 py-2 text-[13px]"
                    />
                  </div>
                </div>

                {customRecords.length > 0 && (
                  <div className="pt-1">
                    <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                      Sektöre Özel Kayıt Bağla (İsteğe Bağlı — Araç / Cihaz / Model / Proje)
                    </label>
                    <select
                      value={newWorkOrder.linkedRecordId}
                      onChange={(e) =>
                        setNewWorkOrder({
                          ...newWorkOrder,
                          linkedRecordId: e.target.value,
                        })
                      }
                      className="w-full sm:w-96 rounded-md border hairline bg-white px-3 py-2 text-[13px]"
                    >
                      <option value="">Bağlı kayıt seçilmedi</option>
                      {customRecords.map((rec) => {
                        const entLabel =
                          customEntities.find((e) => e.key === rec.entityKey)
                            ?.singularLabel ?? rec.entityKey;
                        return (
                          <option key={rec.id} value={rec.id}>
                            [{entLabel}] {rec.title}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}

                {blueprint.customFields.work_orders.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2 border-t hairline">
                    {blueprint.customFields.work_orders.map((field) => (
                      <DynamicFieldInput
                        key={field.key}
                        field={field}
                        value={newWorkOrder.customData[field.key]}
                        onChange={(val) =>
                          setNewWorkOrder({
                            ...newWorkOrder,
                            customData: {
                              ...newWorkOrder.customData,
                              [field.key]: val,
                            },
                          })
                        }
                      />
                    ))}
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] text-[#FAF9F6] text-[13px] font-medium cursor-pointer"
                  >
                    + {blueprint.terminology.workOrder} Ekle
                  </button>
                </div>
              </form>

              {/* Quick Search Bar for Kanban Work Orders */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative w-full sm:max-w-md">
                  <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={workOrderSearch}
                    onChange={(e) => setWorkOrderSearch(e.target.value)}
                    placeholder="İş no, müşteri, başlık, plaka veya özel alanlarda hızlı ara..."
                    className="w-full rounded-lg border hairline bg-white pl-9 pr-3 py-2 text-[12.5px] focus:outline-none focus:border-[#0F3D2E]"
                  />
                </div>
                {workOrderSearch.trim() && (
                  <div className="text-[12px] text-[#57534E]">
                    <strong>{filteredWorkOrders.length}</strong> / {workOrders.length} kayıt gösteriliyor
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {blueprint.workflowStages.map((stage) => {
                  const stageOrders = filteredWorkOrders.filter(
                    (w) => w.stageKey === stage.key
                  );
                  const isDropTarget = dragOverStageKey === stage.key;
                  return (
                    <div
                      key={stage.key}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = "move";
                        if (dragOverStageKey !== stage.key) {
                          setDragOverStageKey(stage.key);
                        }
                      }}
                      onDragLeave={() => {
                        if (dragOverStageKey === stage.key) {
                          setDragOverStageKey(null);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const woId =
                          e.dataTransfer.getData("text/plain") ||
                          draggingWorkOrderId;
                        setDragOverStageKey(null);
                        setDraggingWorkOrderId(null);
                        if (!woId) return;
                        const current = workOrders.find((w) => w.id === woId);
                        if (current && current.stageKey !== stage.key) {
                          handleStageChange(woId, stage.key);
                        }
                      }}
                      className={`rounded-xl border p-3 space-y-2.5 transition ${
                        isDropTarget
                          ? "border-[#0F3D2E] bg-[#0F3D2E]/[0.06] ring-1 ring-[#0F3D2E]/30"
                          : "hairline bg-white/80"
                      }`}
                    >
                      <div className="flex items-center justify-between pb-2 border-b hairline">
                        <span className="text-[12px] font-semibold text-[#141413]">
                          {stage.label}
                        </span>
                        <span className="text-[11px] tabular text-[#78716C]">
                          {stageOrders.length}
                        </span>
                      </div>
                      <div className="space-y-2 min-h-[60px]">
                        {stageOrders.map((wo) => {
                          const linkedRec = wo.linkedRecordId
                            ? customRecordById.get(wo.linkedRecordId)
                            : null;
                          const isDragging = draggingWorkOrderId === wo.id;
                          return (
                          <div
                            key={wo.id}
                            draggable
                            onDragStart={(e) => {
                              setDraggingWorkOrderId(wo.id);
                              e.dataTransfer.effectAllowed = "move";
                              e.dataTransfer.setData("text/plain", wo.id);
                            }}
                            onDragEnd={() => {
                              setDraggingWorkOrderId(null);
                              setDragOverStageKey(null);
                            }}
                            className={`p-3 rounded-lg bg-white border hairline space-y-2 cursor-grab active:cursor-grabbing transition ${
                              isDragging ? "opacity-45 ring-1 ring-[#0F3D2E]" : ""
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px] text-[#78716C]">
                              <span className="font-mono-code">
                                {wo.orderNo}
                              </span>
                              <span className="font-semibold text-[#141413] tabular">
                                ₺{wo.totalAmount.toLocaleString("tr-TR")}
                              </span>
                            </div>
                            <div className="text-[12px] font-semibold text-[#141413]">
                              {wo.title}
                            </div>
                            <div className="text-[11px] text-[#57534E]">
                              {wo.customer.name}
                            </div>
                            {linkedRec && (
                              <button
                                type="button"
                                onClick={() => openRecordHistory(linkedRec)}
                                className="inline-flex items-center px-2 py-0.5 rounded bg-[#0F3D2E]/10 hover:bg-[#0F3D2E]/20 text-[#0F3D2E] text-[10px] font-medium cursor-pointer"
                              >
                                Bağlı Kayıt: {linkedRec.title}
                              </button>
                            )}
                            {/* Sector-Specific Custom Field Badges directly on card */}
                            {blueprint.customFields.work_orders.some(
                              (f) =>
                                wo.customData[f.key] !== undefined &&
                                wo.customData[f.key] !== ""
                            ) && (
                              <div className="flex flex-wrap gap-1 pt-0.5">
                                {blueprint.customFields.work_orders
                                  .filter(
                                    (f) =>
                                      wo.customData[f.key] !== undefined &&
                                      wo.customData[f.key] !== ""
                                  )
                                  .slice(0, 3)
                                  .map((f) => (
                                    <span
                                      key={f.key}
                                      className="text-[10px] px-1.5 py-0.5 rounded bg-[#FAF9F6] border hairline text-[#292524] max-w-full truncate"
                                    >
                                      <span className="text-[#78716C]">{f.label}:</span>{" "}
                                      {typeof wo.customData[f.key] === "boolean"
                                        ? wo.customData[f.key]
                                          ? "Evet"
                                          : "Hayır"
                                        : String(wo.customData[f.key])}
                                    </span>
                                  ))}
                              </div>
                            )}
                            <div className="flex flex-wrap gap-1.5 text-[10px]">
                              {Math.max(0, wo.totalAmount - wo.paidAmount) > 0 && (
                                <span className="px-1.5 py-0.5 rounded bg-[#C2592B]/10 text-[#C2592B] font-semibold tabular">
                                  Kalan: ₺
                                  {Math.max(
                                    0,
                                    wo.totalAmount - wo.paidAmount
                                  ).toLocaleString("tr-TR")}
                                </span>
                              )}
                              {wo.dueDate && (
                                <span
                                  className={`px-1.5 py-0.5 rounded tabular ${
                                    !terminalStageKeys.has(wo.stageKey) &&
                                    new Date(wo.dueDate).getTime() < nowMs
                                      ? "bg-[#C2592B] text-white font-semibold"
                                      : "bg-[#FAF9F6] border hairline text-[#57534E]"
                                  }`}
                                >
                                  {new Date(wo.dueDate).toLocaleDateString("tr-TR")}
                                </span>
                              )}
                              {wo.deliveryApprovedAt && (
                                <span className="px-1.5 py-0.5 rounded bg-[#0F3D2E]/10 text-[#0F3D2E] font-semibold">
                                  ✓ Onaylı
                                </span>
                              )}
                            </div>
                            <select
                              value={wo.stageKey}
                              onChange={(e) =>
                                handleStageChange(wo.id, e.target.value)
                              }
                              className="w-full text-[11px] rounded border hairline bg-[#FAF9F6] px-2 py-1"
                            >
                              {blueprint.workflowStages.map((opt) => (
                                <option key={opt.key} value={opt.key}>
                                  → {opt.label}
                                </option>
                              ))}
                            </select>
                            <div className="flex items-center justify-between pt-1.5 border-t border-[#F0EDE6] text-[11px]">
                              <button
                                type="button"
                                onClick={() => setSelectedWorkOrderId(wo.id)}
                                className="text-[#141413] font-semibold hover:underline cursor-pointer"
                              >
                                Detay / Kâr
                              </button>
                              <button
                                type="button"
                                onClick={() => handleShareTrackingLink(wo.id)}
                                className="text-[#0F3D2E] font-medium hover:underline cursor-pointer"
                              >
                                WhatsApp
                              </button>
                              <Link
                                href={`/app/print/work-order/${wo.id}`}
                                target="_blank"
                                className="text-[#57534E] hover:text-[#141413] font-medium"
                              >
                                PDF
                              </Link>
                            </div>
                          </div>
                          );
                        })}
                        {stageOrders.length === 0 && (
                          <div className="text-[11px] text-[#A8A29E] py-4 text-center">
                            Kayıt yok
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CUSTOMERS VIEW */}
          {activeNav === "customers" && (
            <div className="space-y-4">
              <form
                onSubmit={handleCreateCustomer}
                className="rounded-xl border hairline bg-white p-5 flex flex-col sm:flex-row gap-3"
              >
                <input
                  required
                  type="text"
                  placeholder={`${blueprint.terminology.customer} adı`}
                  value={newCustomer.name}
                  onChange={(e) =>
                    setNewCustomer({ ...newCustomer, name: e.target.value })
                  }
                  className="flex-1 rounded-md border hairline px-3 py-2 text-[13px]"
                />
                <input
                  type="text"
                  placeholder="Telefon"
                  value={newCustomer.phone}
                  onChange={(e) =>
                    setNewCustomer({ ...newCustomer, phone: e.target.value })
                  }
                  className="sm:w-48 rounded-md border hairline px-3 py-2 text-[13px]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[13px] font-medium cursor-pointer"
                >
                  Ekle
                </button>
              </form>

              <div className="rounded-xl border hairline bg-white divide-y divide-[#E5E2DC]">
                {customers.map((c) => {
                  const custBalance = workOrders
                    .filter((w) => w.customer.id === c.id)
                    .reduce(
                      (sum, w) => sum + Math.max(0, w.totalAmount - w.paidAmount),
                      0
                    );
                  return (
                    <div
                      key={c.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-3 text-[13px] hover:bg-[#FAF9F6]"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setHistoryTarget({ type: "customer", customer: c })
                          }
                          className="font-medium text-[#141413] hover:text-[#0F3D2E] hover:underline cursor-pointer"
                        >
                          {c.name}
                        </button>
                        <span className="ml-3 text-[12px] text-[#78716C] tabular">
                          {c.phone || "—"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-[12px] font-semibold tabular ${
                            custBalance > 0 ? "text-[#C2592B]" : "text-[#0F3D2E]"
                          }`}
                        >
                          {custBalance > 0
                            ? `Kalan: ₺${custBalance.toLocaleString("tr-TR")}`
                            : "Bakiye ₺0"}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setHistoryTarget({ type: "customer", customer: c })
                          }
                          className="px-2.5 py-1 rounded border hairline text-[11.5px] font-medium text-[#0F3D2E] hover:bg-white cursor-pointer"
                        >
                          360° Geçmiş
                        </button>
                      </div>
                    </div>
                  );
                })}
                {customers.length === 0 && (
                  <div className="p-6 text-center text-[13px] text-[#78716C]">
                    Henüz kayıt bulunmuyor.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* QUOTES VIEW */}
          {activeNav === "quotes" && (
            <QuotesTab
              customerLabel={blueprint.terminology.customer}
              quoteLabel={blueprint.terminology.quote}
              workOrderLabel={blueprint.terminology.workOrder}
              customers={customers}
              catalog={catalog}
              quotes={quotes}
              onQuoteCreated={(q) => setQuotes([q, ...quotes])}
              onQuoteConverted={(quoteId, wo) => {
                setQuotes((prev) =>
                  prev.map((q) =>
                    q.id === quoteId
                      ? {
                          ...q,
                          status: "APPROVED",
                          workOrder: { id: wo.id, orderNo: wo.orderNo },
                        }
                      : q
                  )
                );
                setWorkOrders([wo, ...workOrders]);
              }}
              onShareModal={setShareModal}
              onNotify={notify}
            />
          )}

          {/* INVENTORY / BOM VIEW */}
          {activeNav === "inventory" && (
            <InventoryTab
              catalogLabel={blueprint.terminology.catalogItem}
              catalog={catalog}
              onCatalogCreated={(item) => setCatalog([item, ...catalog])}
              onStockUpdated={(itemId, nextQty) =>
                setCatalog((prev) =>
                  prev.map((i) =>
                    i.id === itemId ? { ...i, stockQty: nextQty } : i
                  )
                )
              }
              onRecipeAdded={(parentId, recipe) =>
                setCatalog((prev) =>
                  prev.map((i) => {
                    if (i.id !== parentId) return i;
                    const existing = (i.recipes ?? []).filter(
                      (r) => r.componentItem.id !== recipe.componentItem.id
                    );
                    return { ...i, recipes: [...existing, recipe] };
                  })
                )
              }
              onNotify={notify}
            />
          )}

          {/* FINANCE VIEW */}
          {activeNav === "finance" && (
            <div className="space-y-4">
              <form
                onSubmit={handleCreateFinance}
                className="rounded-xl border hairline bg-white p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <select
                  value={newFinance.type}
                  onChange={(e) =>
                    setNewFinance({ ...newFinance, type: e.target.value })
                  }
                  className="rounded-md border hairline bg-white px-3 py-2 text-[13px]"
                >
                  <option value="COLLECTION">Tahsilat (+)</option>
                  <option value="PAYMENT">Ödeme (-)</option>
                  <option value="EXPENSE">Gider (-)</option>
                </select>
                <select
                  value={newFinance.method}
                  onChange={(e) =>
                    setNewFinance({ ...newFinance, method: e.target.value })
                  }
                  className="rounded-md border hairline bg-white px-3 py-2 text-[13px]"
                >
                  <option value="CASH">Nakit</option>
                  <option value="BANK">Havale / EFT</option>
                  <option value="CARD">Kredi Kartı</option>
                  <option value="CHECK">Çek</option>
                </select>
                <input
                  required
                  type="number"
                  min={1}
                  step="0.01"
                  placeholder="Tutar (₺)"
                  value={newFinance.amount || ""}
                  onChange={(e) =>
                    setNewFinance({
                      ...newFinance,
                      amount: Number(e.target.value),
                    })
                  }
                  className="rounded-md border hairline px-3 py-2 text-[13px]"
                />
                <input
                  type="text"
                  placeholder="Açıklama"
                  value={newFinance.description}
                  onChange={(e) =>
                    setNewFinance({
                      ...newFinance,
                      description: e.target.value,
                    })
                  }
                  className="rounded-md border hairline px-3 py-2 text-[13px]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[13px] font-medium cursor-pointer"
                >
                  Kaydet
                </button>
              </form>

              <div className="rounded-xl border hairline bg-white divide-y divide-[#E5E2DC]">
                {finance.map((f) => (
                  <div
                    key={f.id}
                    className="px-5 py-3.5 flex items-center justify-between text-[13px]"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-[#141413]">
                        {f.description || FINANCE_TYPE_LABELS[f.type] || f.type}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-[#FAF9F6] border hairline text-[#57534E]">
                        {FINANCE_TYPE_LABELS[f.type] ?? f.type} ·{" "}
                        {PAYMENT_METHOD_LABELS[f.method] ?? f.method}
                      </span>
                      <span className="text-[11px] text-[#78716C] tabular">
                        {new Date(f.entryDate).toLocaleDateString("tr-TR")}
                      </span>
                    </div>
                    <span
                      className={`font-semibold tabular ${
                        f.type === "COLLECTION"
                          ? "text-[#0F3D2E]"
                          : "text-[#C2592B]"
                      }`}
                    >
                      {f.type === "COLLECTION" ? "+" : "-"}₺
                      {f.amount.toLocaleString("tr-TR")}
                    </span>
                  </div>
                ))}
                {finance.length === 0 && (
                  <div className="p-6 text-center text-[13px] text-[#78716C]">
                    Henüz tahsilat veya gider kaydı yok.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTOR CUSTOM ENTITY VIEW */}
          {activeCustomEntity && (
            <CustomEntityTab
              entity={activeCustomEntity}
              records={customRecords}
              linkedWorkOrderCounts={linkedWorkOrderCounts}
              onRecordCreated={(rec) =>
                setCustomRecords([rec, ...customRecords])
              }
              onRecordDeleted={(id) =>
                setCustomRecords((prev) => prev.filter((r) => r.id !== id))
              }
              onOpenHistory={openRecordHistory}
              onNotify={notify}
            />
          )}

          {/* CALENDAR VIEW */}
          {activeNav === "calendar" && (
            <CalendarTab
              blueprint={blueprint}
              workOrders={workOrders}
              onSelectWorkOrder={(id) => setSelectedWorkOrderId(id)}
            />
          )}

          {/* SUPPLIERS VIEW */}
          {activeNav === "suppliers" && (
            <SuppliersTab
              customers={customers}
              finance={finance}
              onSupplierCreated={(s) => setCustomers([s, ...customers])}
              onPaymentCreated={(entry) => setFinance([entry, ...finance])}
              onNotify={notify}
            />
          )}

          {/* ANALYTICS & CHARTS VIEW */}
          {activeNav === "analytics" && (
            <AnalyticsTab
              blueprint={blueprint}
              workOrders={workOrders}
              catalog={catalog}
              finance={finance}
            />
          )}

          {/* BACKUP & EXPORT VIEW */}
          {activeNav === "backup" && canManageTeam && (
            <BackupTab
              tenantName={tenantName}
              customers={customers}
              catalog={catalog}
              workOrders={workOrders}
              finance={finance}
              onNotify={notify}
            />
          )}

          {/* REMINDERS VIEW */}
          {activeNav === "reminders" && (
            <RemindersTab
              tenantName={tenantName}
              workOrders={workOrders}
              onMarkSent={(id) =>
                setWorkOrders((prev) =>
                  prev.map((w) =>
                    w.id === id ? { ...w, reminderSent: true } : w
                  )
                )
              }
              onNotify={notify}
            />
          )}

          {/* TEAM & ROLES VIEW */}
          {activeNav === "team" && canManageTeam && (
            <TeamTab
              members={members}
              onMemberAdded={(m) => setMembers([...members, m])}
              onNotify={notify}
            />
          )}

          {/* BUSINESS PROFILE & BILLING VIEW */}
          {activeNav === "settings" && canManageTeam && (
            <SettingsBillingTab
              initialProfile={profile}
              onProfileUpdated={(updated) => {
                setProfile(updated);
                notify("İşletme profili güncellendi.");
              }}
            />
          )}
        </main>
      </div>

      {historyTarget && (
        <History360Modal
          target={historyTarget}
          workOrders={workOrders}
          quotes={quotes}
          stageLabels={stageLabels}
          workOrderLabel={blueprint.terminology.workOrder}
          onClose={() => setHistoryTarget(null)}
          onSelectWorkOrder={(id) => setSelectedWorkOrderId(id)}
          onCreateWorkOrderForTarget={handlePrefillNewWorkOrder}
        />
      )}

      {selectedWorkOrder && (
        <WorkOrderDetailModal
          workOrder={selectedWorkOrder}
          tenantName={tenantName}
          onClose={() => setSelectedWorkOrderId(null)}
          onCollectionAdded={(woId, amount) => {
            setWorkOrders((prev) =>
              prev.map((w) =>
                w.id === woId ? { ...w, paidAmount: w.paidAmount + amount } : w
              )
            );
          }}
          onCostItemAdded={(woId, item) => {
            setWorkOrders((prev) =>
              prev.map((w) =>
                w.id === woId ? { ...w, items: [...w.items, item] } : w
              )
            );
          }}
          onPhotoAdded={(woId, photo) => {
            setWorkOrders((prev) =>
              prev.map((w) =>
                w.id === woId ? { ...w, photos: [photo, ...w.photos] } : w
              )
            );
          }}
          onReminderUpdated={(woId, rDate, rNote, rSent) => {
            setWorkOrders((prev) =>
              prev.map((w) =>
                w.id === woId
                  ? {
                      ...w,
                      reminderDate: rDate,
                      reminderNote: rNote,
                      reminderSent: rSent,
                    }
                  : w
              )
            );
          }}
          onWorkOrderUpdated={(woId, patch) => {
            setWorkOrders((prev) =>
              prev.map((w) =>
                w.id === woId
                  ? {
                      ...w,
                      title: patch.title,
                      totalAmount: patch.totalAmount,
                      dueDate: patch.dueDate,
                    }
                  : w
              )
            );
          }}
          onWorkOrderDeleted={(woId) => {
            setWorkOrders((prev) => prev.filter((w) => w.id !== woId));
            setSelectedWorkOrderId(null);
          }}
          onNotify={notify}
        />
      )}

      {shareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/45 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-xl bg-white border hairline p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[14px] font-semibold text-[#141413]">
                Müşteri Canlı Takip / Onay Linki
              </h4>
              <button
                type="button"
                onClick={() => setShareModal(null)}
                className="text-[#78716C] hover:text-[#141413] text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-3.5 rounded-lg bg-[#FAF9F6] border hairline text-[12px] leading-relaxed text-[#292524] whitespace-pre-line">
              {shareModal.message}
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(shareModal.trackingUrl);
                  notify("Takip linki kopyalandı.");
                }}
                className="px-3.5 py-2 rounded-md border hairline text-[12px] font-medium text-[#57534E] cursor-pointer"
              >
                Linki Kopyala
              </button>
              <a
                href={shareModal.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[12px] font-medium"
              >
                WhatsApp ile Gönder
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation Bar (PWA Thumb-Friendly) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t hairline grid grid-cols-5 h-16 px-1">
        <button
          type="button"
          onClick={() => {
            setActiveNav("dashboard");
            setMobileMenuOpen(false);
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium cursor-pointer ${
            activeNav === "dashboard" || activeNav === "work_orders"
              ? "text-[#0F3D2E] font-semibold"
              : "text-[#78716C]"
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Panel</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveNav("calendar");
            setMobileMenuOpen(false);
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium cursor-pointer ${
            activeNav === "calendar"
              ? "text-[#0F3D2E] font-semibold"
              : "text-[#78716C]"
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          <span>Takvim</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveNav("analytics");
            setMobileMenuOpen(false);
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium cursor-pointer ${
            activeNav === "analytics"
              ? "text-[#0F3D2E] font-semibold"
              : "text-[#78716C]"
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Analiz</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveNav("finance");
            setMobileMenuOpen(false);
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium cursor-pointer ${
            activeNav === "finance"
              ? "text-[#0F3D2E] font-semibold"
              : "text-[#78716C]"
          }`}
        >
          <Wallet className="w-4 h-4" />
          <span>Finans</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium text-[#57534E] cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span>Menü</span>
        </button>
      </nav>

      {/* Mobile Full Menu Sheet */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex items-end bg-[#141413]/45 backdrop-blur-[2px]">
          <div className="w-full rounded-t-2xl bg-white border-t hairline p-5 space-y-4 max-h-[82vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b hairline">
              <span className="text-[14px] font-semibold text-[#141413]">
                {tenantName} · Tüm Menüler
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-[#78716C]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[13px]">
              {blueprint.navigation.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.key);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-2.5 rounded-lg border text-left font-medium ${
                    activeNav === item.key
                      ? "bg-[#0F3D2E] text-[#FAF9F6] border-[#0F3D2E]"
                      : "hairline bg-[#FAF9F6] text-[#141413]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {customEntities.map((ent) => {
                const navKey = `entity:${ent.key}`;
                return (
                  <button
                    key={ent.key}
                    type="button"
                    onClick={() => {
                      setActiveNav(navKey);
                      setMobileMenuOpen(false);
                    }}
                    className={`px-3 py-2.5 rounded-lg border text-left font-medium ${
                      activeNav === navKey
                        ? "bg-[#0F3D2E] text-[#FAF9F6] border-[#0F3D2E]"
                        : "border-[#C2592B]/30 bg-[#FAF9F6] text-[#141413]"
                    }`}
                  >
                    {ent.label}
                  </button>
                );
              })}
              {[
                { key: "calendar", label: "Takvim" },
                ...(hasInventoryModule
                  ? [{ key: "suppliers", label: "Tedarikçiler" }]
                  : []),
                { key: "analytics", label: "Analiz & Rapor" },
                { key: "reminders", label: "Bakım & Hatırlatma" },
                ...(canManageTeam
                  ? [
                      { key: "backup", label: "Yedekleme" },
                      { key: "team", label: "Ekip & Yetkiler" },
                      { key: "settings", label: "Ayarlar & Paket" },
                    ]
                  : []),
              ].map((extra) => (
                <button
                  key={extra.key}
                  type="button"
                  onClick={() => {
                    setActiveNav(extra.key);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-2.5 rounded-lg border text-left font-medium ${
                    activeNav === extra.key
                      ? "bg-[#0F3D2E] text-[#FAF9F6] border-[#0F3D2E]"
                      : "hairline bg-[#FAF9F6] text-[#141413]"
                  }`}
                >
                  {extra.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {stageNotifyPrompt && (
        <div className="fixed bottom-20 lg:bottom-5 right-4 sm:right-5 z-50 max-w-sm rounded-xl bg-[#141413] text-[#FAF9F6] p-4 shadow-2xl border border-white/10 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="text-[12px] leading-snug">
              <span className="font-mono text-[#A8A29E] mr-1.5">
                {stageNotifyPrompt.orderNo}
              </span>
              <strong>{stageNotifyPrompt.customerName}</strong> —{" "}
              <span className="text-[#86EFAC] font-medium">
                {stageNotifyPrompt.stageLabel}
              </span>{" "}
              aşamasına alındı.
            </div>
            <button
              type="button"
              onClick={() => setStageNotifyPrompt(null)}
              className="text-[#A8A29E] hover:text-white text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setStageNotifyPrompt(null)}
              className="px-2.5 py-1 rounded text-[11px] text-[#A8A29E] hover:text-white cursor-pointer"
            >
              Kapat
            </button>
            <button
              type="button"
              onClick={() => {
                const id = stageNotifyPrompt.workOrderId;
                setStageNotifyPrompt(null);
                handleShareTrackingLink(id);
              }}
              className="px-3 py-1.5 rounded-md bg-[#0F3D2E] hover:bg-[#14533E] text-[#FAF9F6] text-[11.5px] font-medium cursor-pointer"
            >
              Müşteriye WhatsApp&apos;tan Haber Ver →
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md bg-[#141413] text-[#FAF9F6] text-[12px] font-medium shadow-lg">
          {feedback}
        </div>
      )}
    </div>
  );
}
