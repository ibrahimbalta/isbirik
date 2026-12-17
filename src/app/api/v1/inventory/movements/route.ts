import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { recordStockMovement } from "@/modules/inventory/inventory.service";

export async function POST(request: Request) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "inventory:move");

    const body = await request.json();
    const result = await recordStockMovement(
      session.tenantId,
      session.userId,
      body
    );
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error, "inventory/movements/POST");
  }
}
