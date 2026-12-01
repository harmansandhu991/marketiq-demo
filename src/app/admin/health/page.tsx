"use client";
import { useFetch, PageHeader } from "@/components/ui";
import { Stat } from "@/components/charts";
import { fmtNum } from "@/lib/client";
export default function Page() {
  const l = useFetch<any>("/api/admin/health"); const d = l.data; if (!d) return <p className="text-mute">Loading…</p>;
  return (<div><PageHeader title="Database health" actions={<button className="btn-ghost btn-sm" onClick={l.reload}>Re-check</button>} /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Engine" value={d.engine.split(" ")[0]} sub={`v${d.version} · ${d.node}`} /><Stat label="Integrity check" value={d.integrity} accent={d.integrity === "ok" ? "#22c55e" : "#ef4444"} /><Stat label="Size" value={`${(d.sizeBytes / 1024).toFixed(0)} KB`} sub={`Query ${d.queryMs} ms`} /><Stat label="Process" value={`${d.memoryMb} MB`} sub={`uptime ${d.uptimeSec}s`} /></div>
    <div className="mt-5 grid gap-5 lg:grid-cols-2"><div className="card"><h2 className="mb-3 font-bold">Migrations</h2><ul className="space-y-1 text-sm">{d.migrations.map((m: any) => <li key={m.name}><span className="font-mono">{m.name}</span> <span className="text-xs text-mute">{m.applied_at}</span></li>)}</ul></div><div className="card"><h2 className="mb-3 font-bold">Row counts</h2><div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">{Object.entries(d.rowCounts).map(([k, v]) => <div key={k} className="flex justify-between"><span className="text-mute">{k}</span><b>{fmtNum(v as number)}</b></div>)}</div></div></div></div>);
}
