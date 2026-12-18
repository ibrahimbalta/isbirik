import { NextResponse } from "next/server";
import { resolvePublicTrackingToken } from "@/modules/tracking/tracking.service";
import {
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/core/security/rate-limit";

export async function GET(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const rl = checkRateLimit(request, {
    namespace: "public:track",
    limit: 30,
    windowMs: 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitExceededResponse(rl.retryAfterSeconds);
  }

  const { token } = await context.params;
  const summary = await resolvePublicTrackingToken(token);

  if (!summary) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Takip bağlantısı geçersiz veya süresi dolmuş." } },
      { status: 404 }
    );
  }

  return NextResponse.json({ tracking: summary });
}
