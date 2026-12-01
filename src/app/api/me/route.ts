import { route, z } from "@/lib/http";
import { db } from "@/lib/db";
import { ROLE_PERMS, ROLE_LABELS, type Perm } from "@/lib/rbac";
import { getSub } from "@/lib/billing/service";
import { PLANS } from "@/lib/plans";
import { features, isDemoMode } from "@/lib/settings";
import { billingMode } from "@/lib/billing/stripe";

export const GET = route({ auth: "user" }, (c) => {
  const a = c.auth; const sub = a.orgId ? getSub(a.orgId) : undefined;
  const perms: Perm[] = a.superAdmin ? (["studio.use", "brands.manage", "billing.manage", "team.manage", "crm.manage", "leads.manage", "approvals.decide", "analytics.view", "ads.manage", "data.export"] as Perm[]) : a.role ? ROLE_PERMS[a.role] : [];
  const activeOrg = a.orgs.find((o) => o.id === a.orgId) ?? (a.orgId ? db.get<{ id: string; name: string; kind: string; is_demo: number }>("SELECT id,name,kind,is_demo FROM orgs WHERE id=?", a.orgId) : null);
  const crm = !!activeOrg && (activeOrg.kind === "agency" || (sub ? PLANS[sub.plan].crm : false));
  return {
    user: { id: a.user.id, email: a.user.email, name: a.user.name, theme: a.user.theme, verified: !!a.user.email_verified_at, isDemo: !!a.user.is_demo },
    superAdmin: a.superAdmin, role: a.role, roleLabel: a.superAdmin ? ROLE_LABELS.super_admin : a.role ? ROLE_LABELS[a.role] : null, perms, clientId: a.clientId,
    orgs: a.orgs.map((o) => ({ id: o.id, name: o.name, kind: o.kind, role: o.role, isDemo: !!o.is_demo })), activeOrg, crm,
    subscription: sub ? { plan: sub.plan, planName: PLANS[sub.plan].name, status: sub.status, mode: sub.mode, credits: sub.credits_balance, creditsMax: PLANS[sub.plan].credits, periodEnd: sub.current_period_end, cancelAtPeriodEnd: !!sub.cancel_at_period_end, pendingPlan: sub.pending_plan } : null,
    demoMode: isDemoMode(), features: features(), billingMode: billingMode(),
    unread: db.get<{ n: number }>("SELECT COUNT(*) n FROM notifications WHERE user_id = ? AND read_at IS NULL", a.user.id)?.n ?? 0,
    announcements: db.all("SELECT id,title,body FROM announcements WHERE active = 1 ORDER BY created_at DESC LIMIT 3"),
  };
});
export const PATCH = route({ auth: "user", body: z.object({ name: z.string().trim().min(1).max(80).optional(), theme: z.enum(["dark", "light"]).optional() }) }, (c) => {
  db.update("users", c.auth.user.id, c.body); return { ok: true };
});
