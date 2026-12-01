"use client";
import { useState, useEffect, type ReactNode } from "react";
import { api, fmtDateTime } from "@/lib/client";
import { OutputView } from "../OutputView";
import { Field, PageHeader, Spinner, useToast, useFetch } from "../ui";
import { useStudio } from "./StudioProvider";

export interface ToolField { key: string; label: string; type?: "text" | "number" | "select" | "textarea" | "date"; options?: string[]; def?: string | number; hint?: string }
export interface Tool { kind: string; label: string; desc: string; fields?: ToolField[]; promptLabel?: string; promptDef?: string; agent?: string }
export interface GenResult { id: string; kind: string; provider: string; simulated: boolean; credits: number; output: Record<string, unknown> }

export function Workbench({ title, desc, module, tools, actions, intro }: { title: string; desc: string; module: string; tools: Tool[]; actions?: (r: GenResult, brandId: string | null) => ReactNode; intro?: ReactNode }) {
  const { brandId, brand, reloadMe, can } = useStudio(); const toast = useToast();
  const [ti, setTi] = useState(0); const tool = tools[ti];
  const [prompt, setPrompt] = useState(""); const [params, setParams] = useState<Record<string, string | number>>({});
  const [busy, setBusy] = useState(false); const [res, setRes] = useState<GenResult | null>(null);
  const hist = useFetch<{ items: { id: string; kind: string; created_at: string; output: Record<string, unknown>; simulated: number; credits: number; prompt: string }[] }>(`/api/ai/history?module=${module}`);
  useEffect(() => { const d: Record<string, string | number> = {}; tool.fields?.forEach((f) => { if (f.def !== undefined) d[f.key] = f.def; }); setParams(d); setPrompt(tool.promptDef ?? ""); setRes(null); }, [ti]); // eslint-disable-line react-hooks/exhaustive-deps
  async function run(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try { const r = await api<GenResult>("/api/ai/generate", { body: { module, kind: tool.kind, agent: tool.agent, brandId, prompt: prompt || `${tool.label} for ${brand?.name ?? "my business"}`, params } }); setRes(r); toast(`Generated (${r.credits} credit${r.credits === 1 ? "" : "s"}${r.simulated ? ", simulated" : ""})`); hist.reload(); reloadMe(); }
    catch (x) { toast((x as Error).message, "err"); } finally { setBusy(false); }
  }
  if (!can("studio.use")) return <p className="text-mute">You do not have access to this module.</p>;
  return (
    <div>
      <PageHeader title={title} desc={desc} />
      {intro}
      {!brand && <div className="card mb-5 border-amber-400/40 text-sm">No brand yet. Create one in <a className="underline" href="/studio/brand">Brand Studio</a> so the AI knows your business. Until then output uses generic placeholders.</div>}
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Tools">{tools.map((t, i) => <button key={t.kind + t.label} role="tab" aria-selected={i === ti} onClick={() => setTi(i)} className={`rounded-xl border px-3.5 py-2 text-sm font-semibold ${i === ti ? "border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-200" : "border-line bg-surface text-mute hover:text-ink"}`}>{t.label}</button>)}</div>
      <div className="grid gap-5 xl:grid-cols-[380px_1fr]">
        <form onSubmit={run} className="card h-fit space-y-4">
          <div><h2 className="font-bold">{tool.label}</h2><p className="text-sm text-mute">{tool.desc}</p></div>
          <Field label={tool.promptLabel ?? "Instruction / context"}><textarea className="input" rows={3} maxLength={2000} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={`Optional extra context for ${brand?.name ?? "your brand"}…`} /></Field>
          {tool.fields?.map((f) => <Field key={f.key} label={f.label} hint={f.hint}>{f.type === "select" ? <select className="input" value={params[f.key] ?? ""} onChange={(e) => setParams({ ...params, [f.key]: e.target.value })}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select> : f.type === "textarea" ? <textarea className="input" rows={3} value={params[f.key] ?? ""} onChange={(e) => setParams({ ...params, [f.key]: e.target.value })} /> : <input className="input" type={f.type ?? "text"} value={params[f.key] ?? ""} onChange={(e) => setParams({ ...params, [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value })} />}</Field>)}
          <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : "Generate"}</button>
          <p className="text-xs text-mute">Uses AI credits. {brand ? `Brand: ${brand.name}` : ""}</p>
        </form>
        <div className="min-w-0 space-y-4">
          {res ? <><OutputView output={res.output} simulated={res.simulated} />{actions?.(res, brandId)}</> : <div className="card grid min-h-[200px] place-items-center text-center text-sm text-mute">Choose a tool and press <b className="mx-1 text-ink">Generate</b> — results appear here.</div>}
          <div className="card"><h3 className="mb-3 font-bold">Recent generations</h3>
            {!hist.data?.items.length ? <p className="text-sm text-mute">Nothing yet.</p> : <ul className="divide-y divide-line/60">{hist.data.items.slice(0, 8).map((h) => <li key={h.id}><button className="flex w-full items-center justify-between gap-3 py-2 text-left text-sm hover:text-violet-300" onClick={() => setRes({ id: h.id, kind: h.kind, provider: "", simulated: !!h.simulated, credits: h.credits, output: h.output })}><span className="truncate">{(h.output.title as string) || h.kind}</span><span className="shrink-0 text-xs text-mute">{fmtDateTime(h.created_at)}</span></button></li>)}</ul>}
          </div>
        </div>
      </div>
    </div>
  );
}
