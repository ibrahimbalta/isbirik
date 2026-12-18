import { Prisma } from "@prisma/client";
import { z } from "zod";
import { withTenantContext } from "@/core/db/tenant-context";
import { writeAuditLog } from "@/core/auth/audit";
import { WorkspaceBlueprint } from "@/core/sector-engine/blueprint.schema";
import { BusinessRuleError } from "@/modules/inventory/inventory.service";

export const createCustomRecordSchema = z.object({
  entityKey: z.string().min(2).max(40),
  title: z.string().trim().min(1, "Kayıt başlığı zorunludur.").max(160),
  status: z.string().trim().max(40).default("Aktif"),
  data: z.record(z.unknown()).default({}),
});

export async function listCustomRecords(
  tenantId: string,
  entityKey?: string
) {
  return withTenantContext(tenantId, async (tx) => {
    return tx.customRecord.findMany({
      where: {
        tenantId,
        ...(entityKey ? { entityKey } : {}),
      },
      orderBy: { createdAt: "desc" },
    });
  });
}

const SYSTEM_ENTITY_KEYS = new Set(["__checks"]);

export async function createCustomRecord(
  tenantId: string,
  actorUserId: string,
  blueprint: WorkspaceBlueprint,
  rawInput: z.infer<typeof createCustomRecordSchema>
) {
  const input = createCustomRecordSchema.parse(rawInput);

  if (!SYSTEM_ENTITY_KEYS.has(input.entityKey)) {
    const entityDef = blueprint.customEntities.find(
      (e) => e.key === input.entityKey
    );
    if (!entityDef) {
      throw new BusinessRuleError(
        "UNKNOWN_CUSTOM_ENTITY",
        "Bu varlık türü işletme yapılandırmasında tanımlı değil.",
        400
      );
    }

    for (const field of entityDef.fields) {
      if (field.required) {
        const val = input.data[field.key];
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

  return withTenantContext(tenantId, async (tx) => {
    const record = await tx.customRecord.create({
      data: {
        tenantId,
        entityKey: input.entityKey,
        title: input.title,
        status: input.status,
        data: input.data as Prisma.InputJsonValue,
      },
    });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "CUSTOM_RECORD_CREATED",
      entityType: `CustomEntity:${input.entityKey}`,
      entityId: record.id,
      afterJson: { title: record.title, entityKey: record.entityKey },
    });

    return record;
  });
}

export async function updateCustomRecordStatus(
  tenantId: string,
  actorUserId: string,
  recordId: string,
  status: string
) {
  const trimmed = status.trim();
  if (!trimmed || trimmed.length > 40) {
    throw new BusinessRuleError("INVALID_STATUS", "Geçersiz durum değeri.", 400);
  }

  return withTenantContext(tenantId, async (tx) => {
    const existing = await tx.customRecord.findFirst({
      where: { id: recordId, tenantId },
    });
    if (!existing) {
      throw new BusinessRuleError("RECORD_NOT_FOUND", "Kayıt bulunamadı.", 404);
    }

    const updated = await tx.customRecord.update({
      where: { id: existing.id },
      data: { status: trimmed },
    });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "CUSTOM_RECORD_UPDATED",
      entityType: `CustomEntity:${existing.entityKey}`,
      entityId: existing.id,
      beforeJson: { status: existing.status },
      afterJson: { status: trimmed },
    });

    return updated;
  });
}

export async function deleteCustomRecord(
  tenantId: string,
  actorUserId: string,
  recordId: string
) {
  return withTenantContext(tenantId, async (tx) => {
    const existing = await tx.customRecord.findFirst({
      where: { id: recordId, tenantId },
    });
    if (!existing) {
      throw new BusinessRuleError("RECORD_NOT_FOUND", "Kayıt bulunamadı.", 404);
    }

    await tx.customRecord.delete({ where: { id: existing.id } });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "CUSTOM_RECORD_DELETED",
      entityType: `CustomEntity:${existing.entityKey}`,
      entityId: existing.id,
      beforeJson: { title: existing.title },
    });

    return { ok: true };
  });
}
