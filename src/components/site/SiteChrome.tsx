import Link from "next/link";
import { Logo } from "../Logo";
import { ThemeToggle } from "../ui";
import { SERVICES } from "@/lib/plans";

const NAV = [["Services", "/services"], ["Portfolio", "/portfolio"], ["Case Studies", "/case-studies"], ["Pricing", "/pricing"], ["MarketIQ Studio", "/software"], ["About", "/about"], ["Contact", "/contact"]];
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" aria-label="MarketIQ AI home"><Logo sub="Agency · Studio" /></Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map(([l, h]) => <Link key={h} href={h} className="rounded-lg px-3 py-2 text-sm font-medium text-mute hover:bg-surface2 hover:text-ink">{l}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/client-login" className="btn-ghost btn-sm hidden md:inline-flex">Client login</Link>
          <Link href="/studio-login" className="btn-ghost btn-sm hidden md:inline-flex">Studio login</Link>
          <Link href="/book-consultation" className="btn-primary btn-sm">Book a consultation</Link>
        </div>
      </div>
      <nav aria-label="Main (mobile)" className="flex gap-1 overflow-x-auto border-t border-line px-3 py-1.5 lg:hidden">
        {NAV.map(([l, h]) => <Link key={h} href={h} className="shrink-0 rounded-lg px-3 py-1.5 text-sm text-mute hover:bg-surface2 hover:text-ink">{l}</Link>)}
        <Link href="/client-login" className="shrink-0 rounded-lg px-3 py-1.5 text-sm text-mute">Client login</Link>
        <Link href="/studio-login" className="shrink-0 rounded-lg px-3 py-1.5 text-sm text-mute">Studio login</Link>
      </nav>
    </header>
  );
}
export function SiteFooter() {
  const col = (title: string, links: [string, string][]) => (
    <div><h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-mute">{title}</h3><ul className="space-y-2 text-sm">{links.map(([l, h]) => <li key={h}><Link href={h} className="text-ink/80 hover:text-ink">{l}</Link></li>)}</ul></div>
  );
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-5">
        <div className="md:col-span-2"><Logo /><p className="mt-3 max-w-sm text-sm text-mute">Intelligent Marketing. Creative Technology. A done-for-you marketing agency and AI marketing software. All prices in CAD.</p></div>
        {col("Services", SERVICES.slice(0, 6).map((s) => [s.name, `/services/${s.slug}`]))}
        {col("Company", [["About", "/about"], ["Portfolio", "/portfolio"], ["Case Studies", "/case-studies"], ["Pricing", "/pricing"], ["FAQ", "/faq"], ["Contact", "/contact"]])}
        {col("Get started", [["Request a Quote", "/request-quote"], ["Book a Consultation", "/book-consultation"], ["MarketIQ Studio", "/software"], ["Client Login", "/client-login"], ["Studio Login", "/studio-login"], ["Privacy", "/privacy"], ["Terms", "/terms"]])}
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-mute">© {new Date().getFullYear()} MarketIQ AI. Early-access build v0.1.0 — sample content is labelled DEMO.</div>
    </footer>
  );
}
export function Section({ children, className = "", id }: { children: React.ReactNode; className?: string; id?: string }) {
  return <section id={id} className={`mx-auto max-w-7xl px-4 py-14 ${className}`}>{children}</section>;
}
export function SectionTitle({ eyebrow, title, desc }: { eyebrow?: string; title: string; desc?: string }) {
  return <div className="mb-8 max-w-2xl">{eyebrow && <div className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-violet-400">{eyebrow}</div>}<h2 className="h2">{title}</h2>{desc && <p className="mt-3 text-mute">{desc}</p>}</div>;
}
