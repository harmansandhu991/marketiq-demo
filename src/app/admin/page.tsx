"use client";
import { useFetch, PageHeader } from "@/components/ui";
import { Stat, BarChart } from "@/components/charts";
import { fmtMoney } from "@/lib/client";
export default function Page() {
  const o = useFetch<any>("/api/admin/overview"); const d = o.data; if (!d) return <p className="text-mute">{o.err ?? "Loading…"}</p>; const f = d.finance;
  return (
    <div><PageHeader title="Super Admin overview" desc={d.note} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Users" value={String(d.users)} /><Stat label="Subscribers (workspaces)" value={String(d.subscribers)} sub={`${d.orgs} workspaces`} /><Stat label="Clients" value={String(d.clients)} /><Stat label="Leads" value={String(d.leads)} sub={`${d.newLeads} new`} accent="#2ea0ff" /></div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label="MRR (simulated)" value={fmtMoney(f.mrrSimulatedCents)} sub="Not real revenue" accent="#7c5cff" /><Stat label="MRR (Stripe test)" value={fmtMoney(f.mrrStripeTestCents)} sub="Test mode" /><Stat label="Invoiced to date" value={fmtMoney(f.invoicedCents)} /><Stat label="Profit (invoiced − expenses − AI)" value={fmtMoney(f.profitCents)} accent={f.profitCents >= 0 ? "#22c55e" : "#ef4444"} /></div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2"><div className="card"><h2 className="mb-3 font-bold">Subscribers by plan</h2><BarChart items={Object.entries(d.byPlan).map(([k, v]) => ({ label: k, value: v as number }))} /></div><div className="card"><h2 className="mb-3 font-bold">Queue</h2><ul className="space-y-1 text-sm"><li>Open support tickets: <b>{d.openTickets}</b></li><li>AI generations (all time): <b>{d.aiGenerations}</b></li></ul><p className="mt-3 text-xs text-mute">{f.label}</p></div></div>
    </div>);
}
