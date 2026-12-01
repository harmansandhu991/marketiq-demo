import { Section, SectionTitle } from "@/components/site/SiteChrome";
import { LeadForm } from "@/components/site/LeadForm";
export const metadata = { title: "Request a Quote" };
export default async function Quote({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  return (<Section><SectionTitle eyebrow="Request a quote" title="Get a tailored quote" desc="Select the services you're interested in and tell us a little about your project." /><div className="max-w-2xl"><LeadForm kind="quote" initialService={service} /></div></Section>);
}
