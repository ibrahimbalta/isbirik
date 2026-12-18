import { NextResponse } from "next/server";
import { approvePublicQuoteByToken } from "@/modules/tracking/tracking.service";
import { handleApiError } from "@/core/http/api-response";
import {
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/core/security/rate-limit";

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const rl = checkRateLimit(request, {
      namespace: "public:approve",
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds);
    }

    const { token } = await context.params;
    const quote = await approvePublicQuoteByToken(token);
    return NextResponse.json({ status: quote.status, quoteNo: quote.quoteNo });
  } catch (error) {
    return handleApiError(error, "public/track/approve/POST");
  }
}
