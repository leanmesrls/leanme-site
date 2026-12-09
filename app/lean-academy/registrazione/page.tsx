import Link from "next/link";

import { AuthPanel, fieldClass, labelClass, submitClass } from "@/components/lean-academy/AuthPanel";
import { signUpAction } from "@/lib/lean-academy/actions";
import { createPageMetadata } from "@/lib/metadata";

export const preferredRegion = "fra1";

export const metadata = createPageMetadata({
  title: "Registrazione Lean Academy",
  description: "Crea un account personale LeanAcademy. Pagina provvisoria di verifica.",
  path: "/lean-academy/registrazione",
  noIndex: true,
});

export default async function RegistrazionePage({
  searchParams,
}: {
  searchParams: Promise<{ errore?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthPanel
      title="Crea l'account"
      intro="L'account è personale. Per entrare serve la conferma dell'email. Non viene assegnata alcuna licenza."
      error={params.errore}
    >
      <form action={signUpAction} className="space-y-4">
        <label className={labelClass}>
          Nome
          <input className={fieldClass} name="name" autoComplete="name" required />
        </label>
        <label className={labelClass}>
          Email
          <input className={fieldClass} name="email" type="email" autoComplete="email" required />
        </label>
        <label className={labelClass}>
          Password
          <input className={fieldClass} name="password" type="password" autoComplete="new-password" minLength={12} required />
        </label>
        <button className={submitClass} type="submit">Registrati</button>
      </form>
      <p className="mt-4 text-sm text-white/70">
        <Link className="text-leanme-fuchsia underline-offset-4 hover:underline" href="/lean-academy/accesso">
          Hai già un account
        </Link>
      </p>
    </AuthPanel>
  );
}
