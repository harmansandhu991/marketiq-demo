import { route } from "@/lib/http";
import { db } from "@/lib/db";
import { audit } from "@/lib/log";
import { NextResponse } from "next/server";
// GDPR-style data export: the user's profile + (for orgs where they are the owner) all org-scoped data.
const ORG_TABLES = ["brands", "products", "influencers", "campaigns", "posts", "assets", "generations", "agent_tasks", "tasks", "approvals", "competitors", "clients", "projects", "client_docs", "metrics", "billing_invoices", "credit_ledger", "ai_usage"];
export const GET = route({ auth: "user", perm: undefined }, (c) => {
  const u = c.auth.user;
  const data: Record<string, unknown> = { exportedAt: new Date().toISOString(), user: db.get("SELECT id,email,name,theme,email_verified_at,created_at,last_login_at FROM users WHERE id = ?", u.id), memberships: db.all("SELECT org_id,role,created_at FROM memberships WHERE user_id = ?", u.id), notifications: db.all("SELECT * FROM notifications WHERE user_id = ?", u.id), tickets: db.all("SELECT * FROM tickets WHERE user_id = ?", u.id) };
  const orgs: Record<string, unknown> = {};
  for (const o of c.auth.orgs) {
    if (!["business_owner", "subscriber", "agency_manager"].includes(o.role)) continue;
    const t: Record<string, unknown> = { org: { id: o.id, name: o.name } };
    for (const tbl of ORG_TABLES) t[tbl] = db.all(`SELECT * FROM ${tbl} WHERE org_id = ?`, o.id);
    t.subscription = db.get("SELECT plan,billing_interval,status,mode,credits_balance,current_period_end FROM subscriptions WHERE org_id = ?", o.id);
    orgs[o.id] = t;
  }
  data.organizations = orgs;
  audit(c.auth.orgId, u.id, "data.export", u.id, undefined, c.ip);
  return new NextResponse(JSON.stringify(data, null, 2), { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="marketiq-export-${u.id}.json"` } });
});
