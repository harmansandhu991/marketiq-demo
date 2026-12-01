import { db, parseJson } from "../db";
import { env } from "../env";
import { HttpError } from "../http";
import { uid, now, addDays } from "../util";
import { adjustCredits, recordUsage, CREDIT_COST, type CreditKind } from "../credits";
import { audit } from "../log";
import { getSetting, isDemoMode } from "../settings";
import { simulatedProvider } from "./simulated";
import { openaiProvider, xaiProvider, geminiProvider } from "./external";
import { AGENTS, agentById } from "./agents";
import { detectIndustry } from "./vocab";
import type { AIProvider, BrandCtx } from "./provider";

export function activeProvider(): AIProvider {
  if (isDemoMode()) return simulatedProvider;
  const id = getSetting<string>("ai_provider", env.aiProvider);
  const map: Record<string, { p: AIProvider; ok: boolean }> = { simulated: { p: simulatedProvider, ok: true }, openai: { p: openaiProvider, ok: !!env.openaiKey }, xai: { p: xaiProvider, ok: !!env.xaiKey }, gemini: { p: geminiProvider, ok: !!env.geminiKey } };
  const m = map[id];
  if (!m) throw new HttpError(503, `AI provider "${id}" is not implemented in this version.`, "provider_unavailable");
  if (!m.ok) throw new HttpError(503, `AI provider "${id}" is not configured on the server (missing API key).`, "provider_unconfigured");
  return m.p;
}

export function brandCtx(orgId: string, brandId?: string | null): { brand: BrandCtx; brandId: string | null } {
  if (brandId) {
    const b = db.get<{ id: string; name: string; industry: string; description: string | null; audience: string | null; voice: string | null; colors: string | null }>("SELECT * FROM brands WHERE id = ? AND org_id = ?", brandId, orgId);
    if (!b) throw new HttpError(404, "Brand not found", "not_found");
    return { brand: { name: b.name, industry: b.industry, description: b.description, audience: b.audience, voice: b.voice, colors: parseJson<string[]>(b.colors, []) }, brandId: b.id };
  }
  const first = db.get<{ id: string }>("SELECT id FROM brands WHERE org_id = ? ORDER BY created_at LIMIT 1", orgId);
  if (first) return brandCtx(orgId, first.id);
  return { brand: { name: "Your Business", industry: "general" }, brandId: null };
}

export interface RunOpts { orgId: string; userId: string; module: string; kind: string; agent?: string; brandId?: string | null; prompt: string; params?: Record<string, unknown>; creditKind?: CreditKind; skipCharge?: boolean }
export async function runGeneration(o: RunOpts) {
  const provider = activeProvider();
  const { brand, brandId } = brandCtx(o.orgId, o.brandId);
  const ck: CreditKind = o.creditKind ?? (agentById(o.agent || "")?.creditKind ?? "text");
  const credits = o.skipCharge ? 0 : CREDIT_COST[ck];
  if (credits) adjustCredits(o.orgId, -credits, `AI: ${o.module}/${o.kind}`);
  let res;
  try { res = await provider.generate({ kind: o.kind, prompt: o.prompt, brand, params: o.params }); }
  catch (e) { if (credits) adjustCredits(o.orgId, credits, `Refund: ${o.module}/${o.kind} failed`); throw e instanceof HttpError ? e : new HttpError(502, `AI provider error: ${(e as Error).message}`, "provider_error"); }
  const id = uid("gen");
  db.insert("generations", { id, org_id: o.orgId, brand_id: brandId, user_id: o.userId, module: o.module, kind: o.kind, agent: o.agent ?? null, prompt: o.prompt.slice(0, 2000), output: res.output, provider: provider.id, simulated: provider.simulated, credits, created_at: now() });
  recordUsage(o.orgId, o.userId, provider.id, res.model, `${o.module}/${o.kind}`, credits, provider.simulated, 0);
  return { id, kind: o.kind, provider: provider.id, simulated: provider.simulated, credits, output: res.output };
}

export async function runImage(o: { orgId: string; userId: string; brandId?: string | null; prompt: string; aspect?: string }) {
  const provider = activeProvider();
  if (!provider.generateImage) throw new HttpError(501, `Image generation is not implemented for provider "${provider.id}" in v0.1. Switch to the simulated provider.`, "not_implemented");
  const { brand, brandId } = brandCtx(o.orgId, o.brandId);
  adjustCredits(o.orgId, -CREDIT_COST.image, "AI: image");
  const img = await provider.generateImage({ kind: "image", prompt: o.prompt, brand, params: { aspect: o.aspect } });
  const id = uid("ast"); const svg = img.svg;
  db.insert("assets", { id, org_id: o.orgId, brand_id: brandId, kind: "generated_image", name: `${o.prompt.slice(0, 40) || "image"}.svg`, mime: "image/svg+xml", size: svg.length, storage_key: null, inline_svg: svg, simulated: true, created_by: o.userId, created_at: now() });
  recordUsage(o.orgId, o.userId, provider.id, img.model, "photo/image", CREDIT_COST.image, true, 0);
  return { id, name: `${o.prompt.slice(0, 40)}.svg`, simulated: true, credits: CREDIT_COST.image };
}

