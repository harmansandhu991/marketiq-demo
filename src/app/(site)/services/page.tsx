import Link from "next/link";
import { Section, SectionTitle } from "@/components/site/SiteChrome";
import { SERVICES } from "@/lib/plans";
export const metadata = { title: "Services" };
export default function Services() {
  return (
    <Section>
      <SectionTitle eyebrow="Services" title="Everything your marketing needs" desc="Pick a single service or combine several in a monthly plan." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{SERVICES.map((s) => <Link key={s.slug} href={`/services/${s.slug}`} className="card transition hover:border-violet-500/60"><h2 className="text-lg font-bold">{s.name}</h2><p className="mt-2 text-sm text-mute">{s.detail}</p><span className="mt-4 inline-block text-sm font-semibold text-violet-400">Details →</span></Link>)}</div>
    </Section>
  );
}
