import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { updateWorkOrderReminder } from "@/modules/work-orders/work-order.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:update_stage");

    const { id } = await context.params;
    const body = await request.json();
    const workOrder = await updateWorkOrderReminder(
      session.tenantId,
      session.userId,
      id,
      body
    );
    return NextResponse.json({ workOrder });
  } catch (error) {
    return handleApiError(error, "work-orders/reminder/PATCH");
  }
}
