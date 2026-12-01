"use client";
import { Workbench } from "@/components/studio/Workbench";
import { SaveCaptions, SaveCampaign } from "@/components/studio/actions";
import Link from "next/link";
export default function Page() {
  return <Workbench module="social" title="Social Media Manager" desc="Captions, hashtags and a content calendar — saved as drafts, approved, then scheduled inside MarketIQ. Publishing to real platforms needs official APIs, which are not connected in v0.1."
    intro={<div className="card mb-5 text-sm text-mute">Workflow: <b className="text-ink">Generate → Draft → Submit for approval → Approved → Scheduled</b>. Manage posts in the <Link className="underline" href="/studio/calendar">Content Calendar</Link>.</div>}
    tools={[
      { kind: "captions", label: "Captions", desc: "Caption + hashtags options.", agent: "copywriter", fields: [{ key: "count", label: "How many?", type: "number", def: 5 }] },
      { kind: "hashtags", label: "Hashtags", desc: "Hashtag sets per content pillar.", agent: "social_media_manager" },
      { kind: "calendar", label: "Calendar", desc: "A 14-day draft calendar.", agent: "social_media_manager", fields: [{ key: "days", label: "Days", type: "number", def: 14 }] },
    ]} actions={(r, b) => <>{r.kind === "captions" && <SaveCaptions r={r} brandId={b} />}{r.kind === "calendar" && <SaveCampaign r={r} brandId={b} />}</>} />;
}
