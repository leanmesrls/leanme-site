import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { APIError } from "better-auth/api";
import { organization } from "better-auth/plugins";
import { twoFactor } from "better-auth/plugins";
import { defaultAc } from "better-auth/plugins/organization/access";

import { getDb } from "@/lib/lean-academy/db/client";
import { schema } from "@/lib/lean-academy/db/schema";
import { sendAcademyMail } from "@/lib/lean-academy/mail";

const referente = defaultAc.newRole({
  organization: ["update"],
  member: [],
  invitation: ["create", "cancel"],
  team: [],
  ac: ["read"],
});

const partecipante = defaultAc.newRole({
  organization: [],
  member: [],
  invitation: [],
  team: [],
  ac: ["read"],
});

function authSecret() {
  if (process.env.BETTER_AUTH_SECRET) return process.env.BETTER_AUTH_SECRET;
  if (process.env.NEXT_PHASE === "phase-production-build") {
    return "build-time-placeholder-not-a-secret";
  }
  throw new Error("BETTER_AUTH_SECRET mancante");
}

function baseURL() {
  return (
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3011"
  );
}

const signInMax = Number(process.env.LEANACADEMY_SIGNIN_MAX || "10");

export const auth = betterAuth({
  appName: "LeanAcademy",
  baseURL: baseURL(),
  secret: authSecret(),
  database: drizzleAdapter(getDb(), {
    provider: "pg",
    schema,
    transaction: true,
  }),
  trustedOrigins: [
    baseURL(),
    "http://localhost:3011",
    "http://127.0.0.1:3011",
  ],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 12,
    autoSignIn: false,
    resetPasswordTokenExpiresIn: 60 * 30,
    sendResetPassword: async ({ user, url, token }) => {
      await sendAcademyMail({
        template: "reset-password",
        to: user.email,
        subject: "Reimposta la password LeanAcademy",
        text: `Apri questo indirizzo per scegliere una nuova password. Il collegamento scade tra 30 minuti.\n${url}`,
        token,
        url,
      });
    },
    onPasswordReset: async ({ user }) => {
      await sendAcademyMail({
        template: "security-notice",
        to: user.email,
        subject: "Password LeanAcademy aggiornata",
        text: "La password del tuo account LeanAcademy è stata cambiata. Se non sei stato tu, contatta LeanMe.",
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: false,
    expiresIn: 60 * 60 * 24,
    sendVerificationEmail: async ({ user, url, token }) => {
      await sendAcademyMail({
        template: "verify-email",
        to: user.email,
        subject: "Conferma l'email LeanAcademy",
        text: `Conferma il tuo indirizzo per completare la registrazione.\n${url}`,
        token,
        url,
      });
    },
  },
  user: {
    additionalFields: {
      platformRole: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: { ...user, platformRole: "user" },
        }),
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  rateLimit: {
    enabled:
      process.env.LEANACADEMY_RATE_LIMIT === "1" ||
      process.env.NODE_ENV === "production",
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: signInMax },
      "/request-password-reset": { window: 60, max: 5 },
    },
  },
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
    defaultCookieAttributes: {
      sameSite: "lax",
      httpOnly: true,
    },
  },
  plugins: [
    organization({
      allowUserToCreateOrganization: async (user) => user.emailVerified === true,
      creatorRole: "referente",
      invitationExpiresIn: 60 * 60 * 24 * 7,
      cancelPendingInvitationsOnReInvite: true,
      requireEmailVerificationOnInvitation: true,
      roles: { referente, partecipante },
      sendInvitationEmail: async (data) => {
        const url = `${baseURL()}/lean-academy/invito/${data.id}`;
        await sendAcademyMail({
          template: "organization-invite",
          to: data.email,
          subject: `Invito a ${data.organization.name}`,
          text: `Sei stato invitato in ${data.organization.name} come partecipante. L'invito è personale, scade e si può usare una sola volta.\n${url}`,
          url,
        });
      },
      organizationHooks: {
        beforeCreateInvitation: async ({ invitation }) => {
          if (invitation.role !== "partecipante") {
            throw new APIError("BAD_REQUEST", { message: "ruolo non consentito" });
          }
        },
      },
    }),
    twoFactor({ issuer: "LeanAcademy" }),
    nextCookies(),
  ],
});

export type AcademySession = typeof auth.$Infer.Session;
