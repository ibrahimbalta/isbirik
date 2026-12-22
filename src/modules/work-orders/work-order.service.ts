import { Prisma } from "@prisma/client";
import { z } from "zod";
import {
  TenantTransactionClient,
  withTenantContext,
} from "@/core/db/tenant-context";
import { writeAuditLog } from "@/core/auth/audit";
import { WorkspaceBlueprint } from "@/core/sector-engine/blueprint.schema";
import {
  applyStockMovementInTx,
  BusinessRuleError,
} from "@/modules/inventory/inventory.service";

export const createWorkOrderSchema = z.object({
  customerId: z.string().uuid(),
  title: z.string().trim().min(2).max(160),
  stageKey: z.string().min(2).max(40).optional(),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  dueDate: z.string().optional(),
  reminderDate: z.string().optional(),
  reminderNote: z.string().trim().max(200).optional(),
  totalAmount: z.number().min(0).default(0),
  linkedRecordId: z.string().uuid().optional().or(z.literal("")),
  customData: z.record(z.unknown()).default({}),
  items: z
    .array(
      z.object({
        catalogItemId: z.string().uuid().optional(),
        name: z.string().trim().min(1).max(140),
        quantity: z.number().positive(),
        unitCost: z.number().min(0).default(0),
        deductFromStock: z.boolean().default(true),
      })
    )
    .default([]),
});

export function validateCustomDataAgainstBlueprint(
  blueprint: WorkspaceBlueprint,
  customData: Record<string, unknown>
): void {
  for (const field of blueprint.customFields.work_orders) {
    if (field.required) {
      const val = customData[field.key];
      if (val === undefined || val === null || String(val).trim() === "") {
        throw new BusinessRuleError(
          "MISSING_REQUIRED_FIELD",
          `${field.label} alanı zorunludur.`,
          400
        );
      }
    }
  }
}

