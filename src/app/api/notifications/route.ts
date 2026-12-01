import { route, z } from "@/lib/http";
import { db } from "@/lib/db";
export const GET = route({ auth: "user" }, (c) => ({ items: db.all("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 100", c.auth.user.id) }));
export const POST = route({ auth: "user", body: z.object({ id: z.string().optional() }) }, (c) => {
  if (c.body.id) db.run("UPDATE notifications SET read_at = ? WHERE id = ? AND user_id = ?", new Date().toISOString(), c.body.id, c.auth.user.id);
  else db.run("UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL", new Date().toISOString(), c.auth.user.id);
  return { ok: true };
});
