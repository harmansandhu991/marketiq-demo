import { route, z, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { consumeEmailToken } from "@/lib/auth";
import { now } from "@/lib/util";
export const POST = route({ auth: "none", rate: { key: "verify", limit: 20, windowMs: 3600_000 }, body: z.object({ token: z.string().min(10).max(200) }) }, (c) => {
  const uid = consumeEmailToken(c.body.token, "verify"); if (!uid) throw new HttpError(400, "This verification link is invalid or has expired.");
  db.run("UPDATE users SET email_verified_at = ? WHERE id = ?", now(), uid); return { ok: true };
});
