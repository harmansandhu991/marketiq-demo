"use client";
import { api, fmtDateTime } from "@/lib/client";
import { PageHeader, useFetch, Empty, useToast, DemoBadge } from "@/components/ui";
import { useStudio } from "@/components/studio/StudioProvider";
const ST = ["new", "contacted", "qualified", "proposal", "won", "lost"];
export default function Page() {
  const { can } = useStudio(); const toast = useToast(); const list = useFetch<{ items: any[] }>("/api/leads");
  return (
    <div><PageHeader title="Leads" desc="Every inquiry, quote request and consultation booking from the public website is stored here." />
      {!list.data?.items.length ? <Empty>No leads yet.</Empty> : <div className="space-y-3">{list.data.items.map((l) => (
        <div key={l.id} className="card"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{l.name}</h3><span className="badge-mute capitalize">{l.kind}</span>{l.is_demo ? <DemoBadge /> : null}</div><div className="text-sm text-mute">{l.email}{l.phone ? ` · ${l.phone}` : ""}{l.company ? ` · ${l.company}` : ""}</div><div className="mt-1 text-xs text-mute">Received {fmtDateTime(l.created_at)}{l.consult_at ? ` · Consultation: ${l.consult_at.replace("T", " ")} (Vancouver)` : ""}{l.budget ? ` · Budget: ${l.budget}` : ""}</div></div>
          <div className="flex flex-wrap items-center gap-2"><select className="input !w-auto !py-1.5 text-xs" aria-label="Lead status" value={l.status} onChange={async (e) => { await api(`/api/leads/${l.id}`, { method: "PATCH", body: { status: e.target.value } }); list.reload(); }}>{ST.map((s) => <option key={s}>{s}</option>)}</select>{can("crm.manage") && <button className="btn-ghost btn-sm" onClick={async () => { try { await api(`/api/leads/${l.id}/convert`, { body: {} }); toast("Converted to client"); list.reload(); } catch (x) { toast((x as Error).message, "err"); } }}>Convert to client</button>}<button className="btn-danger btn-sm" onClick={async () => { if (confirm("Delete this lead?")) { await api(`/api/leads/${l.id}`, { method: "DELETE" }); list.reload(); } }}>Delete</button></div></div>
          {l.services?.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{l.services.map((s: string) => <span key={s} className="badge-mute">{s}</span>)}</div>}{l.message && <p className="mt-2 whitespace-pre-wrap rounded-lg bg-surface2 p-3 text-sm">{l.message}</p>}</div>))}</div>}
    </div>);
}
