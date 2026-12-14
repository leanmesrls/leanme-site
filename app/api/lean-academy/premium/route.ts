import { hasPremiumAccess } from "@/lib/lean-academy/access";
import { auth } from "@/lib/lean-academy/auth";

export const runtime = "nodejs";
export const preferredRegion = "fra1";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return Response.json({ error: "unauthenticated" }, { status: 401 });
  }
  const allowed = await hasPremiumAccess(session.user.id);
  if (!allowed) {
    return Response.json({ error: "license_required" }, { status: 403 });
  }
  return Response.json({ ok: true });
}
