import { route, z } from "@/lib/http";
import { db } from "@/lib/db";
export const PATCH = route({ auth: "super", body: z.object({ active: z.boolean() }) }, (c) => { db.run("UPDATE coupons SET active=? WHERE code=?", c.body.active ? 1 : 0, c.params.id); return { ok: true }; });
