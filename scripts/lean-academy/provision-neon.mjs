import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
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

function redact(value) {
  return String(value).replace(/postgres(?:ql)?:\/\/\S+/gi, "[redacted]");
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

loadLocalEnv();
const adminUrl = process.env.LEANACADEMY_NEON_ADMIN_URL;
if (!adminUrl) fail("LEANACADEMY_NEON_ADMIN_URL mancante");

let admin;
try {
  admin = new URL(adminUrl);
} catch {
  fail("Stringa di connessione non valida");
}
if (admin.protocol !== "postgres:" && admin.protocol !== "postgresql:") {
  fail("La stringa non è PostgreSQL");
}
if (!admin.hostname.endsWith(".eu-central-1.aws.neon.tech")) {
  fail("Host fuori da aws-eu-central-1. Il progetto va creato a Francoforte.");
}
if (admin.hostname.includes("-pooler")) {
  fail("Serve la stringa diretta, senza -pooler.");
}
const databaseName = decodeURIComponent(admin.pathname.replace(/^\//, ""));
if (databaseName !== "leanacademy" && databaseName !== "neondb") {
  fail(`Database inatteso: ${databaseName}`);
}

function roleUrl(role, password, database, pooled) {
  const url = new URL(adminUrl);
  url.username = role;
  url.password = password;
  url.pathname = `/${database}`;
  if (pooled) url.hostname = url.hostname.replace(/^([^.]+)/, "$1-pooler");
  return url.toString();
}

const client = new pg.Client({
  connectionString: adminUrl,
  ssl: { rejectUnauthorized: true },
});
await client.connect();

const version = await client.query("show server_version");
const serverVersion = String(version.rows[0].server_version);
if (!serverVersion.startsWith("17.")) {
  await client.end();
  fail(`PostgreSQL ${serverVersion}. Per questo progetto serve la major 17.`);
}

const databases = await client.query(
  "select datname from pg_database where not datistemplate order by 1"
);
const names = databases.rows.map((row) => row.datname);
const allowed = new Set(["postgres", "neondb", "leanacademy"]);
const foreign = names.filter((name) => !allowed.has(name));
if (foreign.length) {
  await client.end();
  fail(`Database non previsto nel progetto: ${foreign.join(", ")}. Nessuna modifica eseguita.`);
}

if (!names.includes("leanacademy")) {
  if (databaseName !== "neondb") {
    await client.end();
    fail("Database leanacademy assente.");
  }
  await client.query("create database leanacademy");
}

const migratorPassword = randomBytes(24).toString("base64url");
const appPassword = randomBytes(24).toString("base64url");

async function ensureRole(role, password) {
  const existing = await client.query("select 1 from pg_roles where rolname = $1", [role]);
  if (existing.rowCount) return false;
  await client.query(`create role ${role} login password '${password.replaceAll("'", "''")}'`);
  return true;
}

const createdMigrator = await ensureRole("leanacademy_migrator", migratorPassword);
const createdApp = await ensureRole("leanacademy_app", appPassword);
await client.query("grant connect, create on database leanacademy to leanacademy_migrator");
await client.query("grant connect on database leanacademy to leanacademy_app");
await client.query("revoke all on database leanacademy from public");
await client.end();

const storedMigrator = process.env.LEANACADEMY_DATABASE_URL_UNPOOLED;
const storedApp = process.env.LEANACADEMY_DATABASE_URL;
const migratorUrl =
  createdMigrator
    ? roleUrl("leanacademy_migrator", migratorPassword, "leanacademy", false)
    : storedMigrator;
const appUrl = createdApp
  ? roleUrl("leanacademy_app", appPassword, "leanacademy", true)
  : storedApp;
if (!migratorUrl || !appUrl || !migratorUrl.includes(".neon.tech") || !appUrl.includes("-pooler.")) {
  fail("Ruoli già presenti, ma le stringhe LeanAcademy dedicate non sono disponibili. Non rigenero le password.");
}

const migrator = new pg.Client({
  connectionString: migratorUrl,
  ssl: { rejectUnauthorized: true },
});
await migrator.connect();
const schemas = await migrator.query(
  "select nspname from pg_namespace where nspname not like 'pg_%' and nspname <> 'information_schema'"
);
const unexpected = schemas.rows
  .map((row) => row.nspname)
  .filter((name) => name !== "public" && name !== "leanacademy");
if (unexpected.length) {
  await migrator.end();
  fail(`Schemi non previsti: ${unexpected.join(", ")}. Nessuna migration eseguita.`);
}
await migrator.query("comment on database leanacademy is 'leanacademy-premium development'");
await migrator.end();

process.env.LEANACADEMY_DATABASE_URL_UNPOOLED = migratorUrl;
process.env.LEANACADEMY_DATABASE_URL = appUrl;
const { drizzle } = await import("drizzle-orm/node-postgres");
const { migrate } = await import("drizzle-orm/node-postgres/migrator");
const pool = new pg.Pool({
  connectionString: migratorUrl,
  ssl: { rejectUnauthorized: true },
});
try {
  await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
  await pool.query(readFileSync("scripts/lean-academy/grants.sql", "utf8"));
  await pool.query("comment on schema leanacademy is 'environment=development'");
} catch (error) {
  console.error(redact(error instanceof Error ? error.message : error));
  process.exit(1);
} finally {
  await pool.end();
}

const lines = existsSync(".env.local") ? readFileSync(".env.local", "utf8").split("\n") : [];
const updates = {
  LEANACADEMY_DATABASE_URL: appUrl,
  LEANACADEMY_DATABASE_URL_UNPOOLED: migratorUrl,
};
const keys = new Set(Object.keys(updates));
const next = [];
for (const line of lines) {
  const key = line.split("=", 1)[0];
  if (keys.has(key)) continue;
  next.push(line);
}
if (next.length && next[next.length - 1] !== "") next.push("");
for (const [key, value] of Object.entries(updates)) next.push(`${key}=${value}`);
writeFileSync(".env.local", `${next.filter((line, index, all) => line !== "" || index < all.length - 1).join("\n")}\n`, {
  mode: 0o600,
});

console.log(
  JSON.stringify({
    region: "aws-eu-central-1",
    postgres: serverVersion,
    database: "leanacademy",
    databases: names.includes("leanacademy") ? names : [...names, "leanacademy"],
    rolesCreated: ["leanacademy_migrator", "leanacademy_app"],
    schemaMarker: "environment=development",
    migrations: "applied",
  })
);
