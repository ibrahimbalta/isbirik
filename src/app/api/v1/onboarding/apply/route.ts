import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission, ForbiddenError } from "@/core/auth/rbac";
import { workspaceBlueprintSchema } from "@/core/sector-engine/blueprint.schema";
import { saveTenantBlueprint } from "@/core/sector-engine/config.service";

const applySchema = z.object({
  blueprint: workspaceBlueprintSchema,
  source: z.enum(["AI_GENERATED", "TEMPLATE", "MANUAL_EDIT"]).default("TEMPLATE"),
});

export async function POST(request: Request) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) {
      return NextResponse.json(
        {
          error: {
            code: "UNAUTHORIZED",
            message: "Bu işlem için giriş yapmanız gerekir.",
          },
        },
        { status: 401 }
      );
    }

    assertPermission(session.role, "config:edit");

    const body = await request.json();
    const parsed = applySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_BLUEPRINT",
            message: "Yapılandırma şeması geçersiz.",
            details: parsed.error.flatten(),
          },
        },
        { status: 400 }
      );
    }

    const saved = await saveTenantBlueprint({
      tenantId: session.tenantId,
      actorUserId: session.userId,
      blueprint: parsed.data.blueprint,
      source: parsed.data.source,
    });

    return NextResponse.json({
      configVersionId: saved.id,
      version: saved.version,
      sectorKey: saved.sectorKey,
    });
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json(
        { error: { code: error.code, message: error.message } },
        { status: 403 }
      );
    }
    console.error("[onboarding/apply] error:", error);
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "Yapılandırma kaydedilirken bir hata oluştu.",
        },
      },
      { status: 500 }
    );
  }
}
