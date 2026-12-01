import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { token } from "@/lib/util";
import { features } from "@/lib/settings";
// Starts Google OAuth only when GOOGLE_CLIENT_ID/SECRET are configured. Untested without credentials.
export async function GET() {
  if (!env.googleClientId || !env.googleClientSecret || !features().google_login) return NextResponse.json({ error: "Google login is not configured on this server." }, { status: 501 });
  const state = token(16);
  const p = new URLSearchParams({ client_id: env.googleClientId, redirect_uri: `${env.appUrl}/api/auth/google/callback`, response_type: "code", scope: "openid email profile", state, prompt: "select_account" });
  const res = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${p}`);
  res.cookies.set("miq_oauth_state", state, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 600 });
  return res;
}
