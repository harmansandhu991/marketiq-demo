import { route, z, notFound, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { uid, now } from "@/lib/util";
import { audit } from "@/lib/log";
export const POST = route({ perm: "studio.use", body: z.object({ clientId: z.string().max(60).optional() }) }, (c) => {
  const p = db.get<{ id: string; status: string; title: string; platform: string }>("SELECT * FROM posts WHERE id=? AND org_id=?", c.params.id, c.orgId); if (!p) throw notFound();
  if (!["draft", "rejected"].includes(p.status)) throw new HttpError(409, `Post is already ${p.status}.`);
  if (c.body.clientId && !db.get("SELECT 1 x FROM clients WHERE id=? AND org_id=?", c.body.clientId, c.orgId)) throw new HttpError(404, "Client not found");
  db.tx(() => {
    db.run("UPDATE posts SET status='pending_approval' WHERE id=?", p.id);
    db.insert("approvals", { id: uid("apr"), org_id: c.orgId, client_id: c.body.clientId ?? null, action: "publish", ref_type: "post", ref_id: p.id, summary: `Approve post "${p.title}" for ${p.platform}`, status: "pending", requested_by: c.auth.user.id, created_at: now() });
  });
  audit(c.orgId, c.auth.user.id, "post.submit", p.id, undefined, c.ip); return { ok: true, status: "pending_approval" };
});
