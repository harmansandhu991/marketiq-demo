import Link from "next/link";
import { notFound } from "next/navigation";
import { Section } from "@/components/site/SiteChrome";
import { SERVICES } from "@/lib/plans";
export function generateStaticParams() { return SERVICES.map((s) => ({ slug: s.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const s = SERVICES.find((x) => x.slug === slug); return { title: s?.name ?? "Service" }; }
const INCLUDED: Record<string, string[]> = {
  "business-marketing": ["Market & competitor review (from public information)", "Positioning and offer packaging", "90-day marketing roadmap", "KPI and tracking setup"],
  "brand-marketing": ["Brand identity: palette, typography, logo direction", "Voice and messaging guide", "Brand guidelines document", "Asset library setup"],
  "product-marketing": ["Product positioning & USPs", "Launch plan and listing copy", "Product creative briefs", "Post-launch review"],
  "influencer-marketing": ["Creator shortlist matched to your audience", "Campaign briefs and deliverable lists", "Outreach drafts for your approval", "Disclosure/compliance checklist"],
  "social-media-management": ["Monthly content calendar", "Captions, hashtags and creative", "Approval workflow before anything is published", "Monthly performance summary"],
  "commercial-photography": ["Shot list and art direction", "Product, food, lifestyle or team photography", "Edited, web-ready image library", "Usage-rights summary"],
  "ai-video-production": ["Concept, script and storyboard", "AI-assisted production with human direction", "Subtitles and multiple aspect ratios", "Revision round"],
  "digital-advertising": ["Campaign structure and audience plan", "Ad creative and copy", "Optimisation reports", "Spend only with your written authorisation"],
  "website-development": ["Design and build of a fast, responsive site", "SEO and analytics foundations", "Content and form setup", "Handover and training"],
  "seo": ["Keyword research", "Technical and on-page fixes", "Content plan", "Monthly progress reporting (no guaranteed rankings)"],
};
export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const s = SERVICES.find((x) => x.slug === slug); if (!s) notFound();
  return (
    <Section>
      <Link href="/services" className="text-sm text-mute hover:text-ink">← All services</Link>
      <h1 className="h1 mt-3">{s.name}</h1><p className="mt-4 max-w-2xl text-lg text-mute">{s.detail}</p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="card"><h2 className="text-lg font-bold">What&apos;s included</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-mute">{(INCLUDED[s.slug] ?? []).map((i) => <li key={i}>{i}</li>)}</ul></div>
        <div className="card"><h2 className="text-lg font-bold">Next step</h2><p className="mt-2 text-mute">Tell us about your goals and we&apos;ll scope this service into a plan or a one-off project. No obligation.</p><div className="mt-5 flex flex-wrap gap-3"><Link className="btn-primary" href={`/request-quote?service=${s.slug}`}>Request a quote</Link><Link className="btn-ghost" href="/book-consultation">Book a consultation</Link><Link className="btn-ghost" href="/pricing">See pricing</Link></div></div>
      </div>
    </Section>
  );
}
