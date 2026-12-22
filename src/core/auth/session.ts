import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { MembershipRole } from "@prisma/client";
import { prisma } from "@/core/db/prisma";
import { sha256Hex, timingSafeEqualString } from "@/core/security/validators";

export const SESSION_COOKIE_NAME = "isbirik_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: string;
  tenantId: string;
  /** Short password-hash fingerprint to revoke all sessions immediately on password change */
  pv?: string;
  iat?: number;
}

export function derivePasswordVersion(passwordHash: string): string {
  return sha256Hex(passwordHash).slice(0, 16);
}

export interface VerifiedTenantSession {
  userId: string;
  tenantId: string;
  role: MembershipRole;
  email: string;
  fullName: string;
  tenantName: string;
  tenantSlug: string;
}

function getSessionSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET must be configured in production.");
    }
    return new TextEncoder().encode("dev-only-insecure-session-secret-change-me");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    tenantId: payload.tenantId,
    ...(payload.pv ? { pv: payload.pv } : {}),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSessionSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSessionSecret());
    if (
      typeof payload.sub !== "string" ||
      typeof payload.tenantId !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.sub,
      tenantId: payload.tenantId,
      pv: typeof payload.pv === "string" ? payload.pv : undefined,
      iat: typeof payload.iat === "number" ? payload.iat : undefined,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Resolves and verifies the active session against the database Membership table.
 * Never trusts any client-supplied tenantId.
 */
export async function getVerifiedTenantSession(): Promise<VerifiedTenantSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const decoded = await verifySessionToken(token);
  if (!decoded) return null;

  const membership = await prisma.membership.findUnique({
    where: {
      userId_tenantId: {
        userId: decoded.userId,
        tenantId: decoded.tenantId,
      },
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          passwordHash: true,
          updatedAt: true,
        },
      },
      tenant: { select: { id: true, name: true, slug: true, status: true } },
    },
  });

  if (!membership || membership.tenant.status !== "active") {
    return null;
  }

  // Revoke session immediately if the user's password was changed/reset after issuance
  const currentPv = derivePasswordVersion(membership.user.passwordHash);
  if (decoded.pv) {
    if (!timingSafeEqualString(decoded.pv, currentPv)) {
      return null;
    }
  } else if (
    decoded.iat &&
    membership.user.updatedAt.getTime() > decoded.iat * 1000 + 2000
  ) {
    return null;
  }

  return {
    userId: membership.user.id,
    tenantId: membership.tenant.id,
    role: membership.role,
    email: membership.user.email,
    fullName: membership.user.fullName,
    tenantName: membership.tenant.name,
    tenantSlug: membership.tenant.slug,
  };
}
