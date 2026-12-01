"use client";
import { useRef, useState } from "react";
import { Workbench } from "@/components/studio/Workbench";
import { api } from "@/lib/client";
import { Field, Spinner, useFetch, useToast, Empty } from "@/components/ui";
import { useStudio } from "@/components/studio/StudioProvider";

function Images() {
  const { brandId, reloadMe } = useStudio(); const toast = useToast(); const list = useFetch<{ items: { id: string; name: string; mime: string; simulated: number }[] }>("/api/assets");
  const [prompt, setPrompt] = useState(""); const [aspect, setAspect] = useState("1:1"); const [busy, setBusy] = useState(false); const fileRef = useRef<HTMLInputElement>(null);
  async function gen(e: React.FormEvent) { e.preventDefault(); setBusy(true); try { await api("/api/ai/image", { body: { prompt, brandId, aspect } }); setPrompt(""); list.reload(); reloadMe(); toast("Simulated image created"); } catch (x) { toast((x as Error).message, "err"); } setBusy(false); }
  async function upload(file?: File | null) { if (!file) return; const fd = new FormData(); fd.append("file", file); if (brandId) fd.append("brand_id", brandId); try { await api("/api/assets", { form: fd }); list.reload(); toast("Uploaded"); } catch (x) { toast((x as Error).message, "err"); } if (fileRef.current) fileRef.current.value = ""; }
  const imgs = list.data?.items.filter((a) => a.mime.startsWith("image/")) ?? [];
  return (
    <div className="card mb-6"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">Image studio</h2><span className="badge-sim">SIMULATED — placeholder art, not photographs</span></div>
      <form onSubmit={gen} className="flex flex-wrap items-end gap-3"><div className="min-w-[240px] flex-1"><Field label="Describe the image"><input required className="input" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Hero shot of the signature dish, warm light" maxLength={500} /></Field></div>
        <Field label="Aspect"><select className="input" value={aspect} onChange={(e) => setAspect(e.target.value)}><option>1:1</option><option>16:9</option><option>9:16</option></select></Field><button className="btn-primary" disabled={busy}>{busy ? <Spinner /> : "Generate (4 credits)"}</button></form>
      <div className="mt-4 flex flex-wrap items-center gap-3"><input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" id="cam" onChange={(e) => upload(e.target.files?.[0])} /><label htmlFor="cam" className="btn-ghost btn-sm cursor-pointer">📷 Camera / gallery upload</label><span className="text-xs text-mute">PNG, JPEG, GIF, WebP · max 8 MB · validated by file content</span></div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{imgs.length === 0 ? <div className="col-span-full"><Empty>No images yet.</Empty></div> : imgs.map((a) => <figure key={a.id} className="overflow-hidden rounded-xl border border-line bg-surface2"><img src={`/api/assets/${a.id}`} alt={a.name} className="aspect-square w-full object-cover" loading="lazy" /><figcaption className="flex items-center justify-between gap-1 p-2 text-xs"><span className="truncate">{a.name}</span><a className="underline" href={`/api/assets/${a.id}?download=1`}>⬇</a></figcaption></figure>)}</div>
    </div>
  );
}
export default function Page() {
  return (<><Images /><Workbench module="photo" title="AI Photography Studio" desc="Shot lists, image prompts and design briefs." tools={[
    { kind: "shot_list", label: "Shot list & image prompts", desc: "Art-directed shot list with prompts you can paste into the image studio above.", agent: "product_photographer" },
    { kind: "design_brief", label: "Design brief", desc: "Deliverables, palette and copy hints for social graphics.", agent: "graphic_designer" },
  ]} /></>);
}
