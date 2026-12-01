import { db } from "./db";
import { addDays } from "./util";
export interface Day { day: string; reach: number; engagement: number; clicks: number; conversions: number; spend_cents: number; revenue_cents: number }
export function summarize(orgId: string, days: number, brandId?: string | null) {
  days = Math.min(365, Math.max(1, Math.round(days)));
  const since = addDays(new Date(), -days + 1).toISOString().slice(0, 10);
  const w = ["org_id = ?", "day >= ?"]; const p: string[] = [orgId, since]; if (brandId) { w.push("brand_id = ?"); p.push(brandId); }
  const rows = db.all<Day>(`SELECT day, SUM(reach) reach, SUM(engagement) engagement, SUM(clicks) clicks, SUM(conversions) conversions, SUM(spend_cents) spend_cents, SUM(revenue_cents) revenue_cents FROM metrics WHERE ${w.join(" AND ")} GROUP BY day ORDER BY day`, ...p);
  const byChannel = db.all<{ channel: string; reach: number; engagement: number; conversions: number; spend_cents: number; revenue_cents: number }>(`SELECT channel, SUM(reach) reach, SUM(engagement) engagement, SUM(conversions) conversions, SUM(spend_cents) spend_cents, SUM(revenue_cents) revenue_cents FROM metrics WHERE ${w.join(" AND ")} GROUP BY channel ORDER BY reach DESC`, ...p);
  const totals = rows.reduce((a, r) => ({ reach: a.reach + r.reach, engagement: a.engagement + r.engagement, clicks: a.clicks + r.clicks, conversions: a.conversions + r.conversions, spend_cents: a.spend_cents + r.spend_cents, revenue_cents: a.revenue_cents + r.revenue_cents }), { reach: 0, engagement: 0, clicks: 0, conversions: 0, spend_cents: 0, revenue_cents: 0 });
  const hasDemoData = (db.get<{ n: number }>("SELECT COUNT(*) n FROM metrics WHERE org_id = ? AND is_demo = 1", orgId)?.n ?? 0) > 0;
  const content = db.all<{ status: string; n: number }>("SELECT status, COUNT(*) n FROM posts WHERE org_id = ? GROUP BY status", orgId);
  const usage = db.get<{ credits: number; n: number }>("SELECT COALESCE(SUM(credits),0) credits, COUNT(*) n FROM ai_usage WHERE org_id = ? AND created_at >= ?", orgId, since);
  return { days, since, series: rows, byChannel, totals, hasDemoData, content, aiUsage: usage, derived: { engagementRatePct: totals.reach ? +((totals.engagement / totals.reach) * 100).toFixed(2) : null, ctrPct: totals.reach ? +((totals.clicks / totals.reach) * 100).toFixed(2) : null, roas: totals.spend_cents ? +(totals.revenue_cents / totals.spend_cents).toFixed(2) : null, costPerConversionCents: totals.conversions ? Math.round(totals.spend_cents / totals.conversions) : null }, note: "Figures come only from metrics you entered/imported (or labelled demo data). MarketIQ does not pull live data from social/ad platforms in v0.1." };
}
