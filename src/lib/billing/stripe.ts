import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "../env";

export type BillingMode = "simulated" | "stripe_test" | "blocked_live_key";
export function billingMode(): BillingMode {
  const k = env.stripeSecretKey;
  if (!k) return "simulated";
  if (k.startsWith("sk_test_") || k.startsWith("rk_test_")) return "stripe_test";
  return "blocked_live_key"; // LIVE keys are refused by design: this build is test-mode only.
}

/** Verify a Stripe webhook signature header (t=...,v1=...). */
export function verifyStripeSignature(payload: string, header: string | null, secret: string, toleranceSec = 300, nowMs = Date.now()): boolean {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => { const i = p.indexOf("="); return [p.slice(0, i), p.slice(i + 1)]; }));
  const t = Number(parts.t); const v1 = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  if (!t || !v1.length) return false;
  if (Math.abs(nowMs / 1000 - t) > toleranceSec) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex");
  return v1.some((sig) => sig.length === expected.length && timingSafeEqual(Buffer.from(sig), Buffer.from(expected)));
}
export function signStripePayload(payload: string, secret: string, t = Math.floor(Date.now() / 1000)) {
  return `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex")}`;
}

function form(obj: Record<string, string | number>) { return new URLSearchParams(Object.entries(obj).map(([k, v]) => [k, String(v)])).toString(); }
export async function stripeRequest<T = Record<string, unknown>>(path: string, params: Record<string, string | number>): Promise<T> {
  if (billingMode() !== "stripe_test") throw new Error("Stripe test mode not configured");
  const r = await fetch(`https://api.stripe.com/v1/${path}`, { method: "POST", headers: { Authorization: `Bearer ${env.stripeSecretKey}`, "Content-Type": "application/x-www-form-urlencoded" }, body: form(params) });
  const j = (await r.json()) as T & { error?: { message: string } };
  if (!r.ok) throw new Error(j.error?.message || `Stripe error ${r.status}`);
  return j;
}
export async function createTestCheckoutSession(opts: { orgId: string; planName: string; amountCents: number; interval: "month" | "year"; email: string; successUrl: string; cancelUrl: string; plan: string }) {
  return stripeRequest<{ id: string; url: string }>("checkout/sessions", {
    mode: "subscription", "line_items[0][quantity]": 1, "line_items[0][price_data][currency]": "cad",
    "line_items[0][price_data][unit_amount]": opts.amountCents, "line_items[0][price_data][recurring][interval]": opts.interval,
    "line_items[0][price_data][product_data][name]": `MarketIQ Studio ${opts.planName} (test mode)`,
    customer_email: opts.email, success_url: opts.successUrl, cancel_url: opts.cancelUrl,
    "metadata[org_id]": opts.orgId, "metadata[plan]": opts.plan, "metadata[interval]": opts.interval,
    "subscription_data[metadata][org_id]": opts.orgId, "subscription_data[metadata][plan]": opts.plan, "subscription_data[metadata][interval]": opts.interval,
  });
}
