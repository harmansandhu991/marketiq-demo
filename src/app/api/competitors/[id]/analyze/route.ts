import { route, notFound } from "@/lib/http";
import { db } from "@/lib/db";
import { runGeneration } from "@/lib/ai/service";
import { features } from "@/lib/settings";
import { HttpError } from "@/lib/http";
export const POST = route({ perm: "studio.use", rate: { key: "ai", limit: 40, windowMs: 60_000, by: "user" } }, async (c) => {
  if (!features().competitor_intel) throw new HttpError(403, "Competitor Intelligence is disabled by the administrator.");
  const comp = db.get<{ id: string; name: string; brand_id: string | null }>("SELECT id,name,brand_id FROM competitors WHERE id=? AND org_id=?", c.params.id, c.orgId); if (!comp) throw notFound();
  const r = await runGeneration({ orgId: c.orgId, userId: c.auth.user.id, module: "competitor", kind: "competitor_analysis", agent: "competitor_analyst", brandId: comp.brand_id, prompt: `Competitor analysis for ${comp.name}`, params: { competitor: comp.name } });
  db.update("competitors", comp.id, { ai_analysis: r.output }, { col: "org_id", val: c.orgId });
  return { ok: true, analysis: r.output, simulated: r.simulated };
});
