"use client";
import { useState } from "react";
import { fmtDateTime } from "@/lib/client";
import { PageHeader, useFetch } from "@/components/ui";
export default function Page() {
  const [type, setType] = useState<"audit" | "security">("security"); const l = useFetch<{ items: any[] }>(`/api/admin/logs?type=${type}`);
  return (<div><PageHeader title="Audit & security logs" actions={<div className="inline-flex rounded-xl border border-line bg-surface p-1">{(["security", "audit"] as const).map((t) => <button key={t} aria-pressed={type === t} onClick={() => setType(t)} className={`rounded-lg px-4 py-1.5 text-sm font-semibold capitalize ${type === t ? "bg-violet-600 text-white" : "text-mute"}`}>{t}</button>)}</div>} />
    <div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>When</th>{type === "security" ? <th>Level</th> : null}<th>Event</th><th>User</th><th>IP</th><th>Detail</th></tr></thead><tbody>{l.data?.items.map((x) => <tr key={x.id}><td className="whitespace-nowrap text-xs">{fmtDateTime(x.created_at)}</td>{type === "security" ? <td><span className={x.level === "alert" ? "badge-bad" : x.level === "warn" ? "badge-warn" : "badge-mute"}>{x.level}</span></td> : null}<td className="font-mono text-xs">{x.event ?? x.action}</td><td className="font-mono text-[11px]">{x.user_id ?? "—"}</td><td className="text-xs">{x.ip ?? "—"}</td><td className="max-w-md truncate text-xs text-mute" title={x.detail}>{x.detail ?? x.target ?? ""}</td></tr>)}</tbody></table></div></div>);
}
