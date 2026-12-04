import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { AuthPanel, fieldClass, labelClass, submitClass } from "@/components/lean-academy/AuthPanel";
import { hasPremiumAccess, listMemberships } from "@/lib/lean-academy/access";
import { createOrganizationAction, signOutAction } from "@/lib/lean-academy/actions";
import { auth } from "@/lib/lean-academy/auth";
import { createPageMetadata } from "@/lib/metadata";

export const preferredRegion = "fra1";

export const metadata = createPageMetadata({
  title: "Area personale Lean Academy",
  description: "Area personale provvisoria per verificare account, organizzazioni e licenze.",
  path: "/lean-academy/area",
  noIndex: true,
});

export default async function AreaPage({
  searchParams,
}: {
  searchParams: Promise<{ errore?: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/lean-academy/accesso");
  const params = await searchParams;
  const memberships = await listMemberships(session.user.id);
  const premium = await hasPremiumAccess(session.user.id);
  return (
    <AuthPanel
      title="Area personale"
      intro="Questa pagina verifica l'account. Il catalogo Premium non è pubblicato."
      error={params.errore}
    >
      <p className="text-sm text-white/80">
        {session.user.name} · {session.user.email}
      </p>
      <p className="mt-3 text-sm text-white/70">
        Contenuti Premium: {premium ? "licenza attiva" : "nessuna licenza, accesso negato"}
      </p>
      <h2 className="mt-6 text-sm font-semibold uppercase tracking-[0.12em] text-white/80">
        Organizzazioni
      </h2>
      {memberships.length === 0 ? (
        <p className="mt-2 text-sm text-white/70">Nessuna azienda collegata. Il dominio email non crea appartenenze.</p>
      ) : (
        <ul className="mt-2 space-y-2 text-sm">
          {memberships.map((item) => (
            <li key={item.organizationId}>
              <Link className="text-leanme-fuchsia underline-offset-4 hover:underline" href={`/lean-academy/organizzazione/${item.slug}`}>
                {item.name}
              </Link>
              <span className="text-white/60"> · {item.role}</span>
            </li>
          ))}
        </ul>
      )}
      <form action={createOrganizationAction} className="mt-6 space-y-4">
        <label className={labelClass}>
          Nuova organizzazione
          <input className={fieldClass} name="name" required />
        </label>
        <label className={labelClass}>
          Identificativo
          <input className={fieldClass} name="slug" required pattern="[a-z0-9-]+" />
        </label>
        <button className={submitClass} type="submit">Crea</button>
      </form>
      <form action={signOutAction} className="mt-4">
        <button className="text-sm text-white/70 underline-offset-4 hover:text-white hover:underline" type="submit">
          Esci
        </button>
      </form>
    </AuthPanel>
  );
}
