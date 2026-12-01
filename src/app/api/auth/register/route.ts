import { route, z, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { createUserWithWorkspace, sendVerification } from "@/lib/accounts";
import { createSession, sessionCookie } from "@/lib/auth";
import { passwordProblem } from "@/lib/password";
import { features } from "@/lib/settings";
import { audit, seclog } from "@/lib/log";
import { NextResponse } from "next/server";

export const POST = route({ auth: "none", rate: { key: "register", limit: 8, windowMs: 3600_000 }, body: z.object({ name: z.string().trim().min(1).max(80), email: z.string().trim().email().max(200), password: z.string().min(1).max(200), workspaceName: z.string().trim().max(80).optional() }) }, async (c) => {
  if (!features().public_registration) throw new HttpError(403, "Registration is currently disabled.");
  const prob = passwordProblem(c.body.password); if (prob) throw new HttpError(400, prob);
  if (db.get("SELECT 1 x FROM users WHERE email = ?", c.body.email.toLowerCase())) throw new HttpError(409, "An account with that email already exists. Try signing in or resetting your password.", "email_taken");
  const { userId, orgId } = await createUserWithWorkspace({ email: c.body.email, name: c.body.name, password: c.body.password, workspaceName: c.body.workspaceName });
  const dev = sendVerification(userId, c.body.email.toLowerCase(), c.body.name);
  const raw = createSession(userId, { ip: c.ip, ua: c.req.headers.get("user-agent") || "", orgId });
  audit(orgId, userId, "auth.register", userId, undefined, c.ip); seclog("register", "info", { userId, ip: c.ip });
  const res = NextResponse.json({ ok: true, redirect: "/studio", ...dev });
  res.headers.append("Set-Cookie", sessionCookie(raw, c.req.headers.get("x-forwarded-proto") === "https"));
  return res;
});
