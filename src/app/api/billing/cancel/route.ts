import { route, z } from "@/lib/http";
import { cancelSubscription, resumeSubscription } from "@/lib/billing/service";
export const POST = route({ perm: "billing.manage", body: z.object({ action: z.enum(["cancel", "resume"]).default("cancel"), immediate: z.boolean().optional() }) }, (c) => {
  if (c.body.action === "resume") resumeSubscription(c.orgId, c.auth.user.id); else cancelSubscription(c.orgId, c.auth.user.id, !!c.body.immediate);
  return { ok: true };
});
