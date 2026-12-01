import { route } from "@/lib/http";
import { getDb, db } from "@/lib/db";
import { env } from "@/lib/env";
import fs from "node:fs";
import path from "node:path";
export const GET = route({ auth: "super" }, () => {
  const t0 = Date.now();
  const integrity = (getDb().prepare("PRAGMA integrity_check").get() as { integrity_check: string }).integrity_check;
  const tables = db.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
  const counts = Object.fromEntries(tables.map((t) => [t.name, db.get<{ n: number }>(`SELECT COUNT(*) n FROM ${t.name}`)?.n ?? 0]));
  let size = 0; try { size = fs.statSync(path.resolve(env.databasePath)).size; } catch { /* memory db */ }
  return { engine: "SQLite (node:sqlite)", version: db.get<{ v: string }>("SELECT sqlite_version() v")?.v, integrity, sizeBytes: size, queryMs: Date.now() - t0, migrations: db.all("SELECT * FROM _migrations ORDER BY name"), rowCounts: counts, node: process.version, uptimeSec: Math.round(process.uptime()), memoryMb: Math.round(process.memoryUsage().rss / 1048576) };
});
