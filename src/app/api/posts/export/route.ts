import { route } from "@/lib/http";
import { db } from "@/lib/db";
import { toCsv } from "@/lib/exporters";
import { NextResponse } from "next/server";
export const GET = route({ perm: "studio.use" }, (c) => {
  const rows = db.all<{ scheduled_at: string; platform: string; title: string; caption: string; hashtags: string; status: string }>("SELECT * FROM posts WHERE org_id = ? ORDER BY scheduled_at", c.orgId);
  if (c.query.get("format") === "ics") {
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MarketIQ AI//Content Calendar//EN", ...rows.flatMap((r, i) => ["BEGIN:VEVENT", `UID:${i}-${r.scheduled_at}@marketiq.local`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`, `DTSTART:${r.scheduled_at.replace(/[-:]/g, "").slice(0, 15)}Z`, `SUMMARY:${(`[${r.platform}] ${r.title} (${r.status})`).replace(/[\r\n,;]/g, " ")}`, "END:VEVENT"]), "END:VCALENDAR"].join("\r\n");
    return new NextResponse(ics, { headers: { "Content-Type": "text/calendar", "Content-Disposition": 'attachment; filename="content-calendar.ics"' } });
  }
  return new NextResponse(toCsv(["scheduled_at", "platform", "status", "title", "caption", "hashtags"], rows.map((r) => [r.scheduled_at, r.platform, r.status, r.title, r.caption, r.hashtags])), { headers: { "Content-Type": "text/csv", "Content-Disposition": 'attachment; filename="content-calendar.csv"' } });
});
