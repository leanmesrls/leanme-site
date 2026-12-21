import futureCookieData from "@/data/future-cookie.json";

export type SuperpowerPattern =
  | "circuit"
  | "orbit"
  | "nodes"
  | "constellation"
  | "hex"
  | "stroke"
  | "rings"
  | "chevron"
  | "wave"
  | "shift"
  | "grid"
  | "asks"
  | "people"
  | "sparks"
  | "breath";

export interface Superpower {
  id: string;
  name: string;
  commitment: string;
  claim: string;
  color: string;
  colorName: string;
  pattern: SuperpowerPattern;
}

export interface FutureCookieCopy {
  path: string;
  unlockAt: string;
  timezone: string;
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
  hashtags: string[];
  siteLabel: string;
  siteUrl: string;
  campaign: string;
  edition: string;
  claim: string;
  companyClaim: string;
  presents: string;
  title: string;
  locked: {
    claimLine1: string;
    claimLine2: string;
    question: string;
    gift: string;
    lines: string[];
    unlockDateLabel: string;
    readyHint: string;
    cookieAlt: string;
    cookieSrc: string;
    units: {
      days: string;
      hours: string;
      minutes: string;
      seconds: string;
    };
  };
  open: {
    lead: string;
    follow: string;
    cta: string;
    fortuneKicker: string;
    fortune: string[];
    next: string;
  };
  choose: {
    title: string;
    subtitle: string;
    nameLabel: string;
    nameHint: string;
    cta: string;
  };
  commit: {
    title: string;
    lines: string[];
    invite: string;
    nameLabel: string;
    nameHint: string;
    cta: string;
    unlocked: string;
  };
  share: {
    title: string;
    subtitle: string;
    body: string;
    hashtagHint: string;
    download: string;
    share: string;
    copy: string;
    again: string;
    copied: string;
    downloaded: string;
    shared: string;
    shareFallback: string;
  };
  finale: {
    line1: string;
    line2: string;
    start: string;
    concrete: string;
    wish: string;
    claimHuman: string;
    claimAi: string;
  };
  card: {
    kicker: string;
    unlocked: string;
    unlockedMany: string;
    purposeLabel: string;
    purposeLabelMany: string;
    together: string;
  };
  name: {
    min: number;
    max: number;
  };
  superpowers: Superpower[];
}

export const FUTURE_COOKIE = futureCookieData as FutureCookieCopy;

export const FUTURE_COOKIE_UNLOCK_MS = Date.parse(FUTURE_COOKIE.unlockAt);

export function isFutureCookiePreviewAllowed(): boolean {
  if (process.env.NODE_ENV === "development") {
    return true;
  }
  if (process.env.VERCEL_ENV === "preview") {
    return true;
  }
  return process.env.FUTURE_COOKIE_PREVIEW === "1";
}

export function isFutureCookieUnlocked(
  nowMs: number,
  previewRequested: boolean
): boolean {
  if (previewRequested && isFutureCookiePreviewAllowed()) {
    return true;
  }
  return nowMs >= FUTURE_COOKIE_UNLOCK_MS;
}

export function getSuperpowerById(id: string): Superpower | undefined {
  return FUTURE_COOKIE.superpowers.find((item) => item.id === id);
}

const NAME_PATTERN = /^[\p{L}][\p{L}\s'’.-]*$/u;

export function sanitizePersonName(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function validatePersonName(raw: string): {
  ok: boolean;
  value: string;
  error?: string;
} {
  const value = sanitizePersonName(raw);
  if (value.length < FUTURE_COOKIE.name.min) {
    return {
      ok: false,
      value,
      error: "Inserisci almeno due caratteri.",
    };
  }
  if (value.length > FUTURE_COOKIE.name.max) {
    return {
      ok: false,
      value,
      error: "Il nome può contenere al massimo 40 caratteri.",
    };
  }
  if (!NAME_PATTERN.test(value)) {
    return {
      ok: false,
      value,
      error: "Usa solo lettere, spazi, apostrofi o trattini.",
    };
  }
  return { ok: true, value };
}

export function formatDisplayName(name: string): string {
  return sanitizePersonName(name).toLocaleUpperCase("it-IT");
}

export function buildShareCopy(
  superpowers: Superpower[],
  landingUrl: string
): string {
  const many = superpowers.length > 1;
  return [
    many
      ? "🔓 SUPERPOTERI 2027 SBLOCCATI DA LEANME!"
      : "🔓 SUPERPOTERE 2027 SBLOCCATO DA LEANME!",
    "",
    many
      ? `⚡ I miei superpoteri: ${superpowers.map((item) => item.name).join(", ")}.`
      : `⚡ Il mio superpotere: ${superpowers[0]?.name ?? ""}.`,
    "",
    many
      ? "I miei buoni propositi per il 2027?"
      : "Il mio buon proposito per il 2027?",
    "",
    ...superpowers.map((item) => item.commitment),
    "",
    "Un impegno preso insieme a LeanMe.",
    "",
    "Il futuro non si predice. Si progetta.",
    "",
    "E tu, quale superpotere vuoi sbloccare?",
    "",
    `🥠 Scoprilo su ${landingUrl}`,
    "",
    FUTURE_COOKIE.hashtags.join(" "),
  ].join("\n");
}

export function cardFileName(
  superpowers: Superpower[],
  displayName: string
): string {
  const slug = displayName
    .toLocaleLowerCase("it-IT")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
  const powerSlug =
    superpowers.length === 1
      ? superpowers[0].id
      : `multi-${superpowers.length}`;
  return `the-future-cookie-2027-${powerSlug}${slug ? `-${slug}` : ""}.png`;
}
