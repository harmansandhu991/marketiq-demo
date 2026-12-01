# MarketIQ AI v0.1.0 — Feature Status

Labels: **✅ Implemented & tested** (automated test or real-browser run, see Test Report) · **🟡 Implemented, untested** · **🎭 Demo functionality** (works but data/AI/billing is simulated and labelled) · **🔑 Requires credentials** (code present, cannot run without your keys; untested) · **❌ Not implemented** · **⛔ Blocked**

## Agency website (MarketIQ Agency)
| Feature | Status | Notes |
|---|---|---|
| Pages: Home, About, Services (+9 service pages), Portfolio, Case Studies, Pricing, Contact, Request a Quote, Book a Consultation, Client Login, Studio Login, Privacy, Terms, FAQ, Software | ✅ | 18 public pages render with zero console/5xx errors (browser crawl); mobile + desktop checked via screenshots |
| Agency pricing (Starter $499 / Growth $999 / Professional $1,999 / Enterprise from $3,999 CAD/mo) | ✅ | |
| Portfolio / case studies | 🎭 | No real clients, testimonials, certifications or results are claimed; sample items are labelled DEMO |
| Contact / quote forms with service selection → leads in DB | ✅ | honeypot, validation, rate limit tested |
| Consultation booking with slot double-booking guard | ✅ | Mon–Fri slots, Vancouver time |
| Lead management (status, notes, convert to client) | ✅ | Agency manager/employee only |
| Privacy / Terms | 🟡 | Template text for a demo; **needs legal review** before real use |
| Email notification of new leads | ❌ | Mail goes to the dev mail log only |
| Dark / light theme | ✅ | toggle + persistence tested |

## Accounts & security
| Feature | Status | Notes |
|---|---|---|
| Email register / login / logout, scrypt hashing | ✅ | |
| Email verification, password reset | ✅ | Links shown via dev mail log (no email is sent) |
| Account lockout + rate limits, CSRF, secure cookies, CSP/security headers | ✅ | |
| Roles & RBAC (Super Admin, Agency Manager/Employee, Client, Business Owner, Brand Manager, Creator, Subscriber) | ✅ | Server-side; tested for client/creator/employee/super admin |
| Workspace (org) data isolation | ✅ | Cross-org read/modify/delete/upload tested |
| Invitations (team + client) | ✅ | |
| Multi-brand per workspace with plan limits | ✅ | |
| Google login | 🔑 | Routes implemented, never run |
| 2FA, SSO | ❌ | |
| Upload validation (magic bytes, 8 MB, random names) | ✅ | PNG/JPEG/GIF/WebP/PDF/MP4 |
| Audit log + security log | ✅ | Admin → Audit & security logs |
| Data export (JSON) and account deletion | ✅ | |
| Distributed rate limiting | ❌ | In-memory only (single-process) |

## MarketIQ Studio modules
| Module | Status | Notes |
|---|---|---|
| A. AI Marketing Director (strategy, personas, SWOT, budget, campaign plan, daily tasks, chat) | 🎭 | Templates from a deterministic simulated provider, labelled SIMULATED |
| B. Business Marketing Studio | 🎭 | |
| C. Brand Studio (brand profiles, identity, names, taglines, apply identity) | ✅/🎭 | CRUD tested; generated content simulated |
| D. Product Marketing Studio (products, marketing pack) | 🎭 | |
| E. AI Photography Studio (shot lists, briefs, image generation, uploads) | 🎭 | "Images" are simulated SVG artwork, labelled; no real image model. Uploads ✅ |
| F. AI Video Studio (scripts, storyboards, shot lists) | 🎭 | **No video is rendered**; Runway/other video providers ❌ |
| G. Influencer & Creator Studio | 🎭 | Manual influencer records + generated briefs. No real influencer data source |
| H. Social Media Manager (drafts, approval, internal scheduling) | ✅/🎭 | Workflow tested. **Publishing to platforms ❌** — `/publish` returns 501; no network is connected |
| I. Advertising Studio (concepts, budget recommendations, spend approvals) | 🎭 | **No ad platform integration; nothing can be spent.** Approving a spend request only records the decision |
| J. Competitor Intelligence | ✅/🎭 | Verified facts (with source+date) are stored separately from AI analysis. No scraping/live data |
| K. Content Calendar (month/week/day, drag & drop, status, approvals, CSV + ICS export) | ✅/🟡 | Views, workflow, exports tested; draggable chips present in browser; the drop gesture itself is untested |
| L. Agency Client Management (clients, projects, docs, tickets, portal) | ✅ | |
| M. Analytics & Reporting (charts, CSV import, CSV/Excel-XML/PDF export) | ✅/🎭 | Demo metrics are labelled; no live platform data. Excel export is SpreadsheetML `.xls` (not `.xlsx`); PDF is a minimal hand-written PDF (header validated, not opened in a viewer) |
| SEO tools | 🎭 | Keyword/brief generation (simulated) |

