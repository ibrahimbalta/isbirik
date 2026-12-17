import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { withTenantContext } from "@/core/db/tenant-context";
import { getActiveTenantBlueprint } from "@/core/sector-engine/config.service";
import {
  buildWhatsAppShareUrl,
  createOrGetTrackingLink,
} from "@/modules/tracking/tracking.service";
import { BusinessRuleError } from "@/modules/inventory/inventory.service";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:read");

    const { id } = await context.params;

    const wo = await withTenantContext(session.tenantId, async (tx) => {
      return tx.workOrder.findFirst({
        where: { id, tenantId: session.tenantId },
        include: { customer: { select: { name: true, phone: true } } },
      });
    });

    if (!wo) {
      throw new BusinessRuleError("WORK_ORDER_NOT_FOUND", "İş emri bulunamadı.", 404);
    }

    const [link, activeConfig] = await Promise.all([
      createOrGetTrackingLink(
        session.tenantId,
        session.userId,
        "WORK_ORDER",
        wo.id
      ),
      getActiveTenantBlueprint(session.tenantId),
    ]);

    const stageLabel =
      activeConfig?.blueprint.workflowStages.find((s) => s.key === wo.stageKey)
        ?.label ?? wo.stageKey;

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const trackingUrl = `${baseUrl.replace(/\/$/, "")}/t/${link.token}`;
    const message = `Merhaba ${wo.customer.name},\n${session.tenantName} — ${wo.orderNo} (${wo.title}) siparişiniz şu an "${stageLabel}" aşamasındadır.\nGüncel durumu buradan canlı takip edebilirsiniz:\n${trackingUrl}`;

    return NextResponse.json({
      token: link.token,
      trackingUrl,
      message,
      whatsappUrl: buildWhatsAppShareUrl(wo.customer.phone, message),
    });
  } catch (error) {
    return handleApiError(error, "work-orders/tracking-link/POST");
  }
}
