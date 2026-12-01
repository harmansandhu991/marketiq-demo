import { route, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { postSchema } from "@/lib/schemas";
import { uid, now } from "@/lib/util";
import { audit } from "@/lib/log";
export const GET = route({ perm: "studio.use" }, (c) => {
  const from = c.query.get("from"), to = c.query.get("to"), status = c.query.get("status"), brand = c.query.get("brand_id");
  const w = ["org_id = ?"]; const p: string[] = [c.orgId];
  if (from) { w.push("scheduled_at >= ?"); p.push(from); } if (to) { w.push("scheduled_at <= ?"); p.push(to); }
  if (status) { w.push("status = ?"); p.push(status); } if (brand) { w.push("brand_id = ?"); p.push(brand); }
  return { items: db.all(`SELECT * FROM posts WHERE ${w.join(" AND ")} ORDER BY scheduled_at LIMIT 1000`, ...p) };
});
export const POST = route({ perm: "studio.use", body: postSchema }, (c) => {
  if (c.body.brand_id && !db.get("SELECT 1 x FROM brands WHERE id=? AND org_id=?", c.body.brand_id, c.orgId)) throw new HttpError(404, "Brand not found");
  const id = uid("pst");
  const sa = c.body.scheduled_at.length === 10 ? c.body.scheduled_at + "T09:00:00.000Z" : c.body.scheduled_at;
  db.insert("posts", { id, org_id: c.orgId, ...c.body, scheduled_at: sa, status: "draft", created_by: c.auth.user.id, created_at: now() });
  audit(c.orgId, c.auth.user.id, "post.create", id, undefined, c.ip);
  return { item: db.get("SELECT * FROM posts WHERE id = ?", id) };
});
