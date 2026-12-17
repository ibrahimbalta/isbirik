import { MembershipRole } from "@prisma/client";

export type Permission =
  | "tenant:manage"
  | "config:edit"
  | "members:manage"
  | "customers:read"
  | "customers:write"
  | "catalog:read"
  | "catalog:write"
  | "inventory:move"
  | "quotes:read"
  | "quotes:write"
  | "work_orders:read"
  | "work_orders:write"
  | "work_orders:update_stage"
  | "finance:read"
  | "finance:write"
  | "finance:delete"
  | "audit:read";

const ROLE_PERMISSIONS: Record<MembershipRole, ReadonlySet<Permission>> = {
  OWNER: new Set<Permission>([
    "tenant:manage",
    "config:edit",
    "members:manage",
    "customers:read",
    "customers:write",
    "catalog:read",
    "catalog:write",
    "inventory:move",
    "quotes:read",
    "quotes:write",
    "work_orders:read",
    "work_orders:write",
    "work_orders:update_stage",
    "finance:read",
    "finance:write",
    "finance:delete",
    "audit:read",
  ]),
  MANAGER: new Set<Permission>([
    "config:edit",
    "members:manage",
    "customers:read",
    "customers:write",
    "catalog:read",
    "catalog:write",
    "inventory:move",
    "quotes:read",
    "quotes:write",
    "work_orders:read",
    "work_orders:write",
    "work_orders:update_stage",
    "finance:read",
    "finance:write",
    "audit:read",
  ]),
  STAFF: new Set<Permission>([
    "customers:read",
    "customers:write",
    "catalog:read",
    "inventory:move",
    "quotes:read",
    "quotes:write",
    "work_orders:read",
    "work_orders:write",
    "work_orders:update_stage",
    "finance:read",
  ]),
  TECHNICIAN: new Set<Permission>([
    "customers:read",
    "catalog:read",
    "work_orders:read",
    "work_orders:update_stage",
  ]),
};

export class ForbiddenError extends Error {
  readonly statusCode = 403;
  readonly code = "FORBIDDEN";

  constructor(permission: Permission) {
    super(`Bu işlem için yetkiniz bulunmuyor: ${permission}`);
    this.name = "ForbiddenError";
  }
}

export function hasPermission(
  role: MembershipRole,
  permission: Permission
): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export function assertPermission(
  role: MembershipRole,
  permission: Permission
): void {
  if (!hasPermission(role, permission)) {
    throw new ForbiddenError(permission);
  }
}
