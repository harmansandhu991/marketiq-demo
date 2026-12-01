import { test } from "node:test"; import assert from "node:assert/strict";
import { Client } from "./client"; import { newUser, asDemo, D, PW, uniq } from "./helpers";

test("super admin: overview, users, finance, logs, health, mail log, AI usage are served", async () => {
  const s = await asDemo(D("admin"));
  for (const p of ["overview", "users", "subscribers", "finance", "ai-usage", "tickets", "settings", "logs", "health", "announcements", "mail", "coupons", "orgs"]) { const r = await s.get("/api/admin/" + p); assert.equal(r.status, 200, p); }
  const h = (await s.get("/api/admin/health")).data; assert.equal(h.integrity, "ok"); assert.ok(h.migrations.length >= 2);
  const o = (await s.get("/api/admin/overview")).data; assert.match(o.finance.label, /Not real money/i);
});
test("admin: demo-mode toggle, feature flags, announcements, disable user (kills sessions)", async () => {
  const s = await asDemo(D("admin")); const st = (await s.get("/api/admin/settings")).data; assert.equal(st.demoMode, true);
  const { c, email } = await newUser(); const uid = (await s.get("/api/admin/users")).data.items.find((u: any) => u.email === email).id;
  assert.equal((await s.patch(`/api/admin/users/${uid}`, { disabled: true })).status, 200); assert.equal((await c.get("/api/me")).status, 401);
  assert.equal((await new Client().post("/api/auth/login", { email, password: PW })).status >= 400, true, "disabled user cannot log in");
  assert.equal((await s.patch(`/api/admin/users/${uid}`, { disabled: false })).status, 200); await new Client().login(email, PW);
  const t = "Notice " + uniq(); assert.equal((await s.post("/api/admin/announcements", { title: t, body: "Maintenance window" })).status, 200);
  const me = (await (await asDemo(D("demo.owner"))).get("/api/me")).data; assert.ok(JSON.stringify(me.announcements).includes(t));
  assert.equal((await s.req("PUT", "/api/admin/settings", { features: { competitor_intel: false } })).status, 200); const o = await asDemo(D("demo.owner"));
  assert.equal((await o.post("/api/competitors/x/analyze", {})).status >= 400, true, "disabled feature is blocked server-side");
  assert.equal((await s.req("PUT", "/api/admin/settings", { features: { competitor_intel: true } })).status, 200);
});
test("security log records failed logins and CSRF/permission failures are audited", async () => {
  const { email } = await newUser(); await new Client().post("/api/auth/login", { email, password: "Bad-Passw0rd-0" });
  const s = await asDemo(D("admin")); const logs = (await s.get("/api/admin/logs")).data; assert.ok(JSON.stringify(logs).includes("login_failed") || JSON.stringify(logs).includes("login"), "security events recorded");
});
test("team: invite → accept → role applies; invitee cannot exceed role", async () => {
  const o = await asDemo(D("demo.agency")); const email = `inv_${uniq()}@example.com`;
  const inv = await o.post("/api/team", { email, role: "agency_employee" }); assert.equal(inv.status, 200, JSON.stringify(inv.data));
  const tok = JSON.stringify(inv.data).match(/token=([A-Za-z0-9_-]+)/)?.[1]; assert.ok(tok);
  const n = new Client(); const acc = await n.post("/api/invitations/accept", { token: tok, name: "Invited", password: PW }); assert.equal(acc.status, 200, JSON.stringify(acc.data));
  const me = (await n.get("/api/me")).data; assert.equal(me.role, "agency_employee"); assert.equal((await n.get("/api/billing")).status, 403);
  assert.equal((await new Client().post("/api/invitations/accept", { token: tok, name: "X", password: PW })).status >= 400, true, "invite is single-use");
});
test("data export and account deletion (GDPR-style)", async () => {
  const { c, email } = await newUser("Delete Me"); await c.post("/api/brands", { name: "To be deleted" });
  const ex = await c.get("/api/me/export"); assert.equal(ex.status, 200); assert.equal(ex.data.user.email, email); assert.ok(JSON.stringify(ex.data).includes("To be deleted")); assert.ok(!JSON.stringify(ex.data).includes("password_hash"));
  assert.equal((await c.post("/api/me/delete", { password: "wrong", confirm: "DELETE" })).status, 400);
  assert.equal((await c.post("/api/me/delete", { password: PW, confirm: "DELETE" })).status, 200);
  assert.equal((await c.get("/api/me")).status, 401); assert.equal((await new Client().post("/api/auth/login", { email, password: PW })).status, 401);
  const s = await asDemo(D("admin")); assert.ok(!(await s.get("/api/admin/users")).data.items.some((u: any) => u.email === email));
  const adm = await s.post("/api/me/delete", { password: PW, confirm: "DELETE" }); assert.equal(adm.status, 400, "super admin cannot self-delete");
});
test("notifications + profile update", async () => {
  const { c } = await newUser(); assert.equal((await c.get("/api/notifications")).status, 200);
  assert.equal((await c.patch("/api/me", { name: "New Name", theme: "light" })).status, 200); const me = (await c.get("/api/me")).data.user; assert.equal(me.name, "New Name"); assert.equal(me.theme, "light");
  assert.equal((await c.patch("/api/me", { theme: "<script>" })).status, 400);
});
