import { route, z } from "@/lib/http";
import { db } from "@/lib/db";
import { createEmailToken } from "@/lib/auth";
import { sendMail, devLinks } from "@/lib/mail";
import { env } from "@/lib/env";
export const POST = route({ auth: "none", rate: { key: "forgot", limit: 5, windowMs: 3600_000 }, body: z.object({ email: z.string().trim().email().max(200) }) }, (c) => {
  const u = db.get<{ id: string; name: string; email: string }>("SELECT id,name,email FROM users WHERE email = ? AND disabled = 0", c.body.email.toLowerCase());
  let dev = {};
  if (u) { const t = createEmailToken(u.id, "reset", 1); const link = `${env.appUrl}/reset-password?token=${t}`; sendMail(u.email, "Reset your MarketIQ password", `Hi ${u.name},\n\nReset link (valid 1 hour): ${link}\n\n(Dev mail log — not actually delivered.)`); dev = devLinks({ reset: link }); }
  return { ok: true, message: "If that email has an account, a reset link has been created (in this build it appears in the dev mail log, nothing is emailed).", ...dev };
});
