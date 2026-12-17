import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import {
  createFinancialEntry,
  listFinancialEntries,
} from "@/modules/finance/finance.service";

export async function GET() {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "finance:read");

    const entries = await listFinancialEntries(session.tenantId);
    return NextResponse.json({ entries });
  } catch (error) {
    return handleApiError(error, "finance/entries/GET");
  }
}

export async function POST(request: Request) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "finance:write");

    const body = await request.json();
    const entry = await createFinancialEntry(
      session.tenantId,
      session.userId,
      body
    );
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "finance/entries/POST");
  }
}
