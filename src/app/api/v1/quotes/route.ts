import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { createQuote, listQuotes } from "@/modules/quotes/quote.service";

export async function GET() {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "quotes:read");

    const quotes = await listQuotes(session.tenantId);
    return NextResponse.json({ quotes });
  } catch (error) {
    return handleApiError(error, "quotes/GET");
  }
}

export async function POST(request: Request) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "quotes:write");

    const body = await request.json();
    const quote = await createQuote(session.tenantId, session.userId, body);
    return NextResponse.json({ quote }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "quotes/POST");
  }
}
