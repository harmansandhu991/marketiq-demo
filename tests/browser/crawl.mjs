// Browser smoke crawl using system Chrome via puppeteer-core. Usage: BASE=http://localhost:3199 node tests/browser/crawl.mjs [shots]
import puppeteer from "puppeteer-core";
import fs from "node:fs";
const BASE = process.env.BASE || "http://localhost:3199";
const CHROME = process.env.CHROME_PATH || "/usr/bin/google-chrome";
const SHOTS = process.argv.includes("shots"); const OUT = "documentation/screenshots";
const PW = process.env.DEMO_PASSWORD || "Demo!2345-demo";
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
const results = []; let fails = 0;
async function visit(page, path, name, wait = 1200, allow = []) {
  const errs = []; const onErr = (e) => errs.push("pageerror: " + e.message); const onCon = (m) => { if (m.type() === "error") { const t = m.text(); if (allow.some((a) => t.includes(`status of ${a}`))) return; errs.push("console: " + t); } }; const onResp = (r) => { if (r.status() >= 500) errs.push(`HTTP ${r.status()} ${r.url()}`); };
  page.on("pageerror", onErr); page.on("console", onCon); page.on("response", onResp);
  let status = 0; try { const r = await page.goto(BASE + path, { waitUntil: "networkidle2", timeout: 60000 }); status = r?.status() ?? 0; await new Promise((r) => setTimeout(r, wait)); } catch (e) { errs.push("nav: " + e.message); }
  const text = await page.evaluate(() => document.body.innerText.slice(0, 200).replace(/\s+/g, " ")).catch(() => "");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 4).catch(() => false);
  page.off("pageerror", onErr); page.off("console", onCon); page.off("response", onResp);
  const bad = status >= 400 || errs.length > 0; if (bad) fails++;
  if (SHOTS && name) await page.screenshot({ path: `${OUT}/${name}.png` }).catch(() => {});
  results.push({ path, status, errs: errs.slice(0, 3), overflow, ok: !bad, text: text.slice(0, 60) });
}
async function login(persona, vp) {
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage(); await page.setViewport(vp ?? { width: 1360, height: 860 });
  await page.goto(BASE + "/studio-login", { waitUntil: "networkidle2" });
  const label = { subscriber: "Business owner", agency: "Agency manager", creator: "Creator", client: "Client portal" }[persona];
  const btns = await page.$$("button"); for (const b of btns) { const t = await b.evaluate((e) => e.textContent); if (t.trim() === label) { await b.click(); break; } }
  await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 30000 }).catch(() => {});
  return page;
}
// public
const pub = await (await browser.createBrowserContext()).newPage(); await pub.setViewport({ width: 1360, height: 860 });
for (const [p, n] of [["/", "home"], ["/about"], ["/services"], ["/services/seo"], ["/portfolio", "portfolio"], ["/case-studies"], ["/pricing", "pricing"], ["/contact"], ["/request-quote"], ["/book-consultation", "book"], ["/faq"], ["/privacy"], ["/terms"], ["/software", "software"], ["/studio-login", "login"], ["/client-login"], ["/register"], ["/forgot-password"]]) await visit(pub, p, n);
// mobile public
const mob = await (await browser.createBrowserContext()).newPage(); await mob.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await visit(mob, "/", "home-mobile"); await visit(mob, "/pricing", null);
// studio as owner
const owner = await login("subscriber");
const studio = ["/studio", "/studio/command", "/studio/agents", "/studio/approvals", "/studio/tasks", "/studio/director", "/studio/business", "/studio/brand", "/studio/products", "/studio/photo", "/studio/video", "/studio/influencers", "/studio/social", "/studio/ads", "/studio/seo", "/studio/calendar", "/studio/competitors", "/studio/analytics", "/studio/assets", "/studio/billing", "/studio/team", "/studio/notifications", "/studio/support", "/studio/settings"];
for (const p of studio) await visit(owner, p, p === "/studio" ? "dashboard" : p === "/studio/calendar" ? "calendar" : p === "/studio/command" ? "command" : p === "/studio/analytics" ? "analytics" : p === "/studio/brand" ? "brand" : p === "/studio/billing" ? "billing" : p === "/studio/agents" ? "agents" : null);
await visit(owner, "/studio/clients", null, 1500, [402]); // expect plan message, not a crash
// owner light theme + mobile dashboard
await owner.evaluate(() => { document.documentElement.setAttribute("data-theme", "light"); }); if (SHOTS) await owner.screenshot({ path: `${OUT}/dashboard-light.png` });
await owner.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true }); await visit(owner, "/studio", "dashboard-mobile"); await visit(owner, "/studio/calendar", null);
// agency manager
const ag = await login("agency");
for (const p of ["/studio", "/studio/clients", "/studio/leads", "/studio/team", "/studio/approvals"]) await visit(ag, p, p === "/studio/clients" ? "clients" : p === "/studio/leads" ? "leads" : null);
// client portal
const cl = await login("client"); await visit(cl, "/portal", "portal"); await visit(cl, "/studio", null, 1500, [402, 403]);
// admin: login via API form
const adm = await (await browser.createBrowserContext()).newPage(); await adm.setViewport({ width: 1360, height: 860 });
await adm.goto(BASE + "/studio-login", { waitUntil: "networkidle2" });
await adm.type('input[type="email"]', "admin@demo.marketiq.local"); await adm.type('input[type="password"]', PW); await adm.click('form[aria-label="login"] button.btn-primary'); await adm.waitForNavigation({ waitUntil: "networkidle2", timeout: 30000 }).catch(() => {});
for (const p of ["/admin", "/admin/users", "/admin/subscribers", "/admin/finance", "/admin/ai-usage", "/admin/tickets", "/admin/settings", "/admin/coupons", "/admin/announcements", "/admin/logs", "/admin/mail", "/admin/health"]) await visit(adm, p, p === "/admin" ? "admin" : p === "/admin/settings" ? "admin-settings" : null);
await browser.close();
const bad = results.filter((r) => !r.ok); const ov = results.filter((r) => r.overflow);
fs.writeFileSync("/tmp/crawl.json", JSON.stringify(results, null, 1));
console.log(`pages: ${results.length}, failed: ${bad.length}, horizontal-overflow: ${ov.length}`);
for (const r of bad) console.log("FAIL", r.path, r.status, r.errs.join(" | "));
for (const r of ov) console.log("OVERFLOW", r.path);
process.exit(bad.length ? 1 : 0);
