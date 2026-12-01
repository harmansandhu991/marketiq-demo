import { db } from "./db";
import { env } from "./env";
import { token, sha256, uid, now, addDays } from "./util";
import type { Role } from "./rbac";

export const SESSION_COOKIE = "miq_session";
export const CSRF_COOKIE = "miq_csrf";
export const SESSION_DAYS = 7;

export interface UserRow { id: string; email: string; name: string; platform_role: string | null; email_verified_at: string | null; is_demo: number; disabled: number; theme: string; created_at: string }
export interface Auth {
  user: UserRow; sessionId: string; orgId: string | null; role: Role | null; superAdmin: boolean; clientId: string | null;
  orgs: { id: string; name: string; kind: string; role: Role; is_demo: number }[];
}

export function createSession(userId: string, meta: { ip?: string; ua?: string; orgId?: string | null } = {}) {
  const raw = token(32);
  db.insert("sessions", { id: sha256(raw), user_id: userId, active_org_id: meta.orgId ?? null, ip: meta.ip ?? null, user_agent: (meta.ua || "").slice(0, 200), expires_at: addDays(new Date(), SESSION_DAYS).toISOString(), created_at: now() });
  db.run("UPDATE users SET last_login_at = ? WHERE id = ?", now(), userId);
  return raw;
}
export function destroySession(raw: string) { db.run("DELETE FROM sessions WHERE id = ?", sha256(raw)); }

export function parseCookies(header: string | null | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (header || "").split(";")) { const i = part.indexOf("="); if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); }
  return out;
}

export function authFromToken(raw: string | undefined | null): Auth | null {
  if (!raw) return null;
  const s = db.get<{ id: string; user_id: string; active_org_id: string | null; expires_at: string }>("SELECT * FROM sessions WHERE id = ?", sha256(raw));
  if (!s) return null;
  if (new Date(s.expires_at) < new Date()) { db.run("DELETE FROM sessions WHERE id = ?", s.id); return null; }
  const user = db.get<UserRow>("SELECT id,email,name,platform_role,email_verified_at,is_demo,disabled,theme,created_at FROM users WHERE id = ?", s.user_id);
  if (!user || user.disabled) return null;
  const superAdmin = user.platform_role === "super_admin";
  const orgs = db.all<{ id: string; name: string; kind: string; role: Role; is_demo: number; client_id: string | null }>(
    "SELECT o.id,o.name,o.kind,o.is_demo,m.role,m.client_id FROM memberships m JOIN orgs o ON o.id=m.org_id WHERE m.user_id = ? ORDER BY m.created_at", user.id);
  let orgId = s.active_org_id;
  let m = orgs.find((o) => o.id === orgId);
  if (!m && superAdmin && orgId) { const o = db.get<{ id: string; name: string; kind: string; is_demo: number }>("SELECT id,name,kind,is_demo FROM orgs WHERE id = ?", orgId); if (o) m = { ...o, role: "agency_manager", client_id: null }; }
  if (!m) { m = orgs[0]; orgId = m?.id ?? null; }
  return { user, sessionId: s.id, orgId: m?.id ?? null, role: m?.role ?? null, superAdmin, clientId: m?.client_id ?? null, orgs };
}

export function setActiveOrg(sessionId: string, orgId: string) { db.run("UPDATE sessions SET active_org_id = ? WHERE id = ?", orgId, sessionId); }

export function sessionCookie(raw: string, secure: boolean) {
  return `${SESSION_COOKIE}=${raw}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secure || env.cookieSecure ? "; Secure" : ""}`;
}
export const clearSessionCookie = () => `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;

export function createEmailToken(userId: string, purpose: "verify" | "reset", hours: number) {
  const raw = token(24);
  db.insert("email_tokens", { id: sha256(raw), user_id: userId, purpose, expires_at: new Date(Date.now() + hours * 3600_000).toISOString(), created_at: now() });
  return raw;
}
export function consumeEmailToken(raw: string, purpose: "verify" | "reset"): string | null {
  const r = db.get<{ id: string; user_id: string; expires_at: string; used_at: string | null; purpose: string }>("SELECT * FROM email_tokens WHERE id = ?", sha256(raw));
  if (!r || r.purpose !== purpose || r.used_at || new Date(r.expires_at) < new Date()) return null;
  db.run("UPDATE email_tokens SET used_at = ? WHERE id = ?", now(), r.id);
  return r.user_id;
}
export { uid };
