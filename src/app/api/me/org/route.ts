import { route, z, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { setActiveOrg } from "@/lib/auth";
import { audit } from "@/lib/log";
export const POST = route({ auth: "user", body: z.object({ orgId: z.string().min(1).max(60) }) }, (c) => {
  const ok = c.auth.orgs.some((o) => o.id === c.body.orgId) || (c.auth.superAdmin && db.get("SELECT 1 x FROM orgs WHERE id = ?", c.body.orgId));
  if (!ok) throw new HttpError(404, "Workspace not found");
  setActiveOrg(c.auth.sessionId, c.body.orgId); audit(c.body.orgId, c.auth.user.id, "org.switch", c.body.orgId, undefined, c.ip); return { ok: true };
});
