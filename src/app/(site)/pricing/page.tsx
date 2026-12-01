import Link from "next/link";
import { Section, SectionTitle } from "@/components/site/SiteChrome";
import { AGENCY_PLANS } from "@/lib/plans";
import { StudioPricing } from "@/components/site/StudioPricing";
import { money } from "@/lib/util";
export const metadata = { title: "Pricing" };
export default function Pricing() {
  return (
    <>
      <Section>
        <SectionTitle eyebrow="MarketIQ Agency" title="Done-for-you marketing — CAD per month" desc="Month-to-month plans. Ad spend is separate and only spent with your written authorisation. Need something different? Request a custom quote." />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {AGENCY_PLANS.map((p) => (
            <div key={p.id} className={`card flex flex-col ${p.id === "a_growth" ? "border-violet-500/70 shadow-glow" : ""}`}>
              <h3 className="text-lg font-bold">{p.name}</h3>
              <div className="mt-2 text-3xl font-extrabold">{p.from && <span className="text-sm font-semibold text-mute">from </span>}{money(p.priceCents)}<span className="text-sm font-medium text-mute">/mo</span></div>
              <p className="mt-3 text-sm text-mute">{p.blurb}</p>
              <ul className="mt-4 flex-1 list-disc space-y-1.5 pl-5 text-sm">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
              <Link href="/request-quote" className="btn-primary mt-5">{p.from ? "Request a custom quote" : "Request this plan"}</Link>
            </div>
          ))}
        </div>
      </Section>
      <Section id="studio">
        <SectionTitle eyebrow="MarketIQ Studio" title="AI marketing software — CAD per month" desc="Subscribe to the software and run your own marketing with an AI team." />
        <StudioPricing />
      </Section>
    </>
  );
}
