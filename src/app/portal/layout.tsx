import { requireAuth } from "@/lib/session-server";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle, ToastProvider } from "@/components/ui";
import { LogoutButton } from "@/components/LogoutButton";
export const dynamic = "force-dynamic";
export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const a = await requireAuth("/client-login", "portal.view");
  return (
    <ToastProvider><div className="min-h-screen"><header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3"><Link href="/portal"><Logo sub="Client portal" /></Link><div className="flex items-center gap-3 text-sm"><span className="hidden text-mute sm:inline">{a.user.name}</span><ThemeToggle /><LogoutButton /></div></header><main id="main" className="mx-auto max-w-5xl p-4 sm:p-6">{children}</main></div></ToastProvider>
  );
}
