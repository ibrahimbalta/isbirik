import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { createCustomer, listCustomers } from "@/modules/customers/customer.service";

export async function GET() {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "customers:read");

    const customers = await listCustomers(session.tenantId);
    return NextResponse.json({ customers });
  } catch (error) {
    return handleApiError(error, "customers/GET");
  }
}

export async function POST(request: Request) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "customers:write");

    const body = await request.json();
    const customer = await createCustomer(session.tenantId, session.userId, body);
    return NextResponse.json({ customer }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "customers/POST");
  }
}
