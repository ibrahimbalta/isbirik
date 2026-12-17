import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { getActiveTenantBlueprint } from "@/core/sector-engine/config.service";
import { transitionWorkOrderStage } from "@/modules/work-orders/work-order.service";
import { BusinessRuleError } from "@/modules/inventory/inventory.service";

const stageSchema = z.object({
  stageKey: z.string().min(2).max(40),
});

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
    const { stageKey } = stageSchema.parse(body);

    const active = await getActiveTenantBlueprint(session.tenantId);
    if (!active) {
      throw new BusinessRuleError(
        "BLUEPRINT_REQUIRED",
        "Önce sektör kurulumunu tamamlamalısınız.",
        400
      );
    }

    const workOrder = await transitionWorkOrderStage(
      session.tenantId,
      session.userId,
      id,
      stageKey,
      active.blueprint
    );

    return NextResponse.json({ workOrder });
  } catch (error) {
    return handleApiError(error, "work-orders/stage/PATCH");
  }
}
