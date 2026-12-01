"use client";
import { api, fmtMoney, fmtDate, fmtDateTime } from "@/lib/client";
import { PageHeader, useFetch, statusBadge, Empty, useToast, DemoBadge } from "@/components/ui";
import { useState } from "react";
export default function Page() {
  const toast = useToast(); const p = useFetch<any>("/api/portal"); const [note, setNote] = useState<Record<string, string>>({});
  if (p.err) return <div className="card text-sm text-mute">{p.err}</div>; const d = p.data; if (!d) return null;
  const decide = async (id: string, decision: string) => { try { await api(`/api/approvals/${id}/decide`, { body: { decision, note: note[id] || undefined } }); toast(`Marked ${decision}`); p.reload(); } catch (e) { toast((e as Error).message, "err"); } };
  return (
    <div><PageHeader title={d.client ? `Welcome, ${d.client.name}` : "Client portal"} desc="Review and approve work from MarketIQ Agency. Nothing is published until you approve it." />
      {d.client?.name?.includes("DEMO") && <div className="mb-4"><DemoBadge /></div>}
      <h2 className="mb-3 font-bold">Waiting for your approval</h2>
      {!d.approvals.length ? <Empty>No approval requests.</Empty> : <div className="space-y-3">{d.approvals.map((a: any) => (
        <div key={a.id} className="card"><div className="flex flex-wrap items-center gap-2"><span className="badge-mute">{a.action.replace(/_/g, " ")}</span>{statusBadge(a.status)}</div><p className="mt-2 text-sm">{a.summary}</p>
          {a.post && <div className="mt-3 rounded-xl border border-line bg-surface2 p-3 text-sm"><div className="text-xs text-mute">{a.post.platform} · {fmtDate(a.post.scheduled_at)}</div><div className="mt-1 font-semibold">{a.post.title}</div><p className="mt-1 whitespace-pre-wrap">{a.post.caption}</p><div className="text-xs text-violet-300">{a.post.hashtags}</div></div>}
          {a.status === "pending" ? <div className="mt-3 flex flex-wrap items-center gap-2"><input className="input !w-64 !py-1.5 text-xs" placeholder="Optional feedback" aria-label="Feedback" value={note[a.id] ?? ""} onChange={(e) => setNote({ ...note, [a.id]: e.target.value })} maxLength={500} /><button className="btn-primary btn-sm" onClick={() => decide(a.id, "approved")}>Approve</button><button className="btn-danger btn-sm" onClick={() => decide(a.id, "rejected")}>Request changes</button></div> : <p className="mt-2 text-xs text-mute">Decided {fmtDateTime(a.decided_at)}{a.decision_note ? ` · ${a.decision_note}` : ""}</p>}</div>))}</div>}
      <div className="mt-8 grid gap-5 md:grid-cols-2"><div className="card"><h2 className="mb-3 font-bold">Projects</h2>{!d.projects.length ? <p className="text-sm text-mute">None yet.</p> : <ul className="divide-y divide-line/60 text-sm">{d.projects.map((x: any) => <li key={x.id} className="flex justify-between py-2"><span>{x.name}</span>{statusBadge(x.status)}</li>)}</ul>}</div>
        <div className="card"><h2 className="mb-3 font-bold">Documents</h2>{!d.docs.length ? <p className="text-sm text-mute">None yet.</p> : <ul className="divide-y divide-line/60 text-sm">{d.docs.map((x: any) => <li key={x.id} className="py-2"><div className="flex items-center justify-between"><span><b className="capitalize">{x.kind}</b> {x.number}</span><span>{fmtMoney(x.amount_cents)} {statusBadge(x.status)}</span></div><div className="text-mute">{x.title}</div>{["proposal", "quote", "contract"].includes(x.kind) && x.status === "sent" && <div className="mt-1 flex gap-2"><button className="btn-primary btn-sm" onClick={async () => { await api(`/api/portal/docs/${x.id}`, { body: { decision: "accepted" } }); p.reload(); }}>Accept</button><button className="btn-ghost btn-sm" onClick={async () => { await api(`/api/portal/docs/${x.id}`, { body: { decision: "rejected" } }); p.reload(); }}>Decline</button></div>}</li>)}</ul>}</div></div>
    </div>);
}
