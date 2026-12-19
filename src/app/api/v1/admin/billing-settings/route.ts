import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedAdminSession } from "@/core/auth/super-admin";
import { prisma } from "@/core/db/prisma";
import { getPlatformBillingSettings } from "@/core/billing/platform-settings";

const billingSettingsSchema = z.object({
  bankName: z.string().trim().min(2, "Banka adı gereklidir.").max(100),
  accountHolder: z.string().trim().min(2, "Alıcı adı gereklidir.").max(140),
  iban: z.string().trim().min(10, "Geçerli bir IBAN girin.").max(64),
  paymentNote: z.string().trim().max(240).nullable().optional(),
});

export async function GET() {
  try {
    const adminSession = await getVerifiedAdminSession();
    if (!adminSession) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Süper yönetici oturumu gerekli." } },
        { status: 403 }
      );
    }

    const settings = await getPlatformBillingSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("[admin/billing-settings/GET] error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Ayarlar okunamadı." } },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const adminSession = await getVerifiedAdminSession();
    if (!adminSession) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Süper yönetici oturumu gerekli." } },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = billingSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message:
              parsed.error.issues[0]?.message ?? "Banka bilgilerini kontrol edin.",
          },
        },
        { status: 400 }
      );
    }

    const saved = await prisma.platformSetting.upsert({
      where: { id: "default" },
      update: {
        bankName: parsed.data.bankName,
        accountHolder: parsed.data.accountHolder,
        iban: parsed.data.iban,
        paymentNote: parsed.data.paymentNote || null,
      },
      create: {
        id: "default",
        bankName: parsed.data.bankName,
        accountHolder: parsed.data.accountHolder,
        iban: parsed.data.iban,
        paymentNote: parsed.data.paymentNote || null,
      },
    });

    return NextResponse.json({
      settings: {
        bankName: saved.bankName,
        accountHolder: saved.accountHolder,
        iban: saved.iban,
        paymentNote: saved.paymentNote,
      },
    });
  } catch (err) {
    console.error("[admin/billing-settings/PATCH] error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Banka bilgileri kaydedilemedi." } },
      { status: 500 }
    );
  }
}
