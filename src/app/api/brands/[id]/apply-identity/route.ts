import { route, z, notFound } from "@/lib/http";
import { db, parseJson } from "@/lib/db";
import { audit } from "@/lib/log";
export const POST = route({ perm: "brands.manage", body: z.object({ generationId: z.string().max(60) }) }, (c) => {
  const g = db.get<{ output: string; kind: string }>("SELECT output, kind FROM generations WHERE id = ? AND org_id = ? AND kind = 'identity'", c.body.generationId, c.orgId);
  if (!g || !db.get("SELECT 1 x FROM brands WHERE id = ? AND org_id = ?", c.params.id, c.orgId)) throw notFound();
  const out = parseJson<{ palette?: { hex: string }[]; voice?: { tone?: string[] } }>(g.output, {});
  db.update("brands", c.params.id, { identity: out, colors: (out.palette || []).map((p) => p.hex), voice: out.voice?.tone?.join(", ") ?? null }, { col: "org_id", val: c.orgId });
  audit(c.orgId, c.auth.user.id, "brand.apply_identity", c.params.id, undefined, c.ip); return { ok: true };
});
