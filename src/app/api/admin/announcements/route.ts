import { route, z } from "@/lib/http";
import { db } from "@/lib/db";
import { uid, now } from "@/lib/util";
import { audit } from "@/lib/log";
export const GET = route({ auth: "super" }, () => ({ items: db.all("SELECT * FROM announcements ORDER BY created_at DESC LIMIT 50") }));
export const POST = route({ auth: "super", body: z.object({ title: z.string().trim().min(1).max(120), body: z.string().trim().min(1).max(1000) }) }, (c) => { const id = uid("ann"); db.insert("announcements", { id, ...c.body, active: 1, created_by: c.auth.user.id, created_at: now() }); audit(null, c.auth.user.id, "admin.announce", id, c.body, c.ip); return { id }; });
