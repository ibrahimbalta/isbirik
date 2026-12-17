import { NextResponse } from "next/server";
import { approvePublicQuoteByToken } from "@/modules/tracking/tracking.service";
import { handleApiError } from "@/core/http/api-response";

export async function POST(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const quote = await approvePublicQuoteByToken(token);
    return NextResponse.json({ status: quote.status, quoteNo: quote.quoteNo });
  } catch (error) {
    return handleApiError(error, "public/track/approve/POST");
  }
}
