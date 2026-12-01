import { route, z, notFound, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { audit } from "@/lib/log";
// Status cannot be changed here (workflow endpoints only) – this prevents skipping approval.
const patch = z.object({ title: z.string().trim().min(1).max(200).optional(), caption: z.string().max(5000).nullable().optional(), hashtags: z.string().max(1000).nullable().optional(), platform: z.enum(["instagram", "facebook", "tiktok", "linkedin", "x", "youtube", "pinterest"]).optional(), scheduled_at: z.string().regex(/^\d{4}-\d{2}-\d{2}(T[\d:.]+Z?)?$/).optional(), asset_id: z.string().max(60).nullable().optional() });
const find = (id: string, org: string) => { const p = db.get<{ id: string; status: string; scheduled_at: string }>("SELECT * FROM posts WHERE id=? AND org_id=?", id, org); if (!p) throw notFound(); return p; };
export const GET = route({ perm: "studio.use" }, (c) => ({ item: find(c.params.id, c.orgId) }));
export const PATCH = route({ perm: "studio.use", body: patch }, (c) => {
  const p = find(c.params.id, c.orgId);
  if (p.status === "published") throw new HttpError(409, "Published posts cannot be edited.");
  const data: Record<string, unknown> = { ...c.body };
  if (typeof data.scheduled_at === "string" && data.scheduled_at.length === 10) data.scheduled_at = data.scheduled_at + p.scheduled_at.slice(10);
  // editing content of an already-approved post revokes approval
  if (["approved", "scheduled", "pending_approval"].includes(p.status) && (c.body.caption !== undefined || c.body.title !== undefined)) data.status = "draft";
  db.update("posts", p.id, data, { col: "org_id", val: c.orgId }); audit(c.orgId, c.auth.user.id, "post.update", p.id, c.body, c.ip);
  return { item: find(p.id, c.orgId) };
});
export const DELETE = route({ perm: "studio.use" }, (c) => { find(c.params.id, c.orgId); db.run("DELETE FROM posts WHERE id=? AND org_id=?", c.params.id, c.orgId); audit(c.orgId, c.auth.user.id, "post.delete", c.params.id, undefined, c.ip); return { ok: true }; });
