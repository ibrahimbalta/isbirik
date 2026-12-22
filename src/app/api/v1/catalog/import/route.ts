import { NextResponse } from "next/server";
import { CatalogItemKind } from "@prisma/client";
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

const importItemSchema = z.object({
  name: z.string().trim().min(2).max(140),
  sku: z.string().trim().max(50).optional().nullable(),
  kind: z.nativeEnum(CatalogItemKind).optional(),
  unit: z.string().trim().min(1).max(20).optional(),
  stockQty: z.number().min(0).max(1_000_000).optional(),
  minStockQty: z.number().min(0).max(1_000_000).optional(),
  unitPrice: z.number().min(0).max(100_000_000).optional(),
  costPrice: z.number().min(0).max(100_000_000).optional(),
});

const bulkCatalogImportSchema = z.object({
  rows: z.array(importItemSchema).min(1).max(500),
});

export async function POST(request: Request) {
  try {
    const rl = checkRateLimit(request, {
      namespace: "catalog:import",
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds);
    }

    const session = await getVerifiedTenantSession();
    if (!session) return unauthorizedResponse();
    assertPermission(session.role, "catalog:write");

    const body = await request.json();
    const parsed = bulkCatalogImportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "İçe aktarılacak geçerli ürün/stok satırı bulunamadı (maks. 500 satır).",
          },
        },
        { status: 400 }
      );
    }

    const result = await withTenantContext(session.tenantId, async (tx) => {
      const existing = await tx.catalogItem.findMany({
        where: { tenantId: session.tenantId },
        select: { name: true },
      });
      const existingNames = new Set(
        existing.map((i) => i.name.trim().toLocaleLowerCase("tr-TR"))
      );

      const created: {
        id: string;
        name: string;
        kind: CatalogItemKind;
        unit: string;
        stockQty: number;
        minStockQty: number;
        unitPrice: number;
      }[] = [];
      let skipped = 0;

      for (const row of parsed.data.rows) {
        const key = row.name.trim().toLocaleLowerCase("tr-TR");
        if (existingNames.has(key)) {
          skipped++;
          continue;
        }
        existingNames.add(key);

        const item = await tx.catalogItem.create({
          data: {
            tenantId: session.tenantId,
            sku: row.sku ? sanitizeSpreadsheetCell(row.sku) : null,
            name: sanitizeSpreadsheetCell(row.name),
            kind: row.kind ?? "PRODUCT",
            unit: row.unit ? sanitizeSpreadsheetCell(row.unit) : "adet",
            stockQty: row.stockQty ?? 0,
            minStockQty: row.minStockQty ?? 5,
            unitPrice: row.unitPrice ?? 0,
            costPrice: row.costPrice ?? 0,
            customData: {},
          },
        });
        created.push({
          id: item.id,
          name: item.name,
          kind: item.kind,
          unit: item.unit,
          stockQty: Number(item.stockQty),
          minStockQty: Number(item.minStockQty),
          unitPrice: Number(item.unitPrice),
        });
      }

      if (created.length > 0) {
        await writeAuditLog(tx, {
          tenantId: session.tenantId,
          actorUserId: session.userId,
          action: "CATALOG_BULK_IMPORTED",
          entityType: "CatalogItem",
          afterJson: { importedCount: created.length, skippedCount: skipped },
        });
      }

      return { imported: created.length, skipped, items: created };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error, "catalog/import/POST");
  }
}
