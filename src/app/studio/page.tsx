"use client";
import Link from "next/link";
import { useStudio } from "@/components/studio/StudioProvider";
import { useFetch, PageHeader, DemoBadge, statusBadge, Empty } from "@/components/ui";
import { LineChart, Stat, Donut, BarChart } from "@/components/charts";
import { fmtNum, fmtMoney, fmtDate } from "@/lib/client";

export default function Dashboard() {
  const { me, can, brand } = useStudio();
  const an = useFetch<any>(can("analytics.view") ? "/api/analytics?days=30" : null);
  const tasks = useFetch<{ items: any[] }>(can("studio.use") ? "/api/tasks?status=todo&limit=6" : null);
  const appr = useFetch<{ items: any[] }>("/api/approvals");
  const posts = useFetch<{ items: any[] }>(can("studio.use") ? `/api/posts?from=${new Date().toISOString().slice(0, 10)}&limit=6` : null);
  if (!me) return null;
  const a = an.data; const t = a?.totals; const pending = appr.data?.items.filter((x: any) => x.status === "pending") ?? [];
  const palette = ["#7c5cff", "#2ea0ff", "#22c55e", "#f59e0b", "#ef4444", "#94a3b8"];
  const denied = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("denied");
  return (
    <div>
      <PageHeader title={`Welcome back, ${me.user.name.split(" ")[0]}`} desc={`${me.activeOrg?.name ?? ""}${brand ? ` · Active brand: ${brand.name}` : ""}`} actions={<><Link href="/studio/command" className="btn-primary">✦ AI Command Centre</Link><Link href="/studio/calendar" className="btn-ghost">Content calendar</Link></>} />
      {denied && <div className="card mb-4 border-red-400/40 text-sm text-red-300">You don&apos;t have permission to open that page with your role ({me.roleLabel}).</div>}
      {a?.hasDemoData && <div className="mb-4 flex items-center gap-2 text-xs text-mute"><DemoBadge /> Charts below include sample demo metrics. Replace them by importing your own on the Analytics page.</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Reach (30d)" value={t ? fmtNum(t.reach) : "—"} sub={a?.derived?.engagementRatePct != null ? `Engagement ${a.derived.engagementRatePct}%` : "No metrics yet"} />
        <Stat label="Conversions (30d)" value={t ? fmtNum(t.conversions) : "—"} sub={a?.derived?.costPerConversionCents ? `${fmtMoney(a.derived.costPerConversionCents)} per conversion` : undefined} accent="#2ea0ff" />
        <Stat label="Pending approvals" value={String(pending.length)} sub="Needs a decision" accent={pending.length ? "#f59e0b" : undefined} />
        <Stat label="AI credits" value={me.subscription ? String(me.subscription.credits) : "—"} sub={me.subscription ? `${me.subscription.planName} · ${me.subscription.mode === "simulated" ? "simulated billing" : "Stripe test"}` : "No plan"} accent="#7c5cff" />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <div className="card xl:col-span-2"><div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Reach & engagement — last 30 days</h2><Link className="text-sm text-violet-400" href="/studio/analytics">Open analytics →</Link></div>
          {a?.series?.length ? <LineChart labels={a.series.map((d: any) => d.day)} series={[{ name: "Reach", color: "#7c5cff", values: a.series.map((d: any) => d.reach) }, { name: "Engagement", color: "#2ea0ff", values: a.series.map((d: any) => d.engagement) }]} fmt={(n) => fmtNum(Math.round(n))} /> : <Empty>No analytics yet — import or enter metrics on the Analytics page.</Empty>}</div>
        <div className="card"><h2 className="mb-3 font-bold">Content pipeline</h2>{a?.content?.length ? <Donut items={a.content.map((c: any, i: number) => ({ label: c.status.replace(/_/g, " "), value: c.n, color: palette[i % palette.length] }))} /> : <Empty>No posts yet.</Empty>}</div>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="card"><div className="mb-3 flex justify-between"><h2 className="font-bold">Upcoming posts</h2><Link className="text-sm text-violet-400" href="/studio/calendar">Calendar →</Link></div>{!posts.data?.items.length ? <Empty>Nothing scheduled.</Empty> : <ul className="divide-y divide-line/60 text-sm">{posts.data.items.slice(0, 6).map((p: any) => <li key={p.id} className="flex items-center justify-between gap-2 py-2"><span className="truncate"><b>{fmtDate(p.scheduled_at)}</b> · {p.title}</span>{statusBadge(p.status)}</li>)}</ul>}</div>
        <div className="card"><div className="mb-3 flex justify-between"><h2 className="font-bold">Open tasks</h2><Link className="text-sm text-violet-400" href="/studio/tasks">All tasks →</Link></div>{!tasks.data?.items.length ? <Empty>All clear.</Empty> : <ul className="divide-y divide-line/60 text-sm">{tasks.data.items.map((x: any) => <li key={x.id} className="py-2">{x.title}<div className="text-xs text-mute">{x.due_date ? `Due ${fmtDate(x.due_date)}` : ""}{x.source === "ai" ? " · AI-suggested" : ""}</div></li>)}</ul>}</div>
        <div className="card"><div className="mb-3 flex justify-between"><h2 className="font-bold">Needs your approval</h2><Link className="text-sm text-violet-400" href="/studio/approvals">All →</Link></div>{!pending.length ? <Empty>Nothing pending.</Empty> : <ul className="divide-y divide-line/60 text-sm">{pending.slice(0, 5).map((x: any) => <li key={x.id} className="py-2">{x.summary}</li>)}</ul>}</div>
      </div>
      {a?.byChannel?.length ? <div className="card mt-5"><h2 className="mb-3 font-bold">Reach by channel</h2><BarChart items={a.byChannel.map((c: any) => ({ label: c.channel, value: c.reach }))} fmt={(n) => fmtNum(n)} /></div> : null}
    </div>
  );
}
