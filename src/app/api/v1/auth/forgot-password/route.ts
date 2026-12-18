import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/core/db/prisma";
import {
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/core/security/rate-limit";
import { escapeHtml, sha256Hex } from "@/core/security/validators";

const forgotSchema = z.object({
  email: z.string().trim().email("Geçerli bir e-posta adresi girin.").toLowerCase(),
});

const GENERIC_SUCCESS_MESSAGE =
  "E-posta adresi sistemimizde kayıtlıysa şifre sıfırlama bağlantısı gönderildi. Lütfen gelen kutunuzu (ve gereksiz klasörünü) kontrol edin.";

export async function POST(request: Request) {
  try {
    const rl = checkRateLimit(request, {
      namespace: "auth:forgot-password",
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds);
    }

    const body = await request.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Geçerli bir e-posta girin." } },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true, email: true, fullName: true },
    });

    if (!user) {
      // Do not reveal whether email exists
      return NextResponse.json({
        ok: true,
        message: GENERIC_SUCCESS_MESSAGE,
      });
    }

    const rawToken = crypto.randomBytes(32).toString("base64url");
    const tokenHash = sha256Hex(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 mins

    // Invalidate previous unused tokens for this user
    await prisma.$transaction([
      prisma.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      }),
      prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          token: tokenHash,
          expiresAt,
        },
      }),
    ]);

    const baseUrl = (
      process.env.NEXT_PUBLIC_APP_URL || "https://isbirik.netlify.app"
    ).replace(/\/$/, "");
    const resetUrl = `${baseUrl}/sifre-sifirla/${rawToken}`;

    if (process.env.RESEND_API_KEY) {
      const safeName = escapeHtml(user.fullName);
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "İşbirik <destek@isbirik.com>",
          to: [user.email],
          subject: "İşbirik — Şifre Sıfırlama Bağlantınız",
          html: `<p>Merhaba ${safeName},</p><p>Şifrenizi yenilemek için aşağıdaki bağlantıya tıklayın (30 dakika geçerlidir):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
        }),
      }).catch((err) => {
        console.error("[auth/forgot-password] email send failed:", err);
      });
    } else if (process.env.NODE_ENV !== "production") {
      // Only log in local development; NEVER expose reset URLs in HTTP responses
      console.info(`[auth/forgot-password] DEV reset URL for ${user.email}: ${resetUrl}`);
    }

    return NextResponse.json({
      ok: true,
      message: GENERIC_SUCCESS_MESSAGE,
    });
  } catch (error) {
    console.error("[auth/forgot-password] error:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "İşlem tamamlanamadı." } },
      { status: 500 }
    );
  }
}
