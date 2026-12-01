import { route, z, notFound, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { now, uid } from "@/lib/util";
import { audit } from "@/lib/log";
export const POST = route({ perm: "approvals.decide", body: z.object({ decision: z.enum(["approved", "rejected"]), note: z.string().max(1000).optional() }) }, (c) => {
  const a = db.get<{ id: string; org_id: string; client_id: string | null; action: string; ref_type: string; ref_id: string; status: string; requested_by: string | null; summary: string }>("SELECT * FROM approvals WHERE id=? AND org_id=?", c.params.id, c.orgId);
  if (!a) throw notFound();
  if (c.auth.role === "client" && !c.auth.superAdmin && a.client_id !== c.auth.clientId) throw notFound(); // clients only see their own
  if (a.status !== "pending") throw new HttpError(409, `Already ${a.status}.`);
  let note = "";
  db.tx(() => {
    db.run("UPDATE approvals SET status=?, decided_by=?, decision_note=?, decided_at=? WHERE id=?", c.body.decision, c.auth.user.id, c.body.note ?? null, now(), a.id);
    const ok = c.body.decision === "approved";
    if (a.action === "publish" && a.ref_type === "post") db.run("UPDATE posts SET status=? WHERE id=? AND org_id=? AND status='pending_approval'", ok ? "approved" : "rejected", a.ref_id, c.orgId);
    if (a.action === "publish" && a.ref_type === "campaign") { db.run("UPDATE campaigns SET status=? WHERE id=? AND org_id=?", ok ? "approved" : "draft", a.ref_id, c.orgId); if (ok) db.run("UPDATE posts SET status='approved' WHERE campaign_id=? AND org_id=? AND status IN ('draft','pending_approval')", a.ref_id, c.orgId); }
    if (a.action === "spend_money") note = ok ? "Authorisation recorded. NOTE: no ad platform is connected in this build, so NO money was spent and no ads were activated." : "Spend declined.";
    if (a.requested_by && a.requested_by !== c.auth.user.id) db.insert("notifications", { id: uid("ntf"), user_id: a.requested_by, org_id: c.orgId, title: `Approval ${c.body.decision}`, body: a.summary.slice(0, 140), link: "/studio/approvals", created_at: now() });
  });
  audit(c.orgId, c.auth.user.id, `approval.${c.body.decision}`, a.id, { action: a.action }, c.ip);
  return { ok: true, status: c.body.decision, note };
});
