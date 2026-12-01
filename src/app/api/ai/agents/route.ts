import { route } from "@/lib/http";
import { db } from "@/lib/db";
import { AGENTS } from "@/lib/ai/agents";
import { activeProvider } from "@/lib/ai/service";
import { providerCatalog } from "@/lib/ai/provider";
export const GET = route({ perm: "studio.use" }, (c) => {
  const stats = db.all<{ agent: string; n: number; last: string }>("SELECT agent, COUNT(*) n, MAX(created_at) last FROM agent_tasks WHERE org_id = ? GROUP BY agent", c.orgId);
  let active = "simulated"; try { active = activeProvider().id; } catch { active = "unavailable"; }
  return { agents: AGENTS.map((a) => ({ ...a, tasks: stats.find((s) => s.agent === a.id)?.n ?? 0, lastRun: stats.find((s) => s.agent === a.id)?.last ?? null })), activeProvider: active, providers: providerCatalog() };
});
