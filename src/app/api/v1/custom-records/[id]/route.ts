import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import {
  deleteCustomRecord,
  updateCustomRecordStatus,
} from "@/modules/custom-entities/custom-record.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:write");

    const { id } = await context.params;
    const body = await request.json();
    const record = await updateCustomRecordStatus(
      session.tenantId,
      session.userId,
      id,
      String(body?.status ?? "")
    );
    return NextResponse.json({ record });
  } catch (error) {
    return handleApiError(error, "custom-records/PATCH");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "work_orders:write");

    const { id } = await context.params;
    const result = await deleteCustomRecord(session.tenantId, session.userId, id);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error, "custom-records/DELETE");
  }
}
