import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/core/db/prisma";
import { verifyPassword } from "@/core/auth/password";
import { derivePasswordVersion, setSessionCookie } from "@/core/auth/session";
import {
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/core/security/rate-limit";

// Valid bcrypt hash of a random string used to equalize timing when email is not found
const DUMMY_BCRYPT_HASH =
  "$2b$10$CwTycUXWue0Thq9StjUM0uJ8lQ2v0wY7F9x8v7a6b5c4d3e2f1g0h";

const loginSchema = z.object({
  email: z.string().trim().email("Geçerli bir e-posta adresi girin.").toLowerCase(),
  password: z.string().min(1, "Şifre gereklidir.").max(128),
});

export async function POST(request: Request) {
  try {
    const rl = checkRateLimit(request, {
      namespace: "auth:login",
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds);
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "E-posta ve şifre alanlarını kontrol edin.",
          },
        },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        memberships: {
          include: { tenant: true },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!user) {
      await verifyPassword(password, DUMMY_BCRYPT_HASH).catch(() => false);
      return NextResponse.json(
        {
          error: {
            code: "INVALID_CREDENTIALS",
            message: "E-posta veya şifre hatalı.",
          },
        },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_CREDENTIALS",
            message: "E-posta veya şifre hatalı.",
          },
        },
        { status: 401 }
      );
    }

    const activeMembership = user.memberships.find(
      (m) => m.tenant.status === "active"
    );

    if (!activeMembership) {
      return NextResponse.json(
        {
          error: {
            code: "NO_ACTIVE_TENANT",
            message: "Aktif bir işletme üyeliği bulunamadı.",
          },
        },
        { status: 403 }
      );
    }

    await setSessionCookie({
      userId: user.id,
      tenantId: activeMembership.tenantId,
      pv: derivePasswordVersion(user.passwordHash),
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
      tenant: {
        id: activeMembership.tenant.id,
        name: activeMembership.tenant.name,
        slug: activeMembership.tenant.slug,
        role: activeMembership.role,
      },
    });
  } catch (error) {
    console.error("[auth/login] error:", error);
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "Giriş işlemi sırasında bir hata oluştu.",
        },
      },
      { status: 500 }
    );
  }
}
