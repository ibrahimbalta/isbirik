import { redirect } from "next/navigation";
import Link from "next/link";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { hasPermission } from "@/core/auth/rbac";
import { isSuperAdminEmail } from "@/core/auth/super-admin";
import { prisma } from "@/core/db/prisma";
import { getActiveTenantBlueprint } from "@/core/sector-engine/config.service";
import { listCustomers } from "@/modules/customers/customer.service";
import { listCatalogItems } from "@/modules/inventory/inventory.service";
import { listQuotes } from "@/modules/quotes/quote.service";
import { listWorkOrders } from "@/modules/work-orders/work-order.service";
import { listFinancialEntries } from "@/modules/finance/finance.service";
import { listTenantMembers } from "@/modules/members/member.service";
import { listCustomRecords } from "@/modules/custom-entities/custom-record.service";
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

  const canManageTeam = hasPermission(session.role, "members:manage");
  const isSuperAdmin = isSuperAdminEmail(session.email);

  const [
    tenantRecord,
    customers,
    catalog,
    quotes,
    workOrders,
    finance,
    members,
    customRecords,
  ] = await Promise.all([
    prisma.tenant.findUnique({
      where: { id: session.tenantId },
      select: {
        name: true,
        phone: true,
        address: true,
        iban: true,
        logoUrl: true,
        planCode: true,
        trialEndsAt: true,
      },
    }),
    listCustomers(session.tenantId),
    listCatalogItems(session.tenantId),
    listQuotes(session.tenantId),
    listWorkOrders(session.tenantId),
    listFinancialEntries(session.tenantId),
    canManageTeam ? listTenantMembers(session.tenantId) : Promise.resolve([]),
    listCustomRecords(session.tenantId),
  ]);

  return (
    <DynamicWorkspaceShell
      tenantName={tenantRecord?.name ?? session.tenantName}
      tenantProfile={{
        name: tenantRecord?.name ?? session.tenantName,
        phone: tenantRecord?.phone ?? null,
        address: tenantRecord?.address ?? null,
        iban: tenantRecord?.iban ?? null,
        logoUrl: tenantRecord?.logoUrl ?? null,
        planCode: tenantRecord?.planCode ?? "trial",
        trialEndsAt: tenantRecord?.trialEndsAt
          ? tenantRecord.trialEndsAt.toISOString()
          : null,
      }}
      userFullName={session.fullName}
      userRole={session.role}
      canManageTeam={canManageTeam}
      isSuperAdmin={isSuperAdmin}
      configVersion={activeConfig.version}
      blueprint={activeConfig.blueprint}
      initialCustomers={customers.map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        type: c.type,
        isDemo: c.isDemo,
      }))}
      initialCatalog={catalog.map((i) => ({
        id: i.id,
        name: i.name,
        kind: i.kind,
        unit: i.unit,
        stockQty: Number(i.stockQty),
        minStockQty: Number(i.minStockQty),
        unitPrice: Number(i.unitPrice),
        recipes: i.parentRecipes.map((r) => ({
          id: r.id,
          quantity: Number(r.quantity),
          componentItem: r.componentItem,
        })),
      }))}
      initialQuotes={quotes.map((q) => ({
        id: q.id,
        quoteNo: q.quoteNo,
        status: q.status,
        total: Number(q.total),
        customer: q.customer,
        lines: q.lines.map((l) => ({
          id: l.id,
          description: l.description,
          quantity: Number(l.quantity),
          unitPrice: Number(l.unitPrice),
        })),
        workOrder: q.workOrder,
      }))}
      initialWorkOrders={workOrders.map((w) => ({
        id: w.id,
        orderNo: w.orderNo,
        title: w.title,
        stageKey: w.stageKey,
        dueDate: w.dueDate ? w.dueDate.toISOString() : null,
        totalAmount: Number(w.totalAmount),
        paidAmount: w.financialEntries.reduce(
          (sum, e) => sum + Number(e.amount),
          0
        ),
        stockDeducted: w.stockDeducted,
        deliveryApprovedAt: w.deliveryApprovedAt
          ? w.deliveryApprovedAt.toISOString()
          : null,
        reminderDate: w.reminderDate ? w.reminderDate.toISOString() : null,
        reminderNote: w.reminderNote,
        reminderSent: w.reminderSent,
        isDemo: w.isDemo,
        linkedRecordId: w.linkedRecordId,
        customer: w.customer,
        customData: (w.customData ?? {}) as Record<string, unknown>,
        items: w.items.map((it) => ({
          id: it.id,
          name: it.name,
          quantity: Number(it.quantity),
          unitCost: Number(it.unitCost),
        })),
        photos: w.photos.map((p) => ({
          id: p.id,
          label: p.label,
          dataUrl: p.dataUrl,
        })),
      }))}
      initialFinance={finance.map((f) => ({
        id: f.id,
        type: f.type,
        method: f.method,
        amount: Number(f.amount),
        description: f.description,
        entryDate: f.entryDate.toISOString(),
      }))}
      initialMembers={members.map((m) => ({
        id: m.id,
        role: m.role,
        user: {
          id: m.user.id,
          fullName: m.user.fullName,
          email: m.user.email,
        },
      }))}
      initialCustomRecords={customRecords.map((r) => ({
        id: r.id,
        entityKey: r.entityKey,
        title: r.title,
        status: r.status,
        data: (r.data ?? {}) as Record<string, unknown>,
        createdAt: r.createdAt.toISOString(),
      }))}
    />
  );
}
