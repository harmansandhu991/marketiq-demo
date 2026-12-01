import { route, z, notFound } from "@/lib/http";
import { db } from "@/lib/db";
import { adjustCredits } from "@/lib/credits";
import { applyPlan } from "@/lib/billing/service";
import { audit } from "@/lib/log";
export const POST = route({ auth: "super", body: z.object({ plan: z.enum(["starter", "professional", "business", "agency"]).optional(), status: z.enum(["active", "canceled", "trialing", "past_due"]).optional(), creditsDelta: z.number().int().min(-100000).max(100000).optional(), reason: z.string().max(200).optional() }) }, (c) => {
  if (!db.get("SELECT 1 x FROM orgs WHERE id=?", c.params.id)) throw notFound();
  if (c.body.plan) applyPlan(c.params.id, c.body.plan, "month", null, "simulated", c.auth.user.id);
  if (c.body.status) db.run("UPDATE subscriptions SET status=? WHERE org_id=?", c.body.status, c.params.id);
  if (c.body.creditsDelta) adjustCredits(c.params.id, c.body.creditsDelta, `Admin adjustment: ${c.body.reason ?? "no reason given"}`);
  audit(c.params.id, c.auth.user.id, "admin.subscription_update", c.params.id, c.body, c.ip); return { ok: true };
});
