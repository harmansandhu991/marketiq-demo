import { route } from "@/lib/http";
import { db } from "@/lib/db";
export const GET = route({ auth: "super" }, () => ({
  totals: db.get("SELECT COUNT(*) calls, COALESCE(SUM(credits),0) credits, COALESCE(SUM(cost_cents),0) cost_cents, COALESCE(SUM(simulated),0) simulated_calls FROM ai_usage"),
  byProvider: db.all("SELECT provider, COUNT(*) calls, SUM(credits) credits, SUM(cost_cents) cost_cents FROM ai_usage GROUP BY provider"),
  byOrg: db.all("SELECT o.name org_name, COUNT(*) calls, SUM(a.credits) credits, SUM(a.cost_cents) cost_cents FROM ai_usage a JOIN orgs o ON o.id=a.org_id GROUP BY a.org_id ORDER BY credits DESC LIMIT 25"),
  byDay: db.all("SELECT substr(created_at,1,10) day, COUNT(*) calls, SUM(credits) credits FROM ai_usage GROUP BY 1 ORDER BY 1 DESC LIMIT 30"),
  note: "cost_cents is 0 for simulated calls. Real provider cost estimates are not implemented in v0.1.",
}));
