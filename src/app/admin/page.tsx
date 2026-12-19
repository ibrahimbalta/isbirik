import React from "react";
import { redirect } from "next/navigation";
import { getVerifiedAdminSession } from "@/core/auth/super-admin";
import { prisma } from "@/core/db/prisma";
import { getPlatformBillingSettings } from "@/core/billing/platform-settings";
import {
  SuperAdminDashboard,
  type AdminPaymentRequestRow,
  type AdminTenantRow,
} from "@/components/admin/SuperAdminDashboard";

export const dynamic = "force-dynamic";

export default async function SuperAdminPage() {
  const adminSession = await getVerifiedAdminSession();
  if (!adminSession) {
    redirect("/admin/giris");
  }

  const [tenantsRaw, totalUsers, totalWorkOrders, paymentRequestsRaw, billingSettings] =
    await Promise.all([
      prisma.tenant.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          memberships: {
            include: { user: { select: { email: true } } },
          },
          configVersions: {
            orderBy: { version: "desc" },
            take: 1,
            select: { blueprintJson: true },
          },
          _count: {
            select: {
              workOrders: true,
              customers: true,
              memberships: true,
            },
          },
        },
      }),
      prisma.user.count(),
      prisma.workOrder.count(),
      prisma.paymentRequest.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        include: {
          tenant: { select: { id: true, name: true, slug: true } },
          requestedByUser: { select: { email: true, fullName: true } },
        },
      }),
      getPlatformBillingSettings(),
    ]);

  const sectorMap = new Map<string, number>();

  const tenants: AdminTenantRow[] = tenantsRaw.map((t) => {
    const activeCfg = t.configVersions[0];
    const bp = activeCfg?.blueprintJson as {
      displayName?: string;
      sectorKey?: string;
    } | null;
    const sectorName =
      bp?.displayName ?? bp?.sectorKey ?? "Kurulum Bekliyor";
    sectorMap.set(sectorName, (sectorMap.get(sectorName) ?? 0) + 1);

    const owner =
      t.memberships.find((m) => m.role === "OWNER") ?? t.memberships[0];

    return {
      id: t.id,
      name: t.name,
      slug: t.slug,
      planCode: t.planCode,
      status: t.status,
      trialEndsAt: t.trialEndsAt ? t.trialEndsAt.toISOString() : null,
      createdAt: t.createdAt.toISOString(),
      sectorName,
      ownerEmail: owner?.user.email ?? "—",
      memberCount: t._count.memberships,
      workOrderCount: t._count.workOrders,
      customerCount: t._count.customers,
    };
  });

  const sectorCounts = Array.from(sectorMap.entries())
    .map(([sector, count]) => ({ sector, count }))
    .sort((a, b) => b.count - a.count);

  const paymentRequests: AdminPaymentRequestRow[] = paymentRequestsRaw.map(
    (r) => ({
      id: r.id,
      tenantId: r.tenantId,
      tenantName: r.tenant.name,
      tenantSlug: r.tenant.slug,
      requesterEmail: r.requestedByUser?.email ?? "—",
      planCode: r.planCode,
      billingCycle: r.billingCycle,
      amount: Number(r.amount),
      senderName: r.senderName,
      referenceNo: r.referenceNo,
      note: r.note,
      status: r.status,
      adminNote: r.adminNote,
      reviewedAt: r.reviewedAt ? r.reviewedAt.toISOString() : null,
      createdAt: r.createdAt.toISOString(),
    })
  );

  return (
    <SuperAdminDashboard
      tenants={tenants}
      paymentRequests={paymentRequests}
      initialBillingSettings={billingSettings}
      totalUsers={totalUsers}
      totalWorkOrders={totalWorkOrders}
      sectorCounts={sectorCounts}
      adminEmail={adminSession.email}
    />
  );
}
