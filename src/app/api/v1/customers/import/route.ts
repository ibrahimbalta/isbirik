import { NextResponse } from "next/server";
import { CustomerType } from "@prisma/client";
import { z } from "zod";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { assertPermission } from "@/core/auth/rbac";
import { writeAuditLog } from "@/core/auth/audit";
import { withTenantContext } from "@/core/db/tenant-context";
import { handleApiError, unauthorizedResponse } from "@/core/http/api-response";
import {
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/core/security/rate-limit";
import { sanitizeSpreadsheetCell } from "@/core/security/validators";

const importRowSchema = z.object({
  name: z.string().trim().min(2).max(140),
  phone: z.string().trim().max(30).optional().nullable(),
  email: z.string().trim().max(120).optional().nullable(),
  address: z.string().trim().max(300).optional().nullable(),
  taxInfo: z.string().trim().max(100).optional().nullable(),
  type: z.nativeEnum(CustomerType).optional(),
});

const bulkImportSchema = z.object({
  rows: z.array(importRowSchema).min(1).max(500),
});

export async function POST(request: Request) {
  try {
    const rl = checkRateLimit(request, {
      namespace: "customers:import",
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds);
    }

    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "customers:write");

    const body = await request.json();
    const parsed = bulkImportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "İçe aktarılacak geçerli müşteri satırı bulunamadı (maks. 500 satır).",
          },
        },
        { status: 400 }
      );
    }

    const result = await withTenantContext(session.tenantId, async (tx) => {
      const existing = await tx.customer.findMany({
        where: { tenantId: session.tenantId },
        select: { name: true },
      });
      const existingNames = new Set(
        existing.map((c) => c.name.trim().toLocaleLowerCase("tr-TR"))
      );

      const created: {
        id: string;
        name: string;
        phone: string | null;
        type: CustomerType;
      }[] = [];
      let skipped = 0;

      for (const row of parsed.data.rows) {
        const key = row.name.trim().toLocaleLowerCase("tr-TR");
        if (existingNames.has(key)) {
          skipped++;
          continue;
        }
        existingNames.add(key);

        const cleanEmail =
          row.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)
            ? row.email
            : null;

        const customer = await tx.customer.create({
          data: {
            tenantId: session.tenantId,
            type: row.type ?? "INDIVIDUAL",
            name: sanitizeSpreadsheetCell(row.name),
            phone: row.phone ? sanitizeSpreadsheetCell(row.phone) : null,
            email: cleanEmail,
            address: row.address ? sanitizeSpreadsheetCell(row.address) : null,
            taxInfo: row.taxInfo ? sanitizeSpreadsheetCell(row.taxInfo) : null,
            customData: {},
          },
          select: { id: true, name: true, phone: true, type: true },
        });
        created.push(customer);
      }

      if (created.length > 0) {
        await writeAuditLog(tx, {
          tenantId: session.tenantId,
          actorUserId: session.userId,
          action: "CUSTOMER_BULK_IMPORTED",
          entityType: "Customer",
          afterJson: { importedCount: created.length, skippedCount: skipped },
        });
      }

      return { imported: created.length, skipped, customers: created };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error, "customers/import/POST");
  }
}
