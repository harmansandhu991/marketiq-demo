import { Section } from "@/components/site/SiteChrome";
export const metadata = { title: "Terms of Service" };
export default function Terms() {
  return (
    <Section><article className="max-w-3xl space-y-4 text-mute">
      <h1 className="h1 text-ink">Terms of Service</h1>
      <p className="badge-warn">Template draft for the v0.1 early-access build. Have it reviewed by a qualified lawyer before public launch.</p>
      <h2 className="text-xl font-bold text-ink">The services</h2><p>MarketIQ Agency provides marketing services under a written plan or quote. MarketIQ Studio is subscription software. Prices are in CAD and exclude applicable taxes and advertising spend.</p>
      <h2 className="text-xl font-bold text-ink">Approvals and spend</h2><p>We will not publish content on your behalf, send communications to your customers, or spend money on advertising without your explicit approval.</p>
      <h2 className="text-xl font-bold text-ink">AI output</h2><p>AI-generated output may be inaccurate or unsuitable. You are responsible for reviewing it before use. We make no guarantee of rankings, reach, leads or revenue.</p>
      <h2 className="text-xl font-bold text-ink">Early-access builds</h2><p>Features labelled DEMO, SIMULATED or TEST do not perform the real-world action they represent (for example, simulated billing takes no payment).</p>
      <h2 className="text-xl font-bold text-ink">Accounts</h2><p>Keep your credentials secure. You may cancel at any time; you can export and delete your data.</p>
      <h2 className="text-xl font-bold text-ink">Liability</h2><p>To the extent permitted by law, our liability is limited to the fees paid in the preceding 12 months. This section is a placeholder pending legal review.</p>
    </article></Section>
  );
}
