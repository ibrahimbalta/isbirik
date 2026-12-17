import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { addWorkOrderPhoto } from "@/modules/work-orders/work-order.service";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:update_stage");

    const { id } = await context.params;
    const body = await request.json();
    const photo = await addWorkOrderPhoto(
      session.tenantId,
      session.userId,
      id,
      body
    );
    return NextResponse.json({ photo }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "work-orders/photos/POST");
  }
}
