import { NextResponse } from "next/server";

import {
  isFutureCookieStorePersistent,
  listFutureCookieEntries,
} from "@/lib/future-cookie-store";
import { getLeanHumanSessionFromCookies } from "@/lib/teresa-public/admin-auth";

export const runtime = "nodejs";

export async function GET() {
  const ok = await getLeanHumanSessionFromCookies();
  if (!ok) {
    return NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
  }

  const entries = await listFutureCookieEntries();
  return NextResponse.json({
    persistent: isFutureCookieStorePersistent(),
    total: entries.length,
    live: entries.filter((entry) => !entry.preview).length,
    preview: entries.filter((entry) => entry.preview).length,
    entries,
  });
}
