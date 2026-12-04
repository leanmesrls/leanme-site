import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { before, test } from "node:test";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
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
(process.env as Record<string, string>).NODE_ENV = "test";
process.env.LEANACADEMY_MAIL_TRANSPORT = "simulate";
process.env.LEANACADEMY_RATE_LIMIT = "0";
process.env.LEANACADEMY_BETTER_AUTH_URL = "http://localhost:3011";
process.env.DATABASE_URL = "postgres://wrong:wrong@127.0.0.1:1/not_leanacademy";
process.env.DATABASE_URL_UNPOOLED = process.env.DATABASE_URL;

const password = "Password-valida-12";
let auth: Awaited<typeof import("@/lib/lean-academy/auth")>["auth"];
let access: typeof import("@/lib/lean-academy/access");
let schema: typeof import("@/lib/lean-academy/db/schema");
let migrator: pg.Pool;

function cookiesFrom(response: Response) {
  return response.headers.getSetCookie().map((item) => item.split(";")[0]).join("; ");
}

async function latestMail(recipient: string, template: string) {
  const db = (await import("@/lib/lean-academy/db/client")).getDb();
  const rows = await db
    .select()
    .from(schema.mailOutbox)
    .where(eq(schema.mailOutbox.recipient, recipient));
  return [...rows].reverse().find((row) => row.template === template);
}

before(async () => {
  migrator = new pg.Pool({ connectionString: process.env.LEANACADEMY_DATABASE_URL_UNPOOLED });
  await migrate(drizzle(migrator), { migrationsFolder: "drizzle" });
  await migrator.query(readFileSync("scripts/lean-academy/grants.sql", "utf8"));
  await migrator.query(`
    DO $$ DECLARE row record;
    BEGIN
      FOR row IN SELECT tablename FROM pg_tables WHERE schemaname = 'leanacademy'
      LOOP
        EXECUTE 'TRUNCATE TABLE leanacademy.' || quote_ident(row.tablename) || ' CASCADE';
      END LOOP;
    END $$;
  `);
  auth = (await import("@/lib/lean-academy/auth")).auth;
  access = await import("@/lib/lean-academy/access");
  schema = await import("@/lib/lean-academy/db/schema");
});

async function registerAndVerify(email: string, name = "Persona Test") {
  await auth.api.signUpEmail({
    body: { email, password, name, callbackURL: "/lean-academy/area" },
  });
  const mail = await latestMail(email, "verify-email");
  assert.ok(mail?.token);
  await auth.api.verifyEmail({ query: { token: mail.token } });
  const response = await auth.api.signInEmail({
    body: { email, password },
    asResponse: true,
  });
  assert.equal(response.status, 200);
  return cookiesFrom(response);
}

test("registrazione, verifica, login, password errata e logout", async () => {
  const email = `persona-${randomUUID()}@example.com`;
  const cookie = await registerAndVerify(email);
  const session = await auth.api.getSession({ headers: new Headers({ cookie }) });
  assert.ok(session?.user.email === email);
  const licenses = await (await import("@/lib/lean-academy/db/client")).getDb()
    .select()
    .from(schema.personalLicense)
    .where(eq(schema.personalLicense.userId, session.user.id));
  assert.equal(licenses.length, 0);

  const wrong = await auth.api.signInEmail({
    body: { email, password: "Password-sbagliata" },
    asResponse: true,
  });
  assert.notEqual(wrong.status, 200);

  const duplicate = await auth.api.signUpEmail({
    body: { email, password, name: "Altro" },
    asResponse: true,
  });
  assert.ok(duplicate.status === 200 || duplicate.status === 422);
  const db = (await import("@/lib/lean-academy/db/client")).getDb();
  const sameEmail = await db.select().from(schema.user).where(eq(schema.user.email, email));
  assert.equal(sameEmail.length, 1);

  await auth.api.signOut({ headers: new Headers({ cookie }) });
  const after = await auth.api.getSession({ headers: new Headers({ cookie }) });
  assert.equal(after, null);
});

