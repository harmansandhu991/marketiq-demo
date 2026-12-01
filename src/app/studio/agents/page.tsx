"use client";
import { useState } from "react";
import { api, fmtDateTime } from "@/lib/client";
import { PageHeader, useFetch, Modal, Field, Spinner, useToast, SimBadge } from "@/components/ui";
import { OutputView } from "@/components/OutputView";
import { useStudio } from "@/components/studio/StudioProvider";

export default function Page() {
  const { brandId, reloadMe } = useStudio(); const toast = useToast();
  const list = useFetch<{ agents: any[]; activeProvider: string; providers: any[] }>("/api/ai/agents");
  const [sel, setSel] = useState<any>(null); const [instr, setInstr] = useState(""); const [busy, setBusy] = useState(false); const [res, setRes] = useState<any>(null);
  const detail = useFetch<{ history: any[] }>(sel ? `/api/ai/agents/${sel.id}` : null, [res]);
  return (
    <div>
      <PageHeader title="AI Workforce" desc="Thirteen specialist agents, each with defined responsibilities, permissions, structured outputs and a task history. No agent can publish, send messages or spend money without an approved request." />
      <div className="mb-5 card text-sm"><b>Active AI provider:</b> {list.data?.activeProvider ?? "…"} {list.data?.activeProvider === "simulated" && <SimBadge />}
        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">{list.data?.providers.map((p) => <div key={p.id} className="rounded-xl border border-line bg-surface2 p-2.5 text-xs" title={p.note}><b>{p.label}</b><div className={p.configured && p.implemented ? "text-emerald-400" : "text-mute"}>{!p.implemented ? "not implemented" : p.configured ? "key configured" : "no API key"}</div></div>)}</div></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.data?.agents.map((a) => (
        <div key={a.id} className="card flex flex-col"><div className="flex items-center justify-between"><h3 className="font-bold">{a.name}</h3><span className="badge-mute">{a.tasks} task{a.tasks === 1 ? "" : "s"}</span></div>
          <ul className="mt-2 list-disc pl-5 text-xs text-mute">{a.responsibilities.map((r: string) => <li key={r}>{r}</li>)}</ul>
          <div className="mt-2 text-xs"><b>Permissions:</b> <span className="text-mute">{a.permissions.join(" · ")}</span></div>
          <div className="mt-1 text-xs"><b>Outputs:</b> <span className="text-mute">{a.outputs.join(", ")}</span></div>
          <button className="btn-primary btn-sm mt-4 self-start" onClick={() => { setSel(a); setRes(null); setInstr(""); }}>Assign task</button></div>))}</div>
      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? `${sel.name}` : ""} wide>
        {sel && <div className="space-y-4"><form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { setRes(await api(`/api/ai/agents/${sel.id}`, { body: { instruction: instr, brandId } })); reloadMe(); list.reload(); } catch (x) { toast((x as Error).message, "err"); } setBusy(false); }}>
          <Field label="Instruction"><textarea required minLength={3} className="input" rows={3} value={instr} onChange={(e) => setInstr(e.target.value)} /></Field><button className="btn-primary" disabled={busy}>{busy ? <Spinner /> : "Run agent"}</button></form>
          {res && <OutputView output={res.output} simulated={res.simulated} />}
          <div><h3 className="mb-2 font-bold">Task history</h3>{!detail.data?.history.length ? <p className="text-sm text-mute">No tasks yet.</p> : <ul className="divide-y divide-line/60 text-sm">{detail.data.history.map((h) => <li key={h.id} className="py-2"><div className="truncate">{h.instruction}</div><div className="text-xs text-mute">{fmtDateTime(h.created_at)} · {h.status}</div></li>)}</ul>}</div></div>}
      </Modal>
    </div>
  );
}
