# MarketIQ AI — build progress (survives interruptions)

Owner request: build MarketIQ AI end-to-end on this box (not via a cloud agent). Repo: /workspace/marketiq-ai

## Stage checklist
- [x] 1 Inspect env (Node 24, npm 11, SQLite via node:sqlite works; JDK17 + Android SDK installing to /workspace/android-sdk)
- [x] 2 Architecture/repo scaffold (Next 15 + TS + Tailwind 3, node:sqlite, zod)
- [x] 3 DB schema/migrations/auth libs, seed script
- [x] 6 AI abstraction + 13 agents + command centre (simulated provider)
- [x] 8 Billing core (simulated + Stripe-test code, webhook verifier)
- [x] API routes: auth, studio, AI, billing, CRM, portal, admin
- [x] 4 Agency website pages
- [x] 5 Studio dashboard + modules UI
- [x] 7 Client portal + admin UI
- [x] 9 Android: APK built (builds/MarketIQ-Studio-v0.1.0-debug.apk); not run on a device
- [x] 10 Tests (unit + HTTP) -> MarketIQ-Test-Report.md
- [x] 11 Bug fixes (ongoing)
- [x] 12 Artifacts (zip, docs)
- [x] 13 Docker (untested) + install guide

## How to resume
cd /workspace/marketiq-ai && git log --oneline | head; npm run setup; npm run dev
Android toolchain: /workspace/android-sdk (jdk/, sdk/) — see setup-sdk.sh

## Notes / decisions
- DB: SQLite through Node built-in `node:sqlite` (needs Node >= 22.13) — no native modules; Postgres not implemented (schema is portable SQL).
- Nothing is ever sent/published/spent: mail -> mail_log, social publishing & ads not implemented, billing simulated / Stripe TEST only.
- Helper to write many files: scripts/dev/wb.py (bundle format "//// FILE: path").

## Status 2026-12-01 12:10 PT
- 8 unit tests, 39 HTTP tests, 66-page browser crawl pass on prod build. Android shell in android-app/ (Capacitor); building APK.
