import { route } from "@/lib/http";
import { db } from "@/lib/db";
import { getSub } from "@/lib/billing/service";
import { PLANS, PLAN_ORDER, priceFor } from "@/lib/plans";
import { billingMode } from "@/lib/billing/stripe";
import { env } from "@/lib/env";
export const GET = route({ perm: "billing.manage" }, (c) => {
  const sub = getSub(c.orgId); const mode = billingMode();
  return {
    mode, modeLabel: mode === "simulated" ? "SIMULATED billing — no payment processor is connected; no real money moves." : mode === "stripe_test" ? "Stripe TEST mode — test cards only." : "A live Stripe key was detected and REFUSED. This build only supports test keys.",
    webhookConfigured: !!env.stripeWebhookSecret,
    subscription: sub ?? null, usage: sub ? { credits: sub.credits_balance, max: PLANS[sub.plan].credits } : null,
    plans: PLAN_ORDER.map((id) => ({ ...PLANS[id], monthlyPriceCents: priceFor(id, "month"), annualPriceCents: priceFor(id, "year") })),
    invoices: db.all("SELECT * FROM billing_invoices WHERE org_id = ? ORDER BY created_at DESC LIMIT 100", c.orgId),
    ledger: db.all("SELECT * FROM credit_ledger WHERE org_id = ? ORDER BY created_at DESC LIMIT 50", c.orgId),
  };
});
