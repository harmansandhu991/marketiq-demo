"use client";
import { useState } from "react";

export interface Series { name: string; color: string; values: number[] }
export function LineChart({ labels, series, height = 220, fmt = (n: number) => String(Math.round(n)) }: { labels: string[]; series: Series[]; height?: number; fmt?: (n: number) => string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, H = height, P = { l: 44, r: 12, t: 12, b: 26 };
  const max = Math.max(1, ...series.flatMap((s) => s.values)); const n = Math.max(1, labels.length - 1);
  const x = (i: number) => P.l + (i / n) * (W - P.l - P.r); const y = (v: number) => P.t + (1 - v / max) * (H - P.t - P.b);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  if (!labels.length) return <div className="text-sm text-mute">No data for this period.</div>;
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Line chart of ${series.map((s) => s.name).join(", ")}`}
        onMouseLeave={() => setHover(null)} onMouseMove={(e) => { const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * W; setHover(Math.max(0, Math.min(labels.length - 1, Math.round(((px - P.l) / (W - P.l - P.r)) * n)))); }}>
        {ticks.map((t, i) => <g key={i}><line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="rgb(var(--line))" strokeDasharray="3 4" /><text x={P.l - 6} y={y(t) + 4} textAnchor="end" fontSize="10" fill="rgb(var(--mute))">{fmt(t)}</text></g>)}
        {[0, Math.floor(labels.length / 2), labels.length - 1].map((i, n) => <text key={n} x={x(i)} y={H - 6} textAnchor="middle" fontSize="10" fill="rgb(var(--mute))">{labels[i]?.slice(5)}</text>)}
        {series.map((s) => <polyline key={s.name} fill="none" stroke={s.color} strokeWidth="2.2" strokeLinejoin="round" points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />)}
        {hover !== null && <g><line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} stroke="rgb(var(--mute))" strokeOpacity=".5" />{series.map((s) => <circle key={s.name} cx={x(hover)} cy={y(s.values[hover] ?? 0)} r="4" fill={s.color} />)}</g>}
      </svg>
      {hover !== null && <div className="pointer-events-none absolute right-2 top-2 rounded-lg border border-line bg-surface/95 px-3 py-2 text-xs shadow-lg"><div className="mb-1 font-semibold">{labels[hover]}</div>{series.map((s) => <div key={s.name} className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.name}: <b>{fmt(s.values[hover] ?? 0)}</b></div>)}</div>}
      <div className="mt-1 flex flex-wrap gap-3 text-xs text-mute">{series.map((s) => <span key={s.name} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.name}</span>)}</div>
    </div>
  );
}
export function BarChart({ items, color = "#7c5cff", fmt = (n: number) => String(Math.round(n)) }: { items: { label: string; value: number }[]; color?: string; fmt?: (n: number) => string }) {
  const [hover, setHover] = useState<number | null>(null); const max = Math.max(1, ...items.map((i) => i.value));
  if (!items.length) return <div className="text-sm text-mute">No data.</div>;
  return (
    <div className="space-y-2">{items.map((it, i) => (
      <div key={i + it.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className="group">
        <div className="mb-1 flex justify-between text-xs"><span className="text-mute">{it.label}</span><span className="font-semibold">{fmt(it.value)}</span></div>
        <div className="h-2.5 overflow-hidden rounded-full bg-surface2" role="progressbar" aria-valuenow={it.value} aria-valuemax={max} aria-label={it.label}><div className="h-full rounded-full transition-all" style={{ width: `${(it.value / max) * 100}%`, background: color, opacity: hover === null || hover === i ? 1 : 0.5 }} /></div>
      </div>))}</div>
  );
}
export function Donut({ items }: { items: { label: string; value: number; color: string }[] }) {
  const total = items.reduce((a, b) => a + b.value, 0) || 1; let acc = 0; const R = 42, C = 2 * Math.PI * R; const [h, setH] = useState<number | null>(null);
  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90" role="img" aria-label="Donut chart">
        {items.map((it, i) => { const len = (it.value / total) * C; const el = <circle key={i + it.label} cx="60" cy="60" r={R} fill="none" stroke={it.color} strokeWidth={h === i ? 18 : 14} strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acc} onMouseEnter={() => setH(i)} onMouseLeave={() => setH(null)} />; acc += len; return el; })}
      </svg>
      <ul className="space-y-1 text-xs">{items.map((it, i) => <li key={i + it.label} className={`flex items-center gap-2 ${h === i ? "font-bold" : ""}`}><span className="h-2.5 w-2.5 rounded-full" style={{ background: it.color }} />{it.label}: {it.value} ({Math.round((it.value / total) * 100)}%)</li>)}</ul>
    </div>
  );
}
export function Stat({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: string }) {
  return <div className="card !p-4"><div className="text-xs font-semibold uppercase tracking-wide text-mute">{label}</div><div className="mt-1 text-2xl font-extrabold" style={accent ? { color: accent } : undefined}>{value}</div>{sub && <div className="mt-0.5 text-xs text-mute">{sub}</div>}</div>;
}
