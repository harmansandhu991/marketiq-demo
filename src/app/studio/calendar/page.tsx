"use client";
import { useMemo, useState } from "react";
import { api } from "@/lib/client";
import { PageHeader, useFetch, Modal, Field, useToast, statusBadge } from "@/components/ui";
import { useStudio } from "@/components/studio/StudioProvider";

type Post = { id: string; title: string; caption: string | null; hashtags: string | null; platform: string; scheduled_at: string; status: string; brand_id: string | null; ai_generated: number; is_demo: number };
const PLATFORMS = ["instagram", "facebook", "tiktok", "linkedin", "x", "youtube", "pinterest"];
const COLORS: Record<string, string> = { draft: "border-slate-400/50 bg-slate-400/10", pending_approval: "border-amber-400/60 bg-amber-400/10", approved: "border-emerald-400/60 bg-emerald-400/10", scheduled: "border-electric/70 bg-electric/10", published: "border-violet-400/60 bg-violet-500/15", rejected: "border-red-400/60 bg-red-400/10" };
const iso = (d: Date) => d.toISOString().slice(0, 10);
const addD = (d: Date, n: number) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x; };

export default function Page() {
  const { brandId, can, brands } = useStudio(); const toast = useToast();
  const [view, setView] = useState<"month" | "week" | "day">("month"); const [cur, setCur] = useState(() => new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z"));
  const [statusF, setStatusF] = useState(""); const [allBrands, setAll] = useState(false); const [edit, setEdit] = useState<Partial<Post> | null>(null); const [drag, setDrag] = useState<string | null>(null);
  const range = useMemo(() => {
    if (view === "month") { const first = new Date(Date.UTC(cur.getUTCFullYear(), cur.getUTCMonth(), 1)); const start = addD(first, -first.getUTCDay()); return { start, days: 42 }; }
    if (view === "week") return { start: addD(cur, -cur.getUTCDay()), days: 7 };
    return { start: cur, days: 1 };
  }, [view, cur]);
  const q = `/api/posts?from=${iso(range.start)}T00:00:00.000Z&to=${iso(addD(range.start, range.days))}T00:00:00.000Z${statusF ? `&status=${statusF}` : ""}${!allBrands && brandId ? `&brand_id=${brandId}` : ""}`;
  const list = useFetch<{ items: Post[] }>(q);
  const byDay = useMemo(() => { const m: Record<string, Post[]> = {}; for (const p of list.data?.items ?? []) (m[p.scheduled_at.slice(0, 10)] ||= []).push(p); return m; }, [list.data]);
  const days = Array.from({ length: range.days }, (_, i) => addD(range.start, i));
  const nav = (n: number) => setCur(view === "month" ? new Date(Date.UTC(cur.getUTCFullYear(), cur.getUTCMonth() + n, 1)) : addD(cur, n * (view === "week" ? 7 : 1)));
  async function drop(day: string) { if (!drag) return; const p = list.data?.items.find((x) => x.id === drag); setDrag(null); if (!p || p.scheduled_at.slice(0, 10) === day) return; try { await api(`/api/posts/${p.id}`, { method: "PATCH", body: { scheduled_at: day } }); list.reload(); toast(`Moved to ${day}`); } catch (e) { toast((e as Error).message, "err"); } }
  const canEdit = can("studio.use");
  const act = async (path: string, ok: string) => { try { const r = await api<{ note?: string }>(path, { body: {} }); toast(r.note ?? ok); setEdit(null); list.reload(); } catch (e) { toast((e as Error).message, "err"); } };
  return (
    <div>
      <PageHeader title="Content Calendar" desc="Drag posts between days. Workflow: draft → approval → approved → scheduled. Scheduling is internal; real publishing needs official platform APIs (not connected in v0.1)."
        actions={<><a className="btn-ghost btn-sm" href="/api/posts/export?format=csv">Export CSV</a><a className="btn-ghost btn-sm" href="/api/posts/export?format=ics">Export .ics</a>{canEdit && <button className="btn-primary btn-sm" onClick={() => setEdit({ title: "", caption: "", hashtags: "", platform: "instagram", scheduled_at: iso(cur) + "T09:00:00.000Z", brand_id: brandId })}>+ New post</button>}</>} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-xl border border-line bg-surface p-1" role="group" aria-label="View">{(["month", "week", "day"] as const).map((v) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={`rounded-lg px-3 py-1 text-sm font-semibold capitalize ${view === v ? "bg-violet-600 text-white" : "text-mute"}`}>{v}</button>)}</div>
        <button className="btn-ghost btn-sm" onClick={() => nav(-1)} aria-label="Previous">‹</button><button className="btn-ghost btn-sm" onClick={() => setCur(new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z"))}>Today</button><button className="btn-ghost btn-sm" onClick={() => nav(1)} aria-label="Next">›</button>
        <b className="mx-2">{cur.toLocaleDateString("en-CA", { month: "long", year: "numeric", day: view === "month" ? undefined : "numeric", timeZone: "UTC" })}</b>
        <select className="input !w-auto !py-1.5 text-xs" aria-label="Status filter" value={statusF} onChange={(e) => setStatusF(e.target.value)}><option value="">All statuses</option>{Object.keys(COLORS).map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}</select>
        {brands.length > 1 && <label className="flex items-center gap-1.5 text-xs text-mute"><input type="checkbox" checked={allBrands} onChange={(e) => setAll(e.target.checked)} /> all brands</label>}
      </div>
      <div className={`grid gap-px overflow-hidden rounded-2xl border border-line bg-line ${view === "day" ? "grid-cols-1" : "grid-cols-7"}`}>
        {view !== "day" && ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="bg-surface2 px-2 py-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-mute">{d}</div>)}
        {days.map((d) => { const k = iso(d); const posts = byDay[k] ?? []; const out = view === "month" && d.getUTCMonth() !== cur.getUTCMonth(); const today = k === new Date().toISOString().slice(0, 10);
          return (<div key={k} onDragOver={(e) => canEdit && e.preventDefault()} onDrop={() => canEdit && drop(k)} className={`${view === "month" ? "min-h-[104px]" : "min-h-[220px]"} bg-surface p-1.5 ${out ? "opacity-50" : ""}`}>
            <div className={`mb-1 flex items-center justify-between text-xs ${today ? "font-extrabold text-violet-400" : "text-mute"}`}><span>{d.getUTCDate()}</span>{canEdit && <button className="rounded px-1 text-mute hover:bg-surface2" aria-label={`Add post on ${k}`} onClick={() => setEdit({ title: "", caption: "", hashtags: "", platform: "instagram", scheduled_at: k + "T09:00:00.000Z", brand_id: brandId })}>+</button>}</div>
            <div className="space-y-1">{posts.map((p) => <button key={p.id} draggable={canEdit && p.status !== "published"} onDragStart={() => setDrag(p.id)} onClick={() => setEdit(p)} className={`block w-full truncate rounded-md border px-1.5 py-1 text-left text-[11px] ${COLORS[p.status] ?? ""}`} title={`${p.platform}: ${p.title} (${p.status})`}><b className="capitalize">{p.platform.slice(0, 2)}</b> {p.title}{p.is_demo ? " ·demo" : ""}</button>)}</div></div>); })}
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-xs text-mute">{Object.entries(COLORS).map(([s, c]) => <span key={s} className="flex items-center gap-1.5"><span className={`h-3 w-3 rounded border ${c}`} />{s.replace(/_/g, " ")}</span>)}</div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit post" : "New post"} wide>
        {edit && <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { const body = { title: edit.title, caption: edit.caption || null, hashtags: edit.hashtags || null, platform: edit.platform, scheduled_at: edit.scheduled_at }; if (edit.id) await api(`/api/posts/${edit.id}`, { method: "PATCH", body }); else await api("/api/posts", { body: { ...body, brand_id: edit.brand_id ?? brandId } }); setEdit(null); list.reload(); toast("Saved"); } catch (x) { toast((x as Error).message, "err"); } }}>
          {edit.status && <div className="flex items-center gap-2 text-sm">Status: {statusBadge(edit.status)}{edit.ai_generated ? <span className="badge-sim">AI draft</span> : null}</div>}
          <Field label="Title"><input required className="input" value={edit.title ?? ""} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
          <Field label="Caption"><textarea className="input" rows={4} value={edit.caption ?? ""} onChange={(e) => setEdit({ ...edit, caption: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-3"><Field label="Hashtags"><input className="input" value={edit.hashtags ?? ""} onChange={(e) => setEdit({ ...edit, hashtags: e.target.value })} /></Field><Field label="Platform"><select className="input" value={edit.platform} onChange={(e) => setEdit({ ...edit, platform: e.target.value })}>{PLATFORMS.map((p) => <option key={p}>{p}</option>)}</select></Field><Field label="Date"><input type="date" className="input" value={(edit.scheduled_at ?? "").slice(0, 10)} onChange={(e) => setEdit({ ...edit, scheduled_at: e.target.value + (edit.scheduled_at ?? "T09:00:00.000Z").slice(10) })} /></Field></div>
          <div className="flex flex-wrap gap-2"><button className="btn-primary" disabled={!canEdit || edit.status === "published"}>Save</button>
            {edit.id && canEdit && <>
              {["draft", "rejected"].includes(edit.status!) && <button type="button" className="btn-ghost" onClick={() => act(`/api/posts/${edit.id}/submit`, "Submitted for approval")}>Submit for approval</button>}
              {edit.status === "approved" && <button type="button" className="btn-ghost" onClick={() => act(`/api/posts/${edit.id}/schedule`, "Scheduled")}>Schedule</button>}
              {["approved", "scheduled"].includes(edit.status!) && <button type="button" className="btn-ghost" onClick={() => act(`/api/posts/${edit.id}/publish`, "Published")}>Publish via API…</button>}
              <button type="button" className="btn-danger" onClick={async () => { if (confirm("Delete this post?")) { await api(`/api/posts/${edit.id}`, { method: "DELETE" }); setEdit(null); list.reload(); } }}>Delete</button></>}</div>
          {edit.status === "pending_approval" && <p className="text-xs text-mute">Waiting for approval — decide in <a className="underline" href="/studio/approvals">Approvals</a>.</p>}
        </form>}
      </Modal>
    </div>
  );
}
