import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { AuthPanel, submitClass } from "@/components/lean-academy/AuthPanel";
import { acceptInvitationAction } from "@/lib/lean-academy/actions";
import { auth } from "@/lib/lean-academy/auth";
import { createPageMetadata } from "@/lib/metadata";

export const preferredRegion = "fra1";

export const metadata = createPageMetadata({
  title: "Invito Lean Academy",
  description: "Accetta un invito aziendale personale e monouso.",
  path: "/lean-academy/invito",
  noIndex: true,
});

export default async function InvitoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ errore?: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  const { id } = await params;
  const query = await searchParams;
  if (!session) redirect(`/lean-academy/accesso`);
  return (
    <AuthPanel
      title="Invito aziendale"
      intro="L'invito è nominativo, temporaneo e si può accettare una sola volta. L'email dell'account deve essere verificata e coincidere con l'invito."
      error={query.errore}
    >
      <form action={acceptInvitationAction}>
        <input type="hidden" name="invitationId" value={id} />
        <button className={submitClass} type="submit">Accetta</button>
      </form>
    </AuthPanel>
  );
}
