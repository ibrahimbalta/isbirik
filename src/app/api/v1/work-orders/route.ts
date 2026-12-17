import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { getActiveTenantBlueprint } from "@/core/sector-engine/config.service";
import {
  createWorkOrder,
  listWorkOrders,
} from "@/modules/work-orders/work-order.service";
import { BusinessRuleError } from "@/modules/inventory/inventory.service";

export async function GET() {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:read");

    const workOrders = await listWorkOrders(session.tenantId);
    return NextResponse.json({ workOrders });
  } catch (error) {
    return handleApiError(error, "work-orders/GET");
  }
}

export async function POST(request: Request) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:write");

    const active = await getActiveTenantBlueprint(session.tenantId);
    if (!active) {
      throw new BusinessRuleError(
        "BLUEPRINT_REQUIRED",
        "Önce sektör kurulumunu tamamlamalısınız.",
        400
      );
    }

    const body = await request.json();
    const workOrder = await createWorkOrder(
      session.tenantId,
      session.userId,
      active.blueprint,
      body
    );

    return NextResponse.json({ workOrder }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "work-orders/POST");
  }
}
