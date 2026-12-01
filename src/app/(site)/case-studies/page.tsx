import Link from "next/link";
import { Section, SectionTitle } from "@/components/site/SiteChrome";
export const metadata = { title: "Case Studies" };
export default function Cases() {
  return (
    <Section>
      <SectionTitle eyebrow="Case studies" title="Real case studies are coming" desc="We are a new agency and we will not invent client stories or results. Verified case studies — with client permission and real, sourced numbers — will be published here." />
      <div className="card hero-glow">
        <div className="flex items-center gap-2"><h2 className="text-lg font-bold">How every case study will be structured</h2><span className="badge-demo">TEMPLATE — NOT A REAL CLIENT</span></div>
        <div className="mt-4 grid gap-4 md:grid-cols-4">{[["Challenge", "The client's starting point and goal, in their words."], ["Approach", "What we did and which services were used."], ["Measurement", "Which metrics, from which tool, over which dates."], ["Result", "Reported numbers with sources — never estimates presented as facts."]].map(([t, d]) => <div key={t} className="rounded-xl border border-line bg-surface2 p-4"><h3 className="font-bold">{t}</h3><p className="mt-1 text-sm text-mute">{d}</p></div>)}</div>
      </div>
      <div className="mt-8"><Link href="/book-consultation" className="btn-primary">Talk to us about your goals</Link></div>
    </Section>
  );
}
