# MarketIQ AI v0.1.0 — Installation Guide

## 1. Run the website + Studio on your Windows PC

1. Install **Node.js 22.13+ (LTS 22 or 24)** from https://nodejs.org (check: `node -v`). Nothing else is needed — no database server, no Python, no build tools.
2. Unzip `MarketIQ-AI-Source-v0.1.0.zip`, open a terminal (PowerShell or cmd) in the folder.
3. Run:
   ```
   npm install
   copy .env.example .env.local
   npm run setup
   npm run build
   npm start
   ```
   (Developer mode with hot reload: `npm run dev` instead of build/start.)
4. Open **http://localhost:3000**. Studio login: http://localhost:3000/studio-login — click a demo button or use `demo.owner@demo.marketiq.local` / `Demo!2345-demo`. Super Admin: `admin@demo.marketiq.local` (same password) → **/admin**.
5. The data lives in `data/marketiq.db` (+ `data/uploads`). Delete the `data` folder and run `npm run setup` to reset.

Verification emails / password-reset links are **never sent**. They appear in the app as dev-mail links (when `DEV_SHOW_MAIL_LINKS=true`) and in **Admin → Dev mail log**.

## 2. Use it from your Android phone

### 2a. Install the app
Copy `builds/MarketIQ-Studio-v0.1.0-debug.apk` to the phone (USB, cloud drive, or `adb install MarketIQ-Studio-v0.1.0-debug.apk`). On the phone allow *Install unknown apps* for the app you opened it from, then install **MarketIQ Studio**. It is a *debug-signed* build for testing, not a Play Store release. SHA-256 is in `builds/MarketIQ-Studio-v0.1.0-debug.apk.sha256`.

### 2b. Connect it to your PC
1. Keep the PC server running (`npm start`). It listens on all network interfaces (port 3000).
2. Put the phone on the **same Wi-Fi** as the PC. Find the PC's IP: `ipconfig` → IPv4 address (e.g. `192.168.1.20`).
3. If Windows Firewall prompts for Node.js, allow **Private networks**. (Or: `netsh advfirewall firewall add rule name="MarketIQ" dir=in action=allow protocol=TCP localport=3000`.)
4. Open the app, enter `http://192.168.1.20:3000`, tap **Connect**. The address is remembered. To change server later: profile menu → *Change server (app)*.
5. For the Android **emulator** use `http://10.0.2.2:3000`.

You can also simply open `http://<PC-IP>:3000` in the phone's browser (the UI is responsive).

The app is a Capacitor shell that loads the same responsive Studio web UI from *your* server (plain `http://` is allowed in this debug build for LAN testing; use HTTPS for anything public). Native additions: splash + launcher icon, camera/gallery picking through file inputs, native file downloads (exports, invoices), back-button navigation, a mobile bottom tab bar. **It has not been run on a real device or emulator on the build machine** — see the Test Report.

### 2c. Rebuild the APK yourself
Needs JDK 21 and Android SDK (platform 35, build-tools 35.0.0). `MIQ_JAVA_HOME=/path/to/jdk21 ANDROID_HOME=/path/to/sdk bash android-app/build-apk.sh`. A GitHub Actions workflow (`.github/workflows/android.yml`) builds it in CI too.

## 3. Docker (untested on the build machine)
```
docker compose up --build        # http://localhost:3000, data in volume miq-data
```
Env vars are passed from your shell or a `.env` file next to docker-compose.yml. PostgreSQL is **not** supported in v0.1.

## 4. Configuration (`.env.local`, see `.env.example`)
| Variable | Meaning |
|---|---|
| `APP_URL` | Public URL used in links (set to your LAN/real URL) |
| `DATABASE_PATH`, `UPLOAD_DIR` | SQLite file and upload folder |
| `SEED_DEMO`, `DEMO_PASSWORD` | Create demo accounts/data on setup; their password |
| `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD` | Create your own real Super Admin at setup |
| `COOKIE_SECURE` | `true` when served over HTTPS |
| `DEV_SHOW_MAIL_LINKS` | Show verify/reset links in the UI (turn off in production) |
| `STRIPE_SECRET_KEY` (`sk_test_…` only), `STRIPE_WEBHOOK_SECRET` | Enable Stripe **test-mode** checkout + verified webhook `/api/webhooks/stripe`. Live keys are refused. |
| `AI_PROVIDER`, `OPENAI_API_KEY`, `XAI_API_KEY`, `GEMINI_API_KEY` | Real text providers; only used when **Demo Mode is turned off** in Admin → Settings. Untested without keys. |
| `GOOGLE_CLIENT_ID/SECRET` | Google sign-in (callback `APP_URL/api/auth/google/callback`) |

Turning **Demo Mode off** (Admin → Settings & integrations) makes the app refuse to fake anything: an unconfigured AI provider returns an error instead of simulated output.

## 5. Going beyond a local test
Use HTTPS (reverse proxy), `COOKIE_SECURE=true`, `SEED_DEMO=false`, your own super-admin, `DEV_SHOW_MAIL_LINKS=false`, back up `data/`. Real email delivery, social publishing and ad-platform connectors are **not implemented** in v0.1.

## 6. Troubleshooting
* `node:sqlite` missing → Node is older than 22.13.
* Phone can't connect → same Wi-Fi? firewall rule? use the PC's IPv4 address, not `localhost`; the connect screen shows the exact error.
* Port busy → start on another port: `npx next start -H 0.0.0.0 -p 3001` and use that port in the app (set `APP_URL` accordingly).
* Reset everything → stop the server, delete `data/`, `npm run setup`.
