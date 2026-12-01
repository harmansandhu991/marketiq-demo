import { Section, SectionTitle } from "@/components/site/SiteChrome";
export const metadata = { title: "FAQ" };
const FAQ = [
  ["What currency are your prices in?", "All prices are in Canadian dollars (CAD)."],
  ["Does the price include advertising spend?", "No. Agency plans cover our work. Money paid to ad platforms is separate and we only spend it with your written authorisation."],
  ["Will you publish on my accounts without asking?", "No. Every post, email or campaign goes through your approval first."],
  ["Do you use AI?", "Yes, to plan and draft faster. People review the work. AI-generated material is labelled and we never present AI estimates as measured results."],
  ["Can you guarantee rankings, followers or sales?", "No. Nobody honestly can. We commit to clear plans, transparent reporting and steady improvement."],
  ["What is MarketIQ Studio?", "Our subscription software: an AI marketing director, 13 AI agents, content calendar, brand/product/photo/video tools and analytics — web and Android. Plans start at $29 CAD/month."],
  ["Is billing real in the Studio demo?", "In this early-access build billing is simulated (or Stripe test mode). No real charge is made."],
  ["Can I export or delete my data?", "Yes. In Studio → Settings you can export your data and delete your account."],
  ["How do I book a consultation?", "Use the Book a Consultation page and choose a weekday time slot (Vancouver time)."],
];
export default function Faq() {
  return (
    <Section><SectionTitle eyebrow="FAQ" title="Frequently asked questions" />
      <div className="max-w-3xl space-y-3">{FAQ.map(([q, a]) => <details key={q} className="card group"><summary className="cursor-pointer list-none font-semibold">{q}</summary><p className="mt-2 text-sm text-mute">{a}</p></details>)}</div>
    </Section>
  );
}
