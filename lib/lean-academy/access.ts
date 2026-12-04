import { randomUUID } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";

import { getDb } from "@/lib/lean-academy/db/client";
import {
  auditLog,
  commerceReservation,
  dataSubjectRequest,
  licensePool,
  licenseSeat,
  member,
  organization,
  personalLicense,
  user,
} from "@/lib/lean-academy/db/schema";
import { sendAcademyMail } from "@/lib/lean-academy/mail";

export type PlatformRole = "user" | "staff" | "admin";

type SessionUser = {
  id: string;
  email: string;
  emailVerified: boolean;
  platformRole?: string | null;
  twoFactorEnabled?: boolean | null;
};

export function normalizeRole(value: string | null | undefined): PlatformRole {
  if (value === "staff" || value === "admin") return value;
  return "user";
}

export function canEnterStaffArea(actor: SessionUser) {
  const role = normalizeRole(actor.platformRole);
  if (role === "staff") return true;
  if (role !== "admin") return false;
  if (process.env.LEANACADEMY_REQUIRE_ADMIN_2FA === "1" && !actor.twoFactorEnabled) {
    return false;
  }
  return true;
}

export async function writeAudit(
  actorUserId: string | null,
  action: string,
  entityType: string,
  entityId: string | null
) {
  await getDb().insert(auditLog).values({
    id: randomUUID(),
    actorUserId,
    action,
    entityType,
    entityId,
  });
}

export async function setPlatformRole(
  actorId: string,
  targetUserId: string,
  role: PlatformRole
) {
  const db = getDb();
  const [actor] = await db.select().from(user).where(eq(user.id, actorId)).limit(1);
  if (!actor || normalizeRole(actor.platformRole) !== "admin") {
    return { ok: false as const, status: 403, reason: "forbidden" };
  }
  if (!canEnterStaffArea(actor)) {
    return { ok: false as const, status: 403, reason: "admin_two_factor_required" };
  }
  if (actor.id === targetUserId) {
    return { ok: false as const, status: 403, reason: "self_escalation" };
  }
  const [target] = await db.select().from(user).where(eq(user.id, targetUserId)).limit(1);
  if (!target) return { ok: false as const, status: 404, reason: "missing_user" };
  await db.update(user).set({ platformRole: role, updatedAt: new Date() }).where(eq(user.id, targetUserId));
  await writeAudit(actor.id, "platform_role_changed", "user", targetUserId);
  await sendAcademyMail({
    template: "security-notice",
    to: target.email,
    subject: "Ruolo LeanAcademy aggiornato",
    text: "Il ruolo del tuo account sulla piattaforma LeanAcademy è stato modificato da un amministratore.",
  });
  return { ok: true as const };
}

export async function hasPremiumAccess(userId: string) {
  const db = getDb();
  const now = new Date();
  const personal = await db
    .select()
    .from(personalLicense)
    .where(and(eq(personalLicense.userId, userId), eq(personalLicense.status, "active")));
  if (personal.some((item) => !item.expiresAt || item.expiresAt > now)) return true;
  const seats = await db
    .select()
    .from(licenseSeat)
    .where(and(eq(licenseSeat.userId, userId), isNull(licenseSeat.revokedAt)));
  return seats.length > 0;
}

function errorText(error: unknown) {
  const parts: string[] = [];
  let current = error;
  for (let depth = 0; depth < 6 && current; depth += 1) {
    if (current instanceof Error) {
      parts.push(current.message);
      current = "cause" in current ? current.cause : undefined;
    } else {
      parts.push(String(current));
      break;
    }
  }
  return parts.join(" ");
}

export async function assignSeat(poolId: string, userId: string) {
  const db = getDb();
  try {
    await db.insert(licenseSeat).values({
      id: randomUUID(),
      poolId,
      userId,
    });
    return { ok: true as const };
  } catch (error) {
    const message = errorText(error);
    if (message.includes("pool_exhausted") || message.includes("license_seat_pool_user")) {
      return { ok: false as const, reason: "pool_exhausted" };
    }
    throw error;
  }
}

export async function createPool(organizationId: string, quantity: number) {
  const id = randomUUID();
  await getDb().insert(licensePool).values({ id, organizationId, quantity });
  return id;
}

export async function membershipFor(userId: string, organizationId: string) {
  const [row] = await getDb()
    .select({
      role: member.role,
      organizationId: organization.id,
      name: organization.name,
      slug: organization.slug,
    })
    .from(member)
    .innerJoin(organization, eq(member.organizationId, organization.id))
    .where(and(eq(member.userId, userId), eq(member.organizationId, organizationId)))
    .limit(1);
  return row ?? null;
}

export async function listMemberships(userId: string) {
  return getDb()
    .select({
      role: member.role,
      organizationId: organization.id,
      name: organization.name,
      slug: organization.slug,
    })
    .from(member)
    .innerJoin(organization, eq(member.organizationId, organization.id))
    .where(eq(member.userId, userId));
}

export async function openDataRequest(
  actor: SessionUser,
  kind: "access" | "rectify" | "export" | "delete" | "anonymize"
) {
  if (!actor.emailVerified) return { ok: false as const, reason: "email_not_verified" };
  const id = randomUUID();
  await getDb().insert(dataSubjectRequest).values({
    id,
    userId: actor.id,
    kind,
  });
  await writeAudit(actor.id, "data_subject_request", "data_subject_request", id);
  return { ok: true as const, id };
}

export async function reserveCheckout(input: {
  checkoutId: string;
  jotformSubmissionId?: string | null;
  paypalCaptureId?: string | null;
}) {
  try {
    await getDb().insert(commerceReservation).values({
      id: randomUUID(),
      checkoutId: input.checkoutId,
      jotformSubmissionId: input.jotformSubmissionId ?? null,
      paypalCaptureId: input.paypalCaptureId ?? null,
    });
    return { ok: true as const };
  } catch {
    return { ok: false as const, reason: "duplicate" };
  }
}

export async function markCheckoutActivated(checkoutId: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(commerceReservation)
    .where(eq(commerceReservation.checkoutId, checkoutId))
    .limit(1);
  if (!row) return { ok: false as const, reason: "missing" };
  if (row.activatedAt) return { ok: false as const, reason: "already_activated" };
  try {
    await db
      .update(commerceReservation)
      .set({ activatedAt: new Date() })
      .where(eq(commerceReservation.id, row.id));
    return { ok: true as const };
  } catch (error) {
    const message = errorText(error);
    if (message.includes("order_already_activated")) {
      return { ok: false as const, reason: "already_activated" };
    }
    throw error;
  }
}
