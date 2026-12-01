import { route, z } from "@/lib/http";
import { db } from "@/lib/db";
import { uid, now } from "@/lib/util";
export const GET = route({ auth: "user" }, (c) => ({ items: db.all("SELECT * FROM tickets WHERE user_id = ? ORDER BY created_at DESC LIMIT 100", c.auth.user.id) }));
export const POST = route({ auth: "user", rate: { key: "ticket", limit: 10, windowMs: 3600_000, by: "user" }, body: z.object({ subject: z.string().trim().min(3).max(200), message: z.string().trim().min(3).max(4000), priority: z.enum(["low", "normal", "high"]).default("normal") }) }, (c) => {
  const id = uid("tkt");
  db.tx(() => { db.insert("tickets", { id, org_id: c.auth.orgId, user_id: c.auth.user.id, subject: c.body.subject, status: "open", priority: c.body.priority, created_at: now() }); db.insert("ticket_messages", { id: uid("tm"), ticket_id: id, user_id: c.auth.user.id, is_staff: 0, body: c.body.message, created_at: now() }); });
  return { id };
});
