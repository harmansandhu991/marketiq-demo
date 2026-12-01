import { Section, SectionTitle } from "@/components/site/SiteChrome";
import { LeadForm } from "@/components/site/LeadForm";
export const metadata = { title: "Book a Consultation" };
export default function Consult() {
  return (<Section><SectionTitle eyebrow="Book a consultation" title="Pick a time that suits you" desc="30-minute no-obligation call, Monday–Friday. Times are shown in Vancouver time. Once booked, a slot cannot be double-booked." /><div className="max-w-2xl"><LeadForm kind="consultation" /></div></Section>);
}
