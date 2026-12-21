"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";

import { auth } from "@/lib/lean-academy/auth";

function fail(path: string, code: string): never {
  const url = new URL(path, "http://leanacademy.local");
  url.searchParams.set("errore", code);
  redirect(`${url.pathname}${url.search}`);
}

function messageCode(error: unknown) {
  if (!(error instanceof APIError)) return "";
  return `${error.status} ${error.message}`.toLowerCase();
}

export async function signUpAction(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const name = String(formData.get("name") || "").trim();
  if (!email || !name || password.length < 12) fail("/lean-academy/registrazione", "dati");
  try {
    await auth.api.signUpEmail({
      body: { email, password, name, callbackURL: "/lean-academy/area" },
      headers: await headers(),
    });
  } catch (error) {
    const code = messageCode(error);
    if (code.includes("exist")) fail("/lean-academy/registrazione", "email");
    fail("/lean-academy/registrazione", "dati");
  }
  redirect("/lean-academy/verifica-email");
}

export async function signInAction(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  try {
    await auth.api.signInEmail({
      body: { email, password },
      headers: await headers(),
    });
  } catch (error) {
    const code = messageCode(error);
    if (code.includes("429") || code.includes("too many")) {
      fail("/lean-academy/accesso", "limite");
    }
    fail("/lean-academy/accesso", "credenziali");
  }
  redirect("/lean-academy/area");
}

export async function signOutAction() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/lean-academy/accesso");
}

export async function requestResetAction(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  try {
    await auth.api.requestPasswordReset({
      body: { email, redirectTo: "/lean-academy/nuova-password" },
      headers: await headers(),
    });
  } catch {
    // La risposta visibile resta identica per non rivelare gli account.
  }
  redirect("/lean-academy/recupero-password?inviato=1");
}

export async function resetPasswordAction(formData: FormData) {
  const token = String(formData.get("token") || "");
  const password = String(formData.get("password") || "");
  if (!token || password.length < 12) fail("/lean-academy/nuova-password", "dati");
  try {
    await auth.api.resetPassword({
      body: { token, newPassword: password },
      headers: await headers(),
    });
  } catch {
    fail(`/lean-academy/nuova-password?token=${encodeURIComponent(token)}`, "token");
  }
  redirect("/lean-academy/accesso?password=aggiornata");
}

export async function createOrganizationAction(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const slug = String(formData.get("slug") || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-");
  if (name.length < 2 || slug.length < 2) fail("/lean-academy/area", "organizzazione");
  try {
    await auth.api.createOrganization({
      body: { name, slug },
      headers: await headers(),
    });
  } catch {
    fail("/lean-academy/area", "organizzazione");
  }
  redirect(`/lean-academy/organizzazione/${slug}`);
}

export async function inviteParticipantAction(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const organizationId = String(formData.get("organizationId") || "");
  const slug = String(formData.get("slug") || "");
  try {
    await auth.api.createInvitation({
      body: { email, organizationId, role: "partecipante" },
      headers: await headers(),
    });
  } catch {
    fail(`/lean-academy/organizzazione/${slug}`, "invito");
  }
  redirect(`/lean-academy/organizzazione/${slug}?invito=inviato`);
}

export async function acceptInvitationAction(formData: FormData) {
  const invitationId = String(formData.get("invitationId") || "");
  try {
    await auth.api.acceptInvitation({
      body: { invitationId },
      headers: await headers(),
    });
  } catch {
    fail(`/lean-academy/invito/${invitationId}`, "invito");
  }
  redirect("/lean-academy/area");
}

export async function changePlatformRoleAction(formData: FormData) {
  const userId = String(formData.get("userId") || "");
  const role = String(formData.get("role") || "");
  if (role !== "user" && role !== "staff" && role !== "admin") {
    fail("/lean-academy/staff", "ruolo");
  }
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) fail("/lean-academy/accesso", "sessione");
  const { setPlatformRole } = await import("@/lib/lean-academy/access");
  const result = await setPlatformRole(session.user.id, userId, role);
  if (!result.ok) fail("/lean-academy/staff", result.reason);
  redirect("/lean-academy/staff?ruolo=aggiornato");
}
