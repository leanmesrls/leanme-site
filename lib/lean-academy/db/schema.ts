import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  integer,
  pgSchema,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * Schema PostgreSQL dedicato. Non condivide tabelle con gli altri prodotti LeanMe.
 * I nomi delle proprietà seguono i campi Better Auth. I nomi SQL sono in snake_case.
 */
export const leanacademy = pgSchema("leanacademy");

const createdAt = (name = "created_at") =>
  timestamp(name, { withTimezone: true, mode: "date" }).notNull().defaultNow();

export const user = leanacademy.table(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
    platformRole: text("platform_role").notNull().default("user"),
  },
  (table) => [
    check(
      "user_platform_role",
      sql`${table.platformRole} in ('user', 'staff', 'admin')`
    ),
  ]
);

export const session = leanacademy.table("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  activeOrganizationId: text("active_organization_id"),
});

export const account = leanacademy.table(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", {
      withTimezone: true,
      mode: "date",
    }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
      withTimezone: true,
      mode: "date",
    }),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("account_provider_account").on(table.providerId, table.accountId),
  ]
);

export const verification = leanacademy.table("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
});

export const organization = leanacademy.table("organization", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  logo: text("logo"),
  createdAt: createdAt(),
  metadata: text("metadata"),
});

export const member = leanacademy.table(
  "member",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: text("role").notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex("member_organization_user").on(table.organizationId, table.userId),
    check("member_role", sql`${table.role} in ('referente', 'partecipante')`),
  ]
);

export const invitation = leanacademy.table(
  "invitation",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    role: text("role"),
    status: text("status").notNull().default("pending"),
    expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
    createdAt: createdAt(),
    inviterId: text("inviter_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    check(
      "invitation_status",
      sql`${table.status} in ('pending', 'accepted', 'rejected', 'canceled')`
    ),
    check(
      "invitation_role",
      sql`${table.role} is null or ${table.role} in ('referente', 'partecipante')`
    ),
  ]
);

export const twoFactor = leanacademy.table("two_factor", {
  id: text("id").primaryKey(),
  secret: text("secret").notNull(),
  backupCodes: text("backup_codes").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  verified: boolean("verified").default(true),
  failedVerificationCount: integer("failed_verification_count").default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true, mode: "date" }),
});

export const rateLimit = leanacademy.table("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

export const personalLicense = leanacademy.table(
  "personal_license",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    status: text("status").notNull().default("active"),
    activatedAt: timestamp("activated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }),
    revokedAt: timestamp("revoked_at", { withTimezone: true, mode: "date" }),
  },
  (table) => [
    check("personal_license_status", sql`${table.status} in ('active', 'revoked')`),
  ]
);

export const licensePool = leanacademy.table(
  "license_pool",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "restrict" }),
    quantity: integer("quantity").notNull(),
    createdAt: createdAt(),
  },
  (table) => [check("license_pool_quantity", sql`${table.quantity} >= 1`)]
);

export const licenseSeat = leanacademy.table(
  "license_seat",
  {
    id: text("id").primaryKey(),
    poolId: text("pool_id")
      .notNull()
      .references(() => licensePool.id, { onDelete: "restrict" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    assignedAt: timestamp("assigned_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    revokedAt: timestamp("revoked_at", { withTimezone: true, mode: "date" }),
  },
  (table) => [uniqueIndex("license_seat_pool_user").on(table.poolId, table.userId)]
);

/**
 * Vincoli economici già presenti, senza il checkout.
 * L'unicità vale anche con valori ripetuti tentati in transazioni concorrenti.
 */
export const commerceReservation = leanacademy.table("commerce_reservation", {
  id: text("id").primaryKey(),
  checkoutId: text("checkout_id").notNull().unique(),
  jotformSubmissionId: text("jotform_submission_id").unique(),
  paypalCaptureId: text("paypal_capture_id").unique(),
  activatedAt: timestamp("activated_at", { withTimezone: true, mode: "date" }),
  createdAt: createdAt(),
});

export const auditLog = leanacademy.table("audit_log", {
  id: text("id").primaryKey(),
  actorUserId: text("actor_user_id").references(() => user.id, {
    onDelete: "set null",
  }),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  createdAt: createdAt(),
});

export const dataSubjectRequest = leanacademy.table(
  "data_subject_request",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    kind: text("kind").notNull(),
    status: text("status").notNull().default("open"),
    createdAt: createdAt(),
  },
  (table) => [
    check(
      "data_subject_request_kind",
      sql`${table.kind} in ('access', 'rectify', 'export', 'delete', 'anonymize')`
    ),
    check(
      "data_subject_request_status",
      sql`${table.status} in ('open', 'done')`
    ),
  ]
);

export const mailOutbox = leanacademy.table("mail_outbox", {
  id: text("id").primaryKey(),
  template: text("template").notNull(),
  recipient: text("recipient").notNull(),
  token: text("token"),
  url: text("url"),
  createdAt: createdAt(),
});

export const schema = {
  user,
  session,
  account,
  verification,
  organization,
  member,
  invitation,
  twoFactor,
  rateLimit,
  personalLicense,
  licensePool,
  licenseSeat,
  commerceReservation,
  auditLog,
  dataSubjectRequest,
  mailOutbox,
};
