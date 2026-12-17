import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { addWorkOrderCostItem } from "@/modules/work-orders/work-order.service";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:write");

    const { id } = await context.params;
    const body = await request.json();
    const item = await addWorkOrderCostItem(
      session.tenantId,
      session.userId,
      id,
      body
    );
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "work-orders/items/POST");
  }
}
