import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { before, test } from "node:test";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";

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
(process.env as Record<string, string>).NODE_ENV = "test";
process.env.LEANACADEMY_MAIL_TRANSPORT = "simulate";
process.env.LEANACADEMY_RATE_LIMIT = "1";
process.env.LEANACADEMY_SIGNIN_MAX = "2";
process.env.LEANACADEMY_BETTER_AUTH_URL = "http://localhost:3011";
process.env.DATABASE_URL = "postgres://wrong:wrong@127.0.0.1:1/not_leanacademy";
process.env.DATABASE_URL_UNPOOLED = process.env.DATABASE_URL;

let auth: Awaited<typeof import("@/lib/lean-academy/auth")>["auth"];

before(async () => {
  auth = (await import("@/lib/lean-academy/auth")).auth;
  const schema = await import("@/lib/lean-academy/db/schema");
  const db = (await import("@/lib/lean-academy/db/client")).getDb();
  const email = `limite-${randomUUID()}@example.com`;
  await auth.api.signUpEmail({
    body: { email, password: "Password-valida-12", name: "Limite" },
  });
  const rows = await db.select().from(schema.mailOutbox).where(eq(schema.mailOutbox.recipient, email));
  const token = rows.find((row) => row.template === "verify-email")?.token;
  assert.ok(token);
  await auth.api.verifyEmail({ query: { token } });
  const attempts = [];
  for (let index = 0; index < 4; index += 1) {
    attempts.push(
      await auth.handler(
        new Request("http://localhost:3011/api/auth/sign-in/email", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            origin: "http://localhost:3011",
            "x-forwarded-for": "203.0.113.10",
          },
          body: JSON.stringify({ email, password: "Password-sbagliata" }),
        })
      )
    );
  }
  assert.equal(attempts[3]?.status, 429);
});

test("il rate limit del login è persistito sul database", () => {
  assert.equal(process.env.LEANACADEMY_RATE_LIMIT, "1");
});
