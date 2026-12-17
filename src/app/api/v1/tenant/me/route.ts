import { NextResponse } from "next/server";
import { getVerifiedTenantSession } from "@/core/auth/session";

export async function GET() {
  const session = await getVerifiedTenantSession();
  if (!session) {
    return NextResponse.json(
      {
        error: {
          code: "UNAUTHORIZED",
          message: "Oturum bulunamadı veya süresi doldu.",
        },
      },
      { status: 401 }
    );
  }

  return NextResponse.json({ session });
}
