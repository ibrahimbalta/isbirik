import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { getActiveTenantBlueprint } from "@/core/sector-engine/config.service";
import {
  createCustomRecord,
  listCustomRecords,
} from "@/modules/custom-entities/custom-record.service";
import { BusinessRuleError } from "@/modules/inventory/inventory.service";

export async function GET(request: Request) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:read");

    const { searchParams } = new URL(request.url);
    const entityKey = searchParams.get("entityKey") || undefined;
    const records = await listCustomRecords(session.tenantId, entityKey);
    return NextResponse.json({ records });
  } catch (error) {
    return handleApiError(error, "custom-records/GET");
  }
}

export async function POST(request: Request) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:write");

    const active = await getActiveTenantBlueprint(session.tenantId);
    if (!active) {
      throw new BusinessRuleError("BLUEPRINT_REQUIRED", "Önce sektör kurulumunu tamamlayın.", 400);
    }

    const body = await request.json();
    const record = await createCustomRecord(
      session.tenantId,
      session.userId,
      active.blueprint,
      body
    );
    return NextResponse.json({ record }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "custom-records/POST");
  }
}