export async function listWorkOrders(tenantId: string) {
  return withTenantContext(tenantId, async (tx) => {
    return tx.workOrder.findMany({
      where: { tenantId },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        items: true,
        photos: { orderBy: { createdAt: "desc" } },
        financialEntries: {
          where: { type: "COLLECTION" },
          select: { id: true, amount: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  });
}

export async function createWorkOrder(
  tenantId: string,
  actorUserId: string,
  blueprint: WorkspaceBlueprint,
  rawInput: z.infer<typeof createWorkOrderSchema>
) {
  const input = createWorkOrderSchema.parse(rawInput);
  validateCustomDataAgainstBlueprint(blueprint, input.customData);

  const stageKey = input.stageKey ?? blueprint.workflowStages[0].key;
  const stageExists = blueprint.workflowStages.some((s) => s.key === stageKey);
  if (!stageExists) {
    throw new BusinessRuleError("INVALID_STAGE", "Geçersiz iş akışı aşaması.", 400);
  }

  return withTenantContext(tenantId, async (tx) => {
    // IDOR / Cross-Tenant FK protection: verify referenced records belong to this tenant
    const customer = await tx.customer.findFirst({
      where: { id: input.customerId, tenantId },
      select: { id: true },
    });
    if (!customer) {
      throw new BusinessRuleError("CUSTOMER_NOT_FOUND", "Müşteri bulunamadı.", 404);
    }

    if (input.linkedRecordId) {
      const rec = await tx.customRecord.findFirst({
        where: { id: input.linkedRecordId, tenantId },
        select: { id: true },
      });
      if (!rec) {
        throw new BusinessRuleError("RECORD_NOT_FOUND", "Bağlı kayıt bulunamadı.", 404);
      }
    }

    const catalogIds = input.items
      .map((it) => it.catalogItemId)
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

    const count = await tx.workOrder.count({ where: { tenantId } });
    const orderNo = `IS-${String(count + 1).padStart(4, "0")}`;

    const workOrder = await tx.workOrder.create({
      data: {
        tenantId,
        orderNo,
        customerId: input.customerId,
        title: input.title,
        stageKey,
        priority: input.priority,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        reminderDate: input.reminderDate ? new Date(input.reminderDate) : null,
        reminderNote: input.reminderNote || null,
        totalAmount: input.totalAmount,
        linkedRecordId: input.linkedRecordId || null,
        customData: input.customData as Prisma.InputJsonValue,
        items: {
          create: input.items.map((it) => ({
            tenantId,
            catalogItemId: it.catalogItemId || null,
            name: it.name,
            quantity: it.quantity,
            unitCost: it.unitCost,
            deductFromStock: it.deductFromStock,
          })),
        },
      },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        items: true,
      },
    });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "WORK_ORDER_CREATED",
      entityType: "WorkOrder",
      entityId: workOrder.id,
      afterJson: { orderNo: workOrder.orderNo, stageKey },
    });

    return workOrder;
  });
}

/**
 * Moves a work order to a target stage defined in the tenant's blueprint.
 * If the stage triggers stock deduction and stock has not been deducted yet,
 * deducts all linked WorkOrderItems atomically and marks `stockDeducted = true`
 * to guarantee idempotency (never double-deducts).
 */
export async function transitionWorkOrderStageInTx(
  tx: TenantTransactionClient,
  tenantId: string,
  actorUserId: string,
  workOrderId: string,
  targetStageKey: string,
  blueprint: WorkspaceBlueprint
) {
  const stageDef = blueprint.workflowStages.find((s) => s.key === targetStageKey);
  if (!stageDef) {
    throw new BusinessRuleError("INVALID_STAGE", "Hedef aşama şablonda tanımlı değil.", 400);
  }

  const workOrder = await tx.workOrder.findFirst({
    where: { id: workOrderId, tenantId },
    include: { items: true },
  });

  if (!workOrder) {
    throw new BusinessRuleError("WORK_ORDER_NOT_FOUND", "İş emri bulunamadı.", 404);
  }

  let didDeductStock = workOrder.stockDeducted;

  if (stageDef.triggersStockDeduction && !workOrder.stockDeducted) {
    for (const item of workOrder.items) {
      if (item.deductFromStock && item.catalogItemId) {
        await applyStockMovementInTx(tx, tenantId, actorUserId, {
          catalogItemId: item.catalogItemId,
          type: "PRODUCTION_CONSUME",
          quantity: Number(item.quantity),
          referenceType: "WorkOrder",
          referenceId: workOrder.id,
          note: `${workOrder.orderNo} üretim sarfı`,
        });
      }
    }
    didDeductStock = true;
  }

  const updated = await tx.workOrder.update({
    where: { id: workOrder.id },
    data: {
      stageKey: targetStageKey,
      stockDeducted: didDeductStock,
    },
  });

  await writeAuditLog(tx, {
    tenantId,
    actorUserId,
    action: "WORK_ORDER_STAGE_CHANGED",
    entityType: "WorkOrder",
    entityId: workOrder.id,
    beforeJson: { stageKey: workOrder.stageKey, stockDeducted: workOrder.stockDeducted },
    afterJson: { stageKey: targetStageKey, stockDeducted: didDeductStock },
  });

  return updated;
}

export async function transitionWorkOrderStage(
  tenantId: string,
  actorUserId: string,
  workOrderId: string,
  targetStageKey: string,
  blueprint: WorkspaceBlueprint
) {
  return withTenantContext(tenantId, async (tx) => {
    return transitionWorkOrderStageInTx(
      tx,
      tenantId,
      actorUserId,
      workOrderId,
      targetStageKey,
      blueprint
    );
  });
}

import { createSafeImageDataUrlSchema } from "@/core/security/validators";

export const addPhotoSchema = z.object({
  label: z.string().trim().min(1).max(40).default("Fotoğraf"),
  dataUrl: createSafeImageDataUrlSchema(
    600_000,
    "Görsel boyutu çok büyük (maks. 450 KB sıkıştırılmış)."
  ),
});

export async function addWorkOrderPhoto(
  tenantId: string,
  actorUserId: string,
  workOrderId: string,
  rawInput: z.infer<typeof addPhotoSchema>
) {
  const input = addPhotoSchema.parse(rawInput);

  return withTenantContext(tenantId, async (tx) => {
    const wo = await tx.workOrder.findFirst({
      where: { id: workOrderId, tenantId },
      select: { id: true, orderNo: true },
    });
    if (!wo) {
      throw new BusinessRuleError("WORK_ORDER_NOT_FOUND", "İş emri bulunamadı.", 404);
    }

    const photo = await tx.workOrderPhoto.create({
      data: {
        tenantId,
        workOrderId: wo.id,
        label: input.label,
        dataUrl: input.dataUrl,
      },
    });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "WORK_ORDER_PHOTO_ADDED",
      entityType: "WorkOrderPhoto",
      entityId: photo.id,
      afterJson: { orderNo: wo.orderNo, label: photo.label },
    });

    return photo;
  });
}

export const addWorkOrderCostItemSchema = z.object({
  catalogItemId: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(140),
  quantity: z.number().positive(),
  unitCost: z.number().min(0),
  deductFromStock: z.boolean().default(false),
});