test("login prima della verifica e recupero password monouso", async () => {
  const email = `reset-${randomUUID()}@example.com`;
  await auth.api.signUpEmail({
    body: { email, password, name: "Reset Test" },
  });
  const early = await auth.api.signInEmail({
    body: { email, password },
    asResponse: true,
  });
  assert.notEqual(early.status, 200);
  const verification = await latestMail(email, "verify-email");
  assert.ok(verification?.token);
  await auth.api.verifyEmail({ query: { token: verification.token ?? undefined } });

  const unknown = await auth.api.requestPasswordReset({
    body: { email: `sconosciuto-${randomUUID()}@example.com`, redirectTo: "/lean-academy/nuova-password" },
  });
  assert.equal(unknown.status, true);
  const ghost = await latestMail(`sconosciuto-assente@example.com`, "reset-password");
  assert.equal(ghost, undefined);

  await auth.api.requestPasswordReset({
    body: { email, redirectTo: "/lean-academy/nuova-password" },
  });
  const mail = await latestMail(email, "reset-password");
  const resetToken = mail?.token;
  assert.ok(resetToken);
  await auth.api.resetPassword({
    body: { token: resetToken, newPassword: "Password-nuova-12" },
  });
  await assert.rejects(() =>
    auth.api.resetPassword({
      body: { token: resetToken, newPassword: "Password-terza-12" },
    })
  );
  const signed = await auth.api.signInEmail({
    body: { email, password: "Password-nuova-12" },
    asResponse: true,
  });
  assert.equal(signed.status, 200);
});

test("sessione scaduta o revocata non apre una pagina protetta", async () => {
  const email = `sessione-${randomUUID()}@example.com`;
  const cookie = await registerAndVerify(email);
  const premium = await import("@/app/api/lean-academy/premium/route");
  const denied = await premium.GET(new Request("http://localhost/api/lean-academy/premium"));
  assert.equal(denied.status, 401);
  const noLicense = await premium.GET(
    new Request("http://localhost/api/lean-academy/premium", { headers: { cookie } })
  );
  assert.equal(noLicense.status, 403);

  const current = await auth.api.getSession({ headers: new Headers({ cookie }) });
  assert.ok(current);
  await auth.api.revokeSession({
    body: { token: current.session.token },
    headers: new Headers({ cookie }),
  });
  const revoked = await auth.api.getSession({ headers: new Headers({ cookie }) });
  assert.equal(revoked, null);

  const again = await registerAndVerify(`scaduta-${randomUUID()}@example.com`);
  const live = await auth.api.getSession({ headers: new Headers({ cookie: again }) });
  assert.ok(live);
  const db = (await import("@/lib/lean-academy/db/client")).getDb();
  await db
    .update(schema.session)
    .set({ expiresAt: new Date(Date.now() - 60_000) })
    .where(eq(schema.session.id, live.session.id));
  const expired = await auth.api.getSession({ headers: new Headers({ cookie: again }) });
  assert.equal(expired, null);
});

