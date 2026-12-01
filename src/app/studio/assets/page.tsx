"use client";
import { useRef } from "react";
import { api, fmtDate } from "@/lib/client";
import { PageHeader, useFetch, Empty, useToast } from "@/components/ui";
import { useStudio } from "@/components/studio/StudioProvider";
export default function Page() {
  const { brandId } = useStudio(); const toast = useToast(); const list = useFetch<{ items: any[] }>("/api/assets"); const ref = useRef<HTMLInputElement>(null);
  const up = async (f?: File | null) => { if (!f) return; const fd = new FormData(); fd.append("file", f); if (brandId) fd.append("brand_id", brandId); try { await api("/api/assets", { form: fd }); toast("Uploaded"); list.reload(); } catch (e) { toast((e as Error).message, "err"); } if (ref.current) ref.current.value = ""; };
  const items = list.data?.items ?? [];
  return (
    <div><PageHeader title="Asset Library" desc="Uploaded files and AI-generated (simulated) images. Uploads are validated by file content: PNG, JPEG, GIF, WebP, PDF, MP4 up to 8 MB." actions={<><input ref={ref} id="up" type="file" className="hidden" accept="image/*,video/mp4,application/pdf" onChange={(e) => up(e.target.files?.[0])} /><label htmlFor="up" className="btn-primary btn-sm cursor-pointer">Upload file</label><input id="cam2" type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => up(e.target.files?.[0])} /><label htmlFor="cam2" className="btn-ghost btn-sm cursor-pointer">📷 Camera</label></>} />
      {!items.length ? <Empty>No assets yet.</Empty> : <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{items.map((a) => <div key={a.id} className="card !p-2">{a.mime.startsWith("image/") ? <img src={`/api/assets/${a.id}`} alt={a.name} loading="lazy" className="aspect-square w-full rounded-lg object-cover" /> : <div className="grid aspect-square place-items-center rounded-lg bg-surface2 text-3xl">{a.mime === "application/pdf" ? "📄" : "🎬"}</div>}<div className="mt-2 truncate text-xs font-semibold">{a.name}</div><div className="flex items-center justify-between text-[11px] text-mute"><span>{fmtDate(a.created_at)}{a.simulated ? " · simulated" : ""}</span><span className="flex gap-2"><a className="underline" href={`/api/assets/${a.id}?download=1`}>Download</a><button className="underline" onClick={async () => { if (confirm("Delete this file?")) { await api(`/api/assets/${a.id}`, { method: "DELETE" }); list.reload(); } }}>Delete</button></span></div></div>)}</div>}
    </div>);
}
