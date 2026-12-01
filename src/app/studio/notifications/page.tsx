"use client";
import Link from "next/link";
import { api, fmtDateTime } from "@/lib/client";
import { PageHeader, useFetch, Empty } from "@/components/ui";
import { useStudio } from "@/components/studio/StudioProvider";
export default function Page() {
  const { reloadMe } = useStudio(); const list = useFetch<{ items: any[] }>("/api/notifications");
  return (
    <div><PageHeader title="Notifications" actions={<button className="btn-ghost btn-sm" onClick={async () => { await api("/api/notifications", { body: {} }); list.reload(); reloadMe(); }}>Mark all read</button>} />
      {!list.data?.items.length ? <Empty>You&apos;re all caught up.</Empty> : <ul className="space-y-2">{list.data.items.map((n) => <li key={n.id} className={`card flex items-start justify-between gap-3 !p-4 ${n.read_at ? "opacity-70" : "border-violet-500/50"}`}><div><div className="font-semibold">{n.title}</div>{n.body && <div className="text-sm text-mute">{n.body}</div>}<div className="mt-1 text-xs text-mute">{fmtDateTime(n.created_at)}</div></div><div className="flex gap-2">{n.link && <Link href={n.link} className="btn-ghost btn-sm">Open</Link>}{!n.read_at && <button className="btn-ghost btn-sm" onClick={async () => { await api("/api/notifications", { body: { id: n.id } }); list.reload(); reloadMe(); }}>Mark read</button>}</div></li>)}</ul>}
    </div>);
}
