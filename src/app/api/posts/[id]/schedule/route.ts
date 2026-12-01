import { route, notFound, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { audit } from "@/lib/log";
export const POST = route({ perm: "studio.use" }, (c) => {
  const p = db.get<{ id: string; status: string }>("SELECT * FROM posts WHERE id=? AND org_id=?", c.params.id, c.orgId); if (!p) throw notFound();
  if (p.status !== "approved") throw new HttpError(409, "Only approved posts can be scheduled. Submit it for approval first.", "needs_approval");
  db.run("UPDATE posts SET status='scheduled' WHERE id=?", p.id); audit(c.orgId, c.auth.user.id, "post.schedule", p.id, undefined, c.ip);
  return { ok: true, status: "scheduled", note: "Scheduled inside MarketIQ only. Nothing is sent to any social platform unless an official publishing API is configured." };
});
