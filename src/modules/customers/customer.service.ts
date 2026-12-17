import { CustomerType, Prisma } from "@prisma/client";
import { z } from "zod";
import { withTenantContext } from "@/core/db/tenant-context";
import { writeAuditLog } from "@/core/auth/audit";

export const createCustomerSchema = z.object({
  type: z.nativeEnum(CustomerType).default("INDIVIDUAL"),
  name: z.string().trim().min(2, "Müşteri adı en az 2 karakter olmalıdır.").max(140),
  phone: z.string().trim().max(30).optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  address: z.string().trim().max(300).optional(),
  taxInfo: z.string().trim().max(100).optional(),
  customData: z.record(z.unknown()).default({}),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;

export async function listCustomers(tenantId: string) {
  return withTenantContext(tenantId, async (tx) => {
    return tx.customer.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
    });
  });
}

export async function createCustomer(
  tenantId: string,
  actorUserId: string,
  rawInput: CreateCustomerInput
) {
  const input = createCustomerSchema.parse(rawInput);

  return withTenantContext(tenantId, async (tx) => {
    const customer = await tx.customer.create({
      data: {
        tenantId,
        type: input.type,
        name: input.name,
        phone: input.phone || null,
        email: input.email || null,
        address: input.address || null,
        taxInfo: input.taxInfo || null,
        customData: input.customData as Prisma.InputJsonValue,
      },
    });

    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "CUSTOMER_CREATED",
      entityType: "Customer",
      entityId: customer.id,
      afterJson: { name: customer.name, type: customer.type },
    });

    return customer;
  });
}
