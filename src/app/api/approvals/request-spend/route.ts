import { route, z } from "@/lib/http";
import { db } from "@/lib/db";
import { uid, now } from "@/lib/util";
import { audit } from "@/lib/log";
export const POST = route({ perm: "ads.manage", body: z.object({ amount_cents: z.number().int().min(0).max(1e10), summary: z.string().trim().min(3).max(300) }) }, (c) => {
  const id = uid("apr"); db.insert("approvals", { id, org_id: c.orgId, action: "spend_money", ref_type: "ad", ref_id: id, summary: c.body.summary + " (no ad platform connected: approving does not spend anything)", amount_cents: c.body.amount_cents, status: "pending", requested_by: c.auth.user.id, created_at: now() });
  audit(c.orgId, c.auth.user.id, "approval.request_spend", id, { amount: c.body.amount_cents }, c.ip); return { id };
});
