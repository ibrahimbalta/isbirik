import { MembershipRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/core/db/prisma";
import { withTenantContext } from "@/core/db/tenant-context";
import { hashPassword } from "@/core/auth/password";
import { writeAuditLog } from "@/core/auth/audit";
import { BusinessRuleError } from "@/modules/inventory/inventory.service";

export const addMemberSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(128).optional(),
  role: z.enum(["MANAGER", "STAFF", "TECHNICIAN"]),
});

export async function listTenantMembers(tenantId: string) {
  return prisma.membership.findMany({
    where: { tenantId },
    include: {
      user: { select: { id: true, fullName: true, email: true, phone: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function addTenantMember(
  tenantId: string,
  actorUserId: string,
  rawInput: z.infer<typeof addMemberSchema>
) {
  const input = addMemberSchema.parse(rawInput);

  let user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) {
    if (!input.password) {
      throw new BusinessRuleError(
        "PASSWORD_REQUIRED",
        "Yeni kullanıcı için geçici bir şifre (en az 8 karakter) belirleyin.",
        400
      );
    }
    const passwordHash = await hashPassword(input.password);
    user = await prisma.user.create({
      data: {
        email: input.email,
        fullName: input.fullName,
        passwordHash,
        locale: "tr",
      },
    });
  }

  const existingMembership = await prisma.membership.findUnique({
    where: { userId_tenantId: { userId: user.id, tenantId } },
  });

  if (existingMembership) {
    throw new BusinessRuleError(
      "ALREADY_MEMBER",
      "Bu e-posta zaten işletme ekibinde kayıtlı.",
      409
    );
  }

  const membership = await prisma.membership.create({
    data: {
      userId: user.id,
      tenantId,
      role: input.role as MembershipRole,
    },
    include: {
      user: { select: { id: true, fullName: true, email: true, phone: true } },
    },
  });

  await withTenantContext(tenantId, async (tx) => {
    await writeAuditLog(tx, {
      tenantId,
      actorUserId,
      action: "MEMBER_ADDED",
      entityType: "Membership",
      entityId: membership.id,
      afterJson: { email: user.email, role: membership.role },
    });
  });

  return membership;
}
