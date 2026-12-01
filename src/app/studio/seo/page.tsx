"use client";
import { Workbench } from "@/components/studio/Workbench";
export default function Page() { return <Workbench module="seo" title="SEO Specialist" desc="Keyword ideas, on-page checklist and content ideas. No live ranking or volume data is available in this build." tools={[{ kind: "seo_plan", label: "SEO plan", desc: "Keyword ideas and an on-page checklist.", agent: "seo_specialist" }]} />; }
