import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import {
  deleteWorkOrder,
  updateWorkOrderDetails,
} from "@/modules/work-orders/work-order.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:write");

    const { id } = await context.params;
    const body = await request.json();
    const workOrder = await updateWorkOrderDetails(
      session.tenantId,
      session.userId,
      id,
      body
    );
    return NextResponse.json({ workOrder });
  } catch (error) {
    return handleApiError(error, "work-orders/PATCH");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:write");

    const { id } = await context.params;
    const result = await deleteWorkOrder(session.tenantId, session.userId, id);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error, "work-orders/DELETE");
  }
}
