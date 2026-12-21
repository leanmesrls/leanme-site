const KEY_PREFIXES = ["BREVO_API_KEY=", "SENDINBLUE_API_KEY="] as const;

export function normalizeBrevoApiKey(raw: string | undefined): string {
  if (!raw) return "";
  let key = raw.replace(/[\u200B-\u200D\uFEFF]/g, "").trim();
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1).trim();
  }
  key = key.replace(/^(?:Bearer|bearer)\s+/, "");
  for (const prefix of KEY_PREFIXES) {
    if (key.toUpperCase().startsWith(prefix)) {
      key = key.slice(prefix.length).trim();
      break;
    }
  }
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1).trim();
  }
  return key;
}

export function listBrevoApiKeys(): Array<{ source: string; key: string }> {
  const candidates = [
    { source: "BREVO_API_KEY", key: normalizeBrevoApiKey(process.env.BREVO_API_KEY) },
    {
      source: "SENDINBLUE_API_KEY",
      key: normalizeBrevoApiKey(process.env.SENDINBLUE_API_KEY),
    },
  ];
  const seen = new Set<string>();
  return candidates.filter((candidate) => {
    if (!candidate.key || seen.has(candidate.key)) return false;
    seen.add(candidate.key);
    return true;
  });
}

export function parseBrevoError(raw: string): { code?: string; message?: string } {
  const compact = raw.replaceAll(/\s+/g, " ").trim().slice(0, 180);
  if (!compact) return {};
  try {
    const payload = JSON.parse(raw) as { code?: unknown; message?: unknown };
    const code = typeof payload.code === "string" ? payload.code.slice(0, 40) : undefined;
    const message =
      typeof payload.message === "string" ? payload.message.slice(0, 120) : undefined;
    if (code || message) return { code, message };
  } catch {
    // Brevo can also answer with plain text.
  }
  return { message: compact };
}
