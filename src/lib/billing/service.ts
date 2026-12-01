import { db } from "../db";
import { HttpError } from "../http";
import { PLANS, PLAN_ORDER, priceFor, type PlanId } from "../plans";
import { uid, now, addDays } from "../util";
import { adjustCredits } from "../credits";
import { audit } from "../log";
import { billingMode } from "./stripe";

export interface SubRow { id: string; org_id: string; plan: PlanId; billing_interval: "month" | "year"; status: string; cancel_at_period_end: number; pending_plan: PlanId | null; mode: string; coupon_code: string | null; credits_balance: number; current_period_end: string | null; stripe_customer_id: string | null; stripe_subscription_id: string | null }

export function getSub(orgId: string): SubRow | undefined {
  applyPeriodRollover(orgId);
  return db.get<SubRow>("SELECT * FROM subscriptions WHERE org_id = ?", orgId);
}

export function startSubscription(orgId: string, plan: PlanId, interval: "month" | "year" = "month", mode: "simulated" | "stripe_test" = "simulated", status = "trialing") {
  const periodEnd = addDays(new Date(), interval === "year" ? 365 : 30).toISOString();
  db.insert("subscriptions", { id: uid("sub"), org_id: orgId, plan, billing_interval: interval, status, mode, credits_balance: 0, credits_period_start: now(), current_period_end: periodEnd, created_at: now() });
  adjustCredits(orgId, PLANS[plan].credits, `Plan credits (${PLANS[plan].name})`);
}

export function validateCoupon(code: string | null | undefined) {
  if (!code) return null;
  const c = db.get<{ code: string; percent_off: number; active: number; max_redemptions: number | null; redeemed: number }>("SELECT * FROM coupons WHERE code = ?", code.trim().toUpperCase());
  if (!c || !c.active || (c.max_redemptions !== null && c.redeemed >= c.max_redemptions)) throw new HttpError(400, "That coupon code is not valid.", "bad_coupon");
  return c;
}

function nextInvoiceNumber() { const n = (db.get<{ n: number }>("SELECT COUNT(*) n FROM billing_invoices")?.n ?? 0) + 1; return `MIQ-${new Date().getUTCFullYear()}-${String(n).padStart(5, "0")}`; }
export function createInvoice(orgId: string, description: string, amountCents: number, discountCents: number, mode: string) {
  const id = uid("inv");
  db.insert("billing_invoices", { id, org_id: orgId, number: nextInvoiceNumber(), description, amount_cents: amountCents, discount_cents: discountCents, currency: "CAD", status: "paid", mode, created_at: now() });
  return id;
}

/** Simulated checkout/upgrade. Never touches a payment network. */
export function applyPlan(orgId: string, plan: PlanId, interval: "month" | "year", couponCode: string | null, mode: "simulated" | "stripe_test", userId: string | null, stripe?: { customer?: string; subscription?: string }) {
  const sub = db.get<SubRow>("SELECT * FROM subscriptions WHERE org_id = ?", orgId);
  const coupon = validateCoupon(couponCode);
  const base = priceFor(plan, interval);
  const discount = coupon ? Math.round((base * coupon.percent_off) / 100) : 0;
  const total = base - discount;
  const periodEnd = addDays(new Date(), interval === "year" ? 365 : 30).toISOString();
  db.tx(() => {
    if (!sub) startSubscription(orgId, plan, interval, mode, "active");
    db.run("UPDATE subscriptions SET plan=?, billing_interval=?, status='active', cancel_at_period_end=0, pending_plan=NULL, mode=?, coupon_code=?, current_period_end=?, credits_period_start=?, stripe_customer_id=COALESCE(?,stripe_customer_id), stripe_subscription_id=COALESCE(?,stripe_subscription_id) WHERE org_id=?",
      plan, interval, mode, coupon?.code ?? null, periodEnd, now(), stripe?.customer ?? null, stripe?.subscription ?? null, orgId);
    // refresh credits to the plan allowance (top up if lower than the plan allowance)
    const cur = db.get<{ credits_balance: number }>("SELECT credits_balance FROM subscriptions WHERE org_id=?", orgId)!.credits_balance;
    if (cur < PLANS[plan].credits) adjustCredits(orgId, PLANS[plan].credits - cur, `Plan credits (${PLANS[plan].name})`);
    if (coupon) db.run("UPDATE coupons SET redeemed = redeemed + 1 WHERE code = ?", coupon.code);
    createInvoice(orgId, `MarketIQ Studio ${PLANS[plan].name} (${interval === "year" ? "annual" : "monthly"})${mode === "simulated" ? " — SIMULATED, no real charge" : " — Stripe TEST mode"}`, total, discount, mode);
  });
  audit(orgId, userId, "billing.plan_applied", plan, { interval, coupon: coupon?.code, mode });
  return db.get<SubRow>("SELECT * FROM subscriptions WHERE org_id = ?", orgId)!;
}

export function requestPlanChange(orgId: string, plan: PlanId, interval: "month" | "year", couponCode: string | null, userId: string) {
  const sub = getSub(orgId);
  if (!sub) return applyPlan(orgId, plan, interval, couponCode, "simulated", userId);
  const isDowngrade = PLAN_ORDER.indexOf(plan) < PLAN_ORDER.indexOf(sub.plan);
  if (isDowngrade && sub.status === "active") {
    db.run("UPDATE subscriptions SET pending_plan = ?, billing_interval = ? WHERE org_id = ?", plan, interval, orgId);
    audit(orgId, userId, "billing.downgrade_scheduled", plan);
    return { ...sub, pending_plan: plan } as SubRow;
  }
  return applyPlan(orgId, plan, interval, couponCode, "simulated", userId);
}

export function cancelSubscription(orgId: string, userId: string, immediate = false) {
  if (immediate) db.run("UPDATE subscriptions SET status='canceled', cancel_at_period_end=0 WHERE org_id=?", orgId);
  else db.run("UPDATE subscriptions SET cancel_at_period_end=1 WHERE org_id=?", orgId);
  audit(orgId, userId, "billing.cancel", null, { immediate });
}
export function resumeSubscription(orgId: string, userId: string) {
  db.run("UPDATE subscriptions SET cancel_at_period_end=0, status='active' WHERE org_id=?", orgId);
  audit(orgId, userId, "billing.resume");
}

/** Called lazily on reads: if the period ended, apply cancellations/downgrades and renew credits (simulated mode only). */
export function applyPeriodRollover(orgId: string) {
  const s = db.get<SubRow>("SELECT * FROM subscriptions WHERE org_id = ?", orgId);
  if (!s || !s.current_period_end || new Date(s.current_period_end) > new Date() || s.mode !== "simulated") return;
  if (s.cancel_at_period_end) { db.run("UPDATE subscriptions SET status='canceled', cancel_at_period_end=0 WHERE org_id=?", orgId); return; }
  if (s.status === "canceled") return;
  const plan = s.pending_plan ?? s.plan;
  db.run("UPDATE subscriptions SET plan=?, pending_plan=NULL, current_period_end=?, credits_period_start=? WHERE org_id=?", plan, addDays(new Date(), s.billing_interval === "year" ? 365 : 30).toISOString(), now(), orgId);
  adjustCredits(orgId, PLANS[plan].credits, `Monthly credit renewal (${PLANS[plan].name})`);
  createInvoice(orgId, `MarketIQ Studio ${PLANS[plan].name} renewal — SIMULATED`, priceFor(plan, s.billing_interval), 0, "simulated");
}

export function stripeStatus() { return billingMode(); }
