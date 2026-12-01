// Boots a production server on a throw-away database and runs the HTTP integration tests against it.
// Prereq: `npm run build`. Usage: npm run test:http
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const port = process.env.TEST_PORT || "3199";
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "miq-test-"));
const env = { ...process.env, DATABASE_PATH: path.join(dir, "test.db"), UPLOAD_DIR: path.join(dir, "uploads"), APP_URL: `http://localhost:${port}`, SEED_DEMO: "true", DEMO_PASSWORD: "Demo!2345-demo", DEV_SHOW_MAIL_LINKS: "true", RATE_LIMIT_DISABLED: "false", STRIPE_WEBHOOK_SECRET: "whsec_test_integration", STRIPE_SECRET_KEY: "", NODE_ENV: "production", TEST_BASE_URL: `http://localhost:${port}` };
const sh = (cmd, args) => spawnSync(cmd, args, { env, stdio: "inherit" });
if (sh("npx", ["tsx", "scripts/migrate.ts"]).status !== 0 || sh("npx", ["tsx", "scripts/seed.ts"]).status !== 0) process.exit(2);
const srv = spawn("npx", ["next", "start", "-p", port], { env, stdio: ["ignore", "pipe", "pipe"] });
let log = ""; srv.stdout.on("data", (d) => (log += d)); srv.stderr.on("data", (d) => (log += d));
for (let i = 0; i < 60; i++) { try { const r = await fetch(`http://localhost:${port}/api/health`); if (r.ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const t = spawnSync("npx", ["tsx", "--test", ...(process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync("tests/http").filter((f) => f.endsWith(".test.ts")).map((f) => "tests/http/" + f))], { env, stdio: "inherit" });
srv.kill("SIGTERM"); fs.writeFileSync("/tmp/http-server.log", log); fs.rmSync(dir, { recursive: true, force: true });
process.exit(t.status ?? 1);
