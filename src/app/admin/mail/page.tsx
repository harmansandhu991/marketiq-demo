"use client";
import { fmtDateTime } from "@/lib/client";
import { PageHeader, useFetch } from "@/components/ui";
export default function Page() {
  const l = useFetch<{ items: any[]; note: string }>("/api/admin/mail");
  return (<div><PageHeader title="Dev mail log" desc={l.data?.note ?? "No email is ever delivered by this build."} /><div className="space-y-3">{l.data?.items.map((m) => <details key={m.id} className="card"><summary className="cursor-pointer text-sm"><b>{m.subject}</b> → {m.to_email} <span className="text-xs text-mute">{fmtDateTime(m.created_at)}</span></summary><pre className="mt-3 whitespace-pre-wrap rounded-xl bg-surface2 p-3 text-xs">{m.body}</pre></details>)}</div></div>);
}
