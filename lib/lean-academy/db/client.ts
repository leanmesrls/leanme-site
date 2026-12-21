import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool as NeonPool, neonConfig } from "@neondatabase/serverless";
import { Pool as PgPool } from "pg";

import { academyDatabaseUrl } from "@/lib/lean-academy/env";
import { schema } from "@/lib/lean-academy/db/schema";

type Database = ReturnType<typeof drizzlePg<typeof schema>>;

let database: Database | null = null;

function connectionString() {
  return academyDatabaseUrl() || "postgres://127.0.0.1:1/leanacademy_unconfigured";
}

function isNeon(url: string) {
  return url.includes(".neon.tech");
}

export function getDb(): Database {
  if (database) return database;
  const url = connectionString();
  if (isNeon(url)) {
    if (typeof WebSocket !== "undefined") {
      neonConfig.webSocketConstructor = WebSocket;
    }
    const pool = new NeonPool({ connectionString: url });
    database = drizzleNeon(pool, { schema }) as unknown as Database;
    return database;
  }
  const pool = new PgPool({
    connectionString: url,
    max: 5,
  });
  database = drizzlePg(pool, { schema });
  return database;
}
