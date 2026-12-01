// Studio subscription plans (CAD). Credits/limits are product decisions made for v0.1 and are configurable here.
export type PlanId = "starter" | "professional" | "business" | "agency";
export interface Plan { id: PlanId; name: string; monthlyCents: number; credits: number; brands: number; seats: number; crm: boolean; blurb: string; features: string[] }
export const PLANS: Record<PlanId, Plan> = {
  starter: { id: "starter", name: "Starter", monthlyCents: 2900, credits: 100, brands: 1, seats: 1, crm: false, blurb: "For solo founders getting started.", features: ["1 brand", "1 seat", "100 AI credits / month", "All Studio modules", "Content calendar & exports"] },
  professional: { id: "professional", name: "Professional", monthlyCents: 7900, credits: 500, brands: 3, seats: 3, crm: false, blurb: "For growing businesses and creators.", features: ["3 brands", "3 seats", "500 AI credits / month", "Approval workflow", "Analytics & CSV/PDF export"] },
  business: { id: "business", name: "Business", monthlyCents: 14900, credits: 1500, brands: 10, seats: 10, crm: false, blurb: "For teams running several brands.", features: ["10 brands", "10 seats", "1,500 AI credits / month", "Competitor Intelligence", "Priority support"] },
  agency: { id: "agency", name: "Agency", monthlyCents: 29900, credits: 5000, brands: 50, seats: 25, crm: true, blurb: "For agencies managing clients.", features: ["50 brands", "25 seats", "5,000 AI credits / month", "Client management & approval portal", "Proposals, quotes, invoices"] },
};
export const PLAN_ORDER: PlanId[] = ["starter", "professional", "business", "agency"];
/** Annual billing = 10 x monthly price (two months free). */
export const priceFor = (p: PlanId, interval: "month" | "year") => (interval === "year" ? PLANS[p].monthlyCents * 10 : PLANS[p].monthlyCents);

// Agency (done-for-you) pricing, CAD / month.
export const AGENCY_PLANS = [
  { id: "a_starter", name: "Starter", priceCents: 49900, from: false, blurb: "A focused monthly marketing foundation.", features: ["Social media management (1 platform)", "8 posts per month", "Monthly performance summary", "Email support"] },
  { id: "a_growth", name: "Growth", priceCents: 99900, from: false, blurb: "More channels, more content, steady growth.", features: ["Social media management (2 platforms)", "16 posts per month", "Basic SEO optimisation", "Monthly strategy call"] },
  { id: "a_professional", name: "Professional", priceCents: 199900, from: false, blurb: "Multi-channel marketing with creative production.", features: ["Social media management (3 platforms)", "Commercial photo or AI video production", "Digital advertising management (ad spend separate)", "Bi-weekly strategy calls"] },
  { id: "a_enterprise", name: "Enterprise", priceCents: 399900, from: true, blurb: "Custom, full-service marketing for larger brands.", features: ["Custom multi-brand strategy", "Dedicated account manager", "Full creative + advertising + web", "Custom reporting & SLAs"] },
];

export const SERVICES = [
  { slug: "business-marketing", name: "Business Marketing", short: "Positioning, strategy and growth plans for your business.", detail: "We audit your market, define a clear positioning and build a practical marketing plan with measurable goals." },
  { slug: "brand-marketing", name: "Brand Marketing", short: "Identity, voice and a brand people remember.", detail: "Brand identity, messaging, voice and guidelines — applied consistently across every channel." },
  { slug: "product-marketing", name: "Product Marketing", short: "Launches, listings and messaging that sell.", detail: "Product positioning, launch plans, listing copy and creative for physical and digital products." },
  { slug: "influencer-marketing", name: "Influencer Marketing", short: "Creator research, briefs and campaign coordination.", detail: "We shortlist creators that fit your audience, write briefs and coordinate campaigns. All outreach is reviewed by you first." },
  { slug: "social-media-management", name: "Social Media Management", short: "Content planning, publishing and community care.", detail: "Content calendars, captions, creative and scheduling — with an approval step before anything goes live." },
  { slug: "commercial-photography", name: "Commercial Photography", short: "Product, food, lifestyle and brand photography.", detail: "Professional shoots and edited image libraries for web, social and advertising." },
  { slug: "ai-video-production", name: "AI Video Production", short: "Scripts, storyboards and AI-assisted video.", detail: "Short-form video from concept to delivery, using AI-assisted tools plus human direction and review." },
  { slug: "digital-advertising", name: "Digital Advertising", short: "Paid campaigns planned and managed with your sign-off.", detail: "Campaign structure, creative and optimisation. We never start spending without your written authorisation." },
  { slug: "website-development", name: "Website Development", short: "Fast, modern, conversion-focused websites.", detail: "Design and build of marketing sites and web apps, with analytics and SEO foundations in place." },
  { slug: "seo", name: "SEO", short: "Technical, on-page and content SEO.", detail: "Keyword research, on-page optimisation, technical fixes and content planning for sustainable organic growth." },
];
