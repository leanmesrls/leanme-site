import Link from "next/link";

import { AuthPanel, fieldClass, labelClass, submitClass } from "@/components/lean-academy/AuthPanel";
import { signInAction } from "@/lib/lean-academy/actions";
import { createPageMetadata } from "@/lib/metadata";

export const preferredRegion = "fra1";

export const metadata = createPageMetadata({
  title: "Accesso Lean Academy",
  description: "Accesso all'area personale LeanAcademy. Pagina provvisoria di verifica.",
  path: "/lean-academy/accesso",
  noIndex: true,
});

export default async function AccessoPage({
  searchParams,
}: {
  searchParams: Promise<{ errore?: string; password?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthPanel
      title="Accedi"
      intro="Entra con l'account personale. La registrazione non assegna corsi o licenze."
      error={params.errore}
    >
      {params.password === "aggiornata" ? (
        <p className="mb-4 text-sm text-white/80">La password è stata aggiornata. Ora puoi accedere.</p>
      ) : null}
      <form action={signInAction} className="space-y-4">
        <label className={labelClass}>
          Email
          <input className={fieldClass} name="email" type="email" autoComplete="email" required />
        </label>
        <label className={labelClass}>
          Password
          <input className={fieldClass} name="password" type="password" autoComplete="current-password" required />
        </label>
        <button className={submitClass} type="submit">Entra</button>
      </form>
      <p className="mt-4 text-sm text-white/70">
        <Link className="text-leanme-fuchsia underline-offset-4 hover:underline" href="/lean-academy/recupero-password">
          Password dimenticata
        </Link>
        {" · "}
        <Link className="text-leanme-fuchsia underline-offset-4 hover:underline" href="/lean-academy/registrazione">
          Crea un account
        </Link>
      </p>
    </AuthPanel>
  );
}
