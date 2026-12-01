import { test } from "node:test"; import assert from "node:assert/strict";
import { Client, BASE } from "./client"; import { newUser, asDemo, D } from "./helpers";
import { signStripePayload } from "../../src/lib/billing/stripe";
const SEC = "whsec_test_integration";
const hook = async (payload: object, sig?: string | null) => { const body = JSON.stringify(payload); const h: Record<string, string> = { "content-type": "application/json" }; if (sig !== null) h["stripe-signature"] = sig ?? signStripePayload(body, SEC); const r = await fetch(BASE + "/api/webhooks/stripe", { method: "POST", headers: h, body }); return { status: r.status, data: await r.json().catch(() => null) }; };

test("billing is clearly SIMULATED without Stripe keys; plans & prices in CAD", async () => {
  const { c } = await newUser(); const b = (await c.get("/api/billing")).data; assert.equal(b.mode, "simulated"); assert.match(b.modeLabel, /SIMULATED/);
  assert.equal(b.subscription.plan, "starter"); assert.equal(b.subscription.mode, "simulated");
  assert.deepEqual(b.plans.map((p: any) => p.monthlyCents ?? p.monthly_cents ?? p.priceMonthlyCents), [2900, 7900, 14900, 29900]);
});
test("upgrade grants credits/limits, creates an invoice (PDF), downgrade is scheduled, cancel/resume work", async () => {
  const { c } = await newUser(); const up = await c.post("/api/billing/checkout", { plan: "professional", interval: "month" }); assert.equal(up.status, 200); assert.equal(up.data.simulated, true);
  let b = (await c.get("/api/billing")).data; assert.equal(b.subscription.plan, "professional"); assert.equal(b.usage.credits >= 500, true);
  const inv = b.invoices?.[0] ?? (await c.get("/api/billing/invoices")).data.items[0]; assert.ok(inv, "invoice created");
  const pdf = await c.get(`/api/billing/invoices/${inv.id}`, { raw: true }); assert.equal((pdf.data as Buffer).subarray(0, 5).toString(), "%PDF-");
  const down = await c.post("/api/billing/checkout", { plan: "starter" }); assert.equal(down.status, 200); b = (await c.get("/api/billing")).data; assert.equal(b.subscription.plan, "professional"); assert.equal(b.subscription.pending_plan, "starter");
  assert.equal((await c.post("/api/billing/cancel", { action: "cancel" })).status, 200); assert.equal((await c.get("/api/billing")).data.subscription.cancel_at_period_end, 1);
  assert.equal((await c.post("/api/billing/cancel", { action: "resume" })).status, 200); assert.equal((await c.get("/api/billing")).data.subscription.cancel_at_period_end, 0);
  const other = (await newUser()).c; assert.equal((await other.get(`/api/billing/invoices/${inv.id}`)).status, 404, "invoices are org-scoped");
});
test("coupons: valid applied, invalid rejected; admin can create", async () => {
  const { c } = await newUser(); assert.equal((await c.post("/api/billing/coupon", { code: "WELCOME10" })).data.percentOff, 10); assert.equal((await c.post("/api/billing/coupon", { code: "NOPE-NOPE" })).status >= 400, true);
  const s = await asDemo(D("admin")); const code = "T" + Math.random().toString(36).slice(2, 8).toUpperCase(); assert.equal((await s.post("/api/admin/coupons", { code, percent_off: 25 })).status, 200);
  assert.equal((await c.post("/api/billing/coupon", { code })).data.percentOff, 25);
  assert.equal((await c.post("/api/admin/coupons", { code: "HACK", percent_off: 100 })).status, 403);
});
test("plan limits: Starter workspace is limited to 1 brand and 1 seat", async () => {
  const { c } = await newUser(); const first = await c.post("/api/brands", { name: "One" }); assert.equal(first.status, 200);
  const second = await c.post("/api/brands", { name: "Two" }); assert.equal(second.status, 402); assert.match(JSON.stringify(second.data), /plan|upgrade|limit/i);
  assert.equal((await c.post("/api/team", { email: "x@example.com", role: "creator" })).status, 402);
});
test("Stripe webhook: bad/missing signature refused; valid applies plan once (idempotent); live events refused", async () => {
  const { c } = await newUser(); const orgId = (await c.get("/api/me")).data.activeOrg.id;
  const ev = (id: string, extra: object = {}) => ({ id, type: "checkout.session.completed", livemode: false, data: { object: { customer: "cus_test", subscription: "sub_test", metadata: { org_id: orgId, plan: "business", interval: "month" } } }, ...extra });
  assert.equal((await hook(ev("evt_a"), "t=1,v1=deadbeef")).status, 400); assert.equal((await hook(ev("evt_a"), null)).status, 400);
  assert.equal((await c.get("/api/billing")).data.subscription.plan, "starter", "unsigned event had no effect");
  assert.equal((await hook(ev("evt_ok_" + orgId))).status, 200); assert.equal((await c.get("/api/billing")).data.subscription.plan, "business");
  const dup = await hook(ev("evt_ok_" + orgId)); assert.equal(dup.data.duplicate, true);
  assert.equal((await hook(ev("evt_live_" + orgId, { livemode: true }))).status, 400);
  const body = JSON.stringify(ev("evt_stale")); const stale = signStripePayload(body, SEC, Math.floor(Date.now() / 1000) - 4000);
  const r = await fetch(BASE + "/api/webhooks/stripe", { method: "POST", headers: { "stripe-signature": stale }, body }); assert.equal(r.status, 400, "replayed/stale signature refused");
});
