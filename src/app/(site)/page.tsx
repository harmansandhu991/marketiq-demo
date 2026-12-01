import Link from "next/link";
import { Section, SectionTitle } from "@/components/site/SiteChrome";
import { SERVICES, AGENCY_PLANS } from "@/lib/plans";
import { money } from "@/lib/util";

export default function Home() {
  return (
    <>
      <div className="hero-glow">
        <Section className="!py-20 sm:!py-28">
          <div className="max-w-3xl">
            <span className="badge-mute mb-5">Early-access build · all sample content is labelled DEMO</span>
            <h1 className="h1">Intelligent Marketing.<br /><span className="grad-text">Creative Technology.</span></h1>
            <p className="mt-6 max-w-2xl text-lg text-mute">MarketIQ AI is a done-for-you marketing agency and a subscription AI marketing studio. Strategy, content, photography, AI video, advertising and websites — planned with AI, reviewed by people, approved by you.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book-consultation" className="btn-primary">Book a free consultation</Link>
              <Link href="/request-quote" className="btn-ghost">Request a quote</Link>
              <Link href="/software" className="btn-ghost">Explore MarketIQ Studio →</Link>
            </div>
          </div>
        </Section>
      </div>
      <Section>
        <SectionTitle eyebrow="Two ways to work with us" title="Agency service or AI software — one platform" />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card"><div className="badge-mute">Division 1</div><h3 className="mt-3 text-xl font-bold">MarketIQ Agency</h3><p className="mt-2 text-mute">Done-for-you marketing. Tell us your goals and we plan, create and manage your marketing — with your approval before anything is published or spent. From {money(49900)}/month.</p><div className="mt-5 flex gap-3"><Link href="/services" className="btn-primary btn-sm">See services</Link><Link href="/pricing" className="btn-ghost btn-sm">Agency pricing</Link></div></div>
          <div className="card"><div className="badge-mute">Division 2</div><h3 className="mt-3 text-xl font-bold">MarketIQ Studio</h3><p className="mt-2 text-mute">Subscription AI marketing software for businesses, brands and creators: an AI marketing director, 13 specialist AI agents, content calendar, brand and campaign tools — web and Android. From {money(2900)}/month.</p><div className="mt-5 flex gap-3"><Link href="/software" className="btn-primary btn-sm">About Studio</Link><Link href="/studio-login" className="btn-ghost btn-sm">Try the demo</Link></div></div>
        </div>
      </Section>
      <Section>
        <SectionTitle eyebrow="What we do" title="Services built around growth" desc="Choose one service or combine them. Every plan starts with a clear strategy and ends with measurable reporting." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => <Link key={s.slug} href={`/services/${s.slug}`} className="card group transition hover:border-violet-500/60"><h3 className="font-bold group-hover:text-violet-300">{s.name}</h3><p className="mt-2 text-sm text-mute">{s.short}</p><span className="mt-4 inline-block text-sm font-semibold text-violet-400">Learn more →</span></Link>)}
        </div>
      </Section>
      <Section>
        <SectionTitle eyebrow="How it works" title="AI speed, human judgement, your approval" />
        <ol className="grid gap-4 md:grid-cols-4">
          {[["1", "Discover", "We learn your business, audience and goals."], ["2", "Plan", "AI-assisted strategy, calendar and budget — reviewed by a strategist."], ["3", "Create", "Content, photography, video and ads are drafted for your review."], ["4", "Approve & measure", "Nothing goes live or costs money without your sign-off. Monthly reporting."]].map(([n, t, d]) => <li key={n} className="card"><div className="grad-text text-3xl font-extrabold">{n}</div><h3 className="mt-2 font-bold">{t}</h3><p className="mt-1 text-sm text-mute">{d}</p></li>)}
        </ol>
      </Section>
      <Section>
        <SectionTitle eyebrow="Agency pricing (CAD / month)" title="Simple monthly plans" desc="Ad spend (money paid to ad platforms) is separate and only ever spent with your written authorisation." />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{AGENCY_PLANS.map((p) => <div key={p.id} className="card"><h3 className="font-bold">{p.name}</h3><div className="mt-2 text-3xl font-extrabold">{p.from && <span className="text-sm font-semibold text-mute">from </span>}{money(p.priceCents)}<span className="text-sm font-medium text-mute">/mo</span></div><p className="mt-2 text-sm text-mute">{p.blurb}</p></div>)}</div>
        <div className="mt-6"><Link href="/pricing" className="btn-primary">See full pricing</Link></div>
      </Section>
      <Section>
        <div className="card hero-glow text-center"><h2 className="h2">Ready to talk?</h2><p className="mx-auto mt-3 max-w-xl text-mute">Book a no-obligation consultation, or request a quote and we&apos;ll come back with a tailored plan.</p><div className="mt-6 flex justify-center gap-3"><Link href="/book-consultation" className="btn-primary">Book a consultation</Link><Link href="/contact" className="btn-ghost">Contact us</Link></div></div>
      </Section>
    </>
  );
}
