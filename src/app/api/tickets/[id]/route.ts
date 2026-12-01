import { route, z, notFound } from "@/lib/http";
import { db } from "@/lib/db";
import { uid, now } from "@/lib/util";
export const GET = route({ auth: "user" }, (c) => {
  const t = db.get<{ id: string; user_id: string }>("SELECT * FROM tickets WHERE id = ?", c.params.id);
  if (!t || (t.user_id !== c.auth.user.id && !c.auth.superAdmin)) throw notFound();
  return { ticket: t, messages: db.all("SELECT m.*, u.name FROM ticket_messages m LEFT JOIN users u ON u.id=m.user_id WHERE ticket_id = ? ORDER BY m.created_at", t.id) };
});
export const POST = route({ auth: "user", body: z.object({ message: z.string().trim().min(1).max(4000), status: z.enum(["open", "pending", "closed"]).optional() }) }, (c) => {
  const t = db.get<{ id: string; user_id: string }>("SELECT * FROM tickets WHERE id = ?", c.params.id);
  if (!t || (t.user_id !== c.auth.user.id && !c.auth.superAdmin)) throw notFound();
  db.insert("ticket_messages", { id: uid("tm"), ticket_id: t.id, user_id: c.auth.user.id, is_staff: c.auth.superAdmin && t.user_id !== c.auth.user.id, body: c.body.message, created_at: now() });
  if (c.body.status) db.run("UPDATE tickets SET status=? WHERE id=?", c.body.status, t.id);
  else if (c.auth.superAdmin && t.user_id !== c.auth.user.id) db.run("UPDATE tickets SET status='pending' WHERE id=?", t.id);
  return { ok: true };
});
