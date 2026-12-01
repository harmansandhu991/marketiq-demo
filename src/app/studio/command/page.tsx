"use client";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";
import { PageHeader, Field, Spinner, useToast } from "@/components/ui";
import { OutputView } from "@/components/OutputView";
import { useStudio } from "@/components/studio/StudioProvider";

const EXAMPLES = ["Create a complete 30-day marketing campaign for a restaurant", "Plan a 14-day product launch for a new skincare line with a $2,000 budget", "Build a 21-day awareness campaign for a fitness studio"];
export default function Page() {
  const { brandId, brand, reloadMe, can, me } = useStudio(); const toast = useToast();
  const [instruction, setI] = useState(EXAMPLES[0]); const [busy, setBusy] = useState(false); const [res, setRes] = useState<any>(null);
  if (!can("studio.use")) return <p className="text-mute">You do not have access to this module.</p>;
  return (
    <div>
      <PageHeader title="AI Command Centre" desc="Give one instruction. Your AI team (Marketing Director, Social Media Manager, Copywriter, Advertising Specialist, Photographer, Account Manager) turns it into a strategy, calendar, captions, ad concepts, asset requests and tasks — all as drafts awaiting your approval." />
      <form className="card space-y-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { const r = await api("/api/ai/command", { body: { instruction, brandId } }); setRes(r); reloadMe(); toast("Plan created — review the drafts and approvals"); } catch (x) { toast((x as Error).message, "err"); } setBusy(false); }}>
        <Field label={`Instruction${brand ? ` (brand: ${brand.name})` : ""}`}><textarea className="input" rows={3} maxLength={1000} value={instruction} onChange={(e) => setI(e.target.value)} /></Field>
        <div className="flex flex-wrap gap-2">{EXAMPLES.map((x) => <button type="button" key={x} className="btn-ghost btn-sm" onClick={() => setI(x)}>{x.slice(0, 48)}…</button>)}</div>
        <div className="flex items-center gap-3"><button className="btn-primary" disabled={busy}>{busy ? <Spinner /> : "✦ Run command (25 credits)"}</button><span className="text-xs text-mute">Creates drafts only. Publishing and ad spend each create an approval request. {me?.demoMode && "Demo mode: simulated AI."}</span></div>
      </form>
      {res && (
        <div className="mt-6 space-y-4">
          <div className="card border-emerald-400/30"><h2 className="text-lg font-bold">Done — here&apos;s what was created</h2>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2"><li>✓ Campaign <b>draft</b> with <b>{res.counts.posts}</b> draft posts → <Link className="underline" href="/studio/calendar">Calendar</Link></li><li>✓ <b>{res.counts.tasks}</b> tasks & asset requests → <Link className="underline" href="/studio/tasks">Tasks</Link></li><li>✓ <b>{res.counts.approvalsPending}</b> approval requests (publish, ad spend) → <Link className="underline" href="/studio/approvals">Approvals</Link></li><li>✓ 3 draft ad concepts (not live, nothing spent)</li></ul>
            <div className="mt-3 text-xs text-mute">Agents used: {res.agentsUsed.join(", ")} · Provider: {res.provider}{res.simulated ? " (SIMULATED)" : ""} · {res.credits} credits</div></div>
          <h3 className="font-bold">Steps</h3><ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{res.steps.map((s: any, i: number) => <li key={i} className="card !p-3 text-sm"><div className="text-xs font-bold uppercase text-violet-400">{s.agent.replace(/_/g, " ")}</div>{s.summary}</li>)}</ol>
          <OutputView output={res.strategy} simulated={res.simulated} /><OutputView output={res.ads} simulated={res.simulated} /><OutputView output={res.captions} simulated={res.simulated} />
        </div>)}
    </div>
  );
}
