import { randomUUID } from "node:crypto";

import { getDb } from "@/lib/lean-academy/db/client";
import { mailOutbox } from "@/lib/lean-academy/db/schema";
import { academyBrevoSenderEmail, academyBrevoSenderName } from "@/lib/lean-academy/env";

export type AcademyMail = {
  template: "verify-email" | "reset-password" | "organization-invite" | "security-notice";
  to: string;
  subject: string;
  text: string;
  token?: string;
  url?: string;
};

export function mailTransport(): "simulate" | "brevo" {
  const explicit = process.env.LEANACADEMY_MAIL_TRANSPORT;
  if (explicit === "brevo" || explicit === "simulate") return explicit;
  if (process.env.VERCEL_ENV === "production") return "brevo";
  return "simulate";
}

export async function sendAcademyMail(message: AcademyMail) {
  const transport = mailTransport();
  if (transport === "simulate") {
    if (process.env.VERCEL_ENV === "production") {
      throw new Error("mail_simulate_forbidden");
    }
    await getDb().insert(mailOutbox).values({
      id: randomUUID(),
      template: message.template,
      recipient: message.to,
      token: message.token ?? null,
      url: message.url ?? null,
    });
    return { sent: true, transport };
  }

  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = academyBrevoSenderEmail();
  const senderName = academyBrevoSenderName();
  if (!apiKey || !senderEmail) {
    throw new Error("mail_not_configured");
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { email: senderEmail, name: senderName },
      to: [{ email: message.to }],
      subject: message.subject,
      textContent: message.text,
    }),
  });
  if (!response.ok) {
    throw new Error("mail_rejected");
  }
  return { sent: true, transport };
}
