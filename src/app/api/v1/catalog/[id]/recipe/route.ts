import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { upsertRecipeComponent } from "@/modules/inventory/inventory.service";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "catalog:write");

    const { id } = await context.params;
    const body = await request.json();
    const recipe = await upsertRecipeComponent(
      session.tenantId,
      session.userId,
      id,
      body
    );
    return NextResponse.json({ recipe }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "catalog/recipe/POST");
  }
}
