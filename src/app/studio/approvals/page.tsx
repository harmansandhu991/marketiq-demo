"use client";
import { useState } from "react";
import { api, fmtDateTime, fmtMoney } from "@/lib/client";
import { PageHeader, useFetch, statusBadge, Empty, useToast } from "@/components/ui";
import { useStudio } from "@/components/studio/StudioProvider";
export default function Page() {
  const { can } = useStudio(); const toast = useToast(); const list = useFetch<{ items: any[] }>("/api/approvals"); const [note, setNote] = useState<Record<string, string>>({});
  const decide = async (id: string, decision: string) => { try { const r = await api<{ note?: string }>(`/api/approvals/${id}/decide`, { body: { decision, note: note[id] || undefined } }); toast(r.note || `Marked ${decision}`); list.reload(); } catch (e) { toast((e as Error).message, "err"); } };
  const items = list.data?.items ?? [];
  return (
    <div><PageHeader title="Approvals" desc="Nothing is published, sent or spent until a person approves it here. Approving a publish request marks the post approved inside MarketIQ; it does not post to a social network unless a publishing API is connected." />
      {!items.length ? <Empty>No approval requests.</Empty> : <div className="space-y-3">{items.map((a) => (
        <div key={a.id} className="card flex flex-wrap items-start justify-between gap-3"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="badge-mute">{a.action.replace(/_/g, " ")}</span>{statusBadge(a.status)}{a.amount_cents ? <b>{fmtMoney(a.amount_cents)}</b> : null}</div><p className="mt-2 text-sm">{a.summary}</p><p className="mt-1 text-xs text-mute">Requested {fmtDateTime(a.created_at)}{a.decision_note ? ` · Note: ${a.decision_note}` : ""}</p></div>
          {a.status === "pending" && can("approvals.decide") && <div className="w-full space-y-2 sm:w-64"><input className="input !py-1.5 text-xs" placeholder="Optional note" value={note[a.id] ?? ""} onChange={(e) => setNote({ ...note, [a.id]: e.target.value })} maxLength={500} /><div className="flex gap-2"><button className="btn-primary btn-sm flex-1" onClick={() => decide(a.id, "approved")}>Approve</button><button className="btn-danger btn-sm flex-1" onClick={() => decide(a.id, "rejected")}>Reject</button></div></div>}</div>))}</div>}
    </div>);
}
