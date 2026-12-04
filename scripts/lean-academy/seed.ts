import { sql } from "drizzle-orm";

import { getDb } from "@/lib/lean-academy/db/client";

if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") {
  console.error("Seed rifiutato fuori dall'ambiente di sviluppo.");
  process.exit(1);
}

const rows = await getDb().execute<{ count: string }>(
  sql`select count(*)::text as count from information_schema.tables where table_schema = 'leanacademy'`
);
console.log(`Tabelle leanacademy: ${rows.rows[0]?.count ?? "ok"}`);
process.exit(0);