test("ruoli di piattaforma e isolamento delle organizzazioni", async () => {
  const ownerEmail = `referente-${randomUUID()}@example.com`;
  const guestEmail = `ospite-${randomUUID()}@example.com`;
  const otherEmail = `altra-${randomUUID()}@example.com`;
  const ownerCookie = await registerAndVerify(ownerEmail, "Referente");
  const guestCookie = await registerAndVerify(guestEmail, "Ospite");
  const otherCookie = await registerAndVerify(otherEmail, "Altra");
  const owner = await auth.api.getSession({ headers: new Headers({ cookie: ownerCookie }) });
  const guest = await auth.api.getSession({ headers: new Headers({ cookie: guestCookie }) });
  const other = await auth.api.getSession({ headers: new Headers({ cookie: otherCookie }) });
  assert.ok(owner && guest && other);

  const db = (await import("@/lib/lean-academy/db/client")).getDb();
  const [createdUser] = await db.select().from(schema.user).where(eq(schema.user.id, owner.user.id));
  assert.equal(createdUser?.platformRole, "user");

  const unverified = await auth.api.signUpEmail({
    body: { email: `non-verificata-${randomUUID()}@example.com`, password, name: "Non verificata" },
    asResponse: true,
  });
  assert.equal(unverified.status, 200);
  const blockedOrg = await auth.api.createOrganization({
    body: { name: "Bloccata", slug: `bloccata-${randomUUID().slice(0, 8)}` },
    headers: new Headers({ cookie: cookiesFrom(unverified) }),
    asResponse: true,
  });
  assert.notEqual(blockedOrg.status, 200);

  const slug = `azienda-${randomUUID().slice(0, 8)}`;
  const created = await auth.api.createOrganization({
    body: { name: "Azienda Test", slug },
    headers: new Headers({ cookie: ownerCookie }),
    asResponse: true,
  });
  assert.equal(created.status, 200);
  const organizationId = ((await created.json()) as { id: string }).id;
  const roles = await import("@/app/api/lean-academy/roles/route");
  const staffTry = await roles.POST(
    new Request("http://localhost/api/lean-academy/roles", {
      method: "POST",
      headers: { cookie: ownerCookie, "content-type": "application/json" },
      body: JSON.stringify({ userId: guest.user.id, role: "admin" }),
    })
  );
  assert.equal(staffTry.status, 403);

  await db.update(schema.user).set({ platformRole: "staff" }).where(eq(schema.user.id, owner.user.id));
  const staffAgain = await roles.POST(
    new Request("http://localhost/api/lean-academy/roles", {
      method: "POST",
      headers: { cookie: ownerCookie, "content-type": "application/json" },
      body: JSON.stringify({ userId: guest.user.id, role: "admin" }),
    })
  );
  assert.equal(staffAgain.status, 403);

  await db.update(schema.user).set({ platformRole: "admin" }).where(eq(schema.user.id, other.user.id));
  const self = await roles.POST(
    new Request("http://localhost/api/lean-academy/roles", {
      method: "POST",
      headers: { cookie: otherCookie, "content-type": "application/json" },
      body: JSON.stringify({ userId: other.user.id, role: "admin" }),
    })
  );
  assert.equal(self.status, 403);
  const promoted = await roles.POST(
    new Request("http://localhost/api/lean-academy/roles", {
      method: "POST",
      headers: { cookie: otherCookie, "content-type": "application/json" },
      body: JSON.stringify({ userId: guest.user.id, role: "staff" }),
    })
  );
  assert.equal(promoted.status, 200);

  const orgRoute = await import("@/app/api/lean-academy/organizations/[organizationId]/route");
  const foreign = await orgRoute.GET(
    new Request("http://localhost/api/lean-academy/organizations/" + organizationId, {
      headers: { cookie: guestCookie },
    }),
    { params: Promise.resolve({ organizationId }) }
  );
  assert.equal(foreign.status, 404);

  const invitation = await auth.api.createInvitation({
    body: { email: guestEmail, role: "partecipante", organizationId },
    headers: new Headers({ cookie: ownerCookie }),
  });
  const forbiddenInvite = await auth.api.createInvitation({
    body: { email: otherEmail, role: "referente", organizationId },
    headers: new Headers({ cookie: ownerCookie }),
    asResponse: true,
  });
  assert.notEqual(forbiddenInvite.status, 200);

  await auth.api.acceptInvitation({
    body: { invitationId: invitation.id },
    headers: new Headers({ cookie: guestCookie }),
  });
  await assert.rejects(() =>
    auth.api.acceptInvitation({
      body: { invitationId: invitation.id },
      headers: new Headers({ cookie: guestCookie }),
    })
  );
  const guestOrg = await orgRoute.GET(
    new Request("http://localhost/api/lean-academy/organizations/" + organizationId, {
      headers: { cookie: guestCookie },
    }),
    { params: Promise.resolve({ organizationId }) }
  );
  assert.equal(guestOrg.status, 200);
  const guestBody = await guestOrg.json();
  assert.equal(guestBody.role, "partecipante");

  const second = await auth.api.createOrganization({
    body: { name: "Seconda", slug: `seconda-${randomUUID().slice(0, 8)}` },
    headers: new Headers({ cookie: guestCookie }),
  });
  const memberships = await access.listMemberships(guest.user.id);
  assert.equal(memberships.length, 2);
  assert.ok(memberships.some((item) => item.role === "partecipante"));
  assert.ok(memberships.some((item) => item.role === "referente"));
  assert.ok(second);

  const participantInvite = await auth.api.createInvitation({
    body: { email: otherEmail, role: "partecipante", organizationId },
    headers: new Headers({ cookie: guestCookie }),
    asResponse: true,
  });
  assert.notEqual(participantInvite.status, 200);

  const expired = await auth.api.createInvitation({
    body: { email: otherEmail, role: "partecipante", organizationId },
    headers: new Headers({ cookie: ownerCookie }),
  });
  await db
    .update(schema.invitation)
    .set({ expiresAt: new Date(Date.now() - 60_000) })
    .where(eq(schema.invitation.id, expired.id));
  const expiredAccept = await auth.api.acceptInvitation({
    body: { invitationId: expired.id },
    headers: new Headers({ cookie: otherCookie }),
    asResponse: true,
  });
  assert.notEqual(expiredAccept.status, 200);
});

