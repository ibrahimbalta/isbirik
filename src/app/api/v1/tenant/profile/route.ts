import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { prisma } from "@/core/db/prisma";
import { withTenantContext } from "@/core/db/tenant-context";
import { writeAuditLog } from "@/core/auth/audit";
import { createSafeImageDataUrlSchema } from "@/core/security/validators";

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(40).nullable().optional(),
  address: z.string().trim().max(300).nullable().optional(),
  iban: z.string().trim().max(60).nullable().optional(),
  logoUrl: createSafeImageDataUrlSchema(350_000, "Logo dosyası çok büyük.")
    .nullable()
    .optional(),
});

export async function PATCH(request: Request) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "tenant:manage");

    const body = await request.json();
    const input = updateProfileSchema.parse(body);

    const updated = await prisma.tenant.update({
      where: { id: session.tenantId },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.address !== undefined ? { address: input.address } : {}),
        ...(input.iban !== undefined ? { iban: input.iban } : {}),
        ...(input.logoUrl !== undefined ? { logoUrl: input.logoUrl } : {}),
      },
      select: {
        id: true,
        name: true,
        phone: true,
        address: true,
        iban: true,
        logoUrl: true,
      },
    });

    await withTenantContext(session.tenantId, async (tx) => {
      await writeAuditLog(tx, {
        tenantId: session.tenantId,
        actorUserId: session.userId,
        action: "TENANT_PROFILE_UPDATED",
        entityType: "Tenant",
        entityId: session.tenantId,
        afterJson: { name: updated.name, hasLogo: Boolean(updated.logoUrl) },
      });
    });

    return NextResponse.json({ tenant: updated });
  } catch (error) {
    return handleApiError(error, "tenant/profile/PATCH");
  }
}
