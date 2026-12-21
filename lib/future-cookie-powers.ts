import { FUTURE_COOKIE, getSuperpowerById } from "@/lib/future-cookie";

export function normalizePowerIds(raw: unknown): string[] | null {
  if (
    !Array.isArray(raw) ||
    raw.length === 0 ||
    raw.length > FUTURE_COOKIE.superpowers.length
  ) {
    return null;
  }
  const ids: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string" || !getSuperpowerById(item)) return null;
    if (!ids.includes(item)) ids.push(item);
  }
  return ids.length > 0 ? ids : null;
}
