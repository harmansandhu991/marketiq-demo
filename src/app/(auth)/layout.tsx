import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle, ToastProvider } from "@/components/ui";
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider><div className="hero-glow min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4"><Link href="/"><Logo sub="Agency · Studio" /></Link><ThemeToggle /></header>
      <main id="main" className="mx-auto max-w-7xl px-4 py-8">{children}</main>
    </div></ToastProvider>
  );
}
