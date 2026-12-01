import { route, z, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword, passwordProblem } from "@/lib/password";
import { audit } from "@/lib/log";
export const POST = route({ auth: "user", rate: { key: "pw", limit: 10, windowMs: 3600_000, by: "user" }, body: z.object({ current: z.string().max(200), next: z.string().max(200) }) }, async (c) => {
  const row = db.get<{ password_hash: string | null }>("SELECT password_hash FROM users WHERE id = ?", c.auth.user.id);
  if (!(await verifyPassword(c.body.current, row?.password_hash ?? null))) throw new HttpError(400, "Current password is incorrect.");
  const prob = passwordProblem(c.body.next); if (prob) throw new HttpError(400, prob);
  db.run("UPDATE users SET password_hash = ? WHERE id = ?", await hashPassword(c.body.next), c.auth.user.id);
  db.run("DELETE FROM sessions WHERE user_id = ? AND id <> ?", c.auth.user.id, c.auth.sessionId);
  audit(c.auth.orgId, c.auth.user.id, "auth.password_change", null, undefined, c.ip); return { ok: true };
});
