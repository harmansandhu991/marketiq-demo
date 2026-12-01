// Boots a production server on a throw-away DB and runs the real-browser suites (needs Chrome: set CHROME_PATH if not /usr/bin/google-chrome).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const port = process.env.TEST_PORT || "3200"; const dir = fs.mkdtempSync(path.join(os.tmpdir(), "miq-br-"));
const env = { ...process.env, DATABASE_PATH: path.join(dir, "b.db"), UPLOAD_DIR: path.join(dir, "up"), APP_URL: `http://localhost:${port}`, SEED_DEMO: "true", DEV_SHOW_MAIL_LINKS: "true", BASE: `http://localhost:${port}`, NODE_ENV: "production" };
const run = (c, a) => spawnSync(c, a, { env, stdio: "inherit" });
run("npx", ["tsx", "scripts/migrate.ts"]); run("npx", ["tsx", "scripts/seed.ts"]);
const srv = spawn("npx", ["next", "start", "-p", port], { env, stdio: "ignore" });
for (let i = 0; i < 60; i++) { try { if ((await fetch(env.BASE + "/api/health")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const a = run("node", ["tests/browser/flows.mjs"]); const b = run("node", ["tests/browser/crawl.mjs", ...(process.argv.includes("shots") ? ["shots"] : [])]);
srv.kill("SIGTERM"); fs.rmSync(dir, { recursive: true, force: true }); process.exit(a.status || b.status || 0);
