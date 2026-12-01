import { route, z, notFound, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { audit } from "@/lib/log";
import { now } from "@/lib/util";
export const PATCH = route({ auth: "super", body: z.object({ disabled: z.boolean().optional(), verifyEmail: z.boolean().optional() }) }, (c) => {
  const u = db.get<{ id: string; platform_role: string | null }>("SELECT id, platform_role FROM users WHERE id=?", c.params.id); if (!u) throw notFound();
  if (c.body.disabled !== undefined) { if (u.id === c.auth.user.id) throw new HttpError(400, "You cannot disable yourself."); db.run("UPDATE users SET disabled=? WHERE id=?", c.body.disabled ? 1 : 0, u.id); if (c.body.disabled) db.run("DELETE FROM sessions WHERE user_id=?", u.id); }
  if (c.body.verifyEmail) db.run("UPDATE users SET email_verified_at=? WHERE id=? AND email_verified_at IS NULL", now(), u.id);
  audit(null, c.auth.user.id, "admin.user_update", u.id, c.body, c.ip); return { ok: true };
});
