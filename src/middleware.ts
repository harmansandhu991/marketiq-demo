import { NextResponse, type NextRequest } from "next/server";
// Issues the CSRF double-submit cookie. Verification happens server-side in lib/http.ts for every mutating API call.
export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  if (!req.cookies.get("miq_csrf")) {
    const b = new Uint8Array(24); crypto.getRandomValues(b);
    const v = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
    const secure = req.headers.get("x-forwarded-proto") === "https" || process.env.COOKIE_SECURE === "true";
    res.cookies.set("miq_csrf", v, { path: "/", sameSite: "lax", httpOnly: false, secure });
  }
  return res;
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"] };
