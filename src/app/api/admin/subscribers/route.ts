import { route } from "@/lib/http";
import { db } from "@/lib/db";
export const GET = route({ auth: "super" }, () => ({ items: db.all(`SELECT o.id org_id, o.name org_name, o.kind, o.is_demo, s.plan, s.billing_interval, s.status, s.mode, s.credits_balance, s.current_period_end, s.cancel_at_period_end,
  (SELECT u.email FROM memberships m JOIN users u ON u.id=m.user_id WHERE m.org_id=o.id ORDER BY m.created_at LIMIT 1) owner_email,
  (SELECT COALESCE(SUM(credits),0) FROM ai_usage a WHERE a.org_id=o.id) credits_used
  FROM orgs o LEFT JOIN subscriptions s ON s.org_id=o.id ORDER BY o.created_at DESC LIMIT 300`) }));
