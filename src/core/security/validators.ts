import crypto from "crypto";
import { z } from "zod";

/**
 * Only allows raster image data URLs (PNG, JPEG, WEBP, GIF).
 * Explicitly rejects `data:image/svg+xml` (Stored XSS vector) and `javascript:`.
 */
const SAFE_RASTER_DATA_URL_REGEX =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/;

export function createSafeImageDataUrlSchema(maxLength: number, message: string) {
  return z
    .string()
    .max(maxLength, message)
    .refine((val) => SAFE_RASTER_DATA_URL_REGEX.test(val), {
      message:
        "Yalnızca PNG, JPG, WEBP veya GIF görselleri kabul edilir (SVG veya harici betik kabul edilmez).",
    });
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

export function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    // Compare against self to avoid leaking length via timing
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Neutralizes Excel / CSV formula injection prefixes (`=`, `+`, `-`, `@`, tab, CR)
 * so imported text cannot execute formulas when re-exported to Excel.
 */
export function sanitizeSpreadsheetCell(value: string): string {
  const trimmed = value.trim();
  if (/^[=+\-@\t\r]/.test(trimmed)) {
    return `'${trimmed}`;
  }
  return trimmed;
}
