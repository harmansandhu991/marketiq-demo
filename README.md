# MarketIQ AI — v0.1.0 (early-access / demo build)

**Intelligent Marketing. Creative Technology.** Currency: CAD.

Two products on one backend, one database, one login and one admin:

1. **MarketIQ Agency** — public done-for-you marketing agency website (services, pricing, portfolio, quote / consultation forms, lead management).
2. **MarketIQ Studio** — subscription AI marketing software (web + Android): AI Marketing Director, Brand/Product/Photo/Video studios, 13-agent AI workforce + command centre, calendar, approvals, competitor intel, analytics, billing, agency CRM, client portal and Super Admin.

> **Honesty notice.** This is a v0.1 build that runs in **Demo Mode** by default. AI output is produced by a built-in **simulated** provider, billing is **simulated** (Stripe *test* mode is wired but needs your test keys), email goes to an in-app **dev mail log** (nothing is ever sent), nothing is ever published to social networks and no ad money can be spent. Every simulated area is labelled in the UI. See `documentation/MarketIQ-Feature-Status.md` for the exact status of every feature.

## Quick start (Windows / macOS / Linux)

Requirements: **Node.js 22.13 or newer** (uses the built-in `node:sqlite`; no database server, no native modules).

```bash
npm install
cp .env.example .env.local        # Windows (cmd): copy .env.example .env.local
npm run setup                     # creates the SQLite DB, applies migrations, seeds DEMO data
npm run build && npm start        # http://localhost:3000   (or: npm run dev)
```

Full instructions (Windows, phone access, Docker, Android APK): `documentation/MarketIQ-Installation-Guide.md`. Free online test deployment on Render: `documentation/Deploy-Render-Free.md`.

## Demo accounts (created by `npm run setup`, password `Demo!2345-demo` unless you set `DEMO_PASSWORD`)

| Email | Role | Where |
|---|---|---|
| admin@demo.marketiq.local | Super Admin | /studio-login → /admin |
| demo.owner@demo.marketiq.local | Business owner (Professional plan, demo brands + data) | /studio-login |
| demo.agency@demo.marketiq.local | Agency manager (CRM, leads, clients) | /studio-login |
| demo.employee@demo.marketiq.local | Agency employee | /studio-login |
| demo.client@demo.marketiq.local | Agency client (portal, approvals) | /client-login |
| demo.creator@demo.marketiq.local | Creator | /studio-login |

The login pages also have one-click demo buttons while Demo Mode is on. **Change `DEMO_PASSWORD` or set `SEED_DEMO=false` before exposing the app to anyone else.**

## Commands

| Command | What it does |
|---|---|
| `npm run setup` | migrate + seed (idempotent) |
| `npm run dev` / `npm run build && npm start` | run the app on 0.0.0.0:3000 |
| `npm test` | unit tests (8) |
| `npm run build && npm run test:http` | HTTP integration tests (39) against a throw-away DB on :3199 |
| `npm run test:browser` | real-browser flows + 66-page crawl (needs Chrome; set `CHROME_PATH`) |
| `npm run typecheck` | TypeScript |
| `bash android-app/build-apk.sh` | build the Android debug APK → `builds/MarketIQ-Studio-v0.1.0-debug.apk` |

## Layout

`src/app` pages + API routes · `src/lib` core (db, auth, rbac, AI layer, billing) · `migrations` SQL · `scripts` migrate/seed/test runners · `tests` unit / http / browser · `android-app` Capacitor Android shell · `documentation` guides, test report, screenshots, evidence.

## Security summary
Server-side RBAC + org isolation on every query; scrypt password hashing; httpOnly session cookie (hashed in DB); CSRF double-submit + Origin check; per-IP and per-account rate limiting/lockout; zod validation with unknown keys stripped; magic-byte upload validation; CSP and security headers; audit + security logs; JSON data export and account deletion; no secrets in source (`.env.example` only). Known limits are listed in the Feature Status file.
