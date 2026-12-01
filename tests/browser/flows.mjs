// Real-browser end-to-end flows (headless system Chrome). Usage: BASE=http://localhost:3200 node tests/browser/flows.mjs
import puppeteer from "puppeteer-core";
const BASE = process.env.BASE || "http://localhost:3199"; const CHROME = process.env.CHROME_PATH || "/usr/bin/google-chrome";
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
const out = []; const rec = (n, ok, d = "") => { out.push(ok); console.log(ok ? "PASS" : "FAIL", n, d); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clickText = async (page, sel, text) => { for (const b of await page.$$(sel)) { const t = await b.evaluate((e) => e.textContent.trim()); if (t.includes(text)) { await b.click(); return true; } } return false; };
const newPage = async (vp = { width: 1360, height: 900 }) => { const p = await (await browser.createBrowserContext()).newPage(); await p.setViewport(vp); return p; };
const bodyText = (p) => p.evaluate(() => document.body.innerText);

// 1. Public quote request via the real form
{ const p = await newPage(); await p.goto(BASE + "/request-quote", { waitUntil: "networkidle2" });
  await p.type('input[autocomplete="name"]', "Browser Tester"); await p.type('input[type="email"]', "browser@example.com");
  const cb = await p.$('input[type="checkbox"]'); await cb.click();
  await p.click("form button.btn-primary"); await sleep(1500); const t = await bodyText(p);
  rec("quote form submits and confirms", /thank|received|we.ll be in touch|submitted/i.test(t), t.slice(0, 80).replace(/\n/g, " ")); }
// 2. Register through the UI, land in studio, create brand, run AI command
{ const p = await newPage(); await p.goto(BASE + "/register", { waitUntil: "networkidle2" });
  const email = `ui_${Date.now()}@example.com`; const inputs = await p.$$("form input");
  const vals = { text: "UI Tester", email, password: "Browser-Passw0rd-1" };
  for (const i of inputs) { const type = await i.evaluate((e) => e.type); if (vals[type]) { await i.type(vals[type]); } }
  await p.click("form button.btn-primary"); await p.waitForNavigation({ waitUntil: "networkidle2", timeout: 30000 }).catch(() => {}); await sleep(1500);
  rec("registration lands in /studio", p.url().includes("/studio"), p.url());
  await p.goto(BASE + "/studio/brand", { waitUntil: "networkidle2" }); await sleep(800);
  await clickText(p, "button", "New brand") || await clickText(p, "button", "Add brand") || await clickText(p, "button", "Create");
  await sleep(500); const nm = await p.$('input[maxlength="100"], input[name="name"]'); if (nm) { await nm.type("UI Cafe"); await clickText(p, "button", "Save"); await sleep(1200); }
  await p.goto(BASE + "/studio/command", { waitUntil: "networkidle2" }); await p.type("textarea", "Create a complete 30-day marketing campaign for a restaurant");
  await p.click("form button.btn-primary"); await p.waitForFunction(() => /simulated/i.test(document.body.innerText) && /30/.test(document.body.innerText), { timeout: 30000 }).catch(() => {}); await sleep(800);
  const t = await bodyText(p); rec("AI command centre renders simulated campaign output", /SIMULATED/i.test(t) && /approval/i.test(t), t.slice(0, 60).replace(/\n/g, " "));
  await p.goto(BASE + "/studio/approvals", { waitUntil: "networkidle2" }); await sleep(800);
  const approve = await clickText(p, "button", "Approve"); await sleep(1200); const t2 = await bodyText(p);
  rec("approvals page: approve a pending request", approve && /approved/i.test(t2));
  await p.goto(BASE + "/studio/calendar", { waitUntil: "networkidle2" }); await sleep(1000); const cells = await p.$$('[draggable="true"]'); rec("calendar shows draggable post chips", cells.length > 0, `${cells.length} chips`);
  await p.goto(BASE + "/studio/billing", { waitUntil: "networkidle2" }); await sleep(1000); const bt = await bodyText(p); rec("billing page labels simulated mode", /SIMULATED/i.test(bt));
}
// 3. Theme toggle persists, mobile menu
{ const p = await newPage({ width: 390, height: 844, isMobile: true, hasTouch: true }); await p.goto(BASE + "/", { waitUntil: "networkidle2" });
  const before = await p.evaluate(() => document.documentElement.getAttribute("data-theme")); await clickText(p, "button", before === "light" ? "Dark" : "Light"); await sleep(300);
  const after = await p.evaluate(() => document.documentElement.getAttribute("data-theme")); rec("theme toggle switches theme", before !== after, `${before} -> ${after}`);
  await p.reload({ waitUntil: "networkidle2" }); rec("theme persists across reload", (await p.evaluate(() => document.documentElement.getAttribute("data-theme"))) === after); }
// 4. Demo login button, then logout
{ const p = await newPage(); await p.goto(BASE + "/studio-login", { waitUntil: "networkidle2" }); await clickText(p, "button", "Business owner"); await p.waitForNavigation({ waitUntil: "networkidle2", timeout: 30000 }).catch(() => {}); rec("demo login → studio dashboard", p.url().endsWith("/studio"), p.url());
  await p.goto(BASE + "/studio-login", { waitUntil: "networkidle2" }); }
// 5. Unauthenticated studio access redirects to login
{ const p = await newPage(); await p.goto(BASE + "/studio", { waitUntil: "networkidle2" }); await sleep(800); rec("/studio without login → login page", /login/.test(p.url()), p.url());
  await p.goto(BASE + "/admin", { waitUntil: "networkidle2" }); await sleep(800); rec("/admin without login → login page", /login/.test(p.url()), p.url()); }
await browser.close(); const fails = out.filter((x) => !x).length; console.log(`\nflows: ${out.length}, failed: ${fails}`); process.exit(fails ? 1 : 0);
