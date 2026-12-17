import { redirect } from "next/navigation";
import Link from "next/link";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { getActiveTenantBlueprint } from "@/core/sector-engine/config.service";
import { listCustomers } from "@/modules/customers/customer.service";
import { listCatalogItems } from "@/modules/inventory/inventory.service";
import { listWorkOrders } from "@/modules/work-orders/work-order.service";
import { listFinancialEntries } from "@/modules/finance/finance.service";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";
import { DynamicWorkspaceShell } from "@/components/dynamic/DynamicWorkspaceShell";

export const dynamic = "force-dynamic";

export default async function TenantAppPage() {
  const session = await getVerifiedTenantSession();
  if (!session) {
    redirect("/giris");
  }

  const activeConfig = await getActiveTenantBlueprint(session.tenantId);

  if (!activeConfig) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] text-[#141413]">
        <header className="border-b hairline bg-white">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <IsbirikLogo variant="light" />
            <span className="text-[12px] text-[#78716C]">{session.tenantName}</span>
          </div>
        </header>
        <main className="max-w-3xl mx-auto px-6 py-16">
          <div className="rounded-xl border hairline bg-white p-8 space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C2592B]">
              Kurulum Bekliyor
            </div>
            <h1 className="text-[24px] font-semibold tracking-[-0.03em]">
              {session.tenantName} için sektör panelini henüz seçmedin.
            </h1>
            <p className="text-[14px] text-[#57534E]">
              30 saniyede sektörünü belirleyip menülerini, üretim aşamalarını ve
              özel formlarını otomatik oluşturalım.
            </p>
            <Link
              href="/onboarding"
              className="inline-block px-5 py-2.5 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[13px] font-medium"
            >
              Kurulum Sihirbazını Başlat
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const [customers, catalog, workOrders, finance] = await Promise.all([
    listCustomers(session.tenantId),
    listCatalogItems(session.tenantId),
    listWorkOrders(session.tenantId),
    listFinancialEntries(session.tenantId),
  ]);

  return (
    <DynamicWorkspaceShell
      tenantName={session.tenantName}
      userFullName={session.fullName}
      userRole={session.role}
      configVersion={activeConfig.version}
      blueprint={activeConfig.blueprint}
      initialCustomers={customers.map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        type: c.type,
      }))}
      initialCatalog={catalog.map((i) => ({
        id: i.id,
        name: i.name,
        kind: i.kind,
        unit: i.unit,
        stockQty: Number(i.stockQty),
        minStockQty: Number(i.minStockQty),
        unitPrice: Number(i.unitPrice),
      }))}
      initialWorkOrders={workOrders.map((w) => ({
        id: w.id,
        orderNo: w.orderNo,
        title: w.title,
        stageKey: w.stageKey,
        totalAmount: Number(w.totalAmount),
        stockDeducted: w.stockDeducted,
        customer: w.customer,
        customData: (w.customData ?? {}) as Record<string, unknown>,
      }))}
      initialFinance={finance.map((f) => ({
        id: f.id,
        type: f.type,
        method: f.method,
        amount: Number(f.amount),
        description: f.description,
        entryDate: f.entryDate.toISOString(),
      }))}
    />
  );
}
