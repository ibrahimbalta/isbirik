import { describe, it, expect, vi } from "vitest";
import { hashPassword, verifyPassword } from "@/core/auth/password";
import { signSessionToken, verifySessionToken } from "@/core/auth/session";
import { assertPermission, ForbiddenError, hasPermission } from "@/core/auth/rbac";
import { createTenantSlug } from "@/core/auth/slug";
import { withTenantContext } from "@/core/db/tenant-context";

describe("Phase 1 — Core Security, Auth, RBAC & Tenant Context", () => {
  it("hashes and verifies passwords safely", async () => {
    const hash = await hashPassword("GucluSifre123!");
    expect(hash).not.toBe("GucluSifre123!");
    expect(await verifyPassword("GucluSifre123!", hash)).toBe(true);
    expect(await verifyPassword("YanlisSifre", hash)).toBe(false);
  });

  it("signs and verifies JWT session tokens and rejects tampered tokens", async () => {
    const token = await signSessionToken({
      userId: "11111111-1111-4111-8111-111111111111",
      tenantId: "22222222-2222-4222-8222-222222222222",
    });

    const verified = await verifySessionToken(token);
    expect(verified).toMatchObject({
      userId: "11111111-1111-4111-8111-111111111111",
      tenantId: "22222222-2222-4222-8222-222222222222",
    });

    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(await verifySessionToken(tampered)).toBeNull();
  });

  it("enforces RBAC permissions across roles", () => {
    expect(hasPermission("OWNER", "finance:delete")).toBe(true);
    expect(hasPermission("MANAGER", "finance:write")).toBe(true);
    expect(hasPermission("MANAGER", "finance:delete")).toBe(false);
    expect(hasPermission("TECHNICIAN", "work_orders:update_stage")).toBe(true);
    expect(hasPermission("TECHNICIAN", "finance:write")).toBe(false);
    expect(hasPermission("TECHNICIAN", "config:edit")).toBe(false);

    expect(() => assertPermission("TECHNICIAN", "finance:delete")).toThrow(
      ForbiddenError
    );
  });

  it("normalizes Turkish company names into clean tenant slugs", () => {
    expect(createTenantSlug("Şahin Özel Ölçü Mobilya İmalatı")).toBe(
      "sahin-ozel-olcu-mobilya-imalati"
    );
    expect(createTenantSlug("Çelik Soba & Döküm A.Ş.")).toBe(
      "celik-soba-dokum-a-s"
    );
  });

  it("rejects invalid tenant UUID before opening a DB transaction", async () => {
    const mockClient = {
      $transaction: vi.fn(),
    };

    await expect(
      withTenantContext("not-a-uuid", async () => "ok", mockClient as never)
    ).rejects.toThrow("INVALID_TENANT_CONTEXT");

    expect(mockClient.$transaction).not.toHaveBeenCalled();
  });

  it("sets PostgreSQL app.current_tenant_id locally inside transaction", async () => {
    const executeRaw = vi.fn().mockResolvedValue(1);
    const mockTx = { $executeRaw: executeRaw };
    const mockClient = {
      $transaction: vi.fn(async (fn: (tx: typeof mockTx) => Promise<unknown>) =>
        fn(mockTx)
      ),
    };

    const tenantId = "33333333-3333-4333-8333-333333333333";
    const result = await withTenantContext(
      tenantId,
      async () => "isolated-result",
      mockClient as never
    );

    expect(result).toBe("isolated-result");
    expect(executeRaw).toHaveBeenCalledTimes(2);
    const setConfigArgs = executeRaw.mock.calls[1];
    expect(setConfigArgs[1]).toBe(tenantId);
  });
});
