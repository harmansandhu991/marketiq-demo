"use client";
import { useState } from "react";
import { Workbench } from "@/components/studio/Workbench";
import { SaveCampaign, SaveTasks } from "@/components/studio/actions";
import { api } from "@/lib/client";
import { useToast, Spinner } from "@/components/ui";
import { useStudio } from "@/components/studio/StudioProvider";

function Chat() {
  const { brandId, reloadMe } = useStudio(); const toast = useToast();
  const [msgs, setMsgs] = useState<{ role: "you" | "ai"; text: string; suggestions?: string[] }[]>([{ role: "ai", text: "Hi, I'm your AI Marketing Director (simulated). Ask about budget, content, branding or competitors." }]);
  const [q, setQ] = useState(""); const [busy, setBusy] = useState(false);
  async function send(text: string) { if (!text.trim()) return; setMsgs((m) => [...m, { role: "you", text }]); setQ(""); setBusy(true); try { const r = await api<{ output: { reply: string; suggestions?: string[] } }>("/api/ai/generate", { body: { module: "director", kind: "chat", agent: "marketing_director", brandId, prompt: text } }); setMsgs((m) => [...m, { role: "ai", text: r.output.reply, suggestions: r.output.suggestions }]); reloadMe(); } catch (e) { toast((e as Error).message, "err"); } setBusy(false); }
  return (
    <div className="card mt-6"><div className="mb-3 flex items-center gap-2"><h2 className="font-bold">Chat with your Marketing Director</h2><span className="badge-sim">SIMULATED AI</span></div>
      <div className="max-h-80 space-y-3 overflow-auto rounded-xl bg-surface2/60 p-3" aria-live="polite">{msgs.map((m, i) => <div key={i} className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${m.role === "you" ? "ml-auto bg-violet-600 text-white" : "bg-surface"}`}>{m.text}{m.suggestions && <div className="mt-2 flex flex-wrap gap-1.5">{m.suggestions.map((s) => <button key={s} className="btn-ghost btn-sm" onClick={() => send(s)}>{s}</button>)}</div>}</div>)}{busy && <Spinner />}</div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); send(q); }}><input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask anything about your marketing…" maxLength={500} aria-label="Message" /><button className="btn-primary" disabled={busy}>Send</button></form>
    </div>
  );
}
export default function Page() {
  return (<><Workbench module="director" title="AI Marketing Director" desc="Analysis, strategy, personas, SWOT, campaign and budget plans, and daily tasks for your active brand."
    tools={[
      { kind: "analysis", label: "Market analysis", desc: "A structured analysis from the details of your brand.", agent: "marketing_director" },
      { kind: "strategy", label: "Strategy", desc: "Positioning, pillars, channels, phases and KPIs.", agent: "marketing_director", fields: [{ key: "goal", label: "Main goal", def: "Grow qualified leads" }] },
      { kind: "personas", label: "Personas", desc: "Composite audience personas for planning.", agent: "marketing_director" },
      { kind: "swot", label: "SWOT", desc: "Starting hypotheses to validate.", agent: "marketing_director" },
      { kind: "campaign_plan", label: "Campaign plan", desc: "A day-by-day campaign you can save as draft posts.", agent: "marketing_director", fields: [{ key: "days", label: "Days", type: "number", def: 30 }, { key: "goal", label: "Goal", def: "" }] },
      { kind: "budget_plan", label: "Budget plan", desc: "Split a monthly budget across channels (plan only — nothing is spent).", agent: "marketing_director", fields: [{ key: "budgetCents", label: "Budget (cents, CAD)", type: "number", def: 300000 }] },
      { kind: "daily_tasks", label: "Daily tasks", desc: "A realistic task list for today.", agent: "marketing_director" },
    ]}
    actions={(r, b) => <>{r.kind === "campaign_plan" && <SaveCampaign r={r} brandId={b} />}{r.kind === "daily_tasks" && <SaveTasks r={r} brandId={b} />}</>} />
    <Chat /></>);
}
