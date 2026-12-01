"use client";
import { useState } from "react";
import { download } from "@/lib/client";

const HIDE = new Set(["simulated", "provider"]);
const human = (k: string) => k.replace(/([A-Z])/g, " $1").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
function Val({ k, v, depth }: { k: string; v: unknown; depth: number }): React.ReactElement | null {
  if (v === null || v === undefined || v === "") return null;
  if (k === "palette" && Array.isArray(v)) return (
    <div className="flex flex-wrap gap-3">{(v as { name: string; hex: string; usage: string }[]).map((c) => <div key={c.hex + c.name} className="w-28"><div className="h-14 rounded-xl border border-line" style={{ background: c.hex }} /><div className="mt-1 text-xs font-semibold">{c.name}</div><div className="font-mono text-[11px] text-mute">{c.hex}</div><div className="text-[11px] text-mute">{c.usage}</div></div>)}</div>);
  if (k === "subtitlesSrt" && typeof v === "string") return <div><pre className="max-h-48 overflow-auto rounded-xl bg-surface2 p-3 text-xs">{v}</pre><button className="btn-ghost btn-sm mt-2" onClick={() => download("subtitles.srt", v, "application/x-subrip")}>Download .srt</button></div>;
  if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
    if (k === "disclaimer") return <p className="rounded-lg border border-violet-400/30 bg-violet-500/10 p-2.5 text-xs text-violet-700 dark:text-violet-200">{String(v)}</p>;
    if (/cents$/i.test(k) && typeof v === "number") return <span>{new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(v / 100)}</span>;
    return <span className="whitespace-pre-wrap">{String(v)}</span>;
  }
  if (Array.isArray(v)) {
    if (!v.length) return null;
    if (v.every((x) => typeof x === "string" || typeof x === "number")) return <ul className="list-disc space-y-1 pl-5">{v.map((x, i) => <li key={i}>{String(x)}</li>)}</ul>;
    return <div className="grid gap-3 sm:grid-cols-2">{v.map((x, i) => <div key={i} className="rounded-xl border border-line bg-surface2/60 p-3 text-sm"><Obj o={x as Record<string, unknown>} depth={depth + 1} /></div>)}</div>;
  }
  return <div className="rounded-xl border border-line/70 p-3"><Obj o={v as Record<string, unknown>} depth={depth + 1} /></div>;
}
function Obj({ o, depth }: { o: Record<string, unknown>; depth: number }) {
  if (typeof o !== "object" || o === null) return <span>{String(o)}</span>;
  return <div className="space-y-2.5">{Object.entries(o).filter(([k]) => !HIDE.has(k) && k !== "title" || depth > 0 && k === "title").map(([k, v]) => {
    const node = <Val k={k} v={v} depth={depth} />; if (v === null || v === undefined || v === "") return null;
    const inline = typeof v === "string" || typeof v === "number";
    return <div key={k} className={inline && k !== "disclaimer" ? "text-sm" : "text-sm"}>{k !== "disclaimer" && <div className="mb-0.5 text-[11px] font-bold uppercase tracking-wide text-mute">{human(k)}</div>}{node}</div>;
  })}</div>;
}
export function OutputView({ output, simulated, title }: { output: Record<string, unknown>; simulated?: boolean; title?: string }) {
  const [raw, setRaw] = useState(false);
  const t = (output.title as string) || title;
  return (
    <div className="card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2"><h3 className="text-base font-bold">{t}</h3>{(simulated ?? output.simulated) ? <span className="badge-sim">SIMULATED AI</span> : <span className="badge-ok">LIVE AI PROVIDER</span>}</div>
        <div className="flex gap-2"><button className="btn-ghost btn-sm" onClick={() => setRaw((x) => !x)}>{raw ? "Formatted" : "JSON"}</button><button className="btn-ghost btn-sm" onClick={() => download("marketiq-output.json", JSON.stringify(output, null, 2), "application/json")}>Download</button></div>
      </div>
      {raw ? <pre className="max-h-96 overflow-auto rounded-xl bg-surface2 p-3 text-xs">{JSON.stringify(output, null, 2)}</pre> : <Obj o={output} depth={0} />}
    </div>
  );
}
