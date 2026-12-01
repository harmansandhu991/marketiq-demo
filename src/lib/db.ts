import fs from "node:fs";
import path from "node:path";
import { env } from "./env";
// node:sqlite is a Node built-in (>=22.13). getBuiltinModule keeps bundlers from touching it.
type StmtParams = (string | number | bigint | null | Uint8Array)[];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Sqlite = any;
const g = globalThis as unknown as { __miqdb?: Sqlite };

function open(): Sqlite {
  const mod = (process as unknown as { getBuiltinModule: (n: string) => { DatabaseSync: new (p: string) => Sqlite } }).getBuiltinModule("node:sqlite");
  const file = env.databasePath;
  if (file !== ":memory:") fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  const db = new mod.DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  migrate(db);
  return db;
}

export function migrate(db: Sqlite) {
  db.exec("CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)");
  const dir = path.resolve(process.cwd(), "migrations");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  const done = new Set((db.prepare("SELECT name FROM _migrations").all() as { name: string }[]).map((r) => r.name));
  for (const f of files) {
    if (done.has(f)) continue;
    db.exec("BEGIN");
    try {
      db.exec(fs.readFileSync(path.join(dir, f), "utf8"));
      db.prepare("INSERT INTO _migrations(name, applied_at) VALUES (?, ?)").run(f, new Date().toISOString());
      db.exec("COMMIT");
    } catch (e) { db.exec("ROLLBACK"); throw e; }
  }
}

export function getDb(): Sqlite {
  if (!g.__miqdb) g.__miqdb = open();
  return g.__miqdb;
}
export function closeDb() { if (g.__miqdb) { g.__miqdb.close(); g.__miqdb = undefined; } }

export const db = {
  all<T = Record<string, unknown>>(sql: string, ...p: StmtParams): T[] { return getDb().prepare(sql).all(...p) as T[]; },
  get<T = Record<string, unknown>>(sql: string, ...p: StmtParams): T | undefined { return (getDb().prepare(sql).get(...p) as T | undefined) ?? undefined; },
  run(sql: string, ...p: StmtParams) { return getDb().prepare(sql).run(...p) as { changes: number | bigint; lastInsertRowid: number | bigint }; },
  tx<T>(fn: () => T): T {
    const d = getDb();
    const g2 = globalThis as unknown as { __miqtx?: number };
    const depth = g2.__miqtx ?? 0;
    const sp = `sp${depth}`;
    d.exec(depth === 0 ? "BEGIN IMMEDIATE" : `SAVEPOINT ${sp}`);
    g2.__miqtx = depth + 1;
    try { const r = fn(); g2.__miqtx = depth; d.exec(depth === 0 ? "COMMIT" : `RELEASE ${sp}`); return r; }
    catch (e) { g2.__miqtx = depth; d.exec(depth === 0 ? "ROLLBACK" : `ROLLBACK TO ${sp}; RELEASE ${sp}`); throw e; }
  },
  /** insert helper: db.insert("table", {col: val}) – JSON-encodes objects/arrays */
  insert(table: string, row: Record<string, unknown>) {
    const keys = Object.keys(row);
    const vals = keys.map((k) => { const v = row[k]; if (v === undefined) return null; if (typeof v === "boolean") return v ? 1 : 0; if (v !== null && typeof v === "object") return JSON.stringify(v); return v as string | number | null; });
    getDb().prepare(`INSERT INTO ${table} (${keys.join(",")}) VALUES (${keys.map(() => "?").join(",")})`).run(...vals);
  },
  update(table: string, id: string, patch: Record<string, unknown>, scope: { col: string; val: string } | null = null) {
    const keys = Object.keys(patch); if (!keys.length) return 0;
    const vals = keys.map((k) => { const v = patch[k]; if (v === undefined) return null; if (typeof v === "boolean") return v ? 1 : 0; if (v !== null && typeof v === "object") return JSON.stringify(v); return v as string | number | null; });
    let sql = `UPDATE ${table} SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE id = ?`;
    const params: StmtParams = [...vals, id];
    if (scope) { sql += ` AND ${scope.col} = ?`; params.push(scope.val); }
    return Number(getDb().prepare(sql).run(...params).changes);
  },
};
export const parseJson = <T = unknown>(s: unknown, d: T): T => { if (typeof s !== "string") return d; try { return JSON.parse(s) as T; } catch { return d; } };
