"use client";
import { useState } from "react";
import Link from "next/link";
import { PLANS, PLAN_ORDER, priceFor } from "@/lib/plans";
import { fmtMoney } from "@/lib/client";
export function StudioPricing() {
  const [iv, setIv] = useState<"month" | "year">("month");
  return (
    <div>
      <div className="mb-6 inline-flex rounded-full border border-line bg-surface p-1" role="group" aria-label="Billing interval">
        {(["month", "year"] as const).map((x) => <button key={x} onClick={() => setIv(x)} aria-pressed={iv === x} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${iv === x ? "bg-violet-600 text-white" : "text-mute"}`}>{x === "month" ? "Monthly" : "Annual (2 months free)"}</button>)}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {PLAN_ORDER.map((id) => { const p = PLANS[id]; return (
          <div key={id} className={`card flex flex-col ${id === "professional" ? "border-violet-500/70 shadow-glow" : ""}`}>
            {id === "professional" && <span className="badge-sim mb-2 w-fit">Most popular</span>}
            <h3 className="text-lg font-bold">{p.name}</h3>
            <div className="mt-2 text-3xl font-extrabold">{fmtMoney(iv === "month" ? p.monthlyCents : Math.round(priceFor(id, "year") / 12))}<span className="text-sm font-medium text-mute">/mo</span></div>
            <div className="text-xs text-mute">{iv === "year" ? `Billed ${fmtMoney(priceFor(id, "year"))} per year` : "Billed monthly"} · CAD</div>
            <p className="mt-3 text-sm text-mute">{p.blurb}</p>
            <ul className="mt-4 flex-1 list-disc space-y-1.5 pl-5 text-sm">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <Link href="/register" className={`mt-5 ${id === "professional" ? "btn-primary" : "btn-ghost"}`}>Start with {p.name}</Link>
          </div>); })}
      </div>
      <p className="mt-4 text-xs text-mute">Early-access build: subscriptions are <b>simulated</b> (or Stripe test mode) — no real charge is made. Annual = 10 × monthly price. Taxes extra.</p>
    </div>
  );
}
