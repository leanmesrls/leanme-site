import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import {
  isFutureCookieMailConfigured,
  sendFutureCookieMail,
} from "@/lib/future-cookie-mail";
import { isFutureCookiePreviewToken } from "@/lib/future-cookie-preview";
import {
  FUTURE_COOKIE_UNLOCK_MS,
  isFutureCookiePreviewAllowed,
  isFutureCookieUnlocked,
  validatePersonName,
} from "@/lib/future-cookie";
import { normalizePowerIds } from "@/lib/future-cookie-powers";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let payload: {
    name?: unknown;
    powerIds?: unknown;
    preview?: unknown;
    previewToken?: unknown;
  };
  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 });
  }

  const previewRequested = payload.preview === true;
  const previewCookie = (await cookies()).get("fc_anteprima")?.value === "1";
  const previewAllowed =
    previewRequested &&
    (isFutureCookiePreviewAllowed() ||
      previewCookie ||
      isFutureCookiePreviewToken(payload.previewToken));

  if (!previewAllowed && !isFutureCookieUnlocked(Date.now(), false)) {
    return NextResponse.json(
      { error: "Il biscotto si sblocca il 1 gennaio 2027." },
      { status: 403 }
    );
  }

  const name = typeof payload.name === "string" ? payload.name : "";
  const checked = validatePersonName(name);
  if (!checked.ok) {
    return NextResponse.json(
      { error: checked.error ?? "Controlla il nome." },
      { status: 400 }
    );
  }

  const powerIds = normalizePowerIds(payload.powerIds);
  if (!powerIds) {
    return NextResponse.json(
      { error: "Scegli almeno un superpotere valido." },
      { status: 400 }
    );
  }

  if (!isFutureCookieMailConfigured()) {
    return NextResponse.json(
      { error: "Invio email non configurato.", recorded: false },
      { status: 503 }
    );
  }

  const result = await sendFutureCookieMail({
    name: checked.value,
    powerIds,
    preview: previewAllowed && Date.now() < FUTURE_COOKIE_UNLOCK_MS,
  });
  if (!result.ok) {
    return NextResponse.json(
      {
        error: result.error,
        recorded: false,
        ...(result.brevoStatus ? { brevoStatus: result.brevoStatus } : {}),
        ...(result.brevoCode ? { brevoCode: result.brevoCode } : {}),
        ...(result.brevoMessage ? { brevoMessage: result.brevoMessage } : {}),
      },
      { status: result.status }
    );
  }

  return NextResponse.json({ recorded: true });
}
