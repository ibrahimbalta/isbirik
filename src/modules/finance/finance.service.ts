import { FinancialEntryType, PaymentMethod } from "@prisma/client";
import { z } from "zod";
import { withTenantContext } from "@/core/db/tenant-context";
import { writeAuditLog } from "@/core/auth/audit";

export const createFinancialEntrySchema = z.object({
  customerId: z.string().uuid().optional(),
  workOrderId: z.string().uuid().optional(),
  type: z.nativeEnum(FinancialEntryType),
  method: z.nativeEnum(PaymentMethod).default("CASH"),
  amount: z.number().positive("Tutar sıfırdan büyük olmalıdır."),
  description: z.string().trim().max(300).optional(),
  entryDate: z.string().datetime().optional(),
});

export async function listFinancialEntries(tenantId: string) {
  return withTenantContext(tenantId, async (tx) => {
    return tx.financialEntry.findMany({
      where: { tenantId },
      include: {
        customer: { select: { id: true, name: true } },
        workOrder: { select: { id: true, orderNo: true, title: true } },
      },
      orderBy: { entryDate: "desc" },
      take: 100,
    });
  });
}

export async function createFinancialEntry(
  tenantId: string,
  actorUserId: string,
  rawInput: z.infer<typeof createFinancialEntrySchema>
) {
  const input = createFinancialEntrySchema.parse(rawInput);

  return withTenantContext(tenantId, async (tx) => {
    const entry = await tx.financialEntry.create({
      data: {
        tenantId,
        customerId: input.customerId || null,
        workOrderId: input.workOrderId || null,
        type: input.type,
        method: input.method,
        amount: input.amount,
        description: input.description || null,
        entryDate: input.entryDate ? new Date(input.entryDate) : new Date(),
        createdById: actorUserId,
      },
    });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "FINANCIAL_ENTRY_CREATED",
      entityType: "FinancialEntry",
      entityId: entry.id,
      afterJson: { type: entry.type, amount: input.amount, method: entry.method },
    });

    return entry;
  });
}
