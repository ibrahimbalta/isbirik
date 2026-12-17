import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "./prisma";

const uuidSchema = z.string().uuid();

export type TenantTransactionClient = Prisma.TransactionClient;

/**
 * Executes a database operation inside a PostgreSQL transaction with
 * `app.current_tenant_id` set locally so Row Level Security (RLS) enforces
 * tenant isolation at the database engine level.
 */
export async function withTenantContext<T>(
  tenantId: string,
  operation: (tx: TenantTransactionClient) => Promise<T>,
  client: Pick<typeof prisma, "$transaction"> = prisma
): Promise<T> {
  const parsedTenantId = uuidSchema.safeParse(tenantId);
  if (!parsedTenantId.success) {
    throw new Error("INVALID_TENANT_CONTEXT");
  }

  return client.$transaction(async (tx) => {
    await tx.$executeRaw`SET LOCAL ROLE isbirik_app`;
    await tx.$executeRaw`SELECT set_config('app.current_tenant_id', ${parsedTenantId.data}, true)`;
    return operation(tx);
  });
}
