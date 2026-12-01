import { db } from "./db";
import { uid, now } from "./util";
export function audit(orgId: string | null, userId: string | null, action: string, target?: string | null, detail?: unknown, ip?: string | null) {
  try { db.insert("audit_logs", { id: uid("aud"), org_id: orgId, user_id: userId, action, target: target ?? null, detail: detail === undefined ? null : JSON.stringify(detail).slice(0, 2000), ip: ip ?? null, created_at: now() }); } catch { /* never break requests on logging */ }
}
export function seclog(event: string, level: "info" | "warn" | "alert", opts: { userId?: string | null; ip?: string | null; detail?: unknown } = {}) {
  try { db.insert("security_logs", { id: uid("sec"), level, event, user_id: opts.userId ?? null, ip: opts.ip ?? null, detail: opts.detail === undefined ? null : JSON.stringify(opts.detail).slice(0, 1000), created_at: now() }); } catch { /* ignore */ }
}
