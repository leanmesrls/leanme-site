import { FUTURE_COOKIE, getSuperpowerById } from "@/lib/future-cookie";

export interface FutureCookieEntry {
  name: string;
  powerIds: string[];
}

function jotformConfig() {
  return {
    apiKey: process.env.JOTFORM_API_KEY?.trim() ?? "",
    formId: process.env.JOTFORM_FUTURE_COOKIE_FORM_ID?.trim() ?? "",
    nameQid: process.env.JOTFORM_FUTURE_COOKIE_NAME_QID?.trim() ?? "",
    powersQid: process.env.JOTFORM_FUTURE_COOKIE_POWERS_QID?.trim() ?? "",
  };
}

export function isFutureCookieJotformConfigured(): boolean {
  const config = jotformConfig();
  return Boolean(
    config.apiKey && config.formId && config.nameQid && config.powersQid
  );
}

export function normalizePowerIds(raw: unknown): string[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > FUTURE_COOKIE.superpowers.length) {
    return null;
  }
  const ids: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string" || !getSuperpowerById(item)) return null;
    if (!ids.includes(item)) ids.push(item);
  }
  return ids.length > 0 ? ids : null;
}

export async function submitFutureCookieEntry(
  entry: FutureCookieEntry
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const config = jotformConfig();
  if (!isFutureCookieJotformConfigured()) {
    return {
      ok: false,
      status: 503,
      error: "Registrazione JotForm non configurata.",
    };
  }

  const powers = entry.powerIds
    .map((id) => getSuperpowerById(id)?.name)
    .filter((name): name is string => Boolean(name));

  const body = new URLSearchParams();
  body.set(`submission[${config.nameQid}]`, entry.name);
  body.set(`submission[${config.powersQid}]`, powers.join(", "));

  const response = await fetch(
    `https://api.jotform.com/form/${encodeURIComponent(config.formId)}/submissions?apiKey=${encodeURIComponent(config.apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    }
  );

  if (!response.ok) {
    return {
      ok: false,
      status: 502,
      error: "JotForm non ha registrato la partecipazione.",
    };
  }

  return { ok: true };
}
