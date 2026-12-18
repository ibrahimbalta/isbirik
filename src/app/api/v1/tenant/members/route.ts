import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import {
  addTenantMember,
  listTenantMembers,
} from "@/modules/members/member.service";

export async function GET() {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "members:manage");

    const members = await listTenantMembers(session.tenantId);
    return NextResponse.json({ members });
  } catch (error) {
    return handleApiError(error, "tenant/members/GET");
  }
}

export async function POST(request: Request) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "members:manage");

    const body = await request.json();
    if (body?.role === "MANAGER" && session.role !== "OWNER") {
      return NextResponse.json(
        {
          error: {
            code: "FORBIDDEN",
            message: "Yalnızca işletme sahibi (OWNER) yönetici rolü atayabilir.",
          },
        },
        { status: 403 }
      );
    }
    const member = await addTenantMember(session.tenantId, session.userId, body);
    return NextResponse.json({ member }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "tenant/members/POST");
  }
}
