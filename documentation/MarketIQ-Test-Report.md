# MarketIQ AI v0.1.0 — Test Report

Run on the build machine (Linux x64, Node 24, headless Google Chrome 156) on **Tue 1 Dec 2026, ~12:15–12:25 PT**. Raw outputs are in `documentation/evidence/`. Screenshots (desktop/mobile, light/dark) are in `documentation/screenshots/`.

## Summary
| Suite | Command | Result | Evidence |
|---|---|---|---|
| TypeScript | `npm run typecheck` | 0 errors | evidence/typecheck.txt |
| Production build | `npm run build` | success, 93 API routes + 60 pages | evidence/build.txt |
| Unit tests | `npm test` | **8/8 pass** | evidence/unit-tests.txt |
| HTTP integration tests (real server, throw-away DB, production build) | `npm run test:http` | **39/39 pass** | evidence/http-tests.txt |
| Real-browser flows (headless Chrome vs production server) | `npm run test:browser` | **11/11 pass** | evidence/browser-tests.txt |
| Browser crawl: every public, studio (4 personas), admin and portal page, desktop + 390px mobile, console/network errors captured | (same) | **66 pages, 0 failed, 0 horizontal overflow** | evidence/browser-tests.txt |
| Android APK build | `bash android-app/build-apk.sh` | **BUILD SUCCESSFUL**; APK structurally verified | evidence/apk-gradle-build.txt, apk-verification.txt |

## What the tests cover
**Unit:** scrypt hashing/verify/policy; RBAC matrix; Stripe signature (valid, tampered, expired, wrong secret, missing); CSV (quoting, formula-injection guard, round trip), Excel XML, PDF header; upload magic-byte sniffing (HTML/PHP/EXE rejected); all simulated AI kinds labelled + deterministic + SVG-escaped; rate limiter; CAD plan prices.

**HTTP (39):** unauthenticated rejection; register/verify/duplicate/weak password; non-enumerating login; lockout; reset flow (single use, sessions revoked); CSRF (missing/bogus token, foreign Origin); cookie flags + CSP/security headers; demo login never super admin; per-IP login rate limit; org isolation (read/patch/delete brand, post, task, assets, AI brand context); mass-assignment (`org_id`, `id`, `is_demo`, `status`); RBAC for client/creator/employee/owner; Super-Admin-only admin API; client portal scoping; upload validation (disguised HTML, empty, 9 MB, path-like names, cross-org download); injection strings; public lead/quote/consultation (honeypot, weekend + double-booking refused, convert to client once); AI generate (simulated label, credits charged, unknown kind/agent rejected, 13 agents); credit exhaustion → 402; command centre (30 posts, 9+ tasks, 2 pending approvals, nothing published); approval → schedule → publish returns 501; exports (CSV, ICS, analytics CSV/XLS/PDF, CSV import); competitor verified-vs-AI separation; CRM gating; tickets; billing (simulated labelling, upgrade, invoice PDF, scheduled downgrade, cancel/resume, org-scoped invoices, coupons, plan limits, Stripe webhook signature/idempotency/live-event/stale-replay refusal); admin (overview, disable user kills session, feature flag enforced server-side, announcements, logs, health); invite → accept → role; data export + account deletion; profile update validation.

**Browser flows (11):** quote form submit; UI registration → studio; AI command centre renders simulated campaign; approve a request; calendar shows 30 draggable chips; billing page labelled SIMULATED; theme toggle + persistence on mobile; demo login; unauthenticated `/studio` and `/admin` redirect to login.

## Android APK verification (`builds/MarketIQ-Studio-v0.1.0-debug.apk`, 4.2 MB, sha256 `f153ce8d…432b`)
* Built by the real Gradle/Android toolchain (JDK 21, SDK platform 35, build-tools 35.0.0) — not renamed from another file.
* `aapt2`: package `ai.marketiq.studio`, version 0.1.0 (code 1), label "MarketIQ Studio", launchable `MainActivity`, adaptive icon, permissions INTERNET/CAMERA/POST_NOTIFICATIONS (+ legacy storage ≤ API 28).
* `apksigner verify`: valid v1 + v2 debug signature. Contains `classes*.dex`, `AndroidManifest.xml`, `assets/public/index.html` (connect screen).
* **Not tested:** installing or launching the APK, the connect screen inside a real WebView, CapacitorHttp health check, camera/gallery picker, downloads. The build machine has no `/dev/kvm` access and no phone, so no emulator/device run was possible. Treat the app as *built but unverified at runtime*; the first thing to check on your phone is the connect screen → login.

## Bugs found and fixed during testing
* Duplicate React keys in charts with a single data point (admin AI usage) — fixed.
* Announcement banner / AI output notice unreadable in light theme — fixed.
* Content-Security-Policy header was missing — added.
* Public site had no theme toggle on phones — added.
* Capacitor 7 needs Java 21 (JDK 17 build failed) — JDK 21 installed and wired into `build-apk.sh`.
* `npm run setup` ignored `.env.local` — scripts now load it.
* Test-harness issues (client header override, API response shapes) fixed in the tests, not the app.

## Known gaps / not tested
Real AI providers, Stripe test checkout against Stripe, Google login, real email, social/ad connectors, Docker build, Windows run (the app uses only Node built-ins and was run on Linux; Windows steps are documented but not executed here), calendar drag-and-drop *drop* gesture, PDF rendering in a viewer, load/performance testing, formal accessibility audit, penetration testing. One unexplained incident: during early test runs a stale `next-server` (started before a rebuild replaced `.next`) spun at 100% CPU; it did not reproduce on a clean server and all later runs were clean — **do not rebuild while a server is running**.
