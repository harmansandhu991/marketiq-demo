"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "../Logo";
import { ThemeToggle, ToastProvider, DemoBadge } from "../ui";
import { StudioProvider, useStudio } from "./StudioProvider";
import { api } from "@/lib/client";

type NavItem = { href: string; label: string; icon: string; perm?: string; crm?: boolean; agencyOnly?: boolean };
const NAV: { title: string; items: NavItem[] }[] = [
  { title: "Overview", items: [{ href: "/studio", label: "Dashboard", icon: "▦" }, { href: "/studio/command", label: "AI Command Centre", icon: "✦", perm: "studio.use" }, { href: "/studio/agents", label: "AI Agents", icon: "☻", perm: "studio.use" }, { href: "/studio/approvals", label: "Approvals", icon: "✔" }, { href: "/studio/tasks", label: "Tasks", icon: "☑", perm: "studio.use" }] },
  { title: "Create", items: [{ href: "/studio/director", label: "Marketing Director", icon: "◈", perm: "studio.use" }, { href: "/studio/business", label: "Business Marketing", icon: "▲", perm: "studio.use" }, { href: "/studio/brand", label: "Brand Studio", icon: "◐", perm: "studio.use" }, { href: "/studio/products", label: "Product Marketing", icon: "▣", perm: "studio.use" }, { href: "/studio/photo", label: "AI Photography", icon: "◉", perm: "studio.use" }, { href: "/studio/video", label: "AI Video", icon: "▶", perm: "studio.use" }, { href: "/studio/influencers", label: "Influencers", icon: "★", perm: "studio.use" }, { href: "/studio/social", label: "Social Manager", icon: "✎", perm: "studio.use" }, { href: "/studio/ads", label: "Advertising", icon: "◆", perm: "studio.use" }, { href: "/studio/seo", label: "SEO", icon: "⌕", perm: "studio.use" }] },
  { title: "Plan & track", items: [{ href: "/studio/calendar", label: "Content Calendar", icon: "▤", perm: "studio.use" }, { href: "/studio/competitors", label: "Competitor Intel", icon: "⚑", perm: "studio.use" }, { href: "/studio/analytics", label: "Analytics", icon: "◔", perm: "analytics.view" }, { href: "/studio/assets", label: "Asset Library", icon: "▨", perm: "studio.use" }] },
  { title: "Agency", items: [{ href: "/studio/clients", label: "Clients & Projects", icon: "☗", perm: "crm.manage", crm: true }, { href: "/studio/leads", label: "Leads", icon: "✉", perm: "leads.manage", agencyOnly: true }] },
  { title: "Account", items: [{ href: "/studio/billing", label: "Billing", icon: "$", perm: "billing.manage" }, { href: "/studio/team", label: "Team", icon: "☺", perm: "team.manage" }, { href: "/studio/notifications", label: "Notifications", icon: "🔔" }, { href: "/studio/support", label: "Support", icon: "?" }, { href: "/studio/settings", label: "Settings", icon: "⚙" }] },
];

