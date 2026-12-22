import { NextRequest, NextResponse } from "next/server";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/**
 * Defense-in-depth CSRF Origin verification for state-changing API requests.
 * Rejects cross-origin browser requests whose Origin header does not match Host.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/") && MUTATING_METHODS.has(request.method)) {
    const origin = request.headers.get("origin");
    if (origin) {
      const host =
        request.headers.get("x-forwarded-host") || request.headers.get("host");
      try {
        const originHost = new URL(origin).host;
        if (host && originHost.toLowerCase() !== host.toLowerCase()) {
          return NextResponse.json(
            {
              error: {
                code: "CSRF_ORIGIN_MISMATCH",
                message: "Geçersiz istek kaynağı (CSRF koruması).",
              },
            },
            { status: 403 }
          );
        }
      } catch {
        return NextResponse.json(
          {
            error: {
              code: "CSRF_ORIGIN_INVALID",
              message: "Geçersiz istek kaynağı.",
            },
          },
          { status: 403 }
        );
      }
    }
  }

  const response = NextResponse.next();
  if (pathname.startsWith("/api/")) {
    response.headers.set("Cache-Control", "no-store, private, max-age=0");
    response.headers.set("Pragma", "no-cache");
    response.headers.set("X-Content-Type-Options", "nosniff");
  }
  return response;
}

export const config = {
  matcher: ["/api/:path*"],
};
