import React from "react";
import { redirect } from "next/navigation";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { isSuperAdminEmail } from "@/core/auth/super-admin";
import { prisma } from "@/core/db/prisma";
import {
  SuperAdminDashboard,
  type AdminTenantRow,
} from "@/components/admin/SuperAdminDashboard";

export const dynamic = "force-dynamic";

export default async function SuperAdminPage() {
  const session = await getVerifiedTenantSession();
  if (!session) {
    redirect("/giris");
  }
  if (!isSuperAdminEmail(session.email)) {
    redirect("/app");
  }

  const [tenantsRaw, totalUsers, totalWorkOrders] = await Promise.all([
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

  return (
    <SuperAdminDashboard
      tenants={tenants}
      totalUsers={totalUsers}
      totalWorkOrders={totalWorkOrders}
      sectorCounts={sectorCounts}
      adminEmail={session.email}
    />
  );
}
