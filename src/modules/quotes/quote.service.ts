import { Prisma } from "@prisma/client";
import { z } from "zod";
import {
  TenantTransactionClient,
  withTenantContext,
} from "@/core/db/tenant-context";
import { writeAuditLog } from "@/core/auth/audit";
import { BusinessRuleError } from "@/modules/inventory/inventory.service";

export const createQuoteSchema = z.object({
  customerId: z.string().uuid(),
  discount: z.number().min(0).default(0),
  vatRate: z.number().min(0).max(100).default(20),
  validUntil: z.string().optional().nullable(),
  notes: z.string().max(1000).optional(),
  lines: z
    .array(
      z.object({
        catalogItemId: z.string().uuid().optional(),
        description: z.string().trim().min(1).max(200),
        quantity: z.number().positive(),
        unitPrice: z.number().min(0),
      })
    )
    .min(1, "Teklif en az bir kalem içermelidir."),
});

export async function listQuotes(tenantId: string) {
  return withTenantContext(tenantId, async (tx) => {
    return tx.quote.findMany({
      where: { tenantId },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        lines: true,
        workOrder: { select: { id: true, orderNo: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  });
}

export async function createQuote(
  tenantId: string,
  actorUserId: string,
  rawInput: z.infer<typeof createQuoteSchema>
) {
  const input = createQuoteSchema.parse(rawInput);

  const subtotal = input.lines.reduce(
    (sum, line) => sum + line.quantity * line.unitPrice,
    0
  );
  const taxableAmount = Math.max(0, subtotal - input.discount);
  const vatRate = input.vatRate ?? 20;
  const vatAmount = Math.round(taxableAmount * (vatRate / 100) * 100) / 100;
  const total = Math.round((taxableAmount + vatAmount) * 100) / 100;

  return withTenantContext(tenantId, async (tx) => {
    // IDOR / Cross-Tenant FK protection
    const customer = await tx.customer.findFirst({
      where: { id: input.customerId, tenantId },
      select: { id: true },
    });
    if (!customer) {
      throw new BusinessRuleError("CUSTOMER_NOT_FOUND", "Müşteri bulunamadı.", 404);
    }

    const catalogIds = input.lines
      .map((l) => l.catalogItemId)
      .filter((id): id is string => Boolean(id));
    if (catalogIds.length > 0) {
      const ownedItems = await tx.catalogItem.findMany({
        where: { id: { in: catalogIds }, tenantId },
        select: { id: true },
      });
      if (ownedItems.length !== new Set(catalogIds).size) {
        throw new BusinessRuleError("CATALOG_ITEM_NOT_FOUND", "Seçilen ürün/stok kalemi bulunamadı.", 404);
      }
    }

    const count = await tx.quote.count({ where: { tenantId } });
    const quoteNo = `TKL-${String(count + 1).padStart(4, "0")}`;

    const quote = await tx.quote.create({
      data: {
        tenantId,
        customerId: input.customerId,
        quoteNo,
        status: "DRAFT",
        subtotal,
        discount: input.discount,
        total,
        validUntil: input.validUntil ? new Date(input.validUntil) : null,
        notes: input.notes || null,
        customData: { vatRate, vatAmount },
        lines: {
          create: input.lines.map((line) => ({
            tenantId,
            catalogItemId: line.catalogItemId || null,
            description: line.description,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            total: line.quantity * line.unitPrice,
          })),
        },
      },
      include: { lines: true },
    });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "QUOTE_CREATED",
      entityType: "Quote",
      entityId: quote.id,
      afterJson: { quoteNo: quote.quoteNo, total },
    });

    return quote;
  });
}

/**
 * Idempotently converts a Quote into a WorkOrder inside an existing transaction.
 * Rejects duplicate conversions with QUOTE_ALREADY_CONVERTED.
 */
export async function convertQuoteToWorkOrderInTx(
  tx: TenantTransactionClient,
  tenantId: string,
  actorUserId: string,
  quoteId: string,
  initialStageKey: string
) {
  const quote = await tx.quote.findFirst({
    where: { id: quoteId, tenantId },
    include: {
      lines: true,
      workOrder: { select: { id: true, orderNo: true } },
    },
  });

  if (!quote) {
    throw new BusinessRuleError("QUOTE_NOT_FOUND", "Teklif bulunamadı.", 404);
  }

  if (quote.workOrder) {
    throw new BusinessRuleError(
      "QUOTE_ALREADY_CONVERTED",
      `Bu teklif zaten iş emrine dönüştürülmüş (${quote.workOrder.orderNo}).`,
      409
    );
  }

  const orderCount = await tx.workOrder.count({ where: { tenantId } });
  const orderNo = `IS-${String(orderCount + 1).padStart(4, "0")}`;

  // Expand BOM recipes when quote lines reference catalog items with recipes
  const expandedItems: {
    tenantId: string;
    catalogItemId: string | null;
    name: string;
    quantity: number;
    unitCost: number;
    deductFromStock: boolean;
  }[] = [];

  for (const line of quote.lines) {
    if (line.catalogItemId) {
      const recipes = await tx.recipeItem.findMany({
        where: { tenantId, parentItemId: line.catalogItemId },
        include: { componentItem: true },
      });
      if (recipes.length > 0) {
        for (const r of recipes) {
          expandedItems.push({
            tenantId,
            catalogItemId: r.componentItemId,
            name: r.componentItem.name,
            quantity: Number(r.quantity) * Number(line.quantity),
            unitCost: Number(r.componentItem.costPrice),
            deductFromStock: true,
          });
        }
        continue;
      }
    }

    expandedItems.push({
      tenantId,
      catalogItemId: line.catalogItemId,
      name: line.description,
      quantity: Number(line.quantity),
      unitCost: Number(line.unitPrice),
      deductFromStock: Boolean(line.catalogItemId),
    });
  }

  await tx.quote.update({
    where: { id: quote.id },
    data: { status: "APPROVED" },
  });

  const workOrder = await tx.workOrder.create({
    data: {
      tenantId,
      orderNo,
      customerId: quote.customerId,
      quoteId: quote.id,
      title: quote.lines[0]?.description ?? `Sipariş ${orderNo}`,
      stageKey: initialStageKey,
      totalAmount: quote.total,
      customData: quote.customData as Prisma.InputJsonValue,
      items: {
        create: expandedItems,
      },
    },
    include: { items: true },
  });

  await writeAuditLog(tx, {
    tenantId,
    actorUserId,
    action: "QUOTE_CONVERTED_TO_WORK_ORDER",
    entityType: "WorkOrder",
    entityId: workOrder.id,
    afterJson: { quoteNo: quote.quoteNo, orderNo: workOrder.orderNo },
  });

  return workOrder;
}

export async function convertQuoteToWorkOrder(
  tenantId: string,
  actorUserId: string,
  quoteId: string,
  initialStageKey: string
) {
  return withTenantContext(tenantId, async (tx) => {
    return convertQuoteToWorkOrderInTx(
      tx,
      tenantId,
      actorUserId,
      quoteId,
      initialStageKey
    );
  });
}