function Inner({ children }: { children: React.ReactNode }) {
  const { me, brands, brandId, setBrandId, can, loading, reloadMe } = useStudio();
  const path = usePathname(); const [open, setOpen] = useState(false); const [inApp, setInApp] = useState(false); useEffect(() => { setInApp(navigator.userAgent.includes("MarketIQStudioApp")); }, []);
  if (loading || !me) return <div className="grid min-h-screen place-items-center text-mute">Loading your workspace…</div>;
  if (me.role === "client" && !me.superAdmin && typeof window !== "undefined") { window.location.href = "/portal"; return null; }
  const isAgencyOrg = me.activeOrg?.kind === "agency";
  const sub = me.subscription; const pct = sub ? Math.min(100, Math.round((sub.credits / Math.max(1, sub.creditsMax)) * 100)) : 0;
  const sidebar = (
    <nav aria-label="Studio" className="flex h-full flex-col gap-5 overflow-y-auto p-4">
      <Link href="/" className="px-1"><Logo sub="Studio" /></Link>
      {NAV.map((g) => { const items = g.items.filter((i) => (!i.perm || can(i.perm)) && (!i.crm || me.crm) && (!i.agencyOnly || isAgencyOrg)); if (!items.length) return null; return (
        <div key={g.title}><div className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-[.18em] text-mute">{g.title}</div>
          <ul className="space-y-0.5">{items.map((i) => { const active = i.href === "/studio" ? path === "/studio" : path.startsWith(i.href); return <li key={i.href}><Link href={i.href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium ${active ? "bg-violet-500/15 text-violet-300" : "text-mute hover:bg-surface2 hover:text-ink"}`}><span className="w-4 text-center text-xs opacity-80">{i.icon}</span>{i.label}</Link></li>; })}</ul></div>); })}
      {me.superAdmin && <Link href="/admin" className="btn-ghost btn-sm">⚙ Super Admin</Link>}
    </nav>
  );
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-line bg-surface lg:block">{sidebar}</aside>
      {open && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)}><aside className="h-full w-72 max-w-[85%] border-r border-line bg-surface" onClick={(e) => e.stopPropagation()}>{sidebar}</aside></div>}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex flex-wrap items-center gap-2 border-b border-line bg-bg/85 px-3 py-2.5 backdrop-blur sm:px-5">
          <button className="btn-ghost btn-sm lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>☰</button>
          <select aria-label="Workspace" className="input !w-auto max-w-[200px] !py-1.5 text-xs" value={me.activeOrg?.id ?? ""} onChange={async (e) => { await api("/api/me/org", { body: { orgId: e.target.value } }); window.location.reload(); }}>
            {me.orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            {me.superAdmin && me.activeOrg && !me.orgs.some((o) => o.id === me.activeOrg!.id) && <option value={me.activeOrg.id}>{me.activeOrg.name}</option>}
          </select>
          {brands.length > 0 && <select aria-label="Active brand" className="input !w-auto max-w-[220px] !py-1.5 text-xs" value={brandId ?? ""} onChange={(e) => setBrandId(e.target.value)}>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>}
          <div className="ml-auto flex items-center gap-2">
            {me.demoMode && <span className="badge-demo" title="Demo mode is on: AI is simulated and sample data is labelled">DEMO MODE</span>}
            {sub && <Link href="/studio/billing" className="hidden items-center gap-2 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs sm:flex" title={`${sub.planName} plan · ${sub.mode === "simulated" ? "simulated billing" : "Stripe test"}`}><span className="font-semibold">{sub.credits}</span><span className="text-mute">credits</span><span className="h-1.5 w-12 overflow-hidden rounded-full bg-surface2"><span className="block h-full bg-gradient-to-r from-violet-500 to-electric" style={{ width: `${pct}%` }} /></span></Link>}
            <Link href="/studio/notifications" className="btn-ghost btn-sm relative" aria-label={`Notifications (${me.unread} unread)`}>🔔{me.unread > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-violet-600 px-1 text-[10px] text-white">{me.unread}</span>}</Link>
            <ThemeToggle />
            <details className="relative"><summary className="btn-ghost btn-sm cursor-pointer list-none">{me.user.name.split(" ")[0]} ▾</summary>
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-line bg-surface p-2 text-sm shadow-xl"><div className="px-2 py-1.5 text-xs text-mute">{me.user.email}<br />{me.roleLabel}</div><Link className="block rounded-lg px-2 py-1.5 hover:bg-surface2" href="/studio/settings">Settings</Link>{inApp && <a className="block rounded-lg px-2 py-1.5 hover:bg-surface2" href="http://localhost/?change=1">Change server (app)</a>}<button className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-surface2" onClick={async () => { await api("/api/auth/logout", { body: {} }); window.location.href = "/"; }}>Sign out</button></div></details>
          </div>
        </header>
        {me.announcements.map((a) => <div key={a.id} className="border-b border-violet-400/30 bg-violet-500/10 px-5 py-2 text-xs text-ink"><b>{a.title}</b> — {a.body}</div>)}
        {!me.user.verified && <div className="border-b border-amber-400/30 bg-amber-400/10 px-5 py-2 text-xs text-amber-200">Your email isn&apos;t verified. <button className="underline" onClick={async () => { const r = await api<{ devMail?: { verify: string } }>("/api/auth/resend", { body: {} }); alert(r.devMail ? `Dev mail log link (no email sent):\n${r.devMail.verify}` : "Verification link written to the dev mail log."); reloadMe(); }}>Resend link</button></div>}
        <main id="main" className="mx-auto max-w-[1400px] p-4 pb-24 sm:p-6 lg:pb-6">{children}</main>
        <nav aria-label="Quick navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
          {([["/studio", "▦", "Home"], ["/studio/command", "✦", "AI"], ["/studio/calendar", "▤", "Calendar"], ["/studio/analytics", "◔", "Analytics"]] as const).map(([h, ic, l]) => <Link key={h} href={h} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${(h === "/studio" ? path === h : path.startsWith(h)) ? "font-bold text-violet-500" : "text-mute"}`}><span aria-hidden className="text-base leading-none">{ic}</span>{l}</Link>)}
          <button className="flex flex-col items-center gap-0.5 py-2 text-[11px] text-mute" onClick={() => setOpen(true)}><span aria-hidden className="text-base leading-none">☰</span>More</button>
        </nav>
      </div>
    </div>
  );
}
export function Shell({ children }: { children: React.ReactNode }) { return <ToastProvider><StudioProvider><Inner>{children}</Inner></StudioProvider></ToastProvider>; }
export { DemoBadge };