## AI workforce
| Feature | Status | Notes |
|---|---|---|
| 13 agents (responsibilities, permissions, outputs, task history, brand context) | ✅/🎭 | Count and workflow tested; output simulated |
| AI Command Centre ("30-day campaign for a restaurant" → strategy, 30 draft posts, ad concepts, tasks, 2 approvals) | ✅/🎭 | |
| Approval workflow before publish/spend | ✅ | |
| Provider abstraction: simulated (default) | ✅ | |
| OpenAI / xAI Grok / Gemini text providers | 🔑 | Implemented via fetch; **never run** (no keys) |
| Runway / real image or video generation | ❌ | |
| AI credits, per-plan limits, usage log + cost fields | ✅ | Costs are 0 for simulated |

## Billing (CAD)
| Feature | Status | Notes |
|---|---|---|
| Plans Starter $29 / Professional $79 / Business $149 / Agency $299 per month; annual = 10 months | ✅ | |
| Simulated checkout, upgrade/downgrade (scheduled), cancel/resume, credits, coupons, invoices (PDF) | 🎭 | Clearly labelled SIMULATED; no money moves |
| Stripe **test-mode** Checkout | 🔑 | Code present; live keys are refused. Never run against Stripe |
| Verified Stripe webhook (signature, idempotency, live events refused) | ✅ | Tested with locally-signed events |
| Tax, proration, dunning, customer portal | ❌ | |

## Super Admin
Overview/MRR, users, subscribers & credits, finance (revenue/expenses/profit), AI usage, tickets, settings (demo toggle, feature flags, provider catalogue), coupons, announcements, audit/security logs, dev mail log, DB health — ✅ served and rendered; figures are computed from simulated billing and labelled "not real revenue". Clients/leads live in the agency Studio area.

## Platform
| Feature | Status | Notes |
|---|---|---|
| Demo Mode (default) with labels, admin toggle; real mode refuses to fake | ✅ | |
| SQLite (Node built-in), automatic migrations, seed | ✅ | |
| PostgreSQL | ❌ | Schema is portable SQL but there is no Postgres driver. docker-compose has no DB service |
| Docker image / compose | 🟡 | Written, **never built** (no Docker on the build machine) |
| Real email, SMS, push notifications | ❌ | In-app notifications only |
| Accessibility | 🟡 | Semantic landmarks, labels, skip link, focus styles; no formal audit |
| Internationalisation | ❌ | English only |

## Android app
| Feature | Status | Notes |
|---|---|---|
| Installable debug APK `MarketIQ-Studio-v0.1.0-debug.apk` | ✅ built / ⛔ not run | Real Gradle build; package, signature and contents verified with aapt2/apksigner. **Never launched on a device or emulator** (no KVM on the build box) |
| Splash, launcher icon (adaptive), dark/light, phone/tablet responsive web UI | 🟡 | Assets built into the APK; UI responsive in desktop Chrome at 390px; not seen on a device |
| Login/register, dashboard, AI assistant, Brand/Product/Photo/Video studios, calendar, clients, notifications, analytics, profile, settings | 🟡 | Same web pages as above (all load in headless Chrome at desktop+mobile widths) inside a WebView shell |
| Camera / gallery upload | 🟡 | WebView file chooser with `CAMERA` permission; untested on device |
| Downloads | 🟡 | Native DownloadManager hook; blob: downloads unsupported |
| Native (non-WebView) UI, push notifications, offline mode, Play-Store release signing | ❌ | The app is a Capacitor **WebView shell** around the web UI, by design in v0.1 |