export async function addWorkOrderCostItem(
  tenantId: string,
  actorUserId: string,
  workOrderId: string,
  rawInput: z.infer<typeof addWorkOrderCostItemSchema>
) {
  const input = addWorkOrderCostItemSchema.parse(rawInput);

  return withTenantContext(tenantId, async (tx) => {
    const wo = await tx.workOrder.findFirst({
      where: { id: workOrderId, tenantId },
      select: { id: true, orderNo: true },
    });
    if (!wo) {
      throw new BusinessRuleError("WORK_ORDER_NOT_FOUND", "İş emri bulunamadı.", 404);
    }

    if (input.catalogItemId) {
      const cat = await tx.catalogItem.findFirst({
        where: { id: input.catalogItemId, tenantId },
        select: { id: true },
      });
      if (!cat) {
        throw new BusinessRuleError("CATALOG_ITEM_NOT_FOUND", "Ürün/stok kalemi bulunamadı.", 404);
      }
    }

    const item = await tx.workOrderItem.create({
      data: {
        tenantId,
        workOrderId: wo.id,
        catalogItemId: input.catalogItemId || null,
        name: input.name,
        quantity: input.quantity,
        unitCost: input.unitCost,
        deductFromStock: input.deductFromStock,
      },
    });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "WORK_ORDER_COST_ITEM_ADDED",
      entityType: "WorkOrderItem",
      entityId: item.id,
      afterJson: { orderNo: wo.orderNo, name: item.name, quantity: input.quantity, unitCost: input.unitCost },
    });

    return item;
  });
}

export const updateReminderSchema = z.object({
  reminderDate: z.string().nullable().optional(),
  reminderNote: z.string().trim().max(200).nullable().optional(),
  reminderSent: z.boolean().optional(),
});

export async function updateWorkOrderReminder(
  tenantId: string,
  actorUserId: string,
  workOrderId: string,
  rawInput: z.infer<typeof updateReminderSchema>
) {
  const input = updateReminderSchema.parse(rawInput);

  return withTenantContext(tenantId, async (tx) => {
    const wo = await tx.workOrder.findFirst({
      where: { id: workOrderId, tenantId },
      select: { id: true, orderNo: true },
    });
    if (!wo) {
      throw new BusinessRuleError("WORK_ORDER_NOT_FOUND", "İş emri bulunamadı.", 404);
    }

    const updated = await tx.workOrder.update({
      where: { id: wo.id },
      data: {
        ...(input.reminderDate !== undefined
          ? { reminderDate: input.reminderDate ? new Date(input.reminderDate) : null }
          : {}),
        ...(input.reminderNote !== undefined ? { reminderNote: input.reminderNote } : {}),
        ...(input.reminderSent !== undefined ? { reminderSent: input.reminderSent } : {}),
      },
    });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "WORK_ORDER_REMINDER_UPDATED",
      entityType: "WorkOrder",
      entityId: wo.id,
      afterJson: {
        orderNo: wo.orderNo,
        reminderDate: updated.reminderDate,
        reminderSent: updated.reminderSent,
      },
    });

    return updated;
  });
}

export const updateWorkOrderSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  totalAmount: z.number().min(0).optional(),
  dueDate: z.string().nullable().optional(),
});

export async function updateWorkOrderDetails(
  tenantId: string,
  actorUserId: string,
  workOrderId: string,
  rawInput: z.infer<typeof updateWorkOrderSchema>
) {
  const input = updateWorkOrderSchema.parse(rawInput);

  return withTenantContext(tenantId, async (tx) => {
    const existing = await tx.workOrder.findFirst({
      where: { id: workOrderId, tenantId },
    });
    if (!existing) {
      throw new BusinessRuleError("WORK_ORDER_NOT_FOUND", "İş emri bulunamadı.", 404);
    }

    const updated = await tx.workOrder.update({
      where: { id: existing.id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.totalAmount !== undefined ? { totalAmount: input.totalAmount } : {}),
        ...(input.dueDate !== undefined
          ? { dueDate: input.dueDate ? new Date(input.dueDate) : null }
          : {}),
      },
    });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "WORK_ORDER_UPDATED",
      entityType: "WorkOrder",
      entityId: existing.id,
      beforeJson: { title: existing.title, totalAmount: Number(existing.totalAmount) },
      afterJson: { title: updated.title, totalAmount: Number(updated.totalAmount) },
    });

    return updated;
  });
}

export async function deleteWorkOrder(
  tenantId: string,
  actorUserId: string,
  workOrderId: string
) {
  return withTenantContext(tenantId, async (tx) => {
    const existing = await tx.workOrder.findFirst({
      where: { id: workOrderId, tenantId },
    });
    if (!existing) {
      throw new BusinessRuleError("WORK_ORDER_NOT_FOUND", "İş emri bulunamadı.", 404);
    }

    await tx.workOrder.delete({ where: { id: existing.id } });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "WORK_ORDER_DELETED",
      entityType: "WorkOrder",
      entityId: existing.id,
      beforeJson: { orderNo: existing.orderNo, title: existing.title },
    });

    return { ok: true };
  });
}
