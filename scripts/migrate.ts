import fs from "node:fs";
for (const f of [".env.local", ".env"]) if (fs.existsSync(f)) { try { process.loadEnvFile(f); } catch {} }
import { getDb } from "../src/lib/db";
const d = getDb();
const rows = d.prepare("SELECT name, applied_at FROM _migrations ORDER BY name").all() as { name: string; applied_at: string }[];
console.log(`Database ready. Applied migrations: ${rows.map((r) => r.name).join(", ")}`);
