import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/core/db/prisma";
import { hashPassword } from "@/core/auth/password";
import { derivePasswordVersion, setSessionCookie } from "@/core/auth/session";
import { createTenantSlug } from "@/core/auth/slug";
import {
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/core/security/rate-limit";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Ad soyad en az 2 karakter olmalıdır.").max(100),
  email: z.string().trim().email("Geçerli bir e-posta adresi girin.").toLowerCase(),
  password: z.string().min(8, "Şifre en az 8 karakter olmalıdır.").max(128),
  companyName: z.string().trim().min(2, "İşletme adı en az 2 karakter olmalıdır.").max(120),
  phone: z.string().trim().max(30).optional(),
});

export async function POST(request: Request) {
  try {
    const rl = checkRateLimit(request, {
      namespace: "auth:register",
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds);
    }

    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Lütfen bilgilerinizi kontrol edin.",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        { status: 400 }
      );
    }

    const { fullName, email, password, companyName, phone } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        {
          error: {
            code: "EMAIL_TAKEN",
            message: "Bu e-posta adresi ile kayıtlı bir hesap zaten var.",
          },
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const baseSlug = createTenantSlug(companyName);
    const uniqueSuffix = crypto.randomBytes(3).toString("hex");
    const slug = `${baseSlug}-${uniqueSuffix}`;

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          fullName,
          phone,
          locale: "tr",
        },
      });

      const tenant = await tx.tenant.create({
        data: {
          name: companyName,
          slug,
          phone,
          currency: "TRY",
          timezone: "Europe/Istanbul",
          planCode: "trial",
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        },
      });

      await tx.membership.create({
        data: {
          userId: user.id,
          tenantId: tenant.id,
          role: "OWNER",
        },
      });

      await tx.$executeRaw`SELECT set_config('app.current_tenant_id', ${tenant.id}, true)`;

      await tx.auditLog.create({
        data: {
          tenantId: tenant.id,
          actorUserId: user.id,
          action: "TENANT_CREATED",
          entityType: "Tenant",
          entityId: tenant.id,
          afterJson: { name: tenant.name, slug: tenant.slug },
        },
      });

      return { user, tenant };
    });

    await setSessionCookie({
      userId: result.user.id,
      tenantId: result.tenant.id,
      pv: derivePasswordVersion(passwordHash),
    });

    return NextResponse.json(
      {
        user: {
          id: result.user.id,
          email: result.user.email,
          fullName: result.user.fullName,
        },
        tenant: {
          id: result.tenant.id,
          name: result.tenant.name,
          slug: result.tenant.slug,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[auth/register] error:", error);
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "Kayıt işlemi sırasında bir hata oluştu.",
        },
      },
      { status: 500 }
    );
  }
}
