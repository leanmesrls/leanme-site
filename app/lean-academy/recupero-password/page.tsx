import { AuthPanel, fieldClass, labelClass, submitClass } from "@/components/lean-academy/AuthPanel";
import { requestResetAction } from "@/lib/lean-academy/actions";
import { createPageMetadata } from "@/lib/metadata";

export const preferredRegion = "fra1";

export const metadata = createPageMetadata({
  title: "Recupero password Lean Academy",
  description: "Richiedi un collegamento per reimpostare la password LeanAcademy.",
  path: "/lean-academy/recupero-password",
  noIndex: true,
});

export default async function RecuperoPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ inviato?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthPanel
      title="Recupera la password"
      intro="Se l'indirizzo è registrato, riceverai un collegamento valido per 30 minuti. Non indichiamo se l'account esiste."
    >
      {params.inviato === "1" ? (
        <p className="mb-4 text-sm text-white/80" role="status">
          Se l&apos;indirizzo è registrato, il messaggio è stato preparato.
        </p>
      ) : null}
      <form action={requestResetAction} className="space-y-4">
        <label className={labelClass}>
          Email
          <input className={fieldClass} name="email" type="email" autoComplete="email" required />
        </label>
        <button className={submitClass} type="submit">Invia il collegamento</button>
      </form>
    </AuthPanel>
  );
}
