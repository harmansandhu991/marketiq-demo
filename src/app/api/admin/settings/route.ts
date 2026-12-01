import { route, z } from "@/lib/http";
import { getSetting, setSetting, features, isDemoMode, DEFAULT_FEATURES } from "@/lib/settings";
import { providerCatalog } from "@/lib/ai/provider";
import { billingMode } from "@/lib/billing/stripe";
import { env } from "@/lib/env";
import { audit } from "@/lib/log";
export const GET = route({ auth: "super" }, () => ({
  demoMode: isDemoMode(), features: features(), aiProvider: getSetting<string>("ai_provider", env.aiProvider), providers: providerCatalog(),
  integrations: [
    { id: "stripe", label: "Stripe (test mode)", configured: !!env.stripeSecretKey, webhook: !!env.stripeWebhookSecret, mode: billingMode(), note: "Keys are read from server environment only." },
    { id: "google", label: "Google login", configured: !!(env.googleClientId && env.googleClientSecret), note: "Needs GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET." },
    { id: "openai", label: "OpenAI", configured: !!env.openaiKey, note: "" }, { id: "xai", label: "xAI Grok", configured: !!env.xaiKey, note: "" }, { id: "gemini", label: "Gemini", configured: !!env.geminiKey, note: "" }, { id: "runway", label: "Runway", configured: !!env.runwayKey, note: "Not implemented in v0.1" },
    { id: "social", label: "Social publishing APIs", configured: false, note: "Not implemented in v0.1" }, { id: "ads", label: "Ad platform APIs", configured: false, note: "Not implemented — no paid ad can be activated." }, { id: "email", label: "Email delivery", configured: false, note: "DEV MAIL LOG only; nothing is delivered." },
  ],
  defaultFeatures: DEFAULT_FEATURES,
}));
export const PUT = route({ auth: "super", body: z.object({ demoMode: z.boolean().optional(), features: z.record(z.string(), z.boolean()).optional(), aiProvider: z.enum(["simulated", "openai", "xai", "gemini"]).optional() }) }, (c) => {
  if (c.body.demoMode !== undefined) setSetting("demo_mode", c.body.demoMode);
  if (c.body.features) { const allowed = Object.keys(DEFAULT_FEATURES); setSetting("features", { ...features(), ...Object.fromEntries(Object.entries(c.body.features).filter(([k]) => allowed.includes(k))) }); }
  if (c.body.aiProvider) setSetting("ai_provider", c.body.aiProvider);
  audit(null, c.auth.user.id, "admin.settings_update", null, c.body, c.ip); return { ok: true };
});
