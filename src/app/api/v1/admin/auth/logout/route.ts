import { NextResponse } from "next/server";
import { clearAdminSessionCookie } from "@/core/auth/super-admin";

export async function POST() {
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
