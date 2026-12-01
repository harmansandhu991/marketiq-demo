import { route, z, HttpError, notFound } from "@/lib/http";
import { db } from "@/lib/db";
import { audit } from "@/lib/log";
// [id] = membership id, or invitation id (prefix inv_)
export const PATCH = route({ perm: "team.manage", body: z.object({ role: z.enum(["agency_manager", "agency_employee", "business_owner", "brand_manager", "creator", "subscriber"]) }) }, (c) => {
  const m = db.get<{ id: string; user_id: string; role: string }>("SELECT * FROM memberships WHERE id = ? AND org_id = ?", c.params.id, c.orgId); if (!m) throw notFound();
  if (m.user_id === c.auth.user.id) throw new HttpError(400, "You cannot change your own role.");
  db.run("UPDATE memberships SET role = ? WHERE id = ?", c.body.role, m.id); audit(c.orgId, c.auth.user.id, "team.role_change", m.id, c.body, c.ip); return { ok: true };
});
export const DELETE = route({ perm: "team.manage" }, (c) => {
  if (c.params.id.startsWith("inv_")) { db.run("UPDATE invitations SET status='revoked' WHERE id=? AND org_id=?", c.params.id, c.orgId); return { ok: true }; }
  const m = db.get<{ id: string; user_id: string }>("SELECT * FROM memberships WHERE id = ? AND org_id = ?", c.params.id, c.orgId); if (!m) throw notFound();
  if (m.user_id === c.auth.user.id) throw new HttpError(400, "You cannot remove yourself.");
  db.run("DELETE FROM memberships WHERE id = ?", m.id); audit(c.orgId, c.auth.user.id, "team.remove", m.id, undefined, c.ip); return { ok: true };
});
