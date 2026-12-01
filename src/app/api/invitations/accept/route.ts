import { route, z, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { sha256, uid, now } from "@/lib/util";
import { hashPassword, passwordProblem } from "@/lib/password";
import { createSession, sessionCookie } from "@/lib/auth";
import { audit } from "@/lib/log";
import { NextResponse } from "next/server";
export const POST = route({ auth: "none", rate: { key: "accept", limit: 15, windowMs: 3600_000 }, body: z.object({ token: z.string().min(10).max(200), name: z.string().trim().max(80).optional(), password: z.string().max(200).optional() }) }, async (c) => {
  const inv = db.get<{ id: string; org_id: string; email: string; role: string; client_id: string | null; status: string; expires_at: string }>("SELECT * FROM invitations WHERE token_hash = ?", sha256(c.body.token));
  if (!inv || inv.status !== "pending" || new Date(inv.expires_at) < new Date()) throw new HttpError(400, "This invitation is invalid, used or expired.");
  let user = db.get<{ id: string }>("SELECT id FROM users WHERE email = ?", inv.email);
  const existing = !!user;
  if (!user) {
    if (!c.body.name || !c.body.password) throw new HttpError(400, "Name and password are required to create your account.", "need_account");
    const prob = passwordProblem(c.body.password); if (prob) throw new HttpError(400, prob);
    const id = uid("usr");
    db.insert("users", { id, email: inv.email, name: c.body.name, password_hash: await hashPassword(c.body.password), email_verified_at: now(), theme: "dark", created_at: now() }); user = { id };
  } else {
    // an existing account must prove ownership by being signed in as that user
    const { authFromToken, parseCookies, SESSION_COOKIE } = await import("@/lib/auth");
    const a = authFromToken(parseCookies(c.req.headers.get("cookie"))[SESSION_COOKIE]);
    if (!a || a.user.id !== user.id) throw new HttpError(401, "An account with this email already exists. Sign in first, then open the invitation link again.", "login_required");
  }
  db.tx(() => {
    db.run("INSERT OR IGNORE INTO memberships(id,org_id,user_id,role,client_id,created_at) VALUES (?,?,?,?,?,?)", uid("mem"), inv.org_id, user!.id, inv.role, inv.client_id, now());
    db.run("UPDATE invitations SET status='accepted' WHERE id = ?", inv.id);
  });
  audit(inv.org_id, user.id, "team.accept_invite", inv.id, undefined, c.ip);
  const res = NextResponse.json({ ok: true, redirect: inv.role === "client" ? "/portal" : "/studio" });
  if (!existing) res.headers.append("Set-Cookie", sessionCookie(createSession(user.id, { ip: c.ip, orgId: inv.org_id }), false));
  return res;
});
