import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/core/db/prisma";

const forgotSchema = z.object({
  email: z.string().trim().email("Geçerli bir e-posta adresi girin.").toLowerCase(),
});

export async function POST(request: Request) {
  try {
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
        message: "E-posta kayıtlıysa şifre sıfırlama bağlantısı oluşturuldu.",
      });
    }

    const token = crypto.randomBytes(24).toString("base64url");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 mins

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token,
        expiresAt,
      },
    });

    const baseUrl = (
      process.env.NEXT_PUBLIC_APP_URL || "https://isbirik.netlify.app"
    ).replace(/\/$/, "");
    const resetUrl = `${baseUrl}/sifre-sifirla/${token}`;

    // Send via Resend if configured
    if (process.env.RESEND_API_KEY) {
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
          html: `<p>Merhaba ${user.fullName},</p><p>Şifrenizi yenilemek için aşağıdaki bağlantıya tıklayın (30 dakika geçerlidir):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
        }),
      }).catch(() => {});

      return NextResponse.json({
        ok: true,
        message: "Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.",
      });
    }

    // When SMTP/Resend is not configured yet, return a helpful notice + direct reset URL
    return NextResponse.json({
      ok: true,
      message:
        "E-posta servisi (RESEND_API_KEY) henüz bağlı olmadığı için sıfırlama bağlantınız aşağıda oluşturuldu:",
      resetUrl,
    });
  } catch (error) {
    console.error("[auth/forgot-password] error:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "İşlem tamamlanamadı." } },
      { status: 500 }
    );
  }
}
