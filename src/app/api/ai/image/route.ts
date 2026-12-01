import { route, z } from "@/lib/http";
import { runImage } from "@/lib/ai/service";
export const POST = route({ perm: "studio.use", rate: { key: "ai-img", limit: 20, windowMs: 60_000, by: "user" }, body: z.object({ prompt: z.string().trim().min(1).max(500), brandId: z.string().max(60).nullable().optional(), aspect: z.enum(["1:1", "16:9", "9:16"]).optional() }) }, (c) =>
  runImage({ orgId: c.orgId, userId: c.auth.user.id, brandId: c.body.brandId, prompt: c.body.prompt, aspect: c.body.aspect }));
