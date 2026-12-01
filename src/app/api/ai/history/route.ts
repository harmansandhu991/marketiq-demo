import { route } from "@/lib/http";
import { db, parseJson } from "@/lib/db";
export const GET = route({ perm: "studio.use" }, (c) => {
  const mod = c.query.get("module"), kind = c.query.get("kind");
  const w = ["org_id = ?"]; const p: string[] = [c.orgId]; if (mod) { w.push("module = ?"); p.push(mod); } if (kind) { w.push("kind = ?"); p.push(kind); }
  return { items: db.all<{ output: string }>(`SELECT * FROM generations WHERE ${w.join(" AND ")} ORDER BY created_at DESC LIMIT 60`, ...p).map((r) => ({ ...r, output: parseJson(r.output, null) })) };
});
