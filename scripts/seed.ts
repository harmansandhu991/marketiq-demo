import fs from "node:fs";
for (const f of [".env.local", ".env"]) if (fs.existsSync(f)) { try { process.loadEnvFile(f); } catch {} }
import { db, getDb } from "../src/lib/db";
import { env } from "../src/lib/env";
import { uid, now, addDays, rng, pick } from "../src/lib/util";
import { hashPassword } from "../src/lib/password";
import { startSubscription, applyPlan } from "../src/lib/billing/service";
import { setSetting, getSetting } from "../src/lib/settings";
import { simulatedProvider, svgArt, paletteFor } from "../src/lib/ai/simulated";
import type { Role } from "../src/lib/rbac";
import type { PlanId } from "../src/lib/plans";

async function main() {
  getDb();
  const pw = env.demoPassword;
  // ---- agency org (always) ----
  let agency = db.get<{ id: string }>("SELECT id FROM orgs WHERE kind='agency' LIMIT 1");
  if (!agency) { agency = { id: uid("org") }; db.insert("orgs", { id: agency.id, name: "MarketIQ Agency", kind: "agency", is_demo: 0, created_at: now() }); startSubscription(agency.id, "agency", "month", "simulated", "active"); }
  if (getSetting<boolean | null>("demo_mode", null) === null) setSetting("demo_mode", env.seedDemo);
  // ---- super admin from env (production-style) ----
  const adminEmail = env.initialSuperAdminEmail.toLowerCase();
  if (adminEmail && env.initialSuperAdminPassword && !db.get("SELECT 1 x FROM users WHERE email=?", adminEmail)) {
    const id = uid("usr"); db.insert("users", { id, email: adminEmail, name: "Super Admin", password_hash: await hashPassword(env.initialSuperAdminPassword), platform_role: "super_admin", email_verified_at: now(), theme: "dark", created_at: now() });
    db.insert("memberships", { id: uid("mem"), org_id: agency.id, user_id: id, role: "agency_manager", created_at: now() }); console.log(`Created super admin ${adminEmail}`);
  }
  if (!db.get("SELECT 1 x FROM coupons WHERE code='WELCOME10'")) { db.insert("coupons", { code: "WELCOME10", percent_off: 10, active: 1, redeemed: 0, created_at: now() }); db.insert("coupons", { code: "TESTHALF", percent_off: 50, active: 1, max_redemptions: 100, redeemed: 0, created_at: now() }); }
  if (!env.seedDemo) { console.log("SEED_DEMO=false: demo data skipped."); return; }
  if (db.get("SELECT 1 x FROM users WHERE email='demo.owner@demo.marketiq.local'")) { console.log("Demo data already present (delete data/marketiq.db to reseed)."); return; }

  const hash = await hashPassword(pw);
  const mkUser = (email: string, name: string, platform: string | null = null) => { const id = uid("usr"); db.insert("users", { id, email, name, password_hash: hash, platform_role: platform, email_verified_at: now(), is_demo: 1, theme: "dark", created_at: now() }); return id; };
  const member = (org: string, user: string, role: Role, clientId: string | null = null) => db.insert("memberships", { id: uid("mem"), org_id: org, user_id: user, role, client_id: clientId, created_at: now() });

  const admin = mkUser("admin@demo.marketiq.local", "Demo Super Admin (DEMO)", "super_admin"); member(agency.id, admin, "agency_manager");
  const mgr = mkUser("demo.agency@demo.marketiq.local", "Demo Agency Manager (DEMO)"); member(agency.id, mgr, "agency_manager");
  const emp = mkUser("demo.employee@demo.marketiq.local", "Demo Agency Employee (DEMO)"); member(agency.id, emp, "agency_employee");

  // ---- demo subscriber workspace ----
  const owner = mkUser("demo.owner@demo.marketiq.local", "Demo Business Owner (DEMO)");
  const ws = uid("org"); db.insert("orgs", { id: ws, name: "Demo Workspace (DEMO DATA)", kind: "workspace", is_demo: 1, created_at: now() });
  member(ws, owner, "business_owner"); startSubscription(ws, "starter", "month", "simulated", "trialing"); applyPlan(ws, "professional", "month", null, "simulated", owner);
  const creator = mkUser("demo.creator@demo.marketiq.local", "Demo Creator (DEMO)"); member(ws, creator, "creator");

  const brandDefs = [
    { name: "Maple & Fig Bistro (DEMO)", industry: "restaurant", description: "A fictional neighbourhood bistro serving seasonal comfort food. Demo brand — not a real business.", audience: "local food lovers, families, date-night couples", voice: "Warm, friendly, a little witty" },
    { name: "Northwind Fitness (DEMO)", industry: "fitness", description: "A fictional boutique fitness studio. Demo brand — not a real business.", audience: "busy professionals and beginners", voice: "Encouraging, energetic, honest" },
  ];
  const brands = brandDefs.map((b) => { const id = uid("bra"); db.insert("brands", { id, org_id: ws, ...b, colors: paletteFor(b.name).map((c) => c.hex), is_demo: 1, created_at: now() }); return { id, ...b }; });
  const r = rng("seed");
  for (const [i, p] of [["Seasonal Tasting Menu", 6800], ["Weekday Lunch Combo", 1900], ["Gift Card", 5000]].entries()) db.insert("products", { id: uid("pro"), org_id: ws, brand_id: brands[0].id, name: `${p[0]} (demo)`, description: "Demo product", price_cents: p[1], category: ["Menu", "Menu", "Gift"][i], is_demo: 1, created_at: now() });
  for (const h of ["@demo_foodie_one", "@demo_fit_creator", "@demo_local_lens", "@demo_chef_clips"]) db.insert("influencers", { id: uid("inf"), org_id: ws, handle: h, platform: pick(r, ["instagram", "tiktok", "youtube"]), niche: pick(r, ["food", "fitness", "local lifestyle"]), followers: Math.round(5000 + r() * 90000), engagement_pct: +(1 + r() * 6).toFixed(1), status: pick(r, ["prospect", "contacted", "negotiating"]), notes: "FICTIONAL demo creator — figures are made up.", is_demo: 1, created_at: now() });
  db.insert("competitors", { id: uid("cmp"), org_id: ws, brand_id: brands[0].id, name: "Example Competitor Bistro (DEMO)", website: "https://example.com", verified: { facts: [{ label: "Website exists", value: "yes (example.com placeholder)", source: "demo placeholder", date: now().slice(0, 10) }] }, is_demo: 1, created_at: now() });

  // content calendar: posts around today
  const today = new Date(); const start = addDays(today, -10); const statuses = ["published", "published", "approved", "scheduled", "pending_approval", "draft", "draft", "rejected"];
  const plan = (await simulatedProvider.generate({ kind: "campaign_plan", prompt: "Create a 30-day marketing campaign for a restaurant", brand: { name: brands[0].name, industry: "restaurant", description: brandDefs[0].description }, params: { days: 30, startDate: start.toISOString().slice(0, 10) } })).output as { posts: { date: string; platform: string; title: string; caption: string; hashtags: string[] }[] };
  const cid = uid("cmp"); db.insert("campaigns", { id: cid, org_id: ws, brand_id: brands[0].id, name: "30-day restaurant campaign (DEMO)", goal: "Grow reservations", budget_cents: 300000, status: "active", start_date: plan.posts[0].date, end_date: plan.posts[29].date, is_demo: 1, created_at: now() });
  plan.posts.forEach((p, i) => { const past = new Date(p.date) < today; db.insert("posts", { id: uid("pst"), org_id: ws, brand_id: brands[0].id, campaign_id: cid, title: p.title, caption: p.caption, hashtags: p.hashtags.join(" "), platform: p.platform, scheduled_at: `${p.date}T09:00:00.000Z`, status: past ? (i % 5 === 0 ? "approved" : "draft") : statuses[i % statuses.length] === "published" ? "approved" : statuses[i % statuses.length], ai_generated: 1, is_demo: 1, created_at: now() }); });
  for (const t of ["Review this week's posts", "Photograph the new seasonal dish", "Reply to reviews", "Update Google Business hours"]) db.insert("tasks", { id: uid("tsk"), org_id: ws, brand_id: brands[0].id, title: t, status: pick(r, ["todo", "todo", "doing"]), due_date: addDays(today, Math.floor(r() * 7)).toISOString().slice(0, 10), source: "manual", created_at: now() });
  db.insert("approvals", { id: uid("apr"), org_id: ws, action: "spend_money", ref_type: "ad", ref_id: cid, summary: "Authorise $500 test ad budget (DEMO — nothing can be spent in this build)", amount_cents: 50000, status: "pending", requested_by: owner, created_at: now() });
  // generations
  for (const [kind, mod] of [["strategy", "director"], ["identity", "brand"], ["swot", "director"]] as const) { const g = await simulatedProvider.generate({ kind, prompt: "demo", brand: { name: brands[0].name, industry: "restaurant", description: brandDefs[0].description } }); db.insert("generations", { id: uid("gen"), org_id: ws, brand_id: brands[0].id, user_id: owner, module: mod, kind, agent: null, prompt: "(demo seed)", output: g.output, provider: "simulated", simulated: 1, credits: 0, created_at: addDays(today, -2).toISOString() }); }
  for (const label of ["Hero dish photo", "Storefront at dusk", "Team portrait"]) { const svg = svgArt({ name: brands[0].name, industry: "restaurant" }, label); db.insert("assets", { id: uid("ast"), org_id: ws, brand_id: brands[0].id, kind: "generated_image", name: `${label} (demo).svg`, mime: "image/svg+xml", size: svg.length, inline_svg: svg, simulated: 1, created_by: owner, created_at: now() }); }
  // metrics 60 days
  for (let d = 59; d >= 0; d--) for (const ch of ["instagram", "facebook", "tiktok"]) { const day = addDays(today, -d).toISOString().slice(0, 10); const base = 800 + (60 - d) * 14 + r() * 400 * (ch === "tiktok" ? 2 : 1); db.insert("metrics", { id: uid("met"), org_id: ws, brand_id: brands[0].id, day, channel: ch, reach: Math.round(base), engagement: Math.round(base * (0.04 + r() * 0.05)), clicks: Math.round(base * (0.012 + r() * 0.01)), conversions: Math.round(base * 0.002 * (1 + r())), spend_cents: Math.round(r() * 1500), revenue_cents: Math.round(base * (0.8 + r())), source: "demo", is_demo: 1, created_at: now() }); }
  db.insert("notifications", { id: uid("ntf"), user_id: owner, org_id: ws, title: "Demo data loaded", body: "Everything in this workspace is DEMO sample data.", link: "/studio", created_at: now() });

  // ---- agency CRM demo ----
  const clientDefs = [["Demo Client Co (DEMO)", "active", 99900], ["Sample Dental Group (DEMO)", "active", 199900], ["Placeholder Pet Supply (DEMO)", "prospect", 0]] as const;
  const clients = clientDefs.map(([name, status, v]) => { const id = uid("cli"); db.insert("clients", { id, org_id: agency!.id, name, contact_name: "Demo Contact", contact_email: `contact@${id}.example.invalid`, industry: "demo", status, monthly_value_cents: v, notes: "DEMO client — fictional.", is_demo: 1, created_at: now() }); return id; });
  const cu = mkUser("demo.client@demo.marketiq.local", "Demo Client User (DEMO)"); member(agency.id, cu, "client", clients[0]);
  for (const [i, c] of clients.slice(0, 2).entries()) { db.insert("projects", { id: uid("prj"), org_id: agency.id, client_id: c, name: ["Social media management", "Website refresh"][i] + " (demo)", service: ["social-media-management", "website-development"][i], status: ["in_progress", "review"][i], due_date: addDays(today, 20).toISOString().slice(0, 10), created_at: now() }); }
  db.insert("client_docs", { id: uid("doc"), org_id: agency.id, client_id: clients[0], kind: "proposal", number: "PR-DEMO-0001", title: "Growth plan proposal (DEMO)", amount_cents: 99900, currency: "CAD", status: "sent", body: { items: [{ description: "Growth plan — month 1 (demo)", amountCents: 99900 }] }, created_at: now() });
  db.insert("client_docs", { id: uid("doc"), org_id: agency.id, client_id: clients[0], kind: "invoice", number: "IN-DEMO-0001", title: "Invoice (DEMO — not real)", amount_cents: 99900, currency: "CAD", status: "sent", created_at: now() });
  const cpost = uid("pst"); db.insert("posts", { id: cpost, org_id: agency.id, title: "Spring promo announcement (demo)", caption: "DEMO caption awaiting client approval.", hashtags: "#demo", platform: "instagram", scheduled_at: addDays(today, 3).toISOString(), status: "pending_approval", is_demo: 1, created_at: now() });
  db.insert("approvals", { id: uid("apr"), org_id: agency.id, client_id: clients[0], action: "publish", ref_type: "post", ref_id: cpost, summary: 'Approve post "Spring promo announcement (demo)" for instagram', status: "pending", requested_by: mgr, created_at: now() });
  for (const [n, k, b] of [["Alex Demo", "quote", "$1,000–$2,000"], ["Sam Sample", "consultation", "$2,000+"], ["Pat Placeholder", "contact", ""]] as const) db.insert("leads", { id: uid("led"), org_id: agency.id, kind: k, name: `${n} (DEMO)`, email: `${n.split(" ")[0].toLowerCase()}@example.invalid`, company: "Demo Company", services: ["seo", "social-media-management"], budget: b, message: "DEMO lead for testing the pipeline.", status: pick(r, ["new", "contacted", "qualified"]), source: "demo", is_demo: 1, created_at: now() });
  for (const [cat, desc, amt] of [["Software", "Hosting (demo)", 4500], ["Marketing", "Ads test budget (demo)", 12000], ["Contractors", "Designer (demo)", 30000]] as const) db.insert("expenses", { id: uid("exp"), category: cat, description: desc, amount_cents: amt, incurred_on: addDays(today, -Math.floor(r() * 40)).toISOString().slice(0, 10), is_demo: 1, created_at: now() });
  db.insert("announcements", { id: uid("ann"), title: "Welcome to MarketIQ v0.1 (demo build)", body: "AI output is simulated, billing is simulated, and email goes to a dev log. See Feature Status docs.", active: 1, created_at: now() });
  db.insert("tickets", { id: uid("tkt"), org_id: ws, user_id: owner, subject: "Demo ticket: how do I export my calendar?", status: "open", priority: "normal", created_at: now() });
  console.log("Demo data seeded. All demo accounts share the demo password (see README / DEMO_PASSWORD).");
  console.log("  admin@demo.marketiq.local (Super Admin) | demo.owner@… | demo.agency@… | demo.employee@… | demo.client@… | demo.creator@…  (@demo.marketiq.local)");
}
main().catch((e) => { console.error(e); process.exit(1); });
