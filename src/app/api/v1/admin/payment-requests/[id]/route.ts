import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedAdminSession } from "@/core/auth/super-admin";
import { prisma } from "@/core/db/prisma";

const reviewSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  adminNote: z.string().trim().max(300).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const adminSession = await getVerifiedAdminSession();
    if (!adminSession) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Süper yönetici oturumu gerekli." } },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json(
        { error: { code: "INVALID_ID", message: "Geçersiz bildirim kimliği." } },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Geçersiz işlem." } },
        { status: 400 }
      );
    }

    const existing = await prisma.paymentRequest.findUnique({
      where: { id },
      include: { tenant: { select: { id: true, name: true } } },
    });

    if (!existing) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Ödeme bildirimi bulunamadı." } },
        { status: 404 }
      );
    }

    if (existing.status !== "PENDING") {
      return NextResponse.json(
        { error: { code: "ALREADY_REVIEWED", message: "Bu bildirim zaten işlenmiş." } },
        { status: 409 }
      );
    }

    const now = new Date();

    if (parsed.data.action === "APPROVE") {
      const durationDays =
        existing.billingCycle === "annual" || existing.billingCycle === "onetime"
          ? 365
          : 30;
      const nextEndsAt = new Date(
        now.getTime() + durationDays * 24 * 60 * 60 * 1000
      );

      const [updatedReq, updatedTenant] = await prisma.$transaction([
        prisma.paymentRequest.update({
          where: { id: existing.id },
          data: {
            status: "APPROVED",
            adminNote: parsed.data.adminNote || "Ödeme onaylandı, paket aktif edildi.",
            reviewedAt: now,
          },
        }),
        prisma.tenant.update({
          where: { id: existing.tenantId },
          data: {
            planCode: existing.planCode,
            status: "active",
            trialEndsAt: nextEndsAt,
          },
          select: {
            id: true,
            name: true,
            planCode: true,
            status: true,
            trialEndsAt: true,
          },
        }),
      ]);

      return NextResponse.json({
        request: {
          id: updatedReq.id,
          status: updatedReq.status,
          adminNote: updatedReq.adminNote,
          reviewedAt: updatedReq.reviewedAt?.toISOString() ?? null,
        },
        tenant: {
          ...updatedTenant,
          trialEndsAt: updatedTenant.trialEndsAt?.toISOString() ?? null,
        },
      });
    }

    const rejectedReq = await prisma.paymentRequest.update({
      where: { id: existing.id },
      data: {
        status: "REJECTED",
        adminNote: parsed.data.adminNote || "Ödeme teyit edilemedi.",
        reviewedAt: now,
      },
    });

    return NextResponse.json({
      request: {
        id: rejectedReq.id,
        status: rejectedReq.status,
        adminNote: rejectedReq.adminNote,
        reviewedAt: rejectedReq.reviewedAt?.toISOString() ?? null,
      },
    });
  } catch (err) {
    console.error("[admin/payment-requests/PATCH] error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "İşlem tamamlanamadı." } },
      { status: 500 }
    );
  }
}
