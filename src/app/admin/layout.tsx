import Link from "next/link";
import { requireSuper } from "@/lib/session-server";
import { Logo } from "@/components/Logo";
import { ThemeToggle, ToastProvider } from "@/components/ui";
export const dynamic = "force-dynamic";
const NAV = [["/admin", "Overview"], ["/admin/users", "Users"], ["/admin/subscribers", "Subscribers & credits"], ["/studio/clients", "Clients ↗"], ["/studio/leads", "Leads ↗"], ["/admin/finance", "Revenue & expenses"], ["/admin/ai-usage", "AI usage & costs"], ["/admin/tickets", "Support tickets"], ["/admin/settings", "Settings & integrations"], ["/admin/coupons", "Coupons"], ["/admin/announcements", "Announcements"], ["/admin/logs", "Audit & security logs"], ["/admin/mail", "Dev mail log"], ["/admin/health", "Database health"]];
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireSuper();
  return (
    <ToastProvider><div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-b border-line bg-surface p-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <Link href="/admin"><Logo sub="Super Admin" /></Link>
        <nav aria-label="Admin" className="mt-5 flex gap-1 overflow-x-auto lg:flex-col">{NAV.map(([h, l]) => <Link key={h} href={h} className="shrink-0 rounded-xl px-3 py-2 text-sm font-medium text-mute hover:bg-surface2 hover:text-ink">{l}</Link>)}</nav>
        <div className="mt-5 flex gap-2"><Link href="/studio" className="btn-ghost btn-sm">← Studio</Link><ThemeToggle /></div>
      </aside>
      <main id="main" className="min-w-0 p-4 sm:p-6">{children}</main>
    </div></ToastProvider>
  );
}
