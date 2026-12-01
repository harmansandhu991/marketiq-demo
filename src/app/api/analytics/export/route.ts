import { route, HttpError } from "@/lib/http";
import { summarize } from "@/lib/analytics";
import { toCsv, toExcelXml, toPdf } from "@/lib/exporters";
import { NextResponse } from "next/server";
import { money } from "@/lib/util";
export const GET = route({ perm: "analytics.view" }, (c) => {
  const s = summarize(c.orgId, Number(c.query.get("days")) || 30, c.query.get("brand_id"));
  const fmt = c.query.get("format") || "csv";
  const headers = ["day", "reach", "engagement", "clicks", "conversions", "spend_cad", "revenue_cad"];
  const rows = s.series.map((d) => [d.day, d.reach, d.engagement, d.clicks, d.conversions, +(d.spend_cents / 100).toFixed(2), +(d.revenue_cents / 100).toFixed(2)]);
  const name = `marketiq-analytics-${s.days}d`;
  if (fmt === "csv") return new NextResponse(toCsv(headers, rows), { headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="${name}.csv"` } });
  if (fmt === "xls") return new NextResponse(toExcelXml("Analytics", headers, rows), { headers: { "Content-Type": "application/vnd.ms-excel", "Content-Disposition": `attachment; filename="${name}.xls"` } });
  if (fmt === "pdf") {
    const t = s.totals; const lines = [`Period: last ${s.days} days${s.hasDemoData ? "   (includes DEMO sample data)" : ""}`, "", `Reach: ${t.reach}   Engagement: ${t.engagement}   Clicks: ${t.clicks}   Conversions: ${t.conversions}`, `Spend: ${money(t.spend_cents)}   Revenue: ${money(t.revenue_cents)}`, "", "Day          Reach   Engage   Clicks   Conv   Spend   Revenue", ...rows.map((r) => `${r[0]}  ${String(r[1]).padStart(6)}  ${String(r[2]).padStart(7)}  ${String(r[3]).padStart(7)}  ${String(r[4]).padStart(5)}  ${String(r[5]).padStart(7)}  ${String(r[6]).padStart(8)}`)];
    return new NextResponse(new Uint8Array(toPdf("MarketIQ Analytics Report", lines)), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${name}.pdf"` } });
  }
  throw new HttpError(400, "format must be csv, xls or pdf");
});
