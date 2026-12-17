import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { withTenantContext } from "@/core/db/tenant-context";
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
    assertPermission(session.role, "quotes:read");

    const { id } = await context.params;

    const quote = await withTenantContext(session.tenantId, async (tx) => {
      return tx.quote.findFirst({
        where: { id, tenantId: session.tenantId },
        include: { customer: { select: { name: true, phone: true } } },
      });
    });

    if (!quote) {
      throw new BusinessRuleError("QUOTE_NOT_FOUND", "Teklif bulunamadı.", 404);
    }

    const link = await createOrGetTrackingLink(
      session.tenantId,
      session.userId,
      "QUOTE",
      quote.id
    );

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const trackingUrl = `${baseUrl.replace(/\/$/, "")}/t/${link.token}`;
    const message = `Merhaba ${quote.customer.name},\n${session.tenantName} — ${quote.quoteNo} numaralı teklifimizi (₺${Number(quote.total).toLocaleString("tr-TR")}) inceleyip tek tıkla onaylamak için:\n${trackingUrl}`;

    return NextResponse.json({
      token: link.token,
      trackingUrl,
      message,
      whatsappUrl: buildWhatsAppShareUrl(quote.customer.phone, message),
    });
  } catch (error) {
    return handleApiError(error, "quotes/tracking-link/POST");
  }
}
