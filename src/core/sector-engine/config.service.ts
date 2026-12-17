import { ConfigSource, Prisma } from "@prisma/client";
import { withTenantContext } from "@/core/db/tenant-context";
import { writeAuditLog } from "@/core/auth/audit";
import {
  WorkspaceBlueprint,
  workspaceBlueprintSchema,
} from "./blueprint.schema";

export interface SaveBlueprintInput {
  tenantId: string;
  actorUserId: string;
  blueprint: WorkspaceBlueprint;
  source: ConfigSource;
}

export async function saveTenantBlueprint(input: SaveBlueprintInput) {
  const validated = workspaceBlueprintSchema.parse(input.blueprint);

  return withTenantContext(input.tenantId, async (tx) => {
    const latest = await tx.tenantConfigVersion.findFirst({
      where: { tenantId: input.tenantId },
      orderBy: { version: "desc" },
      select: { version: true, id: true, sectorKey: true },
    });

    const nextVersion = (latest?.version ?? 0) + 1;

    const created = await tx.tenantConfigVersion.create({
      data: {
        tenantId: input.tenantId,
        version: nextVersion,
        sectorKey: validated.sectorKey,
        blueprintJson: validated as unknown as Prisma.InputJsonValue,
        source: input.source,
        createdById: input.actorUserId,
      },
    });

    await tx.tenant.update({
      where: { id: input.tenantId },
      data: { activeConfigVersionId: created.id },
    });

    await writeAuditLog(tx, {
      tenantId: input.tenantId,
      actorUserId: input.actorUserId,
      action: "BLUEPRINT_UPDATED",
      entityType: "TenantConfigVersion",
      entityId: created.id,
      beforeJson: latest
        ? { version: latest.version, sectorKey: latest.sectorKey }
        : undefined,
      afterJson: {
        version: created.version,
        sectorKey: created.sectorKey,
        source: created.source,
      },
    });

    // Smart Demo Seed on first onboarding if tenant has no work orders yet
    if (nextVersion === 1) {
      const existingOrders = await tx.workOrder.count({
        where: { tenantId: input.tenantId },
      });
      if (existingOrders === 0) {
        const demoCustomer = await tx.customer.create({
          data: {
            tenantId: input.tenantId,
            name: `Örnek ${validated.terminology.customer} (Demo)`,
            phone: "0532 000 00 00",
            type: "INDIVIDUAL",
            isDemo: true,
          },
        });

        const firstStage = validated.workflowStages[0]?.key ?? "new";
        const secondStage = validated.workflowStages[1]?.key ?? firstStage;
        const inThreeDays = new Date(Date.now() + 3 * 86400 * 1000);
        const inSevenDays = new Date(Date.now() + 7 * 86400 * 1000);

        await tx.workOrder.createMany({
          data: [
            {
              tenantId: input.tenantId,
              orderNo: "DEMO-001",
              customerId: demoCustomer.id,
              title: `Örnek ${validated.terminology.workOrder} #1`,
              stageKey: firstStage,
              dueDate: inThreeDays,
              totalAmount: 25000,
              isDemo: true,
            },
            {
              tenantId: input.tenantId,
              orderNo: "DEMO-002",
              customerId: demoCustomer.id,
              title: `Örnek ${validated.terminology.workOrder} #2`,
              stageKey: secondStage,
              dueDate: inSevenDays,
              totalAmount: 42000,
              isDemo: true,
            },
          ],
        });
      }
    }

    return created;
  });
}

export async function getActiveTenantBlueprint(
  tenantId: string
): Promise<{ version: number; blueprint: WorkspaceBlueprint } | null> {
  return withTenantContext(tenantId, async (tx) => {
    const latest = await tx.tenantConfigVersion.findFirst({
      where: { tenantId },
      orderBy: { version: "desc" },
    });

    if (!latest) return null;

    const parsed = workspaceBlueprintSchema.safeParse(latest.blueprintJson);
    if (!parsed.success) return null;

    return {
      version: latest.version,
      blueprint: parsed.data,
    };
  });
}
