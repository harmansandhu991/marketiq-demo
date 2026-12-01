import { test } from "node:test"; import assert from "node:assert/strict";
import { Client } from "./client"; import { newUser, asDemo, D, uniq } from "./helpers";

test("public leads: quote/contact/consultation stored; honeypot ignored; validation; slot double-booking blocked", async () => {
  const g = new Client(); const nm = "Lead " + uniq();
  assert.equal((await g.post("/api/public/lead", { kind: "quote", name: nm, email: "q@example.com" })).status, 400, "quote needs a service");
  assert.equal((await g.post("/api/public/lead", { kind: "contact", name: nm, email: "not-an-email", message: "hi" })).status, 400);
  assert.equal((await g.post("/api/public/lead", { kind: "quote", name: nm, email: "q@example.com", services: ["seo", "ai-video-production"], budget: "$1,999", message: "Need help" })).status, 200);
  assert.equal((await g.post("/api/public/lead", { kind: "contact", name: "Bot", email: "b@example.com", message: "spam", website: "http://spam" })).status, 200);
  const slots = (await g.get("/api/public/slots")).data; assert.ok(JSON.stringify(slots).length > 20);
  const day = new Date(Date.now() + 5 * 86400_000); while ([0, 6].includes(day.getUTCDay())) day.setUTCDate(day.getUTCDate() + 1);
  const at = day.toISOString().slice(0, 10) + "T15:00";
  const a = await g.post("/api/public/lead", { kind: "consultation", name: nm, email: "c1@example.com", consultAt: at, timezone: "America/Vancouver" });
  const b = await new Client().post("/api/public/lead", { kind: "consultation", name: "Other", email: "c2@example.com", consultAt: at });
  assert.equal(a.status, 200, JSON.stringify(a.data)); assert.equal(b.status, 409, "double booking refused");
  const sat = new Date(); sat.setUTCDate(sat.getUTCDate() + ((6 - sat.getUTCDay() + 7) % 7 || 7));
  assert.equal((await new Client().post("/api/public/lead", { kind: "consultation", name: "W", email: "w@example.com", consultAt: sat.toISOString().slice(0, 10) + "T15:00" })).status, 400, "weekend refused");
  const mgr = await asDemo(D("demo.agency")); const leads = (await mgr.get("/api/leads")).data.items;
  const mine = leads.find((l: any) => l.name === nm && l.kind === "quote"); assert.ok(mine, "lead visible to agency manager"); assert.deepEqual(mine.services, ["seo", "ai-video-production"]);
  assert.ok(!leads.some((l: any) => l.name === "Bot"), "honeypot lead not stored");
  assert.equal((await mgr.patch(`/api/leads/${mine.id}`, { status: "contacted", notes: "called" })).status, 200);
  const conv = await mgr.post(`/api/leads/${mine.id}/convert`); assert.equal(conv.status, 200); assert.ok(conv.data.clientId);
  assert.equal((await mgr.post(`/api/leads/${mine.id}/convert`)).status, 409, "no duplicate client");
  const owner = await asDemo(D("demo.owner")); assert.ok(!((await owner.get("/api/leads")).data.items ?? []).some((l: any) => l.id === mine.id), "workspace owners cannot see agency leads");
});
test("AI generate: simulated + labelled, charges credits, logs history, rejects unknown kind/agent", async () => {
  const { c } = await newUser(); await c.post("/api/brands", { name: "Cafe", industry: "restaurant" });
  const before = (await c.get("/api/billing")).data.usage.credits;
  const r = await c.post("/api/ai/generate", { module: "director", kind: "strategy", prompt: "grow weekend traffic" });
  assert.equal(r.status, 200, JSON.stringify(r.data)); assert.equal(r.data.simulated, true); assert.equal(r.data.provider, "simulated"); assert.ok(r.data.output.simulated);
  const after = (await c.get("/api/billing")).data.usage.credits; assert.equal(before - after, r.data.credits); assert.ok(r.data.credits > 0);
  assert.ok((await c.get("/api/ai/history")).data.items.length >= 1);
  assert.equal((await c.post("/api/ai/generate", { module: "director", kind: "../../etc", prompt: "x" })).status, 400);
  assert.equal((await c.post("/api/ai/generate", { module: "director", kind: "strategy", prompt: "x", agent: "nope" })).status, 400);
  const img = await c.post("/api/ai/image", { prompt: "hero shot of pasta", aspect: "1:1" }); assert.equal(img.status, 200); assert.equal(img.data.simulated, true);
  const ag = await c.get("/api/ai/agents"); assert.equal(ag.data.items?.length ?? ag.data.agents?.length, 13);
});
test("AI credits are enforced: running out returns 402 and nothing is generated", async () => {
  const { c } = await newUser(); let status = 0, n = 0;
  for (; n < 30 && status !== 402; n++) status = (await c.post("/api/ai/command", { instruction: "Create a complete 30-day marketing campaign for a restaurant" })).status;
  assert.equal(status, 402); assert.ok(n >= 2 && n <= 6, "Starter has 100 credits, command costs 25 → blocked after a few runs (n=" + n + ")");
  assert.ok((await c.get("/api/billing")).data.usage.credits >= 0);
});
test("AI command centre → campaign + posts + tasks + two pending approvals; nothing is published or spent", async () => {
  const { c } = await newUser(); await c.post("/api/brands", { name: "Maple Cafe", industry: "restaurant" });
  const r = await c.post("/api/ai/command", { instruction: "Create a complete 30-day marketing campaign for a restaurant" });
  assert.equal(r.status, 200, JSON.stringify(r.data)); assert.equal(r.data.simulated, true); assert.equal(r.data.counts.posts, 30); assert.equal(r.data.allAgents, 13); assert.ok(r.data.agentsUsed.length >= 5);
  const posts = (await c.get("/api/posts")).data.items; assert.equal(posts.length, 30); assert.ok(posts.every((p: any) => p.status === "draft"));
  const ap = (await c.get("/api/approvals")).data.items; assert.equal(ap.filter((a: any) => a.status === "pending").length, 2);
  assert.ok(ap.some((a: any) => a.action === "publish")); assert.ok(ap.some((a: any) => a.action === "spend_money"));
  assert.ok((await c.get("/api/tasks")).data.items.length >= 9);
  // spend approval only records a decision
  const sp = ap.find((a: any) => a.action === "spend_money"); const d = await c.post(`/api/approvals/${sp.id}/decide`, { decision: "approved" }); assert.equal(d.status, 200);
  assert.equal((await c.post(`/api/approvals/${sp.id}/decide`, { decision: "rejected" })).status, 409, "decision is final");
});
test("approval workflow: draft → submit → approve → schedule; publish returns 501 (no connector)", async () => {
  const { c } = await newUser(); const p = (await c.post("/api/posts", { title: "Launch", caption: "Hello", platform: "instagram", scheduled_at: "2026-12-24" })).data.item;
  assert.equal((await c.post(`/api/posts/${p.id}/schedule`, {})).status, 409);
  assert.equal((await c.post(`/api/posts/${p.id}/publish`, {})).status >= 400, true, "cannot publish an unapproved post");
  assert.equal((await c.post(`/api/posts/${p.id}/submit`, {})).status, 200); assert.equal((await c.post(`/api/posts/${p.id}/submit`, {})).status, 409);
  const ap = (await c.get("/api/approvals")).data.items.find((a: any) => a.ref_id === p.id); assert.equal(ap.status, "pending");
  assert.equal((await c.post(`/api/approvals/${ap.id}/decide`, { decision: "approved", note: "ok" })).status, 200);
  assert.equal((await c.post(`/api/posts/${p.id}/schedule`, {})).status, 200);
  const pub = await c.post(`/api/posts/${p.id}/publish`, {}); assert.equal(pub.status, 501); assert.match(JSON.stringify(pub.data), /not|connector|configured/i);
  assert.equal((await c.get("/api/posts")).data.items.find((x: any) => x.id === p.id).status, "scheduled");
});
test("exports: calendar CSV + ICS, analytics CSV/XLS/PDF, CSV import round trip", async () => {
  const c = await asDemo(D("demo.owner"));
  const csv = await c.get("/api/posts/export"); assert.equal(csv.status, 200); assert.match(csv.headers.get("content-type")!, /csv/); assert.match(csv.data, /^scheduled_at,platform/);
  const ics = await c.get("/api/posts/export?format=ics"); assert.match(ics.data, /BEGIN:VCALENDAR/); assert.match(ics.data, /BEGIN:VEVENT/);
  const an = await c.get("/api/analytics/export?format=csv&days=14"); assert.match(an.data, /^day,reach/);
  const xls = await c.get("/api/analytics/export?format=xls&days=14"); assert.match(xls.data, /Workbook/);
  const pdf = await c.get("/api/analytics/export?format=pdf&days=14", { raw: true }); assert.equal((pdf.data as Buffer).subarray(0, 5).toString(), "%PDF-");
  const { c: n } = await newUser(); const imp = await n.post("/api/analytics/import", { csv: "day,channel,reach,engagement,clicks,conversions,spend,revenue\n2026-11-30,instagram,1000,80,40,5,20,150\n2026-12-01,instagram,2000,120,60,8,25,210\n" });
  assert.equal(imp.status, 200); const s = (await n.get("/api/analytics?days=30")).data; assert.equal(JSON.stringify(s).includes("3000"), true, "imported reach totals 3000");
  assert.equal((await n.post("/api/analytics/import", { csv: "foo\n1" })).status, 400);
});
test("competitors: verified facts and AI analysis are kept separate and labelled", async () => {
  const { c } = await newUser(); await c.post("/api/brands", { name: "B", industry: "restaurant" });
  const comp = (await c.post("/api/competitors", { name: "Rival Co", website: "https://rival.example", verified: { facts: [{ label: "Founded", value: "2011", source: "https://rival.example/about", date: "2026-11-01" }] } })).data.item; assert.ok(comp.id);
  const an = await c.post(`/api/competitors/${comp.id}/analyze`, {}); assert.equal(an.status, 200);
  const cur = (await c.get("/api/competitors")).data.items.find((x: any) => x.id === comp.id); assert.equal(cur.verified.facts[0].value, "2011"); assert.ok(cur.ai_analysis, "AI analysis stored in a separate field from verified data");
});
test("CRM: only agency workspaces can use clients/projects/docs (402 elsewhere)", async () => {
  const { c } = await newUser(); assert.equal((await c.get("/api/clients")).status, 402);
  const m = await asDemo(D("demo.agency")); const cl = (await m.post("/api/clients", { name: "Test Client " + uniq(), contact_email: "tc@example.com" })).data.item; assert.ok(cl.id);
  const pr = await m.post("/api/projects", { client_id: cl.id, name: "Website refresh", service: "website-development" }); assert.equal(pr.status, 200);
  assert.equal((await m.post("/api/docs", { client_id: cl.id, kind: "quote", title: "Q1 quote", amount_cents: 99900 })).status, 200);
  assert.equal((await m.post("/api/projects", { client_id: "cli_missing", name: "x" })).status >= 400, true);
  const emp = await asDemo(D("demo.employee")); assert.equal((await emp.get("/api/clients")).status, 200);
});
test("support tickets: user creates, admin sees", async () => {
  const { c } = await newUser(); const t = await c.post("/api/tickets", { subject: "Help " + uniq(), message: "Something broke" }); assert.equal(t.status, 200, JSON.stringify(t.data));
  const s = await asDemo(D("admin")); assert.ok((await s.get("/api/admin/tickets")).data.items.some((x: any) => x.subject.startsWith("Help ")));
});
