import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import { withTenantContext } from "@/core/db/tenant-context";
import { writeAuditLog } from "@/core/auth/audit";
import { getPlanAmount } from "@/core/billing/plans";
import { getPlatformBillingSettings } from "@/core/billing/platform-settings";

const createPaymentRequestSchema = z.object({
  planCode: z.enum(["enterprise", "starter", "pro"]).default("enterprise"),
  billingCycle: z.enum(["onetime", "monthly", "annual"]).default("onetime"),
  customAmount: z.number().min(0).max(1_000_000).optional(),
  senderName: z
    .string()
    .trim()
    .min(2, "Ad soyad veya firma unvanı girin.")
    .max(120),
  referenceNo: z.string().trim().max(80).optional(),
  note: z.string().trim().max(400).optional(),
});

export async function GET() {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "tenant:manage");

    const [requests, bankInfo] = await Promise.all([
      withTenantContext(session.tenantId, async (tx) =>
        tx.paymentRequest.findMany({
          where: { tenantId: session.tenantId },
          orderBy: { createdAt: "desc" },
          take: 20,
        })
      ),
      getPlatformBillingSettings(),
    ]);

    return NextResponse.json({
      bankInfo,
      requests: requests.map((r) => ({
        id: r.id,
        planCode: r.planCode,
        billingCycle: r.billingCycle,
        amount: Number(r.amount),
        senderName: r.senderName,
        referenceNo: r.referenceNo,
        note: r.note,
        status: r.status,
        adminNote: r.adminNote,
        reviewedAt: r.reviewedAt ? r.reviewedAt.toISOString() : null,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    return handleApiError(error, "tenant/payment-requests/GET");
  }
}

export async function POST(request: Request) {
  try {
    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "tenant:manage");

    const body = await request.json();
    const input = createPaymentRequestSchema.parse(body);

    // For custom-quoted enterprise setup, allow 0 (quote request) or reported transfer amount
    const amount =
      input.planCode === "enterprise"
        ? Math.round((input.customAmount ?? 0) * 100) / 100
        : getPlanAmount(input.planCode, input.billingCycle);

    const created = await withTenantContext(session.tenantId, async (tx) => {
      const reqRecord = await tx.paymentRequest.create({
        data: {
          tenantId: session.tenantId,
          requestedByUserId: session.userId,
          planCode: input.planCode,
          billingCycle: input.billingCycle,
          amount,
          senderName: input.senderName,
          referenceNo: input.referenceNo || null,
          note: input.note || null,
          status: "PENDING",
        },
      });

      await writeAuditLog(tx, {
        tenantId: session.tenantId,
        actorUserId: session.userId,
        action: "PAYMENT_REQUEST_CREATED",
        entityType: "PaymentRequest",
        entityId: reqRecord.id,
        afterJson: {
          planCode: reqRecord.planCode,
          billingCycle: reqRecord.billingCycle,
          amount,
          senderName: reqRecord.senderName,
        },
      });

      return reqRecord;
    });

    return NextResponse.json(
      {
        request: {
          id: created.id,
          planCode: created.planCode,
          billingCycle: created.billingCycle,
          amount: Number(created.amount),
          senderName: created.senderName,
          referenceNo: created.referenceNo,
          note: created.note,
          status: created.status,
          adminNote: created.adminNote,
          reviewedAt: null,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "tenant/payment-requests/POST");
  }
}
