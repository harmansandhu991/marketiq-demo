import { route, z, notFound, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { audit } from "@/lib/log";
export const PATCH = route({ perm: "leads.manage", body: z.object({ status: z.enum(["new", "contacted", "qualified", "proposal", "won", "lost"]).optional(), assignee_id: z.string().max(60).nullable().optional(), notes: z.string().max(4000).nullable().optional() }) }, (c) => {
  if (!db.get("SELECT 1 x FROM leads WHERE id=? AND org_id=?", c.params.id, c.orgId)) throw notFound();
  if (c.body.assignee_id && !db.get("SELECT 1 x FROM memberships WHERE user_id=? AND org_id=?", c.body.assignee_id, c.orgId)) throw new HttpError(400, "Assignee must be a member of this organisation.");
  db.update("leads", c.params.id, c.body, { col: "org_id", val: c.orgId }); audit(c.orgId, c.auth.user.id, "lead.update", c.params.id, c.body, c.ip); return { ok: true };
});
export const DELETE = route({ perm: "leads.manage" }, (c) => { if (!db.get("SELECT 1 x FROM leads WHERE id=? AND org_id=?", c.params.id, c.orgId)) throw notFound(); db.run("DELETE FROM leads WHERE id=? AND org_id=?", c.params.id, c.orgId); audit(c.orgId, c.auth.user.id, "lead.delete", c.params.id, undefined, c.ip); return { ok: true }; });
