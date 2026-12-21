import { listBrevoApiKeys, parseBrevoError } from "@/lib/brevo-api-key";
import { getSuperpowerById } from "@/lib/future-cookie";

export interface FutureCookieMailEntry {
  name: string;
  powerIds: string[];
  preview: boolean;
}

function parseFrom(
  raw: string
): { name?: string; email: string } | null {
  const trimmed = raw.trim();
  const matched = trimmed.match(/^(.*)<([^>]+)>$/);
  if (matched) {
    const name = matched[1].trim().replace(/^"|"$/g, "");
    const email = matched[2].trim();
    if (!email.includes("@")) return null;
    return name ? { name, email } : { email };
  }
  if (!trimmed.includes("@")) return null;
  return { email: trimmed };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function isFutureCookieMailConfigured(): boolean {
  return listBrevoApiKeys().length > 0;
}

export async function sendFutureCookieMail(
  entry: FutureCookieMailEntry
): Promise<
  | { ok: true }
  | {
      ok: false;
      status: number;
      error: string;
      brevoStatus?: number;
      brevoCode?: string;
      brevoMessage?: string;
    }
> {
  const apiKeys = listBrevoApiKeys();
  if (apiKeys.length === 0) {
    return {
      ok: false,
      status: 503,
      error: "Invio email non configurato.",
    };
  }

  const to =
    process.env.FUTURE_COOKIE_NOTIFY_TO?.trim() || "luana.martuzzi@leanme.it";
  const from = parseFrom(
    process.env.FUTURE_COOKIE_NOTIFY_FROM?.trim() ||
      process.env.TERESA_NOTIFY_FROM?.trim() ||
      "LeanMe <info@leanme.it>"
  );
  if (!from) {
    return {
      ok: false,
      status: 503,
      error: "Mittente email non valido.",
    };
  }

  const powers = entry.powerIds
    .map((id) => getSuperpowerById(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const powerNames = powers.map((item) => item.name).join(", ");
  const when = new Intl.DateTimeFormat("it-IT", {
    timeZone: "Europe/Rome",
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date());

  const subject = entry.preview
    ? `Anteprima Future Cookie — ${entry.name}: ${powerNames}`
    : `Future Cookie 2027 — ${entry.name}: ${powerNames}`;

  const lines = [
    entry.preview
      ? "Partecipazione di anteprima a The Future Cookie 2027."
      : "Nuova partecipazione a The Future Cookie 2027.",
    "",
    `Nome: ${entry.name}`,
    `Superpoteri: ${powerNames}`,
    "",
    ...powers.map((item) => `- ${item.name}: ${item.commitment}`),
    "",
    `Quando: ${when} (Europe/Rome)`,
  ];
  const textContent = lines.join("\n");
  const htmlContent = `<p>${lines
    .map((line) => (line ? escapeHtml(line) : "<br>"))
    .join("<br>")}</p>`;

  let lastFailure:
    | {
        status: number;
        code?: string;
        message?: string;
        source: string;
      }
    | undefined;

  for (const candidate of apiKeys) {
    const sender = await resolveVerifiedSender(candidate.key, from);
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": candidate.key,
      },
      body: JSON.stringify({
        sender,
        to: [{ email: to }],
        subject,
        textContent,
        htmlContent,
      }),
    });

    if (response.ok) return { ok: true };

    const detail = await response.text().catch(() => "");
    const parsed = parseBrevoError(detail);
    console.error(
      "[future-cookie] Brevo error:",
      candidate.source,
      response.status,
      parsed.code ?? "",
      parsed.message ?? detail.replaceAll(/\s+/g, " ").trim().slice(0, 180)
    );
    lastFailure = {
      status: response.status,
      code: parsed.code,
      message: parsed.message,
      source: candidate.source,
    };
    if (response.status !== 401) break;
  }

  return {
    ok: false,
    status: 502,
    error: "La mail di partecipazione non è partita.",
    brevoStatus: lastFailure?.status,
    brevoCode: lastFailure?.code,
    brevoMessage: lastFailure?.message,
  };
}

async function resolveVerifiedSender(
  apiKey: string,
  configured: { name?: string; email: string }
): Promise<{ name?: string; email: string }> {
  try {
    const response = await fetch("https://api.brevo.com/v3/senders", {
      headers: {
        accept: "application/json",
        "api-key": apiKey,
      },
      cache: "no-store",
    });
    if (!response.ok) return configured;
    const payload = (await response.json()) as {
      senders?: Array<{ email?: string; name?: string; active?: boolean }>;
    };
    const senders = (payload.senders ?? []).filter(
      (sender) => sender.email && sender.active !== false
    );
    const configuredMatch = senders.find(
      (sender) => sender.email?.toLowerCase() === configured.email.toLowerCase()
    );
    if (configuredMatch?.email) {
      return {
        email: configuredMatch.email,
        name: configured.name || configuredMatch.name,
      };
    }
    const leanme = senders.find((sender) =>
      sender.email?.toLowerCase().endsWith("@leanme.it")
    );
    if (leanme?.email) {
      return {
        email: leanme.email,
        name: configured.name || leanme.name,
      };
    }
  } catch {
    return configured;
  }
  return configured;
}
