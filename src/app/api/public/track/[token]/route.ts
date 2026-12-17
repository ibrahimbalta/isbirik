import { NextResponse } from "next/server";
import { resolvePublicTrackingToken } from "@/modules/tracking/tracking.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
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
