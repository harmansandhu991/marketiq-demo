import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import { db } from "@/lib/db";
import { createUserWithWorkspace } from "@/lib/accounts";
import { createSession, sessionCookie } from "@/lib/auth";
import { seclog } from "@/lib/log";
export async function GET(req: NextRequest) {
  const fail = (m: string) => NextResponse.redirect(`${env.appUrl}/studio-login?error=${encodeURIComponent(m)}`);
  if (!env.googleClientId || !env.googleClientSecret) return fail("Google login is not configured");
  const code = req.nextUrl.searchParams.get("code"), state = req.nextUrl.searchParams.get("state");
  if (!code || !state || state !== req.cookies.get("miq_oauth_state")?.value) { seclog("oauth_state_mismatch", "warn"); return fail("Invalid sign-in state"); }
  const tr = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, client_id: env.googleClientId, client_secret: env.googleClientSecret, redirect_uri: `${env.appUrl}/api/auth/google/callback`, grant_type: "authorization_code" }) });
  if (!tr.ok) return fail("Google sign-in failed");
  const { access_token } = (await tr.json()) as { access_token: string };
  const ur = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: `Bearer ${access_token}` } });
  const info = (await ur.json()) as { sub: string; email: string; email_verified: boolean; name?: string };
  if (!info.email || !info.email_verified) return fail("Google account email is not verified");
  let u = db.get<{ id: string }>("SELECT id FROM users WHERE google_id = ? OR email = ?", info.sub, info.email.toLowerCase());
  if (u) db.run("UPDATE users SET google_id = COALESCE(google_id, ?) WHERE id = ?", info.sub, u.id);
  else u = { id: (await createUserWithWorkspace({ email: info.email, name: info.name || info.email.split("@")[0], googleId: info.sub, verified: true })).userId };
  const m = db.get<{ org_id: string }>("SELECT org_id FROM memberships WHERE user_id = ? ORDER BY created_at LIMIT 1", u.id);
  const raw = createSession(u.id, { orgId: m?.org_id });
  const res = NextResponse.redirect(`${env.appUrl}/studio`); res.headers.append("Set-Cookie", sessionCookie(raw, env.appUrl.startsWith("https")));
  return res;
}
