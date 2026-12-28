import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import {
  isFutureCookieMailConfigured,
  sendFutureCookieMail,
} from "@/lib/future-cookie-mail";
import { isFutureCookiePreviewToken } from "@/lib/future-cookie-preview";
import {
  createFutureCookieEntry,
  saveFutureCookieEntry,
} from "@/lib/future-cookie-store";
import {
  FUTURE_COOKIE_UNLOCK_MS,
  getSuperpowerById,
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

  const preview = previewAllowed && Date.now() < FUTURE_COOKIE_UNLOCK_MS;
  const powerNames = powerIds
    .map((id) => getSuperpowerById(id)?.name)
    .filter((item): item is string => Boolean(item));

  const entry = createFutureCookieEntry({
    name: checked.value,
    powerIds,
    powerNames,
    preview,
  });

  try {
    await saveFutureCookieEntry(entry);
  } catch (error) {
    console.error("[future-cookie] salvataggio non riuscito:", error);
    return NextResponse.json(
      { error: "La partecipazione non è stata salvata.", recorded: false },
      { status: 503 }
    );
  }

  if (!isFutureCookieMailConfigured()) {
    entry.mailError = "Invio email non configurato.";
    await saveFutureCookieEntry(entry).catch((error) => {
      console.error("[future-cookie] aggiornamento mail non riuscito:", error);
    });
    return NextResponse.json({ recorded: true, mailed: false });
  }

  const result = await sendFutureCookieMail({
    name: checked.value,
    powerIds,
    preview,
  });
  if (!result.ok) {
    entry.mailError = result.brevoMessage || result.error;
    await saveFutureCookieEntry(entry).catch((error) => {
      console.error("[future-cookie] aggiornamento mail non riuscito:", error);
    });
    return NextResponse.json({
      recorded: true,
      mailed: false,
      error: result.error,
      ...(result.brevoStatus ? { brevoStatus: result.brevoStatus } : {}),
      ...(result.brevoCode ? { brevoCode: result.brevoCode } : {}),
      ...(result.brevoMessage ? { brevoMessage: result.brevoMessage } : {}),
    });
  }

  entry.mailedAt = new Date().toISOString();
  entry.mailError = null;
  await saveFutureCookieEntry(entry).catch((error) => {
    console.error("[future-cookie] aggiornamento mail non riuscito:", error);
  });

  return NextResponse.json({ recorded: true, mailed: true });
}
