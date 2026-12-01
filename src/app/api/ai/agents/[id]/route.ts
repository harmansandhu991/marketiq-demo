import { route, z, notFound } from "@/lib/http";
import { db, parseJson } from "@/lib/db";
import { agentById } from "@/lib/ai/agents";
import { runGeneration } from "@/lib/ai/service";
import { uid, now } from "@/lib/util";
export const GET = route({ perm: "studio.use" }, (c) => {
  const a = agentById(c.params.id); if (!a) throw notFound("Agent not found");
  return { agent: a, history: db.all<{ output: string }>("SELECT * FROM agent_tasks WHERE org_id = ? AND agent = ? ORDER BY created_at DESC LIMIT 25", c.orgId, a.id).map((r) => ({ ...r, output: parseJson(r.output, null) })) };
});
export const POST = route({ perm: "studio.use", rate: { key: "ai", limit: 40, windowMs: 60_000, by: "user" }, body: z.object({ instruction: z.string().trim().min(3).max(1000), kind: z.string().max(40).optional(), brandId: z.string().max(60).nullable().optional() }) }, async (c) => {
  const a = agentById(c.params.id); if (!a) throw notFound("Agent not found");
  const kind = c.body.kind && a.kinds.includes(c.body.kind) ? c.body.kind : a.kinds[0];
  const r = await runGeneration({ orgId: c.orgId, userId: c.auth.user.id, module: a.module, kind, agent: a.id, brandId: c.body.brandId, prompt: c.body.instruction, creditKind: a.creditKind });
  db.insert("agent_tasks", { id: uid("at"), org_id: c.orgId, brand_id: c.body.brandId ?? null, agent: a.id, instruction: c.body.instruction, status: "completed", output: r.output, user_id: c.auth.user.id, created_at: now() });
  return r;
});
