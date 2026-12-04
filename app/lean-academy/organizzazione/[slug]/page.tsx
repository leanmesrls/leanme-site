import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";

import { AuthPanel, fieldClass, labelClass, submitClass } from "@/components/lean-academy/AuthPanel";
import { inviteParticipantAction } from "@/lib/lean-academy/actions";
import { auth } from "@/lib/lean-academy/auth";
import { getDb } from "@/lib/lean-academy/db/client";
import { member, organization } from "@/lib/lean-academy/db/schema";
import { createPageMetadata } from "@/lib/metadata";

export const preferredRegion = "fra1";

export const metadata = createPageMetadata({
  title: "Organizzazione Lean Academy",
  description: "Area aziendale provvisoria, visibile solo ai membri dell'organizzazione.",
  path: "/lean-academy/organizzazione",
  noIndex: true,
});

export default async function OrganizzazionePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ errore?: string; invito?: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/lean-academy/accesso");
  const { slug } = await params;
  const query = await searchParams;
  const [personal] = await getDb()
    .select({
      organizationId: organization.id,
      name: organization.name,
      role: member.role,
    })
    .from(member)
    .innerJoin(organization, eq(member.organizationId, organization.id))
    .where(and(eq(organization.slug, slug), eq(member.userId, session.user.id)))
    .limit(1);
  if (!personal) notFound();

  return (
    <AuthPanel
      title={personal.name}
      intro="Vedi solo questa organizzazione. Un partecipante non amministra le licenze."
      error={query.errore}
    >
      <p className="text-sm text-white/80">Ruolo in questa azienda: {personal.role}</p>
      {query.invito === "inviato" ? (
        <p className="mt-3 text-sm text-white/80" role="status">Invito preparato.</p>
      ) : null}
      {personal.role === "referente" ? (
        <form action={inviteParticipantAction} className="mt-6 space-y-4">
          <input type="hidden" name="organizationId" value={personal.organizationId} />
          <input type="hidden" name="slug" value={slug} />
          <label className={labelClass}>
            Email del partecipante
            <input className={fieldClass} name="email" type="email" required />
          </label>
          <button className={submitClass} type="submit">Invita</button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-white/70">
          Puoi seguire i corsi assegnati. Non puoi invitare né assegnare licenze.
        </p>
      )}
    </AuthPanel>
  );
}
