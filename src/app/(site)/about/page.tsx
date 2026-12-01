import { Section, SectionTitle } from "@/components/site/SiteChrome";
export const metadata = { title: "About" };
export default function About() {
  return (
    <Section>
      <SectionTitle eyebrow="About" title="Intelligent Marketing. Creative Technology." />
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card space-y-3 text-mute"><h3 className="text-lg font-bold text-ink">Who we are</h3><p>MarketIQ AI is a new marketing company with two divisions that share one platform: <b className="text-ink">MarketIQ Agency</b>, a done-for-you marketing agency, and <b className="text-ink">MarketIQ Studio</b>, subscription AI marketing software.</p><p>We are at an early stage, so you will not find invented client logos, testimonials or awards on this site. When we have real, permissioned results to share, they will appear in Case Studies with sources.</p></div>
        <div className="card space-y-3 text-mute"><h3 className="text-lg font-bold text-ink">How we use AI</h3><p>AI helps us plan faster and produce more options. People review the work, and <b className="text-ink">you approve</b> anything that is published, sent to your customers, or costs money.</p><p>We are open about what is automated: AI-generated content is labelled, and we do not make unverifiable claims about results.</p></div>
        <div className="card space-y-2 text-mute"><h3 className="text-lg font-bold text-ink">Our principles</h3><ul className="list-disc space-y-1 pl-5"><li>Honest reporting — real data only, assumptions labelled</li><li>Your approval before publishing, sending or spending</li><li>Your data stays yours: export or delete it at any time</li><li>Clear CAD pricing, no hidden fees</li></ul></div>
        <div className="card space-y-2 text-mute"><h3 className="text-lg font-bold text-ink">Serving a global market</h3><p>We work with businesses, brands and creators worldwide. Prices are in Canadian dollars (CAD). Consultations are booked in Vancouver time.</p></div>
      </div>
    </Section>
  );
}
