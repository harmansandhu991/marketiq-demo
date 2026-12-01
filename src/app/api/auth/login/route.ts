import { route, z, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { createSession, sessionCookie } from "@/lib/auth";
import { rateLimit } from "@/lib/ratelimit";
import { audit, seclog } from "@/lib/log";
import { NextResponse } from "next/server";

const DUMMY = "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";
export const POST = route({ auth: "none", rate: { key: "login-ip", limit: 30, windowMs: 15 * 60_000 }, body: z.object({ email: z.string().trim().email().max(200), password: z.string().min(1).max(200) }) }, async (c) => {
  const email = c.body.email.toLowerCase();
  const retry = rateLimit(`login-acct:${email}`, 8, 15 * 60_000);
  if (retry) { seclog("login_locked", "alert", { ip: c.ip, detail: { email } }); throw new HttpError(429, `Too many attempts. Try again in ${Math.ceil(retry / 60)} minute(s).`, "rate_limited"); }
  const u = db.get<{ id: string; password_hash: string | null; disabled: number; email_verified_at: string | null }>("SELECT id,password_hash,disabled,email_verified_at FROM users WHERE email = ?", email);
  const ok = await verifyPassword(c.body.password, u?.password_hash ?? DUMMY);
  if (!u || !ok || u.disabled) { seclog("login_failed", "warn", { ip: c.ip, detail: { email } }); throw new HttpError(401, "Incorrect email or password.", "bad_credentials"); }
  const m = db.get<{ org_id: string; role: string }>("SELECT org_id, role FROM memberships WHERE user_id = ? ORDER BY created_at LIMIT 1", u.id);
  const raw = createSession(u.id, { ip: c.ip, ua: c.req.headers.get("user-agent") || "", orgId: m?.org_id ?? null });
  seclog("login_ok", "info", { userId: u.id, ip: c.ip }); audit(m?.org_id ?? null, u.id, "auth.login", u.id, undefined, c.ip);
  const res = NextResponse.json({ ok: true, redirect: m?.role === "client" ? "/portal" : "/studio", verified: !!u.email_verified_at });
  res.headers.append("Set-Cookie", sessionCookie(raw, c.req.headers.get("x-forwarded-proto") === "https"));
  return res;
});
