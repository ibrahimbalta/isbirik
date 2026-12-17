import { NextResponse } from "next/server";
import { confirmPublicDeliveryByToken } from "@/modules/tracking/tracking.service";
import { handleApiError } from "@/core/http/api-response";

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const body = await request.json().catch(() => ({}));
    const wo = await confirmPublicDeliveryByToken(
      token,
      typeof body?.approverName === "string" ? body.approverName : undefined
    );
    return NextResponse.json({
      orderNo: wo.orderNo,
      deliveryApprovedAt: wo.deliveryApprovedAt,
    });
  } catch (error) {
    return handleApiError(error, "public/track/confirm-delivery/POST");
  }
}
