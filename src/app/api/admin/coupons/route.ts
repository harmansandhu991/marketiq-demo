import { route, z } from "@/lib/http";
import { db } from "@/lib/db";
import { now } from "@/lib/util";
export const GET = route({ auth: "super" }, () => ({ items: db.all("SELECT * FROM coupons ORDER BY created_at DESC") }));
export const POST = route({ auth: "super", body: z.object({ code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,30}$/), percent_off: z.number().int().min(1).max(100), max_redemptions: z.number().int().min(1).nullable().optional() }) }, (c) => { db.insert("coupons", { ...c.body, max_redemptions: c.body.max_redemptions ?? null, active: 1, redeemed: 0, created_at: now() }); return { ok: true }; });
