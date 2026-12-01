import Link from "next/link";
import { Section, SectionTitle } from "@/components/site/SiteChrome";
import { StudioPricing } from "@/components/site/StudioPricing";
import { AGENTS } from "@/lib/ai/agents";
export const metadata = { title: "MarketIQ Studio" };
const MODS = [["AI Marketing Director", "Analysis, strategy, personas, SWOT, campaign and budget plans, daily tasks and a chat assistant."], ["Business Marketing Studio", "Offer ladders, channel mix and 90-day roadmaps."], ["Brand Studio", "Identity, palettes, typography, voice, guidelines, names and taglines."], ["Product Marketing Studio", "Positioning, listings, launch plans."], ["AI Photography Studio", "Shot lists, image prompts, simulated image generation, uploads."], ["AI Video Studio", "Scripts, storyboards, voiceover text and subtitles."], ["Influencer & Creator Studio", "Creator CRM, briefs and outreach drafts."], ["Social Media Manager", "Captions, hashtags, calendar, approvals, scheduling."], ["Advertising Studio", "Draft ad concepts and budget plans — never spends without authorisation."], ["Competitor Intelligence", "Your verified facts kept separate from AI hypotheses."], ["Content Calendar", "Day/week/month views, drag-and-drop, approvals, CSV/ICS export."], ["Agency Client Management", "Clients, leads, projects, proposals, quotes, invoices, client approval portal."], ["Analytics & Reporting", "Charts from your recorded metrics, CSV/Excel/PDF export."]];
export default function Software() {
  return (
    <>
      <div className="hero-glow"><Section className="!py-16"><span className="badge-sim">MarketIQ Studio</span><h1 className="h1 mt-4">Your AI marketing team,<br /><span className="grad-text">in one workspace.</span></h1><p className="mt-5 max-w-2xl text-lg text-mute">Thirteen specialist AI agents, one command centre, and an approval workflow so nothing is published, sent or spent without you. Web and Android.</p><div className="mt-7 flex flex-wrap gap-3"><Link href="/register" className="btn-primary">Create a free test workspace</Link><Link href="/studio-login" className="btn-ghost">Try the demo account</Link></div><p className="mt-4 text-xs text-mute">Early-access: AI output is simulated by default; billing is simulated/test mode. Everything is labelled.</p></Section></div>
      <Section><SectionTitle eyebrow="Modules" title="Thirteen modules" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{MODS.map(([t, d], i) => <div key={t} className="card"><div className="text-xs font-bold text-violet-400">MODULE {String.fromCharCode(65 + i)}</div><h3 className="mt-1 font-bold">{t}</h3><p className="mt-1 text-sm text-mute">{d}</p></div>)}</div></Section>
      <Section><SectionTitle eyebrow="AI workforce" title="Thirteen AI agents" /><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{AGENTS.map((a) => <div key={a.id} className="card !p-4"><h3 className="font-bold">{a.name}</h3><p className="mt-1 text-xs text-mute">{a.responsibilities.slice(0, 3).join(" · ")}</p></div>)}</div></Section>
      <Section><SectionTitle eyebrow="Android" title="Install on your phone" desc="A debug build of the Android app connects to your MarketIQ server. See the installation guide for sideloading steps." /></Section>
      <Section id="pricing"><SectionTitle eyebrow="Pricing" title="Plans (CAD)" /><StudioPricing /></Section>
    </>
  );
}
