import { test } from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword, passwordProblem } from "../../src/lib/password";
import { can, ROLE_PERMS } from "../../src/lib/rbac";
import { verifyStripeSignature, signStripePayload } from "../../src/lib/billing/stripe";
import { toCsv, parseCsv, csvCell, toExcelXml, toPdf } from "../../src/lib/exporters";
import { sniff } from "../../src/lib/uploads";
import { simulatedProvider, SIM_KINDS, svgArt } from "../../src/lib/ai/simulated";
import { rateLimit, resetRateLimits } from "../../src/lib/ratelimit";
import { PLANS, priceFor } from "../../src/lib/plans";
import { money } from "../../src/lib/util";

test("password: hash/verify, wrong password, policy", async () => {
  const h = await hashPassword("Correct-Horse-9"); assert.ok(h.startsWith("scrypt$"));
  assert.equal(await verifyPassword("Correct-Horse-9", h), true);
  assert.equal(await verifyPassword("wrong", h), false);
  assert.equal(await verifyPassword("x", null), false);
  assert.notEqual(h, await hashPassword("Correct-Horse-9"), "salted");
  assert.ok(passwordProblem("short1A")); assert.ok(passwordProblem("alllowercase123")); assert.equal(passwordProblem("GoodPassw0rd!"), null);
});
test("rbac: clients cannot use studio or manage billing; super admin bypasses", () => {
  assert.equal(can("client", "studio.use"), false); assert.equal(can("client", "billing.manage"), false); assert.equal(can("client", "portal.view"), true);
  assert.equal(can("creator", "billing.manage"), false); assert.equal(can("creator", "studio.use"), true);
  assert.equal(can("agency_employee", "team.manage"), false); assert.equal(can("business_owner", "billing.manage"), true);
  assert.equal(can(null, "studio.use"), false); assert.equal(can(null, "studio.use", true), true);
  assert.ok(Object.keys(ROLE_PERMS).length >= 7);
});
test("stripe webhook signature: valid, tampered, expired, wrong secret, missing", () => {
  const body = JSON.stringify({ id: "evt_1", type: "x" }); const sec = "whsec_test_unit";
  const hdr = signStripePayload(body, sec);
  assert.equal(verifyStripeSignature(body, hdr, sec), true);
  assert.equal(verifyStripeSignature(body + " ", hdr, sec), false);
  assert.equal(verifyStripeSignature(body, hdr, "whsec_other"), false);
  assert.equal(verifyStripeSignature(body, null, sec), false);
  assert.equal(verifyStripeSignature(body, hdr, ""), false);
  const old = signStripePayload(body, sec, Math.floor(Date.now() / 1000) - 3600); assert.equal(verifyStripeSignature(body, old, sec), false);
});
test("exporters: CSV quoting, injection guard, round-trip; xls; pdf header", () => {
  assert.ok(csvCell('=SUM(1)').startsWith("'=")); assert.ok(csvCell('=HYPERLINK("x")').includes("'=HYPERLINK")); assert.equal(csvCell("+1"), "'+1"); assert.equal(csvCell('a,"b"'), '"a,""b"""');
  const csv = toCsv(["a", "b"], [["1", "x,y"], ["2", 'q"z']]); const back = parseCsv(csv); assert.deepEqual(back, [["a", "b"], ["1", "x,y"], ["2", 'q"z']]);
  const x = toExcelXml("S", ["h"], [["<b>&"]]); assert.ok(x.includes("&lt;b&gt;&amp;")); assert.ok(x.includes("Workbook"));
  const pdf = toPdf("Title", ["line one", "line (two)"]); assert.equal(pdf.subarray(0, 5).toString(), "%PDF-"); assert.ok(pdf.toString("latin1").includes("%%EOF"));
});
test("upload sniffing by magic bytes (never by extension)", () => {
  assert.equal(sniff(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]))?.mime, "image/png");
  assert.equal(sniff(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]))?.mime, "image/jpeg");
  assert.equal(sniff(Buffer.from("%PDF-1.4 ..."))?.mime, "application/pdf");
  assert.equal(sniff(Buffer.from("<?php echo 1; ?>")), null); assert.equal(sniff(Buffer.from("<script>alert(1)</script>")), null); assert.equal(sniff(Buffer.from("MZ\x90\x00")), null);
});
test("simulated AI: every kind returns labelled, deterministic output", async () => {
  const brand = { name: "Test Cafe", industry: "restaurant", description: "d", audience: "locals", voice: "warm" };
  assert.ok(SIM_KINDS.length >= 25);
  for (const kind of SIM_KINDS) { const r = await simulatedProvider.generate({ kind, prompt: "grow weekend sales", brand }); assert.equal(r.output.simulated, true, kind); assert.ok(Object.keys(r.output).length > 2, kind); }
  const a = await simulatedProvider.generate({ kind: "captions", prompt: "p", brand }); const b = await simulatedProvider.generate({ kind: "captions", prompt: "p", brand });
  assert.deepEqual(a.output, b.output);
  await assert.rejects(() => simulatedProvider.generate({ kind: "nope", prompt: "p", brand }));
  const svg = svgArt(brand, "<script>x</script>"); assert.ok(svg.startsWith("<svg") && !svg.includes("<script>"), "prompt is escaped in SVG");
});
test("rate limiter: blocks after limit, then returns retry-after", () => {
  resetRateLimits(); process.env.RATE_LIMIT_DISABLED = "false";
  for (let i = 0; i < 3; i++) assert.equal(rateLimit("k", 3, 60000), 0);
  assert.ok(rateLimit("k", 3, 60000) > 0); assert.equal(rateLimit("other", 3, 60000), 0);
});
test("plans: CAD pricing matches the brief; annual = 10x", () => {
  assert.deepEqual([PLANS.starter, PLANS.professional, PLANS.business, PLANS.agency].map((p) => p.monthlyCents / 100), [29, 79, 149, 299]);
  assert.equal(priceFor("professional", "year"), 79000); assert.ok(money(2900).includes("29"));
});
