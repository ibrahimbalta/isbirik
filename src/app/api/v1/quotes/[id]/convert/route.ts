import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { getActiveTenantBlueprint } from "@/core/sector-engine/config.service";
import { convertQuoteToWorkOrder } from "@/modules/quotes/quote.service";
import { BusinessRuleError } from "@/modules/inventory/inventory.service";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:write");

    const { id } = await context.params;
    const active = await getActiveTenantBlueprint(session.tenantId);
    if (!active) {
      throw new BusinessRuleError(
        "BLUEPRINT_REQUIRED",
        "Önce sektör kurulumunu tamamlamalısınız.",
        400
      );
    }

    const workOrder = await convertQuoteToWorkOrder(
      session.tenantId,
      session.userId,
      id,
      active.blueprint.workflowStages[0].key
    );

    return NextResponse.json({ workOrder }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "quotes/convert/POST");
  }
}
