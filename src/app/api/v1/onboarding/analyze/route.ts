import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { analyzeBusinessSector } from "@/core/ai/sector-analyzer";
import { withTenantContext } from "@/core/db/tenant-context";
import {
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/core/security/rate-limit";

const analyzeRequestSchema = z.object({
  description: z.string().trim().max(1000).optional(),
  selectedSectorKey: z.string().trim().max(50).optional(),
  companyName: z.string().trim().max(120).optional(),
});

export async function POST(request: Request) {
  try {
    const rl = checkRateLimit(request, {
      namespace: "onboarding:analyze",
      limit: 15,
      windowMs: 10 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds);
    }

    const session = await getVerifiedTenantSession();
    const body = await request.json();
    const parsed = analyzeRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Geçersiz analiz isteği.",
          },
        },
        { status: 400 }
      );
    }

    const result = await analyzeBusinessSector({
      description: parsed.data.description,
      selectedSectorKey: parsed.data.selectedSectorKey,
      companyName: parsed.data.companyName ?? session?.tenantName,
    });

    if (session && result.usage) {
      await withTenantContext(session.tenantId, async (tx) => {
        await tx.aiUsageLog.create({
          data: {
            tenantId: session.tenantId,
            provider: result.usage!.provider,
            model: result.usage!.model,
            promptTokens: result.usage!.promptTokens,
            completionTokens: result.usage!.completionTokens,
            purpose: "onboarding_sector_analysis",
          },
        });
      });
    }

    return NextResponse.json({
      blueprint: result.blueprint,
      source: result.source,
      warnings: result.warnings,
    });
  } catch (error) {
    console.error("[onboarding/analyze] error:", error);
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "Sektör analizi sırasında bir hata oluştu.",
        },
      },
      { status: 500 }
    );
  }
}
