import { route, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { agencyOrgId, SLOT_HOURS } from "@/lib/agency";
export const GET = route({ auth: "none", rate: { key: "slots", limit: 60, windowMs: 3600_000 } }, (c) => {
  const date = c.query.get("date") ?? ""; if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new HttpError(400, "date=YYYY-MM-DD required");
  const dow = new Date(date + "T00:00:00Z").getUTCDay(); const org = agencyOrgId();
  if (dow === 0 || dow === 6 || !org) return { date, slots: [] };
  const taken = new Set(db.all<{ consult_at: string }>("SELECT consult_at FROM leads WHERE org_id=? AND consult_at LIKE ? AND status <> 'lost'", org, date + "%").map((r) => r.consult_at.slice(11, 16)));
  return { date, timezone: "Agency local time (America/Vancouver)", slots: SLOT_HOURS.filter((h) => !taken.has(h)) };
});
