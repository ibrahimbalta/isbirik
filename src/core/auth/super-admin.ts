import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { verifyPassword } from "./password";
import { timingSafeEqualString } from "@/core/security/validators";

export const ADMIN_SESSION_COOKIE_NAME = "isbirik_admin_session";
const ADMIN_SESSION_DURATION_SECONDS = 60 * 60 * 12; // 12 hours
const DUMMY_BCRYPT_HASH =
  "$2b$10$CwTycUXWue0Thq9StjUM0uJ8lQ2v0wY7F9x8v7a6b5c4d3e2f1g0h";

function getAdminSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET must be configured in production.");
    }
    return new TextEncoder().encode("dev-only-insecure-session-secret-change-me");
  }
  return new TextEncoder().encode(`admin::${secret}`);
}

export function getConfiguredSuperAdminEmail(): string {
  return (process.env.SUPER_ADMIN_EMAIL ?? "").trim().toLowerCase();
}

export async function verifySuperAdminCredentials(
  email: string,
  password: string
): Promise<boolean> {
  const expectedEmail = getConfiguredSuperAdminEmail();
  const hash = process.env.SUPER_ADMIN_PASSWORD_HASH;
  if (!expectedEmail || !hash) {
    return false;
  }

  const normalized = email.trim().toLowerCase();
  const emailMatches = timingSafeEqualString(normalized, expectedEmail);
  const passwordMatches = await verifyPassword(
    password,
    emailMatches ? hash : DUMMY_BCRYPT_HASH
  ).catch(() => false);

  return emailMatches && passwordMatches;
}

export async function setAdminSessionCookie(email: string): Promise<void> {
  const token = await new SignJWT({ role: "SUPER_ADMIN" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email.trim().toLowerCase())
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_SESSION_DURATION_SECONDS}s`)
    .sign(getAdminSecret());

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: ADMIN_SESSION_DURATION_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE_NAME);
}

export interface VerifiedAdminSession {
  email: string;
  role: "SUPER_ADMIN";
}

export async function getVerifiedAdminSession(): Promise<VerifiedAdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getAdminSecret());
    if (
      payload.role !== "SUPER_ADMIN" ||
      typeof payload.sub !== "string" ||
      payload.sub.toLowerCase() !== getConfiguredSuperAdminEmail()
    ) {
      return null;
    }
    return {
      email: payload.sub,
      role: "SUPER_ADMIN",
    };
  } catch {
    return null;
  }
}
