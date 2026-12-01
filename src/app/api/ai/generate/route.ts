import { route, z, HttpError } from "@/lib/http";
import { runGeneration } from "@/lib/ai/service";
import { AGENTS } from "@/lib/ai/agents";
import { SIM_KINDS } from "@/lib/ai/simulated";
import type { CreditKind } from "@/lib/credits";

const KIND_CREDIT: Record<string, CreditKind> = { strategy: "strategy", campaign_plan: "plan", calendar: "plan", ad_concepts: "plan", analysis: "analysis", competitor_analysis: "analysis", seo_plan: "analysis", performance_summary: "analysis", chat: "text", captions: "text", hashtags: "text", video_package: "video", shot_list: "image", business_plan: "plan", product_marketing: "plan", identity: "text" };
const MODULES = ["director", "business", "brand", "product", "photo", "video", "influencer", "social", "ads", "competitor", "seo", "analytics"];
export const POST = route({ perm: "studio.use", rate: { key: "ai", limit: 40, windowMs: 60_000, by: "user" }, body: z.object({
  module: z.enum(MODULES as [string, ...string[]]), kind: z.string().max(40), brandId: z.string().max(60).nullable().optional(), agent: z.string().max(40).optional(),
  prompt: z.string().trim().max(2000).default(""), params: z.record(z.string(), z.union([z.string().max(500), z.number(), z.boolean()])).optional(),
}) }, async (c) => {
  if (!SIM_KINDS.includes(c.body.kind)) throw new HttpError(400, `Unknown kind "${c.body.kind}".`);
  if (c.body.agent && !AGENTS.some((a) => a.id === c.body.agent)) throw new HttpError(400, "Unknown agent.");
  return runGeneration({ orgId: c.orgId, userId: c.auth.user.id, module: c.body.module, kind: c.body.kind, agent: c.body.agent, brandId: c.body.brandId, prompt: c.body.prompt, params: c.body.params, creditKind: KIND_CREDIT[c.body.kind] ?? "text" });
});
