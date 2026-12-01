"use client";
import { Workbench } from "@/components/studio/Workbench";
export default function Page() {
  return <Workbench module="business" title="Business Marketing Studio" desc="Offer ladders, channel mix and a 90-day roadmap for your business." tools={[
    { kind: "business_plan", label: "90-day marketing plan", desc: "Offer ladder, channel mix and roadmap.", agent: "sales_assistant" },
    { kind: "sales_assist", label: "Lead follow-up draft", desc: "Draft only — never sent.", agent: "sales_assistant" },
    { kind: "client_update", label: "Client update draft", desc: "Draft only — never sent.", agent: "account_manager" },
  ]} />;
}
