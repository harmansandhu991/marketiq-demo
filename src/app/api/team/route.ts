import { route, z, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { ASSIGNABLE_ROLES } from "@/lib/rbac";
import { getSub } from "@/lib/billing/service";
import { PLANS } from "@/lib/plans";
import { uid, now, token, sha256 } from "@/lib/util";
import { sendMail, devLinks } from "@/lib/mail";
import { env } from "@/lib/env";
import { audit } from "@/lib/log";

export const GET = route({ perm: "team.manage" }, (c) => ({
  members: db.all("SELECT m.id, m.role, m.client_id, u.id user_id, u.name, u.email, u.disabled FROM memberships m JOIN users u ON u.id = m.user_id WHERE m.org_id = ? ORDER BY m.created_at", c.orgId),
  invitations: db.all("SELECT id,email,role,client_id,status,expires_at,created_at FROM invitations WHERE org_id = ? ORDER BY created_at DESC LIMIT 50", c.orgId),
  roles: ASSIGNABLE_ROLES,
}));
export const POST = route({ perm: "team.manage", rate: { key: "invite", limit: 20, windowMs: 3600_000, by: "user" }, body: z.object({ email: z.string().trim().email().max(200), role: z.enum(["agency_manager", "agency_employee", "client", "business_owner", "brand_manager", "creator", "subscriber"]), clientId: z.string().max(60).optional() }) }, (c) => {
  const sub = getSub(c.orgId); const seats = sub ? PLANS[sub.plan].seats : 1;
  const used = db.get<{ n: number }>("SELECT (SELECT COUNT(*) FROM memberships WHERE org_id=? AND role <> 'client') + (SELECT COUNT(*) FROM invitations WHERE org_id=? AND status='pending' AND role <> 'client') n", c.orgId, c.orgId)!.n;
  if (c.body.role !== "client" && used >= seats) throw new HttpError(402, `Your plan includes ${seats} seat(s). Upgrade to invite more people.`, "seat_limit");
  if (["agency_manager", "agency_employee"].includes(c.body.role) && !c.auth.superAdmin && db.get<{ kind: string }>("SELECT kind FROM orgs WHERE id=?", c.orgId)?.kind !== "agency") throw new HttpError(400, "Agency roles can only be assigned inside the agency organisation.");
  if (c.body.role === "client") { if (!c.body.clientId || !db.get("SELECT 1 x FROM clients WHERE id=? AND org_id=?", c.body.clientId, c.orgId)) throw new HttpError(400, "Client invitations need a valid clientId from your client list."); }
  const raw = token(24);
  const id = uid("inv");
  db.insert("invitations", { id, org_id: c.orgId, email: c.body.email.toLowerCase(), role: c.body.role, client_id: c.body.clientId ?? null, token_hash: sha256(raw), invited_by: c.auth.user.id, expires_at: new Date(Date.now() + 7 * 86400_000).toISOString(), created_at: now() });
  const link = `${env.appUrl}/accept-invite?token=${raw}`;
  sendMail(c.body.email, "You're invited to MarketIQ", `${c.auth.user.name} invited you. Accept: ${link}\n\n(Dev mail log — not actually delivered.)`);
  audit(c.orgId, c.auth.user.id, "team.invite", id, { email: c.body.email, role: c.body.role }, c.ip);
  return { ok: true, id, ...devLinks({ invite: link }) };
});
