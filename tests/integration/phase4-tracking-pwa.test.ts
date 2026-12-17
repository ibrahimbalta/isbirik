import { describe, it, expect, vi } from "vitest";
import {
  buildWhatsAppShareUrl,
  generateTrackingToken,
  normalizeTurkishPhoneForWhatsApp,
  resolvePublicTrackingToken,
} from "@/modules/tracking/tracking.service";

describe("Phase 4 — Public Tracking Links, WhatsApp Sharing & Token Isolation", () => {
  it("generates unique cryptographically strong base64url tokens", () => {
    const t1 = generateTrackingToken();
    const t2 = generateTrackingToken();
    expect(t1.length).toBeGreaterThanOrEqual(32);
    expect(t1).not.toBe(t2);
    expect(/^[A-Za-z0-9_-]+$/.test(t1)).toBe(true);
  });

  it("normalizes Turkish mobile numbers into WhatsApp international format", () => {
    expect(normalizeTurkishPhoneForWhatsApp("0532 123 45 67")).toBe(
      "905321234567"
    );
    expect(normalizeTurkishPhoneForWhatsApp("5321234567")).toBe("905321234567");
    expect(normalizeTurkishPhoneForWhatsApp("+90 (532) 123-45-67")).toBe(
      "905321234567"
    );

    const url = buildWhatsAppShareUrl("0532 123 45 67", "Siparişiniz hazır");
    expect(url).toContain("https://wa.me/905321234567?text=");
  });

  it("rejects short, inactive, or expired tracking tokens cleanly", async () => {
    expect(await resolvePublicTrackingToken("short")).toBeNull();

    const expiredMockDb = {
      publicTrackingLink: {
        findUnique: vi.fn().mockResolvedValue({
          id: "link-1",
          tenantId: "11111111-1111-4111-8111-111111111111",
          token: "valid_length_token_1234567890",
          isActive: true,
          expiresAt: new Date(Date.now() - 60_000),
          tenant: { id: "t1", name: "Test", phone: null, currency: "TRY", status: "active" },
        }),
      },
    };

    expect(
      await resolvePublicTrackingToken(
        "valid_length_token_1234567890",
        expiredMockDb as never
      )
    ).toBeNull();

    const inactiveMockDb = {
      publicTrackingLink: {
        findUnique: vi.fn().mockResolvedValue({
          id: "link-2",
          tenantId: "11111111-1111-4111-8111-111111111111",
          token: "valid_length_token_1234567890",
          isActive: false,
          expiresAt: null,
          tenant: { id: "t1", name: "Test", phone: null, currency: "TRY", status: "active" },
        }),
      },
    };

    expect(
      await resolvePublicTrackingToken(
        "valid_length_token_1234567890",
        inactiveMockDb as never
      )
    ).toBeNull();
  });
});
