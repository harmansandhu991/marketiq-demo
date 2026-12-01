import { Section, SectionTitle } from "@/components/site/SiteChrome";
import { LeadForm } from "@/components/site/LeadForm";
export const metadata = { title: "Contact" };
export default function Contact() {
  return (<Section><SectionTitle eyebrow="Contact" title="Tell us what you need" desc="Send a message and we'll reply by email." /><div className="max-w-2xl"><LeadForm kind="contact" /></div></Section>);
}
