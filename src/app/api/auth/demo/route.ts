import { route, z, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { createSession, sessionCookie } from "@/lib/auth";
import { isDemoMode } from "@/lib/settings";
import { seclog } from "@/lib/log";
import { NextResponse } from "next/server";
// Demo auth: one-click sign-in to SEEDED DEMO accounts. Only works while Demo Mode is ON. Never grants Super Admin.
const DEMO: Record<string, string> = { subscriber: "demo.owner@demo.marketiq.local", agency: "demo.agency@demo.marketiq.local", client: "demo.client@demo.marketiq.local", creator: "demo.creator@demo.marketiq.local" };
export const POST = route({ auth: "none", rate: { key: "demo", limit: 20, windowMs: 3600_000 }, body: z.object({ persona: z.enum(["subscriber", "agency", "client", "creator"]) }) }, (c) => {
  if (!isDemoMode()) throw new HttpError(403, "Demo mode is turned off by the administrator.", "demo_off");
  const u = db.get<{ id: string }>("SELECT id FROM users WHERE email = ? AND is_demo = 1 AND platform_role IS NULL", DEMO[c.body.persona]);
  if (!u) throw new HttpError(404, "Demo data has not been seeded. Run: npm run seed");
  const m = db.get<{ org_id: string; role: string }>("SELECT org_id, role FROM memberships WHERE user_id = ? ORDER BY created_at LIMIT 1", u.id);
  const raw = createSession(u.id, { ip: c.ip, ua: "demo", orgId: m?.org_id });
  seclog("demo_login", "info", { userId: u.id, ip: c.ip });
  const res = NextResponse.json({ ok: true, redirect: m?.role === "client" ? "/portal" : "/studio" });
  res.headers.append("Set-Cookie", sessionCookie(raw, false)); return res;
});
