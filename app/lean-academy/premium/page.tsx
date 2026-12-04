import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { AuthPanel } from "@/components/lean-academy/AuthPanel";
import { hasPremiumAccess } from "@/lib/lean-academy/access";
import { auth } from "@/lib/lean-academy/auth";
import { createPageMetadata } from "@/lib/metadata";

export const preferredRegion = "fra1";

export const metadata = createPageMetadata({
  title: "Contenuti Premium Lean Academy",
  description: "Controllo di accesso ai contenuti Premium. Il catalogo non è pubblicato.",
  path: "/lean-academy/premium",
  noIndex: true,
});

export default async function PremiumGatePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/lean-academy/accesso");
  const allowed = await hasPremiumAccess(session.user.id);
  if (!allowed) {
    return (
      <AuthPanel
        title="Licenza necessaria"
        intro="L'account è autenticato, ma non ha una licenza valida. I contenuti Premium restano chiusi."
      >
        <p className="text-sm text-white/70">Nessun corso viene mostrato in questa fase.</p>
      </AuthPanel>
    );
  }
  return (
    <AuthPanel
      title="Accesso di verifica"
      intro="La licenza è valida. Il player e il catalogo definitivo non fanno parte di questa fase."
    >
      <p className="text-sm text-white/70">Questa schermata conferma solo il controllo server-side.</p>
    </AuthPanel>
  );
}
