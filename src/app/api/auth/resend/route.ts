import { route } from "@/lib/http";
import { sendVerification } from "@/lib/accounts";
export const POST = route({ auth: "user", rate: { key: "resend", limit: 5, windowMs: 3600_000, by: "user" } }, (c) => {
  if (c.auth.user.email_verified_at) return { ok: true, already: true };
  return { ok: true, ...sendVerification(c.auth.user.id, c.auth.user.email, c.auth.user.name) };
});
