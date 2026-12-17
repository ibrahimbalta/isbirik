import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { isSuperAdminEmail } from "@/core/auth/super-admin";
import { prisma } from "@/core/db/prisma";

const updateTenantSchema = z.object({
  planCode: z.enum(["trial", "starter", "pro", "enterprise"]).optional(),
  status: z.enum(["active", "suspended"]).optional(),
  extendTrialDays: z.number().int().min(1).max(365).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session || !isSuperAdminEmail(session.email)) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Süper yönetici yetkisi gerekli." } },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateTenantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Geçersiz güncelleme verisi." } },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = {};
    if (parsed.data.planCode) data.planCode = parsed.data.planCode;
    if (parsed.data.status) data.status = parsed.data.status;
    if (parsed.data.extendTrialDays) {
      data.trialEndsAt = new Date(
        Date.now() + parsed.data.extendTrialDays * 24 * 60 * 60 * 1000
      );
    }

    const updated = await prisma.tenant.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        planCode: true,
        status: true,
        trialEndsAt: true,
      },
    });

    return NextResponse.json({
      data: {
        ...updated,
        trialEndsAt: updated.trialEndsAt ? updated.trialEndsAt.toISOString() : null,
      },
    });
  } catch (err) {
    console.error("Admin tenant update error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "İşletme güncellenemedi." } },
      { status: 500 }
    );
  }
}
