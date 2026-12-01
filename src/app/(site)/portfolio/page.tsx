import { Section, SectionTitle } from "@/components/site/SiteChrome";
import { svgArt } from "@/lib/ai/simulated";
export const metadata = { title: "Portfolio" };
const ITEMS = [["Brand identity concept", "Maple & Fig Bistro", "Brand Marketing"], ["Social campaign concept", "Northwind Fitness", "Social Media Management"], ["Product launch visuals", "Aurora Candle Co", "Product Marketing"], ["Website hero concept", "Harbour Dental", "Website Development"], ["AI video storyboard frame", "Peak Trail Outfitters", "AI Video Production"], ["Ad creative concept", "Juniper Coffee Roasters", "Digital Advertising"]];
export default function Portfolio() {
  return (
    <Section>
      <SectionTitle eyebrow="Portfolio" title="Sample work (DEMO)" desc="We don't yet have client work cleared for public display. These are illustrative concepts for fictional brands, generated with our own tools, so you can see the style of deliverables. They are not client results." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map(([t, b, s]) => (
          <figure key={t} className="card !p-0 overflow-hidden">
            <div className="aspect-[4/3] w-full overflow-hidden" dangerouslySetInnerHTML={{ __html: svgArt({ name: b, industry: "general" }, t, 800, 600).replace('width="800" height="600"', 'width="100%" height="100%" preserveAspectRatio="xMidYMid slice"') }} />
            <figcaption className="p-4"><div className="flex items-center justify-between"><h3 className="font-bold">{t}</h3><span className="badge-demo">DEMO</span></div><p className="mt-1 text-sm text-mute">{b} (fictional) · {s}</p></figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
