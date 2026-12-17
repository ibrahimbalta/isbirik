import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ForbiddenError } from "@/core/auth/rbac";
import { BusinessRuleError } from "@/modules/inventory/inventory.service";

export function handleApiError(error: unknown, context: string) {
  if (error instanceof ForbiddenError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message } },
      { status: 403 }
    );
  }
  if (error instanceof BusinessRuleError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message } },
      { status: error.statusCode }
    );
  }
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Girdi doğrulaması başarısız.",
          details: error.flatten().fieldErrors,
        },
      },
      { status: 400 }
    );
  }

  console.error(`[${context}] error:`, error);
  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "İşlem sırasında beklenmeyen bir hata oluştu.",
      },
    },
    { status: 500 }
  );
}

export function unauthorizedResponse() {
  return NextResponse.json(
    {
      error: {
        code: "UNAUTHORIZED",
        message: "Bu işlem için giriş yapmanız gerekir.",
      },
    },
    { status: 401 }
  );
}
