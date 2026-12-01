import { route, z, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { consumeEmailToken } from "@/lib/auth";
import { hashPassword, passwordProblem } from "@/lib/password";
import { audit } from "@/lib/log";
export const POST = route({ auth: "none", rate: { key: "reset", limit: 10, windowMs: 3600_000 }, body: z.object({ token: z.string().min(10).max(200), password: z.string().min(1).max(200) }) }, async (c) => {
  const prob = passwordProblem(c.body.password); if (prob) throw new HttpError(400, prob);
  const uid = consumeEmailToken(c.body.token, "reset"); if (!uid) throw new HttpError(400, "This reset link is invalid or has expired.");
  db.run("UPDATE users SET password_hash = ? WHERE id = ?", await hashPassword(c.body.password), uid);
  db.run("DELETE FROM sessions WHERE user_id = ?", uid);
  audit(null, uid, "auth.password_reset", uid, undefined, c.ip);
  return { ok: true };
});
