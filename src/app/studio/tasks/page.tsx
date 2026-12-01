"use client";
import { useState } from "react";
import { api, fmtDate } from "@/lib/client";
import { PageHeader, useFetch, Empty, useToast } from "@/components/ui";
import { useStudio } from "@/components/studio/StudioProvider";
export default function Page() {
  const { brandId } = useStudio(); const toast = useToast(); const list = useFetch<{ items: any[] }>("/api/tasks"); const [t, setT] = useState(""); const [due, setDue] = useState("");
  const cols: [string, string][] = [["todo", "To do"], ["doing", "In progress"], ["done", "Done"]];
  const move = async (id: string, status: string) => { await api(`/api/tasks/${id}`, { method: "PATCH", body: { status } }); list.reload(); };
  return (
    <div><PageHeader title="Tasks" desc="Your marketing to-do list. Tasks created by AI agents are tagged." />
      <form className="card mb-5 flex flex-wrap gap-2" onSubmit={async (e) => { e.preventDefault(); try { await api("/api/tasks", { body: { title: t, brand_id: brandId, due_date: due || null } }); setT(""); setDue(""); list.reload(); } catch (x) { toast((x as Error).message, "err"); } }}><input required className="input flex-1" placeholder="New task…" value={t} onChange={(e) => setT(e.target.value)} maxLength={200} aria-label="Task title" /><input type="date" className="input !w-auto" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date" /><button className="btn-primary">Add</button></form>
      <div className="grid gap-4 md:grid-cols-3">{cols.map(([s, label]) => { const items = (list.data?.items ?? []).filter((x) => x.status === s); return (
        <div key={s} className="card"><h2 className="mb-3 font-bold">{label} <span className="text-mute">({items.length})</span></h2>{!items.length ? <Empty>—</Empty> : <ul className="space-y-2">{items.map((x) => <li key={x.id} className="rounded-xl border border-line bg-surface2 p-3 text-sm"><div>{x.title}</div><div className="mt-1 text-xs text-mute">{x.due_date ? `Due ${fmtDate(x.due_date)}` : "No date"}{x.source === "ai" ? " · AI-suggested" : ""}</div><div className="mt-2 flex flex-wrap gap-1.5">{cols.filter(([c]) => c !== s).map(([c, l]) => <button key={c} className="btn-ghost btn-sm" onClick={() => move(x.id, c)}>→ {l}</button>)}<button className="btn-ghost btn-sm" onClick={async () => { await api(`/api/tasks/${x.id}`, { method: "DELETE" }); list.reload(); }} aria-label="Delete task">✕</button></div></li>)}</ul>}</div>); })}</div>
    </div>);
}
