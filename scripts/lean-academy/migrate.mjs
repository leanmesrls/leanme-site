import { existsSync, readFileSync } from "node:fs";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

function loadLocalEnv() {
  if (!existsSync(".env.local")) return;
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index);
    if (!process.env[key]) process.env[key] = trimmed.slice(index + 1);
  }
}

loadLocalEnv();
const url = process.env.LEANACADEMY_DATABASE_URL_UNPOOLED || process.env.LEANACADEMY_DATABASE_URL;
if (!url) {
  console.error("LEANACADEMY_DATABASE_URL_UNPOOLED mancante");
  process.exit(1);
}

const pool = new pg.Pool({
  connectionString: url,
  ssl: url.includes("neon.tech") ? { rejectUnauthorized: true } : undefined,
});

await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
await pool.end();
console.log("Migration LeanAcademy applicate");
