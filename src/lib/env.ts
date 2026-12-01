// Central environment access. No secrets are hardcoded anywhere in this codebase.
function bool(v: string | undefined, d = false) {
  if (v === undefined || v === "") return d;
  return ["1", "true", "yes", "on"].includes(v.toLowerCase());
}
export const env = {
  get databasePath() { return process.env.DATABASE_PATH || "./data/marketiq.db"; },
  get uploadDir() { return process.env.UPLOAD_DIR || "./data/uploads"; },
  get appUrl() { return process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000"; },
  get cookieSecure() { return bool(process.env.COOKIE_SECURE, false); },
  get devShowMailLinks() { return bool(process.env.DEV_SHOW_MAIL_LINKS, false); },
  get seedDemo() { return bool(process.env.SEED_DEMO, true); },
  get demoPassword() { return process.env.DEMO_PASSWORD || "Demo!2345-demo"; },
  get rateLimitDisabled() { return bool(process.env.RATE_LIMIT_DISABLED, false); },
  get stripeSecretKey() { return process.env.STRIPE_SECRET_KEY || ""; },
  get stripeWebhookSecret() { return process.env.STRIPE_WEBHOOK_SECRET || ""; },
  get googleClientId() { return process.env.GOOGLE_CLIENT_ID || ""; },
  get googleClientSecret() { return process.env.GOOGLE_CLIENT_SECRET || ""; },
  get openaiKey() { return process.env.OPENAI_API_KEY || ""; },
  get xaiKey() { return process.env.XAI_API_KEY || ""; },
  get geminiKey() { return process.env.GEMINI_API_KEY || ""; },
  get runwayKey() { return process.env.RUNWAY_API_KEY || ""; },
  get aiProvider() { return (process.env.AI_PROVIDER || "simulated").toLowerCase(); },
  get initialSuperAdminEmail() { return process.env.SUPER_ADMIN_EMAIL || ""; },
  get initialSuperAdminPassword() { return process.env.SUPER_ADMIN_PASSWORD || ""; },
};
