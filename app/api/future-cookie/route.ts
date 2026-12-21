import { NextResponse } from "next/server";

import {
  isFutureCookieJotformConfigured,
  normalizePowerIds,
  submitFutureCookieEntry,
} from "@/lib/future-cookie-jotform";
import {
  isFutureCookieUnlocked,
  validatePersonName,
} from "@/lib/future-cookie";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let payload: { name?: unknown; powerIds?: unknown; preview?: unknown };
  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 });
  }

  const preview = payload.preview === true;
  if (!isFutureCookieUnlocked(Date.now(), preview)) {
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

  if (!isFutureCookieJotformConfigured()) {
    return NextResponse.json(
      { error: "Registrazione JotForm non configurata.", recorded: false },
      { status: 503 }
    );
  }

  const result = await submitFutureCookieEntry({
    name: checked.value,
    powerIds,
  });
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, recorded: false },
      { status: result.status }
    );
  }

  return NextResponse.json({ recorded: true });
}
