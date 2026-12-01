import { route, z } from "@/lib/http";
import { db } from "@/lib/db";
export const PATCH = route({ auth: "super", body: z.object({ active: z.boolean() }) }, (c) => { db.update("announcements", c.params.id, { active: c.body.active }); return { ok: true }; });
export const DELETE = route({ auth: "super" }, (c) => { db.run("DELETE FROM announcements WHERE id=?", c.params.id); return { ok: true }; });
