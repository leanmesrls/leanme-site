/**
 * Variabili dedicate a LeanAcademy.
 * Non leggono DATABASE_URL, BETTER_AUTH_SECRET o i mittenti di Teresa:
 * quei nomi possono appartenere ad altri progetti sullo stesso account.
 */

export function academyDatabaseUrl() {
  return process.env.LEANACADEMY_DATABASE_URL ?? "";
}

export function academyDirectDatabaseUrl() {
  return process.env.LEANACADEMY_DATABASE_URL_UNPOOLED || academyDatabaseUrl();
}

export function academyAuthSecret() {
  return process.env.LEANACADEMY_BETTER_AUTH_SECRET;
}

export function academyBaseUrl() {
  const explicit = process.env.LEANACADEMY_BETTER_AUTH_URL?.replace(/\/$/, "");
  if (explicit) return explicit;
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_BRANCH_URL) {
    return `https://${process.env.VERCEL_BRANCH_URL}`;
  }
  return "http://localhost:3011";
}

export function academyTrustedOrigins() {
  const origins = new Set<string>([
    academyBaseUrl(),
    "http://localhost:3011",
    "http://127.0.0.1:3011",
  ]);
  if (process.env.VERCEL_URL) origins.add(`https://${process.env.VERCEL_URL}`);
  if (process.env.VERCEL_BRANCH_URL) {
    origins.add(`https://${process.env.VERCEL_BRANCH_URL}`);
  }
  return [...origins];
}

export function academyBrevoSenderEmail() {
  return process.env.LEANACADEMY_BREVO_SENDER_EMAIL?.trim() || "";
}

export function academyBrevoSenderName() {
  return process.env.LEANACADEMY_BREVO_SENDER_NAME?.trim() || "LeanAcademy";
}
