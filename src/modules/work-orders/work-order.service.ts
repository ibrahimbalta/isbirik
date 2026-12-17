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
  dueDate: z.string().datetime().optional(),
  totalAmount: z.number().min(0).default(0),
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
        totalAmount: input.totalAmount,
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