test("licenza, posti aziendali e unicità economica sul database", async () => {
  const email = `licenza-${randomUUID()}@example.com`;
  const other = `posto-${randomUUID()}@example.com`;
  const cookie = await registerAndVerify(email);
  const otherCookie = await registerAndVerify(other);
  const session = await auth.api.getSession({ headers: new Headers({ cookie }) });
  const second = await auth.api.getSession({ headers: new Headers({ cookie: otherCookie }) });
  assert.ok(session && second);
  assert.equal(await access.hasPremiumAccess(session.user.id), false);

  const db = (await import("@/lib/lean-academy/db/client")).getDb();
  await db.insert(schema.personalLicense).values({
    id: randomUUID(),
    userId: session.user.id,
    status: "active",
  });
  const premium = await import("@/app/api/lean-academy/premium/route");
  const allowed = await premium.GET(
    new Request("http://localhost/api/lean-academy/premium", { headers: { cookie } })
  );
  assert.equal(allowed.status, 200);

  const slug = `pool-${randomUUID().slice(0, 8)}`;
  const orgResponse = await auth.api.createOrganization({
    body: { name: "Pool", slug },
    headers: new Headers({ cookie }),
    asResponse: true,
  });
  const org = await orgResponse.json();
  const poolId = await access.createPool(org.id, 1);
  const results = await Promise.all([
    access.assignSeat(poolId, session.user.id),
    access.assignSeat(poolId, second.user.id),
  ]);
  assert.equal(results.filter((item) => item.ok).length, 1);

  const checkout = randomUUID();
  assert.equal((await access.reserveCheckout({ checkoutId: checkout, paypalCaptureId: "CAP-1" })).ok, true);
  assert.equal((await access.reserveCheckout({ checkoutId: checkout, paypalCaptureId: "CAP-2" })).ok, false);
  assert.equal((await access.reserveCheckout({ checkoutId: randomUUID(), paypalCaptureId: "CAP-1" })).ok, false);
  assert.equal((await access.markCheckoutActivated(checkout)).ok, true);
  assert.equal((await access.markCheckoutActivated(checkout)).ok, false);

  const constraints = await migrator.query(
    `select conname from pg_constraint where connamespace = 'leanacademy'::regnamespace and contype = 'u'`
  );
  const names = constraints.rows.map((row) => row.conname);
  assert.ok(names.some((name) => String(name).includes("checkout")));
  const trigger = await migrator.query(
    `select tgname from pg_trigger where tgname = 'license_seat_capacity'`
  );
  assert.equal(trigger.rowCount, 1);

  const app = new pg.Pool({ connectionString: process.env.LEANACADEMY_DATABASE_URL });
  await assert.rejects(() => app.query('DROP TABLE leanacademy."user"'));
  await app.end();
});
