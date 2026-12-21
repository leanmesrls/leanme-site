import { createHmac, timingSafeEqual } from "node:crypto";

const PREVIEW_LABEL = "future-cookie-anteprima";

function previewSecret(): string {
  return (
    process.env.FUTURE_COOKIE_PREVIEW_TOKEN?.trim() ||
    process.env.BREVO_API_KEY?.trim() ||
    process.env.SENDINBLUE_API_KEY?.trim() ||
    "future-cookie-anteprima-dev"
  );
}

export function createFutureCookiePreviewToken(): string {
  return createHmac("sha256", previewSecret())
    .update(PREVIEW_LABEL)
    .digest("hex")
    .slice(0, 32);
}

export function isFutureCookiePreviewToken(value: unknown): boolean {
  if (typeof value !== "string" || value.length !== 32) return false;
  const expected = Buffer.from(createFutureCookiePreviewToken());
  const received = Buffer.from(value);
  if (expected.length !== received.length) return false;
  return timingSafeEqual(expected, received);
}
