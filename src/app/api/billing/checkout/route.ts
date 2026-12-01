import { route, z, HttpError } from "@/lib/http";
import { requestPlanChange, getSub, validateCoupon } from "@/lib/billing/service";
import { billingMode, createTestCheckoutSession } from "@/lib/billing/stripe";
import { PLANS, priceFor } from "@/lib/plans";
import { env } from "@/lib/env";
import { features } from "@/lib/settings";
export const POST = route({ perm: "billing.manage", rate: { key: "checkout", limit: 20, windowMs: 3600_000, by: "user" }, body: z.object({ plan: z.enum(["starter", "professional", "business", "agency"]), interval: z.enum(["month", "year"]).default("month"), coupon: z.string().trim().max(40).optional() }) }, async (c) => {
  if (!features().billing) throw new HttpError(403, "Billing is disabled by the administrator.");
  const mode = billingMode();
  if (mode === "blocked_live_key") throw new HttpError(400, "A live Stripe key is configured. This build refuses to run with live keys — use a sk_test_ key.", "live_key_refused");
  const coupon = validateCoupon(c.body.coupon);
  if (mode === "stripe_test") {
    const base = priceFor(c.body.plan, c.body.interval); const amount = coupon ? Math.round(base * (100 - coupon.percent_off) / 100) : base;
    const s = await createTestCheckoutSession({ orgId: c.orgId, planName: PLANS[c.body.plan].name, amountCents: amount, interval: c.body.interval, email: c.auth.user.email, successUrl: `${env.appUrl}/studio/billing?checkout=success`, cancelUrl: `${env.appUrl}/studio/billing?checkout=cancelled`, plan: c.body.plan });
    return { mode, redirectUrl: s.url, note: "Complete checkout with a Stripe TEST card (4242 4242 4242 4242). The plan activates when the verified webhook arrives." };
  }
  const sub = requestPlanChange(c.orgId, c.body.plan, c.body.interval, c.body.coupon ?? null, c.auth.user.id);
  const cur = getSub(c.orgId)!;
  return { mode, simulated: true, note: cur.pending_plan ? `Downgrade to ${PLANS[cur.pending_plan].name} scheduled for the end of the current period (simulated).` : `Plan changed to ${PLANS[sub.plan].name} (SIMULATED — no real charge).`, subscription: cur };
});
