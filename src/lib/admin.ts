import { db } from "./db";
import { PLANS, type PlanId } from "./plans";
export function adminFinance() {
  const subs = db.all<{ plan: PlanId; billing_interval: string; status: string; mode: string; coupon_code: string | null }>("SELECT plan,billing_interval,status,mode,coupon_code FROM subscriptions WHERE status IN ('active','trialing') AND (status='active' OR 1=1)");
  const coupons = new Map(db.all<{ code: string; percent_off: number }>("SELECT code,percent_off FROM coupons").map((c) => [c.code, c.percent_off]));
  let mrrSim = 0, mrrTest = 0;
  for (const s of subs) { if (s.status === "trialing") continue; const m = PLANS[s.plan].monthlyCents * (s.billing_interval === "year" ? 10 / 12 : 1) * (1 - (coupons.get(s.coupon_code ?? "") ?? 0) / 100); if (s.mode === "stripe_test") mrrTest += m; else mrrSim += m; }
  const invoiced = db.get<{ s: number }>("SELECT COALESCE(SUM(amount_cents),0) s FROM billing_invoices")?.s ?? 0;
  const expenses = db.get<{ s: number }>("SELECT COALESCE(SUM(amount_cents),0) s FROM expenses")?.s ?? 0;
  const aiCost = db.get<{ s: number }>("SELECT COALESCE(SUM(cost_cents),0) s FROM ai_usage")?.s ?? 0;
  return { mrrSimulatedCents: Math.round(mrrSim), mrrStripeTestCents: Math.round(mrrTest), invoicedCents: invoiced, expensesCents: expenses, aiCostCents: aiCost, profitCents: invoiced - expenses - aiCost, label: "Revenue = billing invoices (simulated or Stripe-test). Not real money." };
}
