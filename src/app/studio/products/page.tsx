"use client";
import { useState } from "react";
import { Workbench } from "@/components/studio/Workbench";
import { useFetch, Field, Modal, useToast, Empty } from "@/components/ui";
import { api, fmtMoney } from "@/lib/client";
import { useStudio } from "@/components/studio/StudioProvider";

export default function Page() {
  const { brandId, can } = useStudio(); const toast = useToast();
  const list = useFetch<{ items: { id: string; name: string; description: string; price_cents: number; category: string }[] }>("/api/products");
  const [open, setOpen] = useState(false); const [f, setF] = useState({ name: "", description: "", price: "", category: "" });
  return (<>
    <div className="card mb-6"><div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Your products</h2>{can("studio.use") && <button className="btn-primary btn-sm" onClick={() => setOpen(true)}>+ Add product</button>}</div>
      {!list.data?.items.length ? <Empty>No products yet. Add one, then generate its marketing pack below.</Empty> : <table className="table-x"><thead><tr><th>Name</th><th>Category</th><th>Price</th><th /></tr></thead><tbody>{list.data.items.map((p) => <tr key={p.id}><td className="font-semibold">{p.name}</td><td>{p.category ?? "—"}</td><td>{fmtMoney(p.price_cents)}</td><td className="text-right"><button className="btn-ghost btn-sm" onClick={async () => { await api(`/api/products/${p.id}`, { method: "DELETE" }); list.reload(); }}>Delete</button></td></tr>)}</tbody></table>}</div>
    <Modal open={open} onClose={() => setOpen(false)} title="Add product"><form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await api("/api/products", { body: { brand_id: brandId, name: f.name, description: f.description || null, price_cents: f.price ? Math.round(Number(f.price) * 100) : null, category: f.category || null } }); setOpen(false); setF({ name: "", description: "", price: "", category: "" }); list.reload(); toast("Product added"); } catch (x) { toast((x as Error).message, "err"); } }}>
      <Field label="Name"><input required className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field><Field label="Description"><textarea className="input" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field><Field label="Price (CAD)"><input type="number" step="0.01" min="0" className="input" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></Field><Field label="Category"><input className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} /></Field><button className="btn-primary w-full">Save</button></form></Modal>
    <Workbench module="product" title="Product Marketing Studio" desc="Positioning, USPs, listing copy and a 4-week launch plan." tools={[{ kind: "product_marketing", label: "Product marketing pack", desc: "Positioning, listing copy, launch plan.", agent: "copywriter", fields: [{ key: "productName", label: "Product name", def: "" }] }]} />
  </>);
}
