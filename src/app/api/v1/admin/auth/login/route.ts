import { NextResponse } from "next/server";
import { z } from "zod";
import {
  setAdminSessionCookie,
  verifySuperAdminCredentials,
} from "@/core/auth/super-admin";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "E-posta ve şifre gereklidir." } },
        { status: 400 }
      );
    }

    const ok = await verifySuperAdminCredentials(
      parsed.data.email,
      parsed.data.password
    );
    if (!ok) {
      return NextResponse.json(
        { error: { code: "INVALID_CREDENTIALS", message: "Yönetici e-posta veya şifresi hatalı." } },
        { status: 401 }
      );
    }

    await setAdminSessionCookie(parsed.data.email);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Giriş yapılamadı." } },
      { status: 500 }
    );
  }
}
