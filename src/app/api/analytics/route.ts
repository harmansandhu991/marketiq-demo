import { uid, now } from "@/lib/util";
import { route, z } from "@/lib/http";
import { db } from "@/lib/db";
import { summarize } from "@/lib/analytics";
export const GET = route({ perm: "analytics.view" }, (c) => summarize(c.orgId, Number(c.query.get("days")) || 30, c.query.get("brand_id")));
export const POST = route({ perm: "analytics.view", body: z.object({ brand_id: z.string().max(60).nullable().optional(), day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), channel: z.string().trim().max(30).default("all"), reach: z.number().int().min(0).max(1e10).default(0), engagement: z.number().int().min(0).max(1e10).default(0), clicks: z.number().int().min(0).max(1e10).default(0), conversions: z.number().int().min(0).max(1e10).default(0), spend_cents: z.number().int().min(0).max(1e12).default(0), revenue_cents: z.number().int().min(0).max(1e12).default(0) }) }, (c) => {
  
  db.insert("metrics", { id: uid("met"), org_id: c.orgId, ...c.body, source: "manual", is_demo: 0, created_at: now() }); return { ok: true };
});
