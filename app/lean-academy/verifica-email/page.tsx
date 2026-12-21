import { AuthPanel } from "@/components/lean-academy/AuthPanel";
import { createPageMetadata } from "@/lib/metadata";

export const preferredRegion = "fra1";

export const metadata = createPageMetadata({
  title: "Verifica email Lean Academy",
  description: "Conferma l'indirizzo email dell'account LeanAcademy.",
  path: "/lean-academy/verifica-email",
  noIndex: true,
});

export default function VerificaEmailPage() {
  return (
    <AuthPanel
      title="Controlla l'email"
      intro="Ti abbiamo inviato un collegamento di conferma. Fino alla verifica l'account non può accedere e non riceve licenze."
    >
      <p className="text-sm text-white/70">
        Il collegamento scade dopo 24 ore e non può essere riusato.
      </p>
    </AuthPanel>
  );
}
