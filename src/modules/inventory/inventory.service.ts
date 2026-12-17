import { CatalogItemKind, MovementType, Prisma } from "@prisma/client";
import { z } from "zod";
import {
  TenantTransactionClient,
  withTenantContext,
} from "@/core/db/tenant-context";
import { writeAuditLog } from "@/core/auth/audit";

export class BusinessRuleError extends Error {
  readonly code: string;
  readonly statusCode: number;

  constructor(code: string, message: string, statusCode = 400) {
    super(message);
    this.name = "BusinessRuleError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export const createCatalogItemSchema = z.object({
  sku: z.string().trim().max(50).optional(),
  name: z.string().trim().min(2).max(140),
  kind: z.nativeEnum(CatalogItemKind).default("PRODUCT"),
  unit: z.string().trim().min(1).max(20).default("adet"),
  unitPrice: z.number().min(0).default(0),
  costPrice: z.number().min(0).default(0),
  stockQty: z.number().min(0).default(0),
  minStockQty: z.number().min(0).default(0),
  customData: z.record(z.unknown()).default({}),
});

export const stockMovementSchema = z.object({
  catalogItemId: z.string().uuid(),
  type: z.nativeEnum(MovementType),
  quantity: z.number().positive("Miktar sıfırdan büyük olmalıdır."),
  referenceType: z.string().max(40).optional(),
  referenceId: z.string().uuid().optional(),
  note: z.string().max(240).optional(),
});

export async function listCatalogItems(tenantId: string) {
  return withTenantContext(tenantId, async (tx) => {
    return tx.catalogItem.findMany({
      where: { tenantId },
      include: {
        parentRecipes: {
          include: { componentItem: { select: { id: true, name: true, unit: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  });
}

export async function createCatalogItem(
  tenantId: string,
  actorUserId: string,
  rawInput: z.infer<typeof createCatalogItemSchema>
) {
  const input = createCatalogItemSchema.parse(rawInput);

  return withTenantContext(tenantId, async (tx) => {
    const item = await tx.catalogItem.create({
      data: {
        tenantId,
        sku: input.sku || null,
        name: input.name,
        kind: input.kind,
        unit: input.unit,
        unitPrice: input.unitPrice,
        costPrice: input.costPrice,
        stockQty: input.stockQty,
        minStockQty: input.minStockQty,
        customData: input.customData as Prisma.InputJsonValue,
      },
    });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "CATALOG_ITEM_CREATED",
      entityType: "CatalogItem",
      entityId: item.id,
      afterJson: { name: item.name, kind: item.kind, stockQty: input.stockQty },
    });

    return item;
  });
}

/**
 * Applies a stock movement inside an existing tenant transaction, strictly
 * preventing negative stock balances.
 */
export async function applyStockMovementInTx(
  tx: TenantTransactionClient,
  tenantId: string,
  actorUserId: string,
  rawInput: z.infer<typeof stockMovementSchema>
) {
  const input = stockMovementSchema.parse(rawInput);

  const item = await tx.catalogItem.findFirst({
    where: { id: input.catalogItemId, tenantId },
  });

  if (!item) {
    throw new BusinessRuleError("ITEM_NOT_FOUND", "Stok kalemi bulunamadı.", 404);
  }

  const currentQty = Number(item.stockQty);
  const isDeduction =
    input.type === "OUT" || input.type === "PRODUCTION_CONSUME";
  const nextQty = isDeduction
    ? currentQty - input.quantity
    : currentQty + input.quantity;

  if (nextQty < 0) {
    throw new BusinessRuleError(
      "INSUFFICIENT_STOCK",
      `${item.name} için yetersiz stok (mevcut: ${currentQty} ${item.unit}, istenen: ${input.quantity} ${item.unit}).`,
      409
    );
  }

  const updated = await tx.catalogItem.update({
    where: { id: item.id },
    data: { stockQty: nextQty },
  });

  const movement = await tx.inventoryMovement.create({
    data: {
      tenantId,
      catalogItemId: item.id,
      type: input.type,
      quantity: input.quantity,
      referenceType: input.referenceType,
      referenceId: input.referenceId,
      note: input.note,
      createdById: actorUserId,
    },
  });

  return { item: updated, movement };
}

export async function recordStockMovement(
  tenantId: string,
  actorUserId: string,
  rawInput: z.infer<typeof stockMovementSchema>
) {
  return withTenantContext(tenantId, async (tx) => {
    return applyStockMovementInTx(tx, tenantId, actorUserId, rawInput);
  });
}

export const upsertRecipeItemSchema = z.object({
  componentItemId: z.string().uuid(),
  quantity: z.number().positive("Reçete miktarı sıfırdan büyük olmalıdır."),
});

export async function upsertRecipeComponent(
  tenantId: string,
  actorUserId: string,
  parentItemId: string,
  rawInput: z.infer<typeof upsertRecipeItemSchema>
) {
  const input = upsertRecipeItemSchema.parse(rawInput);
  if (parentItemId === input.componentItemId) {
    throw new BusinessRuleError(
      "SELF_RECIPE_NOT_ALLOWED",
      "Bir ürün kendi reçetesine bileşen olarak eklenemez.",
      400
    );
  }

  return withTenantContext(tenantId, async (tx) => {
    const recipe = await tx.recipeItem.upsert({
      where: {
        tenantId_parentItemId_componentItemId: {
          tenantId,
          parentItemId,
          componentItemId: input.componentItemId,
        },
      },
      update: { quantity: input.quantity },
      create: {
        tenantId,
        parentItemId,
        componentItemId: input.componentItemId,
        quantity: input.quantity,
      },
      include: {
        componentItem: { select: { id: true, name: true, unit: true } },
      },
    });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "RECIPE_COMPONENT_SAVED",
      entityType: "RecipeItem",
      entityId: recipe.id,
      afterJson: {
        parentItemId,
        componentItemId: input.componentItemId,
        quantity: input.quantity,
      },
    });

    return recipe;
  });
}
