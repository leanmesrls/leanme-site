import { membershipFor } from "@/lib/lean-academy/access";
import { auth } from "@/lib/lean-academy/auth";

export const runtime = "nodejs";
export const preferredRegion = "fra1";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ organizationId: string }> }
) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return Response.json({ error: "unauthenticated" }, { status: 401 });
  }
  const { organizationId } = await context.params;
  const membership = await membershipFor(session.user.id, organizationId);
  if (!membership) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }
  return Response.json({
    organizationId: membership.organizationId,
    name: membership.name,
    role: membership.role,
  });
}
