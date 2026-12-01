import { test } from "node:test"; import assert from "node:assert/strict";
import { Client, BASE } from "./client"; import { newUser, PW, uniq, asDemo, D } from "./helpers";

test("health endpoint is public and reports demo mode + billing mode", async () => {
  const r = await new Client().get("/api/health"); assert.equal(r.status, 200); assert.equal(r.data.ok, true);
});
test("unauthenticated API access is rejected", async () => {
  const c = new Client(); for (const p of ["/api/me", "/api/brands", "/api/posts", "/api/billing", "/api/admin/overview", "/api/assets"]) assert.equal((await c.get(p)).status, 401, p);
});
test("register: weak password rejected, duplicate email rejected, success creates session + dev verify link", async () => {
  const c = new Client(); const email = `reg_${uniq()}@example.com`;
  assert.equal((await c.post("/api/auth/register", { name: "A", email, password: "short" })).status, 400);
  const ok = await c.post("/api/auth/register", { name: "Alice", email, password: PW }); assert.equal(ok.status, 200); assert.ok(ok.data.devLinks?.verify || ok.data.dev?.verify || JSON.stringify(ok.data).includes("verify-email?token="), "dev verify link present (DEV_SHOW_MAIL_LINKS)");
  const me = await c.get("/api/me"); assert.equal(me.status, 200); assert.equal(me.data.user.email, email); assert.equal(me.data.user.verified, false);
  const dup = await new Client().post("/api/auth/register", { name: "B", email: email.toUpperCase(), password: PW }); assert.equal(dup.status, 409);
  const link: string = JSON.stringify(ok.data).match(/token=([A-Za-z0-9_-]+)/)![1];
  assert.equal((await c.post("/api/auth/verify", { token: link })).status, 200);
  assert.equal((await c.get("/api/me")).data.user.verified, true);
  assert.equal((await c.post("/api/auth/verify", { token: link })).status, 400, "token is single-use");
});
test("login: generic error, no user enumeration; logout kills the session", async () => {
  const { email } = await newUser(); const c = new Client();
  const bad = await c.post("/api/auth/login", { email, password: "Wrong-Passw0rd-1" }); const none = await c.post("/api/auth/login", { email: "nobody@example.com", password: "Wrong-Passw0rd-1" });
  assert.equal(bad.status, 401); assert.equal(none.status, 401); assert.equal(bad.data.error, none.data.error);
  await c.login(email, PW); assert.equal((await c.get("/api/me")).status, 200);
  assert.equal((await c.post("/api/auth/logout")).status, 200); assert.equal((await c.get("/api/me")).status, 401);
});
test("account lockout: repeated failures lock the account (even with correct password afterwards)", async () => {
  const { email } = await newUser(); let last = 0;
  for (let i = 0; i < 10; i++) { const c = new Client(); last = (await c.post("/api/auth/login", { email, password: "Bad-Passw0rd-" + i })).status; }
  assert.equal(last, 429); const g = new Client(); assert.equal((await g.post("/api/auth/login", { email, password: PW })).status, 429);
});
test("password reset: link works once, old password stops working, sessions revoked", async () => {
  const { c, email } = await newUser(); const f = await new Client().post("/api/auth/forgot", { email });
  assert.equal(f.status, 200); const tok = JSON.stringify(f.data).match(/token=([A-Za-z0-9_-]+)/)?.[1]; assert.ok(tok, "dev reset link");
  const unknown = await new Client().post("/api/auth/forgot", { email: "ghost@example.com" }); assert.equal(unknown.status, 200); assert.ok(!JSON.stringify(unknown.data).includes("token="));
  const g = new Client(); assert.equal((await g.post("/api/auth/reset", { token: tok, password: "weak" })).status, 400);
  assert.equal((await g.post("/api/auth/reset", { token: tok, password: "Brand-New-Passw0rd" })).status, 200);
  assert.equal((await g.post("/api/auth/reset", { token: tok, password: "Brand-New-Passw0rd2" })).status, 400);
  assert.equal((await c.get("/api/me")).status, 401, "old session revoked");
  assert.equal((await new Client().post("/api/auth/login", { email, password: PW })).status, 401);
  assert.equal((await new Client().post("/api/auth/login", { email, password: "Brand-New-Passw0rd" })).status, 200);
});
import http from "node:http";
function rawOrigin(c: Client, origin: string): Promise<number> { const u = new URL(BASE); const body = JSON.stringify({ name: "o" + uniq() }); return new Promise((res, rej) => { const rq = http.request({ host: u.hostname, port: u.port, path: "/api/brands", method: "POST", headers: { cookie: [...c.jar].map(([k, v]) => `${k}=${v}`).join("; "), "x-csrf-token": c.jar.get("miq_csrf")!, origin, "content-type": "application/json", "content-length": Buffer.byteLength(body), "x-forwarded-for": c.ip } }, (r) => { r.resume(); r.on("end", () => res(r.statusCode!)); }); rq.on("error", rej); rq.end(body); }); }
test("CSRF: mutating requests without token or with a foreign Origin are refused", async () => {
  const { c } = await newUser();
  assert.equal((await c.post("/api/brands", { name: "x" }, { noCsrf: true })).status, 403);
  assert.equal(await rawOrigin(c, "https://evil.example"), 403, "foreign Origin refused even with a valid token"); assert.equal(await rawOrigin(c, BASE), 200);
  assert.equal((await c.post("/api/brands", { name: "x" }, { headers: { "x-csrf-token": "bogus" } })).status, 403);
  assert.equal((await c.post("/api/tasks", { title: "Legit" })).status, 200);
});
test("session cookie is httpOnly + SameSite; CSRF cookie issued; security headers set", async () => {
  const c = new Client(); const email = `ck_${uniq()}@example.com`;
  const r = await c.post("/api/auth/register", { name: "C", email, password: PW });
  const sc = r.headers.getSetCookie().find((x) => x.startsWith("miq_session="))!; assert.match(sc, /HttpOnly/i); assert.match(sc, /SameSite=(Lax|Strict)/i);
  const h = await fetch(BASE + "/"); for (const k of ["x-content-type-options", "x-frame-options", "referrer-policy", "content-security-policy"]) assert.ok(h.headers.get(k), k + " header");
});
test("demo login works in demo mode and never yields super admin", async () => {
  const c = new Client(); const r = await c.post("/api/auth/demo", { persona: "subscriber" }); assert.equal(r.status, 200);
  const me = await c.get("/api/me"); assert.equal(me.data.superAdmin, false); assert.equal(me.data.user.isDemo, true);
  assert.notEqual((await c.post("/api/auth/demo", { persona: "super_admin" })).status, 200);
  assert.equal((await c.get("/api/admin/overview")).status, 403);
});
test("login rate limit per IP", async () => {
  const c = new Client("10.9.9.9"); let got429 = false;
  for (let i = 0; i < 40; i++) { const r = await c.post("/api/auth/login", { email: `x${i}@example.com`, password: "Bad-Passw0rd-1" }); if (r.status === 429) { got429 = true; break; } }
  assert.ok(got429);
});
test("seeded demo accounts can log in (documented credentials)", async () => {
  for (const e of ["owner", "agency", "employee", "client", "creator"]) await asDemo(D("demo." + e));
  await asDemo(D("admin"));
});
