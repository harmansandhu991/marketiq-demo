import { z, type ZodObject, type ZodRawShape } from "zod";
import { db } from "./db";
import { route, notFound, type Ctx } from "./http";
import { uid, now } from "./util";
import { audit } from "./log";
import type { Perm } from "./rbac";

interface CrudCfg<S extends ZodRawShape> {
  table: string; perm: Perm; schema: ZodObject<S>; orderBy?: string; audit?: string;
  filters?: string[];            // query-string filters allowed (column names)
  jsonCols?: string[];
  beforeCreate?: (c: Ctx, data: Record<string, unknown>) => void;
  demoFlag?: boolean;
  writePerm?: Perm;
  gate?: (c: Ctx) => void;
}
const parseRow = (row: Record<string, unknown>, jsonCols: string[] = []) => { const o = { ...row }; for (const k of jsonCols) if (typeof o[k] === "string") { try { o[k] = JSON.parse(o[k] as string); } catch { /* keep */ } } return o; };

export function collection<S extends ZodRawShape>(cfg: CrudCfg<S>) {
  const GET = route({ perm: cfg.perm }, (c) => {
    cfg.gate?.(c as Ctx);
    const where = ["org_id = ?"]; const params: (string | number)[] = [c.orgId];
    for (const f of cfg.filters ?? []) { const v = c.query.get(f); if (v) { where.push(`${f} = ?`); params.push(v); } }
    const limit = Math.min(500, Number(c.query.get("limit")) || 200);
    return { items: db.all(`SELECT * FROM ${cfg.table} WHERE ${where.join(" AND ")} ORDER BY ${cfg.orderBy ?? "created_at DESC"} LIMIT ${limit}`, ...params).map((r) => parseRow(r, cfg.jsonCols)) };
  });
  const POST = route({ perm: cfg.writePerm ?? cfg.perm, body: cfg.schema }, (c) => {
    cfg.gate?.(c as Ctx);
    const data = { ...(c.body as Record<string, unknown>) };
    cfg.beforeCreate?.(c as Ctx, data);
    const id = uid(cfg.table.slice(0, 3));
    db.insert(cfg.table, { id, org_id: c.orgId, ...data, created_at: now() });
    audit(c.orgId, c.auth.user.id, `${cfg.table}.create`, id, undefined, c.ip);
    return { item: parseRow(db.get(`SELECT * FROM ${cfg.table} WHERE id = ?`, id)!, cfg.jsonCols) };
  });
  return { GET, POST };
}
export function item<S extends ZodRawShape>(cfg: CrudCfg<S>) {
  const find = (c: Ctx) => { cfg.gate?.(c); const r = db.get<Record<string, unknown>>(`SELECT * FROM ${cfg.table} WHERE id = ? AND org_id = ?`, c.params.id, c.orgId); if (!r) throw notFound(); return r; };
  const GET = route({ perm: cfg.perm }, (c) => ({ item: parseRow(find(c as Ctx), cfg.jsonCols) }));
  const PATCH = route({ perm: cfg.writePerm ?? cfg.perm, body: cfg.schema.partial() }, (c) => {
    find(c as Ctx);
    db.update(cfg.table, c.params.id, c.body as Record<string, unknown>, { col: "org_id", val: c.orgId });
    audit(c.orgId, c.auth.user.id, `${cfg.table}.update`, c.params.id, c.body, c.ip);
    return { item: parseRow(find(c as Ctx), cfg.jsonCols) };
  });
  const DELETE = route({ perm: cfg.writePerm ?? cfg.perm }, (c) => {
    find(c as Ctx);
    db.run(`DELETE FROM ${cfg.table} WHERE id = ? AND org_id = ?`, c.params.id, c.orgId);
    audit(c.orgId, c.auth.user.id, `${cfg.table}.delete`, c.params.id, undefined, c.ip);
    return { ok: true };
  });
  return { GET, PATCH, DELETE };
}
export { z };
