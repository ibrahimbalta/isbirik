import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import {
  createCatalogItem,
  listCatalogItems,
} from "@/modules/inventory/inventory.service";

export async function GET() {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "catalog:read");

    const items = await listCatalogItems(session.tenantId);
    return NextResponse.json({ items });
  } catch (error) {
    return handleApiError(error, "catalog/GET");
  }
}

export async function POST(request: Request) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "catalog:write");

    const body = await request.json();
    const item = await createCatalogItem(session.tenantId, session.userId, body);
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "catalog/POST");
  }
}
