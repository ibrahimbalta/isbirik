import { describe, it, expect } from "vitest";
import { prisma } from "@/core/db/prisma";
import { withTenantContext } from "@/core/db/tenant-context";

const hasDatabase = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDatabase)(
  "Phase 5 — Live PostgreSQL Multi-Tenant RLS Isolation",
  () => {
    it("isolates Tenant A and Tenant B customers strictly at the PostgreSQL RLS layer", async () => {
      const suffix = Date.now().toString(36);
      const tenantA = await prisma.tenant.create({
        data: { name: "RLS Test A", slug: `rls-a-${suffix}` },
      });
      const tenantB = await prisma.tenant.create({
        data: { name: "RLS Test B", slug: `rls-b-${suffix}` },
      });

      try {
        const customerB = await withTenantContext(tenantB.id, async (tx) => {
          return tx.customer.create({
            data: {
              tenantId: tenantB.id,
              name: "Gizli Müşteri B",
              type: "COMPANY",
            },
          });
        });

        // Tenant A queries customers WITHOUT any tenantId WHERE filter — RLS MUST return 0 rows!
        const leakedToA = await withTenantContext(tenantA.id, async (tx) => {
          return tx.customer.findMany({
            where: { id: customerB.id },
          });
        });

        expect(leakedToA).toHaveLength(0);

        // Tenant B queries its own customer — MUST return 1 row
        const visibleToB = await withTenantContext(tenantB.id, async (tx) => {
          return tx.customer.findMany({
            where: { id: customerB.id },
          });
        });

        expect(visibleToB).toHaveLength(1);
        expect(visibleToB[0].name).toBe("Gizli Müşteri B");
      } finally {
        await prisma.tenant.deleteMany({
          where: { id: { in: [tenantA.id, tenantB.id] } },
        });
      }
    }, 20000);
  }
);
