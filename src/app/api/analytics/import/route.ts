import { route, z, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { parseCsv } from "@/lib/exporters";
import { uid, now } from "@/lib/util";
// CSV columns: day,channel,reach,engagement,clicks,conversions,spend,revenue  (spend/revenue in CAD dollars)
export const POST = route({ perm: "analytics.view", body: z.object({ csv: z.string().max(500_000), brand_id: z.string().max(60).nullable().optional() }) }, (c) => {
  const rows = parseCsv(c.body.csv); if (rows.length < 2) throw new HttpError(400, "CSV needs a header row and at least one data row.");
  const h = rows[0].map((x) => x.trim().toLowerCase()); const need = ["day"]; for (const n of need) if (!h.includes(n)) throw new HttpError(400, `Missing column: ${n}`);
  if (c.body.brand_id && !db.get("SELECT 1 x FROM brands WHERE id=? AND org_id=?", c.body.brand_id, c.orgId)) throw new HttpError(404, "Brand not found");
  const g = (r: string[], k: string) => r[h.indexOf(k)] ?? ""; const n = (v: string) => Math.max(0, Math.round(Number(v) || 0));
  let count = 0;
  db.tx(() => { for (const r of rows.slice(1, 5001)) {
    const day = g(r, "day").trim(); if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
    db.insert("metrics", { id: uid("met"), org_id: c.orgId, brand_id: c.body.brand_id ?? null, day, channel: (g(r, "channel") || "all").slice(0, 30), reach: n(g(r, "reach")), engagement: n(g(r, "engagement")), clicks: n(g(r, "clicks")), conversions: n(g(r, "conversions")), spend_cents: Math.round((Number(g(r, "spend")) || 0) * 100), revenue_cents: Math.round((Number(g(r, "revenue")) || 0) * 100), source: "csv", is_demo: 0, created_at: now() }); count++;
  } });
  return { ok: true, imported: count };
});
