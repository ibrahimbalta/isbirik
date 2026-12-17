import crypto from "crypto";
import { PublicEntityType } from "@prisma/client";
import { prisma } from "@/core/db/prisma";
import { withTenantContext } from "@/core/db/tenant-context";
import { writeAuditLog } from "@/core/auth/audit";
import { workspaceBlueprintSchema } from "@/core/sector-engine/blueprint.schema";
import { BusinessRuleError } from "@/modules/inventory/inventory.service";

export function generateTrackingToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export function normalizeTurkishPhoneForWhatsApp(phone?: string | null): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) {
    return `90${digits.slice(1)}`;
  }
  if (digits.length === 10 && digits.startsWith("5")) {
    return `90${digits}`;
  }
  return digits;
}

export function buildWhatsAppShareUrl(
  phone: string | null | undefined,
  message: string
): string {
  const normalized = normalizeTurkishPhoneForWhatsApp(phone);
  const encoded = encodeURIComponent(message);
  return normalized
    ? `https://wa.me/${normalized}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export async function createOrGetTrackingLink(
  tenantId: string,
  actorUserId: string,
  entityType: PublicEntityType,
  entityId: string
) {
  return withTenantContext(tenantId, async (tx) => {
    const existing = await tx.publicTrackingLink.findFirst({
      where: { tenantId, entityType, entityId, isActive: true },
    });

    if (existing) {
      return existing;
    }

    const token = generateTrackingToken();
    const link = await tx.publicTrackingLink.create({
      data: {
        tenantId,
        token,
        entityType,
        entityId,
        isActive: true,
      },
    });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "TRACKING_LINK_CREATED",
      entityType: "PublicTrackingLink",
      entityId: link.id,
      afterJson: { entityType, targetId: entityId },
    });

    return link;
  });
}

export interface PublicTrackingSummary {
  entityType: PublicEntityType;
  companyName: string;
  companyPhone: string | null;
  companyLogoUrl: string | null;
  companyIban: string | null;
  referenceNo: string;
  title: string;
  customerFirstName: string;
  totalAmount: number;
  paidAmount: number;
  remainingBalance: number;
  currency: string;
  dueDate: string | null;
  currentStageKey?: string;
  stages?: { key: string; label: string; order: number }[];
  deliveryApprovedAt?: string | null;
  photos?: { id: string; label: string; dataUrl: string }[];
  quoteStatus?: string;
}

/**
 * Resolves a public tracking token with strict field whitelisting.
 * Returns null if token is missing, inactive, expired, or target record does not exist.
 */
export async function resolvePublicTrackingToken(
  token: string,
  dbClient: typeof prisma = prisma
): Promise<PublicTrackingSummary | null> {
  if (!token || token.length < 16) return null;

  const link = await dbClient.publicTrackingLink.findUnique({
    where: { token },
    include: {
      tenant: {
        select: {
          id: true,
          name: true,
          phone: true,
          logoUrl: true,
          iban: true,
          currency: true,
          status: true,
        },
      },
    },
  });

  if (!link || !link.isActive || link.tenant.status !== "active") {
    return null;
  }

  if (link.expiresAt && link.expiresAt.getTime() < Date.now()) {
    return null;
  }

  return withTenantContext(
    link.tenantId,
    async (tx) => {
      if (link.entityType === "WORK_ORDER") {
        const wo = await tx.workOrder.findFirst({
          where: { id: link.entityId, tenantId: link.tenantId },
          include: {
            customer: { select: { name: true } },
            photos: {
              select: { id: true, label: true, dataUrl: true },
              orderBy: { createdAt: "desc" },
              take: 6,
            },
            financialEntries: {
              where: { type: "COLLECTION" },
              select: { amount: true },
            },
          },
        });
        if (!wo) return null;

        const latestConfig = await tx.tenantConfigVersion.findFirst({
          where: { tenantId: link.tenantId },
          orderBy: { version: "desc" },
        });

        const parsedBp = latestConfig
          ? workspaceBlueprintSchema.safeParse(latestConfig.blueprintJson)
          : null;

        const stages = parsedBp?.success
          ? parsedBp.data.workflowStages.map((s) => ({
              key: s.key,
              label: s.label,
              order: s.order,
            }))
          : [{ key: wo.stageKey, label: wo.stageKey, order: 1 }];

        const totalAmount = Number(wo.totalAmount);
        const paidAmount = wo.financialEntries.reduce(
          (sum, e) => sum + Number(e.amount),
          0
        );

        return {
          entityType: "WORK_ORDER",
          companyName: link.tenant.name,
          companyPhone: link.tenant.phone,
          companyLogoUrl: link.tenant.logoUrl,
          companyIban: link.tenant.iban,
          referenceNo: wo.orderNo,
          title: wo.title,
          customerFirstName: wo.customer.name.split(" ")[0] ?? "Müşteri",
          totalAmount,
          paidAmount,
          remainingBalance: Math.max(0, totalAmount - paidAmount),
          currency: link.tenant.currency,
          dueDate: wo.dueDate ? wo.dueDate.toISOString() : null,
          currentStageKey: wo.stageKey,
          stages,
          deliveryApprovedAt: wo.deliveryApprovedAt
            ? wo.deliveryApprovedAt.toISOString()
            : null,
          photos: wo.photos,
        };
      }

      const quote = await tx.quote.findFirst({
        where: { id: link.entityId, tenantId: link.tenantId },
        include: {
          customer: { select: { name: true } },
          lines: { select: { description: true }, take: 1 },
        },
      });
      if (!quote) return null;

      return {
        entityType: "QUOTE",
        companyName: link.tenant.name,
        companyPhone: link.tenant.phone,
        companyLogoUrl: link.tenant.logoUrl,
        companyIban: link.tenant.iban,
        referenceNo: quote.quoteNo,
        title: quote.lines[0]?.description ?? `Teklif ${quote.quoteNo}`,
        customerFirstName: quote.customer.name.split(" ")[0] ?? "Müşteri",
        totalAmount: Number(quote.total),
        paidAmount: 0,
        remainingBalance: Number(quote.total),
        currency: link.tenant.currency,
        dueDate: quote.validUntil ? quote.validUntil.toISOString() : null,
        quoteStatus: quote.status,
      };
    },
    dbClient
  );
}

export async function approvePublicQuoteByToken(token: string) {
  const link = await prisma.publicTrackingLink.findUnique({
    where: { token },
  });

  if (!link || !link.isActive || link.entityType !== "QUOTE") {
    throw new BusinessRuleError("INVALID_TOKEN", "Geçerli teklif linki bulunamadı.", 404);
  }

  return withTenantContext(link.tenantId, async (tx) => {
    const quote = await tx.quote.findFirst({
      where: { id: link.entityId, tenantId: link.tenantId },
    });

    if (!quote) {
      throw new BusinessRuleError("QUOTE_NOT_FOUND", "Teklif bulunamadı.", 404);
    }

    if (quote.status === "APPROVED") {
      return quote;
    }

    const updated = await tx.quote.update({
      where: { id: quote.id },
      data: { status: "APPROVED" },
    });

    await writeAuditLog(tx, {
      tenantId: link.tenantId,
      action: "PUBLIC_QUOTE_APPROVED",
      entityType: "Quote",
      entityId: quote.id,
      afterJson: { quoteNo: quote.quoteNo, via: "public_tracking_link" },
    });

    return updated;
  });
}

export async function confirmPublicDeliveryByToken(
  token: string,
  approverName?: string
) {
  const link = await prisma.publicTrackingLink.findUnique({
    where: { token },
  });

  if (!link || !link.isActive || link.entityType !== "WORK_ORDER") {
    throw new BusinessRuleError("INVALID_TOKEN", "Geçerli sipariş linki bulunamadı.", 404);
  }

  return withTenantContext(link.tenantId, async (tx) => {
    const wo = await tx.workOrder.findFirst({
      where: { id: link.entityId, tenantId: link.tenantId },
    });

    if (!wo) {
      throw new BusinessRuleError("WORK_ORDER_NOT_FOUND", "İş emri bulunamadı.", 404);
    }

    if (wo.deliveryApprovedAt) {
      return wo;
    }

    const updated = await tx.workOrder.update({
      where: { id: wo.id },
      data: {
        deliveryApprovedAt: new Date(),
        deliveryApprovedBy: approverName?.trim() || "Müşteri Dijital Onayı",
      },
    });

    await writeAuditLog(tx, {
      tenantId: link.tenantId,
      action: "PUBLIC_DELIVERY_CONFIRMED",
      entityType: "WorkOrder",
      entityId: wo.id,
      afterJson: {
        orderNo: wo.orderNo,
        approvedBy: updated.deliveryApprovedBy,
      },
    });

    return updated;
  });
}
