import { Prisma } from "@prisma/client";
import { TenantTransactionClient } from "@/core/db/tenant-context";

export interface AuditLogInput {
  tenantId: string;
  actorUserId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  beforeJson?: Prisma.InputJsonValue;
  afterJson?: Prisma.InputJsonValue;
  ipAddress?: string;
}

export async function writeAuditLog(
  tx: TenantTransactionClient,
  input: AuditLogInput
): Promise<void> {
  await tx.auditLog.create({
    data: {
      tenantId: input.tenantId,
      actorUserId: input.actorUserId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      beforeJson: input.beforeJson,
      afterJson: input.afterJson,
      ipAddress: input.ipAddress,
    },
  });
}
