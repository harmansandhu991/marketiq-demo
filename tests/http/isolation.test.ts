import { test } from "node:test"; import assert from "node:assert/strict";
import { newUser, asDemo, D, PNG, uniq } from "./helpers"; import { Client } from "./client";

test("org isolation: user B cannot read/modify/delete user A's data", async () => {
  const A = (await newUser("A")).c, B = (await newUser("B")).c;
  const brand = (await A.post("/api/brands", { name: "A Secret Brand" })).data.item; assert.ok(brand.id);
  const post = (await A.post("/api/posts", { title: "A post", caption: "x", platform: "instagram", scheduled_at: "2026-12-20", brand_id: brand.id })).data.item;
  const task = (await A.post("/api/tasks", { title: "A task" })).data.item;
  assert.ok(post.id && task.id);
  const bBrands = (await B.get("/api/brands")).data.items; assert.ok(!bBrands.some((b: any) => b.id === brand.id));
  assert.equal((await B.get(`/api/brands/${brand.id}`)).status, 404); assert.equal((await B.patch(`/api/brands/${brand.id}`, { name: "pwned" })).status, 404); assert.equal((await B.del(`/api/brands/${brand.id}`)).status, 404);
  assert.equal((await B.patch(`/api/posts/${post.id}`, { title: "pwned" })).status, 404); assert.equal((await B.post(`/api/posts/${post.id}/submit`, {})).status, 404);
  assert.equal((await B.del(`/api/tasks/${task.id}`)).status, 404);
  assert.equal((await B.post("/api/ai/generate", { module: "director", kind: "strategy", prompt: "x", brandId: brand.id })).status >= 400, true, "cannot use A's brand as context");
  assert.equal((await A.get(`/api/brands/${brand.id}`)).data.item.name, "A Secret Brand");
});
test("mass assignment: org_id / is_demo in body cannot be forced", async () => {
  const A = (await newUser()).c, B = (await newUser()).c; const bOrg = (await B.get("/api/me")).data.activeOrg.id;
  const r = await A.post("/api/brands", { name: "Mine", org_id: bOrg, is_demo: 1, id: "hijack" }); assert.equal(r.status, 200); assert.notEqual(r.data.item.id, "hijack");
  assert.ok(!(await B.get("/api/brands")).data.items.some((b: any) => b.id === r.data.item.id));
  const me = (await A.get("/api/me")).data; assert.ok((await A.get("/api/brands")).data.items.some((b: any) => b.id === r.data.item.id && b.org_id === me.activeOrg.id));
});
test("post status cannot be set via PATCH (must go through approval workflow)", async () => {
  const A = (await newUser()).c; const p = (await A.post("/api/posts", { title: "t", platform: "x", scheduled_at: "2026-12-20" })).data.item;
  await A.patch(`/api/posts/${p.id}`, { status: "approved" });
  const cur = (await A.get("/api/posts")).data.items.find((x: any) => x.id === p.id); assert.equal(cur.status, "draft");
  assert.equal((await A.post(`/api/posts/${p.id}/schedule`, {})).status, 409, "cannot schedule unapproved");
});
test("RBAC: client role is blocked from studio APIs and billing; creator cannot manage billing/team", async () => {
  const cl = await asDemo(D("demo.client")); for (const p of ["/api/brands", "/api/posts", "/api/billing", "/api/team", "/api/ai/history"]) assert.equal((await cl.get(p)).status, 403, p);
  assert.equal((await cl.post("/api/ai/generate", { module: "director", kind: "strategy", prompt: "x" })).status, 403);
  const cr = await asDemo(D("demo.creator")); assert.equal((await cr.get("/api/billing")).status, 403); assert.equal((await cr.get("/api/team")).status, 403); assert.equal((await cr.post("/api/billing/checkout", { plan: "agency" })).status, 403);
  assert.equal((await cr.get("/api/posts")).status, 200);
});
test("only Super Admin can reach /api/admin/*", async () => {
  for (const e of ["owner", "agency", "employee", "client", "creator"]) { const c = await asDemo(D("demo." + e)); for (const p of ["/api/admin/overview", "/api/admin/users", "/api/admin/settings", "/api/admin/logs"]) assert.equal((await c.get(p)).status, 403, e + p); }
  const s = await asDemo(D("admin")); assert.equal((await s.get("/api/admin/overview")).status, 200);
});
test("client portal: client sees only own client's approvals; cannot decide others", async () => {
  const cl = await asDemo(D("demo.client")); const p = await cl.get("/api/portal"); assert.equal(p.status, 200);
  const mgr = await asDemo(D("demo.agency")); const all = (await mgr.get("/api/approvals")).data.items;
  const mine = (await cl.get("/api/approvals")).data.items; assert.ok(mine.every((a: any) => a.client_id), "client approvals are all client-scoped");
  const other = all.find((a: any) => !a.client_id || !mine.some((m: any) => m.id === a.id));
  if (other) assert.equal((await cl.post(`/api/approvals/${other.id}/decide`, { decision: "approved" })).status, 404);
});
test("uploads: content-sniffed; html disguised as .png rejected; PNG accepted; cross-org download blocked", async () => {
  const A = (await newUser()).c, B = (await newUser()).c;
  const up = async (c: Client, buf: Buffer, name: string, type = "image/png") => { const f = new FormData(); f.set("file", new File([new Uint8Array(buf)], name, { type })); return c.req("POST", "/api/assets", undefined, { form: f }); };
  assert.equal((await up(A, Buffer.from("<script>alert(1)</script>"), "evil.png")).status, 415);
  assert.equal((await up(A, Buffer.from("MZ binary"), "x.exe", "application/octet-stream")).status, 415);
  assert.equal((await up(A, Buffer.alloc(0), "empty.png")).status, 400);
  const ok = await up(A, PNG, "../../etc/passwd.png"); assert.equal(ok.status, 200); assert.equal(ok.data.mime, "image/png"); assert.ok(!ok.data.name.includes("/"));
  const dl = await A.get(`/api/assets/${ok.data.id}`, { raw: true }); assert.equal(dl.status, 200); assert.equal((dl.data as Buffer).subarray(1, 4).toString(), "PNG");
  assert.equal((await B.get(`/api/assets/${ok.data.id}`)).status, 404);
  const big = Buffer.concat([PNG, Buffer.alloc(9 * 1024 * 1024)]); assert.equal((await up(A, big, "big.png")).status, 413);
});
test("injection-style input is stored inertly and does not break queries", async () => {
  const A = (await newUser()).c; const evil = `x'; DROP TABLE brands;-- <img src=x onerror=alert(1)>`;
  const r = await A.post("/api/brands", { name: evil }); assert.equal(r.status, 200);
  const list = await A.get("/api/brands"); assert.equal(list.status, 200); assert.ok(list.data.items.some((b: any) => b.name === evil));
  assert.equal((await A.get("/api/posts?status=' OR 1=1--")).status < 500, true);
});
