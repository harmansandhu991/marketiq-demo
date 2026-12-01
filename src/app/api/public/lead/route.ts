import { route, z, HttpError } from "@/lib/http";
import { db } from "@/lib/db";
import { uid, now } from "@/lib/util";
import { sendMail } from "@/lib/mail";
import { seclog } from "@/lib/log";
import { SERVICES } from "@/lib/plans";
import { agencyOrgId, SLOT_HOURS } from "@/lib/agency";

const slugs = SERVICES.map((s) => s.slug);
export const POST = route({ auth: "none", rate: { key: "lead", limit: 8, windowMs: 3600_000 }, body: z.object({
  kind: z.enum(["contact", "quote", "consultation"]), name: z.string().trim().min(1).max(100), email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional(), company: z.string().trim().max(120).optional(),
  services: z.array(z.enum(slugs as [string, ...string[]])).max(10).optional(), budget: z.string().trim().max(60).optional(),
  message: z.string().trim().max(4000).optional(), consultAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/).optional(), timezone: z.string().max(60).optional(),
  website: z.string().max(200).optional(), // honeypot: real users leave this blank
}) }, (c) => {
  if (c.body.website) { seclog("honeypot", "info", { ip: c.ip }); return { ok: true, id: "ok" }; }
  if (c.body.kind === "quote" && !(c.body.services?.length)) throw new HttpError(400, "Please select at least one service.");
  if (c.body.kind === "contact" && !c.body.message) throw new HttpError(400, "Please add a message.");
  if (c.body.kind === "consultation") {
    const at = c.body.consultAt; if (!at) throw new HttpError(400, "Please choose a consultation time.");
    const d = new Date(at + ":00Z"); const hh = at.slice(11, 16); const dow = d.getUTCDay();
    if (d.getTime() < Date.now() - 86400_000 || d.getTime() > Date.now() + 120 * 86400_000) throw new HttpError(400, "Choose a time within the next 120 days.");
    if (dow === 0 || dow === 6 || !SLOT_HOURS.includes(hh)) throw new HttpError(400, "Consultations are available Monday–Friday, 9:00–16:30 (agency local time, 30-minute slots).");
  }
  const org = agencyOrgId(); if (!org) throw new HttpError(503, "The agency inbox is not set up yet. Run the setup script.");
  if (c.body.kind === "consultation" && db.get("SELECT 1 x FROM leads WHERE org_id=? AND consult_at=? AND status <> 'lost'", org, c.body.consultAt!)) throw new HttpError(409, "That time was just taken. Please pick another slot.", "slot_taken");
  const id = uid("led");
  db.insert("leads", { id, org_id: org, kind: c.body.kind, name: c.body.name, email: c.body.email.toLowerCase(), phone: c.body.phone ?? null, company: c.body.company ?? null, services: c.body.services ?? [], budget: c.body.budget ?? null, message: c.body.message ?? null, consult_at: c.body.consultAt ?? null, timezone: c.body.timezone ?? null, status: "new", source: "website", ip: c.ip, created_at: now() });
  for (const m of db.all<{ user_id: string }>("SELECT user_id FROM memberships WHERE org_id = ? AND role IN ('agency_manager')", org)) db.insert("notifications", { id: uid("ntf"), user_id: m.user_id, org_id: org, title: `New ${c.body.kind} request from ${c.body.name}`, body: c.body.message?.slice(0, 120) ?? null, link: "/studio/leads", created_at: now() });
  sendMail(c.body.email, "We received your request — MarketIQ AI", `Hi ${c.body.name},\n\nThanks for reaching out. We've received your ${c.body.kind} request and will reply by email.\n\n(Dev mail log — not actually delivered.)`);
  return { ok: true, id };
});
