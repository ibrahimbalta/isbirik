import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/core/db/prisma";
import { hashPassword } from "@/core/auth/password";

const resetSchema = z.object({
  token: z.string().min(16),
  password: z.string().min(8, "Yeni şifre en az 8 karakter olmalıdır.").max(128),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Şifre en az 8 karakter olmalıdır." } },
        { status: 400 }
      );
    }

    const record = await prisma.passwordResetToken.findUnique({
      where: { token: parsed.data.token },
    });

    if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { error: { code: "INVALID_TOKEN", message: "Bağlantı geçersiz veya süresi dolmuş." } },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[auth/reset-password] error:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Şifre güncellenemedi." } },
      { status: 500 }
    );
  }
}
