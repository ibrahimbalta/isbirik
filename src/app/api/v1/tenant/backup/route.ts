import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { withTenantContext } from "@/core/db/tenant-context";
import { writeAuditLog } from "@/core/auth/audit";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";

export async function GET() {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "audit:read");

    const backup = await withTenantContext(session.tenantId, async (tx) => {
      const [
        configVersions,
        customers,
        catalogItems,
        recipeItems,
        quotes,
        workOrders,
        financialEntries,
      ] = await Promise.all([
        tx.tenantConfigVersion.findMany({
          where: { tenantId: session.tenantId },
          orderBy: { version: "desc" },
        }),
        tx.customer.findMany({
          where: { tenantId: session.tenantId },
          orderBy: { createdAt: "desc" },
        }),
        tx.catalogItem.findMany({
          where: { tenantId: session.tenantId },
          orderBy: { createdAt: "desc" },
        }),
        tx.recipeItem.findMany({ where: { tenantId: session.tenantId } }),
        tx.quote.findMany({
          where: { tenantId: session.tenantId },
          include: { lines: true },
          orderBy: { createdAt: "desc" },
        }),
        tx.workOrder.findMany({
          where: { tenantId: session.tenantId },
          include: {
            items: true,
            photos: { select: { id: true, label: true, createdAt: true } },
          },
          orderBy: { createdAt: "desc" },
        }),
        tx.financialEntry.findMany({
          where: { tenantId: session.tenantId },
          orderBy: { entryDate: "desc" },
        }),
      ]);

      await writeAuditLog(tx, {
        tenantId: session.tenantId,
        actorUserId: session.userId,
        action: "TENANT_BACKUP_EXPORTED",
        entityType: "Tenant",
        entityId: session.tenantId,
        afterJson: {
          customersCount: customers.length,
          workOrdersCount: workOrders.length,
          financialEntriesCount: financialEntries.length,
        },
      });

      return {
        exportedAt: new Date().toISOString(),
        schemaVersion: "1.5",
        tenant: {
          id: session.tenantId,
          name: session.tenantName,
          slug: session.tenantSlug,
        },
        counts: {
          customers: customers.length,
          catalogItems: catalogItems.length,
          quotes: quotes.length,
          workOrders: workOrders.length,
          financialEntries: financialEntries.length,
        },
        data: {
          configVersions,
          customers,
          catalogItems,
          recipeItems,
          quotes,
          workOrders,
          financialEntries,
        },
      };
    });

    const dateStamp = new Date().toISOString().slice(0, 10);
    const safeSlug = session.tenantSlug.replace(/[^a-zA-Z0-9_-]/g, "") || "isletme";
    const filename = `isbirik-yedek-${safeSlug}-${dateStamp}.json`;

    return new NextResponse(JSON.stringify(backup, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store, private",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return handleApiError(error, "tenant/backup/GET");
  }
}
