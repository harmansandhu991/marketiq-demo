import { route } from "@/lib/http";
import { destroySession, clearSessionCookie, parseCookies, SESSION_COOKIE } from "@/lib/auth";
import { NextResponse } from "next/server";
export const POST = route({ auth: "none" }, (c) => {
  const raw = parseCookies(c.req.headers.get("cookie"))[SESSION_COOKIE]; if (raw) destroySession(raw);
  const res = NextResponse.json({ ok: true }); res.headers.append("Set-Cookie", clearSessionCookie()); return res;
});
