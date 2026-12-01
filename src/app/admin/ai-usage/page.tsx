"use client";
import { useFetch, PageHeader } from "@/components/ui";
import { Stat, BarChart, LineChart } from "@/components/charts";
import { fmtMoney } from "@/lib/client";
export default function Page() {
  const l = useFetch<any>("/api/admin/ai-usage"); const d = l.data; if (!d) return <p className="text-mute">Loading…</p>;
  const days = [...d.byDay].reverse();
  return (<div><PageHeader title="AI usage & costs" desc={d.note} /><div className="grid gap-4 sm:grid-cols-4"><Stat label="Calls" value={String(d.totals.calls)} /><Stat label="Credits consumed" value={String(d.totals.credits)} /><Stat label="Simulated calls" value={String(d.totals.simulated_calls)} /><Stat label="Provider cost" value={fmtMoney(d.totals.cost_cents)} /></div>
    <div className="mt-5 grid gap-5 lg:grid-cols-2"><div className="card"><h2 className="mb-3 font-bold">Credits per day</h2><LineChart labels={days.map((x: any) => x.day)} series={[{ name: "Credits", color: "#7c5cff", values: days.map((x: any) => x.credits) }]} /></div><div className="card"><h2 className="mb-3 font-bold">Top workspaces by credits</h2><BarChart items={d.byOrg.map((o: any) => ({ label: o.org_name, value: o.credits }))} /></div></div></div>);
}
