import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { withTenantContext } from "@/core/db/tenant-context";
import { writeAuditLog } from "@/core/auth/audit";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";

export async function DELETE() {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:write");

    const deleted = await withTenantContext(session.tenantId, async (tx) => {
      const woRes = await tx.workOrder.deleteMany({
        where: { tenantId: session.tenantId, isDemo: true },
      });
      const custRes = await tx.customer.deleteMany({
        where: { tenantId: session.tenantId, isDemo: true },
      });

      await writeAuditLog(tx, {
        tenantId: session.tenantId,
        actorUserId: session.userId,
        action: "DEMO_DATA_CLEARED",
        entityType: "Tenant",
        entityId: session.tenantId,
        afterJson: {
          workOrdersDeleted: woRes.count,
          customersDeleted: custRes.count,
        },
      });

      return {
        workOrdersDeleted: woRes.count,
        customersDeleted: custRes.count,
      };
    });

    return NextResponse.json(deleted);
  } catch (error) {
    return handleApiError(error, "tenant/demo-data/DELETE");
  }
}
