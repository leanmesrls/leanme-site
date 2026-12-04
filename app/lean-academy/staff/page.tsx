import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { AuthPanel, fieldClass, labelClass, submitClass } from "@/components/lean-academy/AuthPanel";
import { canEnterStaffArea, normalizeRole } from "@/lib/lean-academy/access";
import { changePlatformRoleAction } from "@/lib/lean-academy/actions";
import { auth } from "@/lib/lean-academy/auth";
import { getDb } from "@/lib/lean-academy/db/client";
import { user } from "@/lib/lean-academy/db/schema";
import { createPageMetadata } from "@/lib/metadata";
import { eq } from "drizzle-orm";

export const preferredRegion = "fra1";

export const metadata = createPageMetadata({
  title: "Area staff Lean Academy",
  description: "Area amministrativa provvisoria, riservata a staff e amministratori.",
  path: "/lean-academy/staff",
  noIndex: true,
});

export default async function StaffPage({
  searchParams,
}: {
  searchParams: Promise<{ errore?: string; ruolo?: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/lean-academy/accesso");
  const [account] = await getDb().select().from(user).where(eq(user.id, session.user.id)).limit(1);
  if (!account || !canEnterStaffArea(account)) redirect("/lean-academy/area");
  const role = normalizeRole(account.platformRole);
  const params = await searchParams;
  return (
    <AuthPanel
      title="Area amministrativa"
      intro="Pagina provvisoria. Lo staff consulta. Solo un amministratore può cambiare il ruolo di un altro account, mai il proprio."
      error={params.errore}
    >
      <p className="text-sm text-white/80">Ruolo piattaforma: {role}</p>
      {params.ruolo === "aggiornato" ? (
        <p className="mt-3 text-sm text-white/80" role="status">Ruolo aggiornato.</p>
      ) : null}
      {role === "admin" ? (
        <form action={changePlatformRoleAction} className="mt-6 space-y-4">
          <label className={labelClass}>
            Identificativo account
            <input className={fieldClass} name="userId" required />
          </label>
          <label className={labelClass}>
            Ruolo
            <select className={fieldClass} name="role" defaultValue="staff">
              <option value="user">Utente</option>
              <option value="staff">Staff</option>
              <option value="admin">Amministratore</option>
            </select>
          </label>
          <button className={submitClass} type="submit">Aggiorna</button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-white/70">Il ruolo staff non può elevare privilegi.</p>
      )}
    </AuthPanel>
  );
}
