import { route, z, HttpError } from "@/lib/http";
import { runCommand } from "@/lib/ai/service";
import { features } from "@/lib/settings";
export const POST = route({ perm: "studio.use", rate: { key: "ai-cmd", limit: 10, windowMs: 60_000, by: "user" }, body: z.object({ instruction: z.string().trim().min(8).max(1000), brandId: z.string().max(60).nullable().optional() }) }, (c) => {
  if (!features().ai_command_centre) throw new HttpError(403, "The AI command centre is disabled by the administrator.");
  return runCommand({ orgId: c.orgId, userId: c.auth.user.id, instruction: c.body.instruction, brandId: c.body.brandId });
});
