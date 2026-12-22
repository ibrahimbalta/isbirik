import { describe, expect, it } from "vitest";
import {
  createSafeImageDataUrlSchema,
  escapeHtml,
  sanitizeSpreadsheetCell,
  sha256Hex,
  timingSafeEqualString,
} from "@/core/security/validators";
import { checkRateLimit } from "@/core/security/rate-limit";
import { derivePasswordVersion } from "@/core/auth/session";

describe("Security Hardening", () => {
  it("rejects SVG XSS and javascript: URIs in image upload validator", () => {
    const schema = createSafeImageDataUrlSchema(50_000, "Too large");

    expect(
      schema.safeParse("data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+").success
    ).toBe(false);
    expect(schema.safeParse("javascript:alert(1)").success).toBe(false);
    expect(schema.safeParse("https://evil.example/logo.png").success).toBe(false);

    // Valid 1x1 PNG data URL
    expect(
      schema.safeParse(
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
      ).success
    ).toBe(true);
  });

  it("escapes HTML special characters in email templates", () => {
    expect(escapeHtml(`<script>alert("xss")</script>`)).toBe(
      "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"
    );
  });

  it("enforces rate limits per IP and namespace", () => {
    const req = new Request("https://isbirik.netlify.app/api/v1/auth/login", {
      headers: { "x-nf-client-connection-ip": "203.0.113.42" },
    });

    const ns = `test:rl:${Date.now()}`;
    expect(checkRateLimit(req, { namespace: ns, limit: 2, windowMs: 60_000 }).allowed).toBe(true);
    expect(checkRateLimit(req, { namespace: ns, limit: 2, windowMs: 60_000 }).allowed).toBe(true);

    const blocked = checkRateLimit(req, { namespace: ns, limit: 2, windowMs: 60_000 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("compares secrets safely and hashes reset tokens with SHA-256", () => {
    expect(timingSafeEqualString("admin@isbirik.com", "admin@isbirik.com")).toBe(true);
    expect(timingSafeEqualString("admin@isbirik.com", "other@isbirik.com")).toBe(false);
    expect(timingSafeEqualString("short", "much-longer-string")).toBe(false);

    const h = sha256Hex("sample-reset-token");
    expect(h).toHaveLength(64);
    expect(h).toBe(sha256Hex("sample-reset-token"));
  });

  it("neutralizes Excel/CSV formula injection prefixes", () => {
    expect(sanitizeSpreadsheetCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(sanitizeSpreadsheetCell("+1+1")).toBe("'+1+1");
    expect(sanitizeSpreadsheetCell("@SUM(A1:A2)")).toBe("'@SUM(A1:A2)");
    expect(sanitizeSpreadsheetCell("Aksoy Mobilya")).toBe("Aksoy Mobilya");
  });

  it("changes password version fingerprint whenever password hash changes", () => {
    const pv1 = derivePasswordVersion("$2b$10$hashVersionOneExample");
    const pv2 = derivePasswordVersion("$2b$10$hashVersionTwoExample");
    expect(pv1).toHaveLength(16);
    expect(pv1).not.toBe(pv2);
  });
});
