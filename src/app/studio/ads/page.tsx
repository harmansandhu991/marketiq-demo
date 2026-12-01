"use client";
import { Workbench } from "@/components/studio/Workbench";
import { useFetch, PageHeader } from "@/components/ui";
import { api, fmtMoney } from "@/lib/client";
import { useToast } from "@/components/ui";
import { useState } from "react";
import type { GenResult } from "@/components/studio/Workbench";

function RequestSpend({ r }: { r: GenResult }) {
  const toast = useToast(); const [done, setDone] = useState(false); const budget = (r.output.suggestedTestBudgetCents as number) || 0;
  return <div className="card border-amber-400/30"><div className="text-sm"><b>Nothing here spends money.</b> Ad platforms are not connected in this build. You can record an authorisation request ({fmtMoney(budget)} test budget) for your team — approving it only logs the decision.</div><button className="btn-ghost btn-sm mt-3" disabled={done} onClick={async () => { try { await api("/api/approvals/request-spend", { body: { amount_cents: budget, summary: `Authorise ${fmtMoney(budget)} test ad budget for "${r.output.title}"` } }); setDone(true); toast("Authorisation request created"); } catch (e) { toast((e as Error).message, "err"); } }}>{done ? "Requested ✓" : "Request budget authorisation"}</button></div>;
}
export default function Page() {
  return <Workbench module="ads" title="Advertising Studio" desc="Draft ad concepts and budget plans. Campaigns are never activated and money is never spent without explicit authorisation — and no ad platform is connected in v0.1." tools={[
    { kind: "ad_concepts", label: "Ad concepts", desc: "Three draft concepts across platforms.", agent: "advertising_specialist", fields: [{ key: "budgetCents", label: "Test budget (cents, CAD)", type: "number", def: 50000 }] },
    { kind: "budget_plan", label: "Budget plan", desc: "Allocation across channels.", agent: "advertising_specialist", fields: [{ key: "budgetCents", label: "Budget (cents, CAD)", type: "number", def: 300000 }] },
  ]} actions={(r) => r.kind === "ad_concepts" ? <RequestSpend r={r} /> : null} />;
}