/** AI Command Centre: one instruction -> multi-agent plan. Everything is DRAFT; approvals are created for publishing and spend. */
export async function runCommand(opts: { orgId: string; userId: string; instruction: string; brandId?: string | null }) {
  const { orgId, userId, instruction } = opts;
  const { brand, brandId } = brandCtx(orgId, opts.brandId);
  const v = detectIndustry(instruction, brand.industry);
  const days = Math.min(60, Math.max(7, Number(instruction.match(/(\d{1,2})[- ]?day/i)?.[1] ?? 30)));
  const budgetMatch = instruction.match(/\$\s?([\d,]+)/); const budgetCents = budgetMatch ? Number(budgetMatch[1].replace(/,/g, "")) * 100 : 300000;
  adjustCredits(orgId, -CREDIT_COST.command, "AI command centre");
  const commandId = uid("cmd");
  const provider = activeProvider();
  const steps: { agent: string; summary: string; taskId: string }[] = [];
  const base = { orgId, userId, brandId, skipCharge: true as const };
  const log = async (agent: string, kind: string, module: string, params: Record<string, unknown> = {}) => {
    const r = await runGeneration({ ...base, module, kind, agent, prompt: instruction, params });
    const taskId = uid("at");
    db.insert("agent_tasks", { id: taskId, org_id: orgId, brand_id: brandId, agent, instruction, status: "completed", output: r.output, command_id: commandId, user_id: userId, created_at: now() });
    return { r, taskId };
  };
  const strat = await log("marketing_director", "strategy", "director", { goal: instruction });
  steps.push({ agent: "marketing_director", summary: "Strategy, pillars, channels and phases", taskId: strat.taskId });
  const plan = await log("social_media_manager", "campaign_plan", "social", { days });
  const posts = (plan.r.output.posts as { date: string; platform: string; title: string; caption: string; hashtags: string[] }[]) || [];
  steps.push({ agent: "social_media_manager", summary: `${days}-day content calendar with ${posts.length} draft posts`, taskId: plan.taskId });
  const cw = await log("copywriter", "captions", "social", { count: 5 });
  steps.push({ agent: "copywriter", summary: "5 alternative captions", taskId: cw.taskId });
  const ads = await log("advertising_specialist", "ad_concepts", "ads", { budgetCents });
  steps.push({ agent: "advertising_specialist", summary: "3 draft ad concepts (not live)", taskId: ads.taskId });
  const photo = await log("product_photographer", "shot_list", "photo");
  steps.push({ agent: "product_photographer", summary: "Photo shot list / asset requests", taskId: photo.taskId });
  const daily = await log("account_manager", "daily_tasks", "business");
  steps.push({ agent: "account_manager", summary: "Daily tasks", taskId: daily.taskId });

  const campaignId = uid("cmp");
  const startDate = posts[0]?.date ?? new Date().toISOString().slice(0, 10);
  db.insert("campaigns", { id: campaignId, org_id: orgId, brand_id: brandId, name: String(plan.r.output.title).slice(0, 120), goal: instruction.slice(0, 300), budget_cents: budgetCents, status: "pending_approval", start_date: startDate, end_date: posts[posts.length - 1]?.date ?? null, plan: { strategy: strat.r.output, ads: ads.r.output }, is_demo: isDemoMode(), created_at: now() });
  db.tx(() => {
    for (const p of posts) db.insert("posts", { id: uid("pst"), org_id: orgId, brand_id: brandId, campaign_id: campaignId, title: p.title, caption: p.caption, hashtags: (p.hashtags || []).join(" "), platform: p.platform, scheduled_at: `${p.date}T09:00:00.000Z`, status: "draft", created_by: userId, ai_generated: true, is_demo: isDemoMode(), created_at: now() });
    const shots = (photo.r.output.shots as { description: string }[]) || [];
    for (const s of shots.slice(0, 4)) db.insert("tasks", { id: uid("tsk"), org_id: orgId, brand_id: brandId, title: `Asset request: ${s.description}`, detail: "From AI command centre (photo brief)", status: "todo", due_date: addDays(new Date(), 5).toISOString().slice(0, 10), source: "ai", created_at: now() });
    (daily.r.output.tasks as { title: string }[]).forEach((t, i) => db.insert("tasks", { id: uid("tsk"), org_id: orgId, brand_id: brandId, title: t.title, status: "todo", due_date: addDays(new Date(), i).toISOString().slice(0, 10), source: "ai", created_at: now() }));
    db.insert("approvals", { id: uid("apr"), org_id: orgId, action: "publish", ref_type: "campaign", ref_id: campaignId, summary: `Approve publishing the ${days}-day campaign (${posts.length} posts) — nothing publishes until approved AND a publisher API is configured`, status: "pending", requested_by: userId, created_at: now() });
    db.insert("approvals", { id: uid("apr"), org_id: orgId, action: "spend_money", ref_type: "ad", ref_id: campaignId, summary: `Authorise ad budget of ${(budgetCents / 100).toLocaleString("en-CA", { style: "currency", currency: "CAD" })}? (v0.1 cannot spend: no ad account is connected)`, amount_cents: budgetCents, status: "pending", requested_by: userId, created_at: now() });
  });
  recordUsage(orgId, userId, provider.id, null, "command", CREDIT_COST.command, provider.simulated, 0);
  audit(orgId, userId, "ai.command", commandId, { instruction: instruction.slice(0, 200) });
  return { commandId, campaignId, industry: v.key, days, simulated: provider.simulated, provider: provider.id, credits: CREDIT_COST.command, steps, strategy: strat.r.output, ads: ads.r.output, captions: cw.r.output, counts: { posts: posts.length, tasks: 4 + 5, approvalsPending: 2 }, agentsUsed: [...new Set(steps.map((s) => s.agent))].map((a) => agentById(a)!.name), allAgents: AGENTS.length };
}
