import { AuthPanel, fieldClass, labelClass, submitClass } from "@/components/lean-academy/AuthPanel";
import { resetPasswordAction } from "@/lib/lean-academy/actions";
import { createPageMetadata } from "@/lib/metadata";

export const preferredRegion = "fra1";

export const metadata = createPageMetadata({
  title: "Nuova password Lean Academy",
  description: "Imposta una nuova password per l'account LeanAcademy.",
  path: "/lean-academy/nuova-password",
  noIndex: true,
});

export default async function NuovaPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; errore?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthPanel
      title="Nuova password"
      intro="Scegli una password di almeno 12 caratteri. Il collegamento funziona una sola volta."
      error={params.errore}
    >
      <form action={resetPasswordAction} className="space-y-4">
        <input type="hidden" name="token" value={params.token || ""} />
        <label className={labelClass}>
          Nuova password
          <input className={fieldClass} name="password" type="password" autoComplete="new-password" minLength={12} required />
        </label>
        <button className={submitClass} type="submit">Salva la password</button>
      </form>
    </AuthPanel>
  );
}
