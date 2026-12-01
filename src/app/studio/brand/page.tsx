"use client";
import { useState } from "react";
import { Workbench } from "@/components/studio/Workbench";
import { ApplyIdentity } from "@/components/studio/actions";
import { useStudio, type Brand } from "@/components/studio/StudioProvider";
import { Field, Modal, useToast, Empty } from "@/components/ui";
import { api } from "@/lib/client";

const INDUSTRIES = ["general", "restaurant", "fitness", "retail", "saas", "beauty", "real_estate"];
function BrandForm({ brand, onClose }: { brand: Brand | null; onClose: () => void }) {
  const { reloadBrands, setBrandId } = useStudio(); const toast = useToast();
  const [f, setF] = useState({ name: brand?.name ?? "", industry: brand?.industry ?? "general", website: brand?.website ?? "", description: brand?.description ?? "", audience: brand?.audience ?? "", voice: brand?.voice ?? "" });
  return <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { const body = { ...f, website: f.website || null, description: f.description || null, audience: f.audience || null, voice: f.voice || null }; if (brand) await api(`/api/brands/${brand.id}`, { method: "PATCH", body }); else { const r = await api<{ item: Brand }>("/api/brands", { body }); setBrandId(r.item.id); } reloadBrands(); toast("Brand saved"); onClose(); } catch (x) { toast((x as Error).message, "err"); } }}>
    <Field label="Brand name"><input required className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
    <Field label="Industry"><select className="input" value={f.industry} onChange={(e) => setF({ ...f, industry: e.target.value })}>{INDUSTRIES.map((i) => <option key={i}>{i}</option>)}</select></Field>
    <Field label="Website"><input className="input" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} /></Field>
    <Field label="Description"><textarea className="input" rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
    <Field label="Target audience"><input className="input" value={f.audience} onChange={(e) => setF({ ...f, audience: e.target.value })} /></Field>
    <Field label="Brand voice"><input className="input" value={f.voice} onChange={(e) => setF({ ...f, voice: e.target.value })} placeholder="e.g. warm, witty, direct" /></Field>
    <button className="btn-primary w-full">Save brand</button></form>;
}
export default function Page() {
  const { brands, brand, setBrandId, reloadBrands, can } = useStudio(); const toast = useToast(); const [edit, setEdit] = useState<Brand | null | "new">(null);
  return (<>
    <div className="card mb-6"><div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Your brands</h2>{can("brands.manage") && <button className="btn-primary btn-sm" onClick={() => setEdit("new")}>+ New brand</button>}</div>
      {!brands.length ? <Empty>Create your first brand. Everything the AI generates uses the brand&apos;s industry, audience and voice.</Empty> : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{brands.map((b) => (
        <div key={b.id} className={`rounded-xl border p-4 ${b.id === brand?.id ? "border-violet-500 bg-violet-500/10" : "border-line bg-surface2"}`}>
          <div className="flex items-start justify-between gap-2"><h3 className="font-bold">{b.name}</h3>{b.is_demo ? <span className="badge-demo">DEMO</span> : null}</div>
          <div className="text-xs text-mute">{b.industry} · {b.voice || "no voice set"}</div>
          {b.colors?.length ? <div className="mt-2 flex gap-1">{b.colors.map((c) => <span key={c} title={c} className="h-5 w-5 rounded-full border border-line" style={{ background: c }} />)}</div> : null}
          <div className="mt-3 flex gap-2"><button className="btn-ghost btn-sm" onClick={() => setBrandId(b.id)}>{b.id === brand?.id ? "Active" : "Use"}</button>{can("brands.manage") && <><button className="btn-ghost btn-sm" onClick={() => setEdit(b)}>Edit</button><button className="btn-danger btn-sm" onClick={async () => { if (confirm(`Delete brand "${b.name}"?`)) { try { await api(`/api/brands/${b.id}`, { method: "DELETE" }); reloadBrands(); } catch (x) { toast((x as Error).message, "err"); } } }}>Delete</button></>}</div></div>))}</div>}</div>
    <Modal open={edit !== null} onClose={() => setEdit(null)} title={edit === "new" ? "New brand" : "Edit brand"}>{edit !== null && <BrandForm brand={edit === "new" ? null : edit} onClose={() => setEdit(null)} />}</Modal>
    <Workbench module="brand" title="Brand Studio" desc="Identity, palette, typography, voice, guidelines, names and taglines." tools={[
      { kind: "identity", label: "Brand identity", desc: "Palette, typography, voice and guidelines.", agent: "brand_manager" },
      { kind: "names", label: "Name ideas", desc: "Brandable name ideas (not trademark-checked).", agent: "brand_manager", promptLabel: "Keywords / what it is" },
      { kind: "taglines", label: "Taglines", desc: "Tagline options in your voice.", agent: "brand_manager" },
    ]} actions={(r, b) => <ApplyIdentity r={r} brandId={b} />} />
  </>);
}
