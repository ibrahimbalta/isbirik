import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/core/db/prisma";
import { hashPassword } from "@/core/auth/password";
import {
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/core/security/rate-limit";
import { sha256Hex } from "@/core/security/validators";

const resetSchema = z.object({
  token: z.string().min(16).max(256),
  password: z.string().min(8, "Yeni şifre en az 8 karakter olmalıdır.").max(128),
});

export async function POST(request: Request) {
  try {
    const rl = checkRateLimit(request, {
      namespace: "auth:reset-password",
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds);
    }

    const body = await request.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Şifre en az 8 karakter olmalıdır." } },
        { status: 400 }
      );
    }

    const tokenHash = sha256Hex(parsed.data.token);
    const record = await prisma.passwordResetToken.findUnique({
      where: { token: tokenHash },
    });

    if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { error: { code: "INVALID_TOKEN", message: "Bağlantı geçersiz veya süresi dolmuş." } },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const updated = await prisma.$transaction(async (tx) => {
      // Atomic single-use check to prevent concurrent double-use race conditions
      const claim = await tx.passwordResetToken.updateMany({
        where: {
          id: record.id,
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
        data: { usedAt: new Date() },
      });

      if (claim.count !== 1) {
        return false;
      }

      await tx.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      });

      return true;
    });

    if (!updated) {
      return NextResponse.json(
        { error: { code: "INVALID_TOKEN", message: "Bağlantı geçersiz veya süresi dolmuş." } },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[auth/reset-password] error:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Şifre güncellenemedi." } },
      { status: 500 }
    );
  }
}
