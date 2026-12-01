import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { verifyStripeSignature, billingMode } from "@/lib/billing/stripe";
import { applyPlan, createInvoice } from "@/lib/billing/service";
import { seclog } from "@/lib/log";
import { now } from "@/lib/util";
import type { PlanId } from "@/lib/plans";
// Verified Stripe webhook (TEST mode only). Signature is checked against STRIPE_WEBHOOK_SECRET; events are idempotent.
export async function POST(req: Request) {
  if (!env.stripeWebhookSecret) return NextResponse.json({ error: "Stripe webhook is not configured" }, { status: 501 });
  const payload = await req.text();
  if (!verifyStripeSignature(payload, req.headers.get("stripe-signature"), env.stripeWebhookSecret)) { seclog("stripe_bad_signature", "alert", { ip: req.headers.get("x-forwarded-for") }); return NextResponse.json({ error: "Invalid signature" }, { status: 400 }); }
  let ev: { id: string; type: string; livemode?: boolean; data: { object: Record<string, any> } };
  try { ev = JSON.parse(payload); } catch { return NextResponse.json({ error: "Bad payload" }, { status: 400 }); }
  if (ev.livemode) { seclog("stripe_live_event_refused", "alert"); return NextResponse.json({ error: "Live-mode events are refused by this build" }, { status: 400 }); }
  if (db.get("SELECT 1 x FROM stripe_events WHERE id = ?", ev.id)) return NextResponse.json({ received: true, duplicate: true });
  const o = ev.data.object;
  if (ev.type === "checkout.session.completed" && o.metadata?.org_id && o.metadata?.plan) {
    applyPlan(o.metadata.org_id, o.metadata.plan as PlanId, o.metadata.interval === "year" ? "year" : "month", null, "stripe_test", null, { customer: o.customer, subscription: o.subscription });
  } else if (ev.type === "customer.subscription.deleted") {
    db.run("UPDATE subscriptions SET status='canceled' WHERE stripe_subscription_id = ?", o.id);
  } else if (ev.type === "invoice.paid" && o.subscription) {
    const s = db.get<{ org_id: string }>("SELECT org_id FROM subscriptions WHERE stripe_subscription_id = ?", o.subscription);
    if (s && o.billing_reason !== "subscription_create") createInvoice(s.org_id, `Stripe TEST invoice ${o.number ?? o.id}`, o.amount_paid ?? 0, 0, "stripe_test");
  } else if (ev.type === "invoice.payment_failed" && o.subscription) {
    db.run("UPDATE subscriptions SET status='past_due' WHERE stripe_subscription_id = ?", o.subscription);
  }
  db.insert("stripe_events", { id: ev.id, type: ev.type, payload: payload.slice(0, 20000), processed_at: now() });
  void billingMode;
  return NextResponse.json({ received: true });
}
