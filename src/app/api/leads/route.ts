import { route } from "@/lib/http";
import { db, parseJson } from "@/lib/db";
export const GET = route({ perm: "leads.manage" }, (c) => {
  const st = c.query.get("status"); const w = ["l.org_id = ?"]; const p: string[] = [c.orgId]; if (st) { w.push("l.status = ?"); p.push(st); }
  return { items: db.all<{ services: string }>(`SELECT l.*, u.name AS assignee_name FROM leads l LEFT JOIN users u ON u.id = l.assignee_id WHERE ${w.join(" AND ")} ORDER BY l.created_at DESC LIMIT 500`, ...p).map((r) => ({ ...r, services: parseJson(r.services, []) })) };
});
