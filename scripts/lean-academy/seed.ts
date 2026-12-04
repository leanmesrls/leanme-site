import { randomBytes, randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { eq, sql } from "drizzle-orm";

function loadEnvFile(path: string) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index);
    if (!process.env[key]) process.env[key] = trimmed.slice(index + 1);
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env.collaudo");

if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") {
  console.error("Seed rifiutato fuori dall'ambiente di sviluppo.");
  process.exit(1);
}

async function main() {
  const { getDb } = await import("@/lib/lean-academy/db/client");
  const schema = await import("@/lib/lean-academy/db/schema");
  const { auth } = await import("@/lib/lean-academy/auth");
  const access = await import("@/lib/lean-academy/access");

  const db = getDb();
  const marker = await db.execute<{ comment: string | null }>(
      sql`select obj_description('leanacademy'::regnamespace) as comment`
    );
  const comment = marker.rows[0]?.comment ?? "";
  if (comment && !comment.includes("environment=development") && comment.includes("environment=production")) {
    console.error("Seed rifiutato: lo schema non è marcato come development.");
    process.exit(1);
  }

  const password =
    process.env.LEANACADEMY_COLLAUDO_PASSWORD || `Collaudo-${randomBytes(9).toString("base64url")}`;
  if (!process.env.LEANACADEMY_COLLAUDO_PASSWORD) {
    writeFileSync(".env.collaudo", `LEANACADEMY_COLLAUDO_PASSWORD=${password}\n`, { mode: 0o600 });
    process.env.LEANACADEMY_COLLAUDO_PASSWORD = password;
  }

  const accounts = [
    { email: "collaudo.utente@example.com", name: "Utente senza licenza", role: "user" },
    { email: "collaudo.licenza@example.com", name: "Utente con licenza", role: "user" },
    { email: "collaudo.staff@example.com", name: "Staff LeanAcademy", role: "staff" },
    { email: "collaudo.admin@example.com", name: "Admin LeanAcademy", role: "admin" },
    { email: "collaudo.referente.alfa@example.com", name: "Referente Alfa", role: "user" },
    { email: "collaudo.partecipante.alfa@example.com", name: "Partecipante Alfa", role: "user" },
    { email: "collaudo.referente.beta@example.com", name: "Referente Beta", role: "user" },
  ] as const;

  async function ensureUser(email: string, name: string) {
    const [existing] = await db.select().from(schema.user).where(eq(schema.user.email, email)).limit(1);
    if (existing?.emailVerified) return existing;
    if (existing) {
      await db
        .update(schema.user)
        .set({ emailVerified: true, updatedAt: new Date() })
        .where(eq(schema.user.id, existing.id));
      return { ...existing, emailVerified: true };
    }
    await auth.api.signUpEmail({ body: { email, password, name } });
    const [created] = await db.select().from(schema.user).where(eq(schema.user.email, email)).limit(1);
    if (!created) throw new Error("utente non creato");
    const mail = await db
      .select()
      .from(schema.mailOutbox)
      .where(eq(schema.mailOutbox.recipient, email));
    const token = [...mail].reverse().find((row) => row.template === "verify-email")?.token;
    if (!token) throw new Error("verifica email assente");
    await auth.api.verifyEmail({ query: { token } });
    const [verified] = await db.select().from(schema.user).where(eq(schema.user.email, email)).limit(1);
    return verified;
  }

  const users = new Map<string, { id: string; email: string }>();
  for (const account of accounts) {
    const user = await ensureUser(account.email, account.name);
    if (!user) throw new Error("utente assente");
    users.set(account.email, user);
  }

  const admin = users.get("collaudo.admin@example.com");
  if (!admin) throw new Error("admin assente");
  const [adminRow] = await db.select().from(schema.user).where(eq(schema.user.id, admin.id)).limit(1);
  if (adminRow?.platformRole !== "admin") {
    await db
      .update(schema.user)
      .set({ platformRole: "admin", updatedAt: new Date() })
      .where(eq(schema.user.id, admin.id));
    await access.writeAudit(admin.id, "collaudo_admin_bootstrap", "user", admin.id);
  }

  for (const account of accounts) {
    if (account.role === "user" || account.role === "admin") continue;
    const target = users.get(account.email);
    if (!target) continue;
    const [current] = await db.select().from(schema.user).where(eq(schema.user.id, target.id)).limit(1);
    if (current?.platformRole === account.role) continue;
    const result = await access.setPlatformRole(admin.id, target.id, account.role);
    if (!result.ok) throw new Error(`ruolo non assegnato: ${account.email}`);
  }

  async function ensureOrganization(name: string, slug: string, ownerEmail: string) {
    const [existing] = await db
      .select()
      .from(schema.organization)
      .where(eq(schema.organization.slug, slug))
      .limit(1);
    if (existing) return existing;
    const owner = users.get(ownerEmail);
    if (!owner) throw new Error("referente assente");
    const id = randomUUID();
    await db.insert(schema.organization).values({ id, name, slug });
    await db.insert(schema.member).values({
      id: randomUUID(),
      organizationId: id,
      userId: owner.id,
      role: "referente",
    });
    return { id, name, slug };
  }

  const alfa = await ensureOrganization("Azienda Alfa", "azienda-alfa", "collaudo.referente.alfa@example.com");
  const beta = await ensureOrganization("Azienda Beta", "azienda-beta", "collaudo.referente.beta@example.com");
  const participant = users.get("collaudo.partecipante.alfa@example.com");
  if (!participant) throw new Error("partecipante assente");
  const [alreadyMember] = await db
    .select()
    .from(schema.member)
    .where(eq(schema.member.userId, participant.id))
    .limit(1);
  if (!alreadyMember) {
    await db.insert(schema.member).values({
      id: randomUUID(),
      organizationId: alfa.id,
      userId: participant.id,
      role: "partecipante",
    });
  }

  const licensed = users.get("collaudo.licenza@example.com");
  if (!licensed) throw new Error("utente licenza assente");
  const [license] = await db
    .select()
    .from(schema.personalLicense)
    .where(eq(schema.personalLicense.userId, licensed.id))
    .limit(1);
  if (!license) {
    await db.insert(schema.personalLicense).values({
      id: randomUUID(),
      userId: licensed.id,
      status: "active",
    });
  }

  const [pool] = await db
    .select()
    .from(schema.licensePool)
    .where(eq(schema.licensePool.organizationId, alfa.id))
    .limit(1);
  const poolId = pool?.id ?? (await access.createPool(alfa.id, 2));
  const [seat] = await db
    .select()
    .from(schema.licenseSeat)
    .where(eq(schema.licenseSeat.userId, participant.id))
    .limit(1);
  if (!seat) await access.assignSeat(poolId, participant.id);

  console.log(
    JSON.stringify({
      accounts: accounts.map((account) => account.email),
      organizations: [alfa.slug, beta.slug],
      passwordFile: ".env.collaudo",
    })
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
