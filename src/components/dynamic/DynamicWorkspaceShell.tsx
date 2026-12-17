"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { WorkspaceBlueprint } from "@/core/sector-engine/blueprint.schema";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";
import { DynamicFieldInput } from "./DynamicFieldInput";

export interface WorkspaceCustomer {
  id: string;
  name: string;
  phone: string | null;
  type: string;
}

export interface WorkspaceCatalogItem {
  id: string;
  name: string;
  kind: string;
  unit: string;
  stockQty: number;
  minStockQty: number;
  unitPrice: number;
}

export interface WorkspaceWorkOrder {
  id: string;
  orderNo: string;
  title: string;
  stageKey: string;
  totalAmount: number;
  stockDeducted: boolean;
  customer: { id: string; name: string; phone: string | null };
  customData: Record<string, unknown>;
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
  userFullName: string;
  userRole: string;
  configVersion: number;
  blueprint: WorkspaceBlueprint;
  initialCustomers: WorkspaceCustomer[];
  initialCatalog: WorkspaceCatalogItem[];
  initialWorkOrders: WorkspaceWorkOrder[];
  initialFinance: WorkspaceFinancialEntry[];
}

export function DynamicWorkspaceShell({
  tenantName,
  userFullName,
  userRole,
  configVersion,
  blueprint,
  initialCustomers,
  initialCatalog,
  initialWorkOrders,
  initialFinance,
}: DynamicWorkspaceShellProps) {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState<string>(
    blueprint.navigation[0]?.key ?? "dashboard"
  );
  const [customers, setCustomers] = useState(initialCustomers);
  const [catalog, setCatalog] = useState(initialCatalog);
  const [workOrders, setWorkOrders] = useState(initialWorkOrders);
  const [finance, setFinance] = useState(initialFinance);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [shareModal, setShareModal] = useState<{
    trackingUrl: string;
    whatsappUrl: string;
    message: string;
  } | null>(null);

  // Quick create states
  const [newCustomer, setNewCustomer] = useState({ name: "", phone: "" });
  const [newCatalog, setNewCatalog] = useState({
    name: "",
    unit: "adet",
    stockQty: 0,
    minStockQty: 5,
    unitPrice: 0,
  });
  const [newWorkOrder, setNewWorkOrder] = useState<{
    customerId: string;
    title: string;
    totalAmount: number;
    customData: Record<string, unknown>;
  }>({
    customerId: initialCustomers[0]?.id ?? "",
    title: "",
    totalAmount: 0,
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

  async function handleCreateCatalog(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/catalog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCatalog),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data?.error?.message ?? "Stok kalemi eklenemedi.");
      return;
    }
    const created = {
      ...data.item,
      stockQty: Number(data.item.stockQty),
      minStockQty: Number(data.item.minStockQty),
      unitPrice: Number(data.item.unitPrice),
    };
    setCatalog([created, ...catalog]);
    setNewCatalog({ name: "", unit: "adet", stockQty: 0, minStockQty: 5, unitPrice: 0 });
    notify(`${blueprint.terminology.catalogItem} eklendi.`);
  }

  async function handleCreateWorkOrder(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/work-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newWorkOrder),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data?.error?.message ?? "İş emri oluşturulamadı.");
      return;
    }
    const created: WorkspaceWorkOrder = {
      ...data.workOrder,
      totalAmount: Number(data.workOrder.totalAmount),
      customData: (data.workOrder.customData ?? {}) as Record<string, unknown>,
    };
    setWorkOrders([created, ...workOrders]);
    setNewWorkOrder((prev) => ({ ...prev, title: "", totalAmount: 0, customData: {} }));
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
    notify("Aşama güncellendi.");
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
    setNewFinance({ type: "COLLECTION", method: "CASH", amount: 0, description: "" });
    notify("Finans kaydı işlendi.");
  }

  // Compute dynamic KPI values from live tenant data
  function computeWidgetValue(widget: WorkspaceBlueprint["dashboardWidgets"][number]) {
    if (widget.key === "stage_count") {
      const stageKey = String(widget.config.stageKey ?? "");
      return `${workOrders.filter((w) => w.stageKey === stageKey).length}`;
    }
    if (widget.key === "low_stock_count") {
      return `${catalog.filter((c) => c.stockQty <= c.minStockQty).length}`;
    }
    if (widget.key === "monthly_collections") {
      const sum = finance
        .filter((f) => f.type === "COLLECTION")
        .reduce((acc, f) => acc + f.amount, 0);
      return `₺${sum.toLocaleString("tr-TR")}`;
    }
    return `${workOrders.length}`;
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413] flex flex-col">
      {/* Topbar */}
      <header className="sticky top-0 z-30 border-b hairline bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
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
            <Link
              href="/onboarding"
              className="px-2.5 py-1.5 rounded-md border hairline hover:bg-[#FAF9F6] text-[#57534E]"
            >
              Paneli Özelleştir
            </Link>
            <span className="hidden sm:inline text-[#78716C]">
              {userFullName} ({userRole})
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
        {/* Dynamic Sidebar */}
        <aside className="lg:col-span-3 xl:col-span-2 border-b lg:border-b-0 lg:border-r hairline bg-[#FCFBFA] p-4">
          <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A8A29E] px-2.5 mb-2">
            Sektör Menüsü
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto text-[13px]">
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
        </aside>

        {/* Workspace Content */}
        <main className="lg:col-span-9 xl:col-span-10 p-5 sm:p-7 space-y-6">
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
              {/* New Dynamic Work Order Form */}
              <form
                onSubmit={handleCreateWorkOrder}
                className="rounded-xl border hairline bg-white p-5 space-y-4"
              >
                <div className="text-[14px] font-semibold text-[#141413]">
                  Yeni {blueprint.terminology.workOrder}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[12px] font-medium text-[#57534E] mb-1">
                      {blueprint.terminology.customer} *
                    </label>
                    <select
                      required
                      value={newWorkOrder.customerId}
                      onChange={(e) =>
                        setNewWorkOrder({ ...newWorkOrder, customerId: e.target.value })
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
                        setNewWorkOrder({ ...newWorkOrder, title: e.target.value })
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
                </div>

                {/* Sector-Specific Dynamic Fields */}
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

              {/* Dynamic Kanban Stages */}
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {blueprint.workflowStages.map((stage) => {
                  const stageOrders = workOrders.filter(
                    (w) => w.stageKey === stage.key
                  );
                  return (
                    <div
                      key={stage.key}
                      className="rounded-xl border hairline bg-white/80 p-3 space-y-2.5"
                    >
                      <div className="flex items-center justify-between pb-2 border-b hairline">
                        <span className="text-[12px] font-semibold text-[#141413]">
                          {stage.label}
                        </span>
                        <span className="text-[11px] tabular text-[#78716C]">
                          {stageOrders.length}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {stageOrders.map((wo) => (
                          <div
                            key={wo.id}
                            className="p-3 rounded-lg bg-white border hairline space-y-2"
                          >
                            <div className="flex items-center justify-between text-[11px] text-[#78716C]">
                              <span className="font-mono">{wo.orderNo}</span>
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
                                onClick={() => handleShareTrackingLink(wo.id)}
                                className="text-[#0F3D2E] font-medium hover:underline cursor-pointer"
                              >
                                WhatsApp Link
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
                        ))}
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
                {customers.map((c) => (
                  <div
                    key={c.id}
                    className="px-5 py-3.5 flex items-center justify-between text-[13px]"
                  >
                    <span className="font-medium">{c.name}</span>
                    <span className="text-[#78716C] tabular">
                      {c.phone || "—"}
                    </span>
                  </div>
                ))}
                {customers.length === 0 && (
                  <div className="p-6 text-center text-[13px] text-[#78716C]">
                    Henüz kayıt bulunmuyor.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* INVENTORY / CATALOG VIEW */}
          {activeNav === "inventory" && (
            <div className="space-y-4">
              <form
                onSubmit={handleCreateCatalog}
                className="rounded-xl border hairline bg-white p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  required
                  type="text"
                  placeholder={`${blueprint.terminology.catalogItem} adı`}
                  value={newCatalog.name}
                  onChange={(e) =>
                    setNewCatalog({ ...newCatalog, name: e.target.value })
                  }
                  className="sm:col-span-2 rounded-md border hairline px-3 py-2 text-[13px]"
                />
                <input
                  type="text"
                  placeholder="Birim (adet/plaka)"
                  value={newCatalog.unit}
                  onChange={(e) =>
                    setNewCatalog({ ...newCatalog, unit: e.target.value })
                  }
                  className="rounded-md border hairline px-3 py-2 text-[13px]"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Stok"
                  value={newCatalog.stockQty}
                  onChange={(e) =>
                    setNewCatalog({
                      ...newCatalog,
                      stockQty: Number(e.target.value),
                    })
                  }
                  className="rounded-md border hairline px-3 py-2 text-[13px]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[13px] font-medium cursor-pointer"
                >
                  Ekle
                </button>
              </form>

              <div className="rounded-xl border hairline bg-white divide-y divide-[#E5E2DC]">
                {catalog.map((item) => (
                  <div
                    key={item.id}
                    className="px-5 py-3.5 flex items-center justify-between text-[13px]"
                  >
                    <div>
                      <span className="font-medium">{item.name}</span>
                      <span className="ml-2 text-[11px] text-[#78716C]">
                        ({item.unit})
                      </span>
                    </div>
                    <span
                      className={`font-semibold tabular ${
                        item.stockQty <= item.minStockQty
                          ? "text-[#C2592B]"
                          : "text-[#0F3D2E]"
                      }`}
                    >
                      {item.stockQty} {item.unit}
                    </span>
                  </div>
                ))}
                {catalog.length === 0 && (
                  <div className="p-6 text-center text-[13px] text-[#78716C]">
                    Henüz stok kalemi eklenmedi.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* FINANCE VIEW */}
          {activeNav === "finance" && (
            <div className="space-y-4">
              <form
                onSubmit={handleCreateFinance}
                className="rounded-xl border hairline bg-white p-5 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <select
                  value={newFinance.type}
                  onChange={(e) =>
                    setNewFinance({ ...newFinance, type: e.target.value })
                  }
                  className="rounded-md border hairline px-3 py-2 text-[13px]"
                >
                  <option value="COLLECTION">Tahsilat (+)</option>
                  <option value="PAYMENT">Ödeme (-)</option>
                  <option value="EXPENSE">Gider (-)</option>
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
                    <div>
                      <span className="font-medium">
                        {f.description || f.type}
                      </span>
                      <span className="ml-2 text-[11px] text-[#78716C]">
                        {f.method}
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

          {/* QUOTES VIEW */}
          {activeNav === "quotes" && (
            <div className="rounded-xl border hairline bg-white p-6 text-[13px] text-[#57534E]">
              Teklif API’leri (`/api/v1/quotes` ve `/api/v1/quotes/[id]/convert`) aktif. Phase 4’te logolu PDF teklif çıktısı ve WhatsApp onay linki bu ekrana bağlanacak.
            </div>
          )}
        </main>
      </div>

      {shareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/45 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-xl bg-white border hairline p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[14px] font-semibold text-[#141413]">
                Müşteri Canlı Takip Linki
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

      {feedback && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md bg-[#141413] text-[#FAF9F6] text-[12px] font-medium shadow-lg">
          {feedback}
        </div>
      )}
    </div>
  );
}
