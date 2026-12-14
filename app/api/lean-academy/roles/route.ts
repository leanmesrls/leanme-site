import { setPlatformRole, type PlatformRole } from "@/lib/lean-academy/access";
import { auth } from "@/lib/lean-academy/auth";

export const runtime = "nodejs";
export const preferredRegion = "fra1";
export const dynamic = "force-dynamic";

const roles = new Set<PlatformRole>(["user", "staff", "admin"]);

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return Response.json({ error: "unauthenticated" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as {
    userId?: string;
    role?: string;
  } | null;
  if (!body?.userId || !body.role || !roles.has(body.role as PlatformRole)) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const result = await setPlatformRole(session.user.id, body.userId, body.role as PlatformRole);
  if (!result.ok) {
    return Response.json({ error: result.reason }, { status: result.status });
  }
  return Response.json({ ok: true });
}
