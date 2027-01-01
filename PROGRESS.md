# Amazing-B — Project Progress Tracker

> Persistent record of the project. Update this file after every work session.
> Product: **Amazing-B** — Invoicing & Business Management for Mauritius (by Alphabyte).
> Modeled on briskinvoicing.com · Proposal: `Alphabyte Proposal.pdf`

---

## 🏗 Architecture (one picture)

```
[ Next.js 15 Web App :3456 ]  ←— cookies (web) / Bearer tokens (mobile)
   ├── /            Landing page
   ├── /login       Auth (3 demo roles)
   ├── /app/*       Business app (invoices, customers, products, locations, payments, reports, tutorials, settings)
   ├── /admin       Platform admin portal (stats, onboard businesses, subscriptions)
   └── /api/*       REST API + CORS for mobile
[ SQLite (better-sqlite3) ]  data/amazingb.db  (WAL)
[ Expo React Native App — mobile/ :8081 ]  → same /api/* (Android + iOS from one codebase)
```

## 🔑 Demo credentials (seeded)

| Role | Email | Password | Access |
|---|---|---|---|
| Business owner | demo@amazingb.mu | demo1234 | /app + mobile business tabs |
| Staff | staff@amazingb.mu | staff1234 | /app (staff scope) |
| Platform admin | admin@amazingb.mu | admin1234 | /admin + mobile Admin Console |
| Extra businesses | marie@oceanic.mu / raj@tropicfruits.mu | demo1234 | /app |

Seed data: 3 businesses, 8 customers, 3 locations (Main Warehouse, **B1**, Front Shop), 12 products with EAN-13 barcodes, 16 invoices, 9 payments.

## ▶️ How to run everything

```bash
# 1. Web + API (port 3456; 3000/3100/3200 are taken by other services)
cd ~/InvoiceMaker && npm run build && PORT=3456 npm start

# 2. Re-seed demo data if needed
npm run seed

# 3. Mobile dev server (Expo)
cd ~/InvoiceMaker/mobile
EXPO_PUBLIC_API_URL=http://10.0.2.2:3456 npx expo start   # Android emulator (10.0.2.2 = host)
EXPO_PUBLIC_API_URL=http://192.168.1.18:3456 npx expo start # physical phone on LAN (Expo Go QR)

# 4. Android emulator (AVD "spark_lite", android-35 google_apis x86_64)
export ANDROID_HOME=~/Android/Sdk
~/Android/Sdk/emulator/emulator -avd spark_lite -no-snapshot-save -gpu swiftshader_indirect &
# then in expo terminal press "a", or: npx expo start --android

# 5. Tests
npm test            # 6 unit test groups (no server needed)
bash tests/smoke.sh # 15 E2E curl tests (server must run on :3456)
```

---

## ✅ DONE

### Web platform (Next.js 15 + TS + Tailwind + SQLite)
- Landing page, login/logout, session auth (scrypt hashing, httpOnly cookie `ab_session`)
- Business app: dashboard (stats, 6-month chart), invoices CRUD + print-to-PDF, customers, products (barcode via native BarcodeDetector), stock locations, payments (Bank Transfer, MCB Juice, MyT Money, Blink, Cash, Card), reports, tutorials, settings
- **Web admin portal** `/admin`: platform stats, business onboarding, subscription activate/suspend; role-guarded (business users get 307 away)
- PWA: manifest + icon, installable on Android/iOS home screens
- Middleware: cookie gate for /app & /admin; **CORS for /api/***; matcher `/app/:path*`, `/admin/:path*`, `/api/:path*`

### Backend for mobile
- Login API returns `{ ok, token, role, name, redirect }` JSON (+ still sets cookie)
- `getSessionUser` falls back to `Authorization: Bearer <token>` when no cookie — verified: business Bearer → 200 dashboard, no token → 401, business token on /api/admin → 403, admin Bearer → full stats
- CORS preflight verified: `OPTIONS /api/*` → 204 with Access-Control-Allow-* headers

### Mobile app (Expo SDK 52 / RN 0.76.9 — `mobile/`, one codebase → Android + iOS)
- Files: App.tsx, index.ts, src/{api,theme,components,useFocusFetch}.ts(x), src/screens/{Auth,Dashboard,Invoices,Products,Customers,Admin,More}.tsx
- Business tabs: Home (stats/chart/low stock), Invoices (filters, detail, record payment with method chips, share, new invoice FAB), Products (**expo-camera barcode scan**, add/edit, stock pills), Customers, More (payments history, stock locations, 4 tutorials, subscription card $10/mo, sign out)
- Admin Console inside app for platform_admin (stats grid, onboard business, activate/suspend)
- AsyncStorage session persistence (`ab_session` key), demo one-tap login buttons
- `npx tsc --noEmit` → 0 errors; Metro Android bundle → HTTP 200; `expo-asset` installed (was missing)
- app.json: package `mu.alphabyte.amazingb` (android) / bundle id (ios), camera permission plugin

### Testing
- Unit: 6/6 groups pass (password round-trip, displayStatus overdue, MUR money format, seed integrity, invoice totals consistency, paid totals)
- Smoke E2E: 15/15 pass (login, 401s, CRUD invoice 3×100+15%=345, partial→paid flow, cleanup, role separation, admin stats)

### Environment facts
- Android SDK: `~/Android/Sdk` (Java 17). AVDs: **spark_lite** (android-35 google_apis x86_64 ← use this), mehfil_test & webshell_test (android-34, image NOT installed)
- Host LAN IP: 192.168.1.18 · Emulator reaches host via 10.0.2.2

---

## 🔄 DOING (current session)

- ✅ Deeper on-emulator flows tested (see RESULTS §2). ✅ `eas.json` created for store builds.
- Remaining need external accounts/hardware: physical-phone Expo Go, iOS simulator (Mac), EAS cloud build (Expo login).

---

## 🧪 Android emulator test — RESULTS (2026-12-31)

**App: `mu.alphabyte.amazingb` — native debug APK built with Gradle and tested on AVD `spark_lite` (Android 15 / API 35, x86_64).**

| Step | Result |
|---|---|
| `expo prebuild` (generates `mobile/android/`) | ✅ Finished |
| `./gradlew assembleDebug` | ✅ `app-debug.apk` — **139 MB** |
| `adb install` on emulator-5554 | ✅ Success (streamed install) |
| Launch `mu.alphabyte.amazingb/.MainActivity` | ✅ App starts, loads JS from Metro (:8081) |
| Login screen render (UI dump) | ✅ "Amazing-B", Email/Password fields, Business/Staff/Admin demo buttons, `Server: http://10.0.2.2:3456` |
| Tap **Business** demo login → API via Bearer token | ✅ Logged in |
| Dashboard render with live data | ✅ Collected **Rs 47,717.05**, Outstanding **Rs 77,552.00**, "Billing vs collections (6 mo)" chart, Low stock ("Instant Coffee 200g · Main Warehouse"), Recent invoices, tab bar Home/Invoices/Products/Customers/More |
| No ReactNativeJS errors in logcat | ✅ (one transient "System UI isn't responding" at cold boot — emulator software-GPU artifact, dismissed with Wait) |

Screenshots: `screenshots/01-login.png`, `screenshots/02-dashboard.png`

### §2 — Deeper on-emulator flows (all PASS, real backend writes)

Driven via a tap-by-text UI automation helper (`uiautomator dump` + `adb input tap`), logged in as Demo Owner:

| Flow | Result |
|---|---|
| Products screen | ✅ Live catalogue: Basmati Rice 5kg, Canned Tuna 400g, Ballpoint Pen Blue, Cleaning Gloves — SKUs, EAN-13 barcodes (e.g. `6001234500011`), stock counts, Rs prices, "+ Add product" |
| **Barcode scan** | ✅ Tapping "Scan barcode" fires the native Android camera permission dialog ("Allow Amazing-B to take pictures and record video?") — expo-camera wired correctly; granted via `adb shell pm grant ... CAMERA` |
| Invoices list | ✅ INV-0011…0015, customer names, issue/due dates, Rs amounts, DRAFT/SENT badges, filter tabs (all/draft/…) |
| Invoice detail (INV-0014) | ✅ Header, billed-to, line items (Notebook A4 80×Rs45, Printer Paper 30×Rs190), Subtotal Rs 9,300, VAT 15% Rs 1,395, Total Rs 10,695, actions (Mark as sent / Share / Cancel) |
| **Mark as sent** (write) | ✅ Backend flipped INV-0014 DRAFT → SENT; "💰 Record payment" button appeared |
| **Record payment** (write) | ✅ Sheet shows amount prefilled with balance + all 4 Mauritius methods (Bank Transfer, MCB Juice, MyT Money, Blink by Otayo). Selected MCB Juice, submitted → UI badge **PAID**; backend verified `status: paid, paid_total: 10695, total: 10695` |

Screenshots: `screenshots/03-new-invoice.png` (products), `04-barcode-scan.png` (camera permission), `05-invoice-detail.png`, `06-record-payment.png`, `07-after-payment.png`.

> Note: dev builds load JS from Metro (:8081). If Metro drops, screens show "Cannot connect to Metro" — fix with `adb reverse tcp:8081 tcp:8081` and relaunch. Production/EAS builds embed the JS bundle (no Metro needed).
> INV-0014 is now PAID in the demo DB from this test; run `npm run seed` to reset demo data.

### §3 — Standalone client-demo APK (release build, no Metro)

Built a **self-contained signed release APK** for handing to a client. Unlike the debug build, the JS bundle is embedded, so it runs with **no dev server / Metro**.

- Artifact: `dist/Amazing-B-demo-<timestamp>.apk` — **78 MB** (vs 139 MB debug; Hermes-compiled + minified)
- Reproducible builder: `mobile/build-apk.sh <PUBLIC_BACKEND_URL>` → runs `assembleRelease`, copies to `dist/`
- Build time: ~8 min (Gradle `assembleRelease`, `--no-daemon`)
- Signed with the Expo default **debug keystore** → installable for demo/sideloading; NOT Play-Store uploadable (use EAS `production` profile for that)

Validation (proof it is standalone):
| Check | Result |
|---|---|
| Boots with Metro **stopped** | ✅ rendered tab bar from embedded bundle |
| `assets/index.android.bundle` inside APK | ✅ 1.0 MB embedded JS |
| Baked API URL present in bundle | ✅ `http://192.168.1.18:3456` (this validation build) |
| Native ABIs | ✅ arm64-v8a, armeabi-v7a, x86, x86_64 (runs on any Android phone) |
| `adb install -r` | ✅ Success (signature valid) |

> ⚠️ The APK in `dist/` currently points at the **LAN IP stand-in**. For the real client demo, rebuild with the deployed public backend URL:
> `cd mobile && ./build-apk.sh https://your-backend.example.com`
> The public backend MUST have a writable/persistent disk (SQLite) — serverless Vercel will break write flows. Use a VPS/container (Fly.io, Railway, Render, droplet) running `next start`.

Screenshot: `screenshots/08-release-standalone.png`.

Build/run recipe that worked (Expo CLI's `run:android --device` had a device-resolver bug — bypass it):
```bash
cd mobile && npx expo prebuild -p android
cd android && EXPO_PUBLIC_API_URL=http://10.0.2.2:3456 ./gradlew assembleDebug
~/Android/Sdk/emulator/emulator -avd spark_lite -no-snapshot-save -gpu swiftshader_indirect &
(cd .. && EXPO_PUBLIC_API_URL=http://10.0.2.2:3456 npx expo start --port 8081 --dev-client &)  # Metro must be running
~/Android/Sdk/platform-tools/adb install -r app/build/outputs/apk/debug/app-debug.apk
~/Android/Sdk/platform-tools/adb shell am start -n mu.alphabyte.amazingb/.MainActivity
```

---

## 📋 TODO

### Near-term (demo readiness)
- [x] Emulator test results + screenshots (✅ done — see RESULTS §1)
- [x] Deeper emulator flows: invoice detail, mark-as-sent, record payment, barcode scan (✅ done — RESULTS §2)
- [x] `eas.json` build config created (development / preview APK / production AAB profiles)
- [x] Standalone client-demo **release APK** built + validated (embedded bundle, 4 ABIs, runs without Metro) — `dist/`, via `mobile/build-apk.sh <URL>`
- [ ] **Rebuild APK with the real public backend URL** (waiting on deployed URL from you — one command)
- [ ] Physical phone test via Expo Go QR on LAN (instructions below — needs a handset)
- [ ] iOS simulator run (needs a Mac; instructions below — same Expo project)
- [ ] EAS cloud build for store binaries (needs free Expo account login; instructions below)
- [ ] App icons/splash polish (currently default + brand color #1b6ef5)

### Product gaps (proposal scope)
- [ ] Real payment-gateway integrations (MCB Juice / MyT Money / Blink APIs) — **blocked on client credentials** per proposal
- [ ] POS integration assessment — deferred per proposal
- [ ] Product images upload (schema has image_url; UI not wired)
- [ ] Video tutorials (currently step-by-step text cards)
- [ ] Invoice PDF export from mobile (currently Share API)
- [ ] Subscription billing enforcement (trial/active/past_due exist in admin; no Stripe yet)
- [ ] Staff role permission nuances (currently same business scope)

### Production hardening (post-demo)
- [ ] Replace SQLite with Postgres (e.g. Supabase) for multi-user production
- [ ] Rate limiting on /api/auth/login; tighter CORS origin allowlist for production web
- [ ] Session refresh / token expiry UX in mobile (401 → auto-logout exists)
- [ ] CI: run `npm test` + `tsc --noEmit` (web & mobile) + smoke on push
- [ ] Deploy: **Render** chosen (SQLite needs writable disk; Vercel serverless breaks writes). Config ready in `render.yaml` — push to GitHub + connect Blueprint. Then set `EXPO_PUBLIC_API_URL`/rebuild APK with the Render URL.
- [ ] Backups for data/amazingb.db

---

## 🧾 Session log

| Date | Session outcome |
|---|---|
| 2026-12-31 (earlier) | Full web platform + admin portal built, seeded, tested (6/6 unit, 15/15 smoke), prod server on :3456, preview verified |
| 2026-12-31 (mobile) | Expo app built (all screens), Bearer auth + CORS added & verified, mobile tsc clean, Metro bundle 200, expo-asset fix, Payments screen wired into nav |
| 2026-12-31 (emulator) | ✅ Native Android APK built (Gradle, 139 MB), installed on spark_lite AVD (API 35), login + dashboard verified with live data, screenshots saved, PROGRESS.md created |
| 2026-12-31 (flows+EAS) | ✅ Deeper emulator flows verified (products, barcode→camera permission, invoice detail, mark-as-sent write, record-payment write→backend PAID). ✅ `eas.json` created (3 profiles). Physical-phone/iOS/EAS documented (need external hardware/accounts) |
| 2026-12-31 (APK) | ✅ Standalone release APK built (78 MB, embedded JS bundle, 4 ABIs, debug-keystore signed) + validated running without Metro. `mobile/build-apk.sh <URL>` created. Awaiting public backend URL to bake final client-demo APK |
| 2026-12-31 (deploy) | ✅ Chose Render over Vercel (SQLite writable-disk requirement). Added `render.yaml` + idempotent `lib/seed-once.ts` boot bootstrap + `.gitignore`. Verified seed-once (empty→seed, populated→skip), prod build, and full runtime sim (landing 200, Bearer login, dashboard 200, CORS *). Repo git-initialized & committed (push-ready) |
| 2027-01-01 (push+buildfix) | ✅ Pushed to GitHub `abdulhanan8527/InvoiceMaker` (rebased onto remote README). Fixed Render build failure: `npm ci --include=dev` (devDeps were skipped by NODE_ENV=production) + excluded `mobile/` from web tsconfig (RN type-check was breaking build). Reproduced & verified fix in clean clone; pushed commit 4bafb22 |
| 2027-01-01 (LIVE) | ✅ Backend deployed & verified at https://amazing-b.onrender.com (login/dashboard/CORS all 200/*). ✅ Baked final client-demo APK `dist/Amazing-B-demo-20270101-113334.apk` (Render URL grep-verified in bundle). ✅ On-device E2E on emulator: fresh install → live Render login → dashboard live data (Rs 77,552 collected, 8 customers, 12 products). Hardened build-apk.sh against the stale-bundle pitfall |

---

## 🌐 Deployment — Render (backend for the mobile APK + public web demo)

**Why Render, not Vercel:** the app uses SQLite (`better-sqlite3`) writing to a local file. Vercel is serverless with a read-only/ephemeral filesystem → invoice/payment **writes would fail**, and native modules are unreliable there. Render runs a long-lived Node container with a writable disk → fits this app.

Config added (all committed, push-ready):
- `render.yaml` — Blueprint: `runtime: node`, `buildCommand: npm install && npm run build`, `startCommand: npm run seed:once && npm start`, health check `/`, region singapore, `NODE_VERSION=22.23.1`
- `lib/seed-once.ts` (+ `npm run seed:once`) — boot bootstrap that seeds demo data **only if the DB is empty** (idempotent). On Render free tier (ephemeral disk) it repopulates every cold start; on a paid disk it's a no-op once data exists.
- `.gitignore` — excludes node_modules, .next, data/*.db, dist/, mobile/android, .qoder
- `package.json` — added `engines.node: 22.x`, `seed:once` script; `tsconfig.json` excludes `lib/seed-once.ts`

**Verified locally (simulating Render's exact start command):**
| Check | Result |
|---|---|
| `seed:once` on empty DB | ✅ seeds 3 businesses + demo logins |
| `seed:once` on populated DB | ✅ skips (idempotent) |
| `npm run build` | ✅ clean |
| `PORT=… DB_PATH=… npm start` → landing | ✅ 200 |
| login → Bearer token (64 chars) | ✅ |
| `/api/dashboard` via Bearer | ✅ 200 |
| CORS preflight `OPTIONS /api/*` | ✅ `access-control-allow-origin: *` (mobile APK can call it) |

**Deploy steps (needs your Render + GitHub accounts):**
```bash
# 1. push this repo to your GitHub (repo is already git-initialized & committed)
git remote add origin https://github.com/abdulhanan8527/<repo-name>.git
git branch -M main && git push -u origin main
# 2. Render dashboard → New → Blueprint → connect the repo → it reads render.yaml → Apply
# 3. When the deploy finishes, copy the public URL, e.g. https://amazing-b.onrender.com
```
Persistence note: free tier resets data on spin-down/redeploy (reseeded automatically). For data that survives restarts, set `plan: starter` in render.yaml and uncomment the `disk:` + `DB_PATH` block.

**Then bake the APK:** `cd mobile && ./build-apk.sh https://amazing-b.onrender.com` → fresh signed release APK in `dist/` pointing at the live backend.

### ⚠️ Render build troubleshooting (fixed in commit 4bafb22)
First Render deploy failed: `Module not found: Can't resolve '@/components/ui'` + log showed only "added 62 packages".
Two compounding root causes, both now fixed:
1. **`NODE_ENV=production` made `npm install` skip devDependencies** (typescript/tailwindcss/postcss/autoprefixer/tsx absent) → Next couldn't run the TS/`@`-alias build pipeline. **Fix:** `buildCommand: npm ci --include=dev && npm run build`.
2. **Root `tsconfig.json` `include: ["**/*.tsx"]` swept in the `mobile/` React Native app** → `next build` type-checked `mobile/App.tsx` and failed `Cannot find module 'react-native'` (mobile deps aren't installed in the web build). **Fix:** added `"mobile"` to tsconfig `exclude`.
Verified by reproducing Render's clean-clone build locally: prod-only install fails; full install + `mobile` excluded → build succeeds (full route table). `tsx` stays installed for `seed:once` at start (Render keeps build-time node_modules for the run phase).

### ✅ DEPLOYED & VERIFIED LIVE (2027-01-01)
Backend is live at **https://amazing-b.onrender.com** (Render free tier, singapore). Verified remotely: landing `HTTP 200`; `POST /api/auth/login` → 64-char Bearer token; `GET /api/dashboard` via Bearer `200`; `OPTIONS` preflight `access-control-allow-origin: *`.

**Final client-demo APK:** `dist/Amazing-B-demo-20270101-113334.apk` (78 MB, release, embedded JS bundle, 4 ABIs, debug-keystore signed) with `https://amazing-b.onrender.com` baked in — grep-verified inside `assets/index.android.bundle`: 1 hit for the Render URL, 0 for the old LAN IP.

**On-device E2E (emulator `spark_lite`, standalone — no Metro):** fresh install (`pm clear`) → login screen shows `Server: https://amazing-b.onrender.com` → tapped **Business** demo → authenticated over HTTPS to Render → dashboard rendered **live seeded data**: COLLECTED Rs 77,552.00 · OUTSTANDING Rs 47,717.05 · OVERDUE Rs 16,592.25 (2 invoices) · 8 customers · 12 products · 6-mo billing-vs-collections chart · low-stock alert. Screenshot: `screenshots/09-release-live-render-dashboard.png`.

⚠️ **Stale-bundle pitfall (now fixed in `build-apk.sh`):** Gradle's `bundleReleaseJsAndAssets` does NOT track `EXPO_PUBLIC_*` env vars, so the first rebuild reused the previous bundle (still had the old LAN IP) yet reported "BUILD SUCCESSFUL (350 up-to-date)". The script now clears `node_modules/.cache` + the generated bundle before building and **grep-verifies the URL inside the final APK** (fails loudly if missing). Manual clean: `(cd android && ./gradlew clean)` then rebuild.

**Install on the client's Android phone:**
```bash
adb install -r dist/Amazing-B-demo-20270101-113334.apk
```
Or send the APK (WhatsApp/email/Drive) → open on the phone → allow "Install unknown apps". Works over mobile data or any Wi-Fi (backend is public HTTPS). Demo logins: `demo@amazingb.mu/demo1234` (owner), `staff@amazingb.mu/staff1234`, `admin@amazingb.mu/admin1234` — or just tap Business/Staff/Admin on the login screen.

---

## 🚀 Delivery guides (need external hardware / accounts)

### A. Physical phone via Expo Go (Android or iPhone, same Wi-Fi)
```bash
# host LAN IP is 192.168.1.18 — phone must be on the same Wi-Fi
cd ~/InvoiceMaker/mobile
EXPO_PUBLIC_API_URL=http://192.168.1.18:3456 npx expo start
# Android: open Expo Go app → scan the QR in terminal
# iPhone: Camera app → scan QR → opens in Expo Go
# Web backend must be reachable at 192.168.1.18:3456 (PORT=3456 npm start)
```
Expo Go runs the same JS; good for a quick client demo without building an APK.

### B. iOS simulator (requires macOS + Xcode)
```bash
cd ~/InvoiceMaker/mobile
npx expo run:ios            # builds & launches on the booted simulator
# or: npx expo start --ios
# API URL for simulator = http://localhost:3456 (simulator shares host network)
```
No code changes needed — the Expo project already targets iOS (`bundleIdentifier: mu.alphabyte.amazingb`, `supportsTablet: true`). Camera barcode scanning works on device; the simulator has no real camera (use the Photos/picker fallback or test on a device).

### C. EAS cloud build → store-ready binaries (requires free Expo account)
`eas.json` is ready with three profiles. Steps:
```bash
cd ~/InvoiceMaker/mobile
npm i -g eas-cli            # or use npx eas-cli (v20.5.1 already resolves)
eas login                   # create free account at expo.dev
eas build:configure         # links project, writes projectId into app.json
# Android APK for internal testing (no store):
eas build -p android --profile preview
# Android store bundle (.aab) + iOS (.ipa):
eas build -p android --profile production
eas build -p ios --profile production     # iOS needs an Apple Developer-linked Expo account
# Submit to stores (after configuring credentials in eas.json submit section):
eas submit -p android --profile production
```
Before production builds: set `EXPO_PUBLIC_API_URL` in `eas.json` to the deployed web URL (Vercel) — replace `https://YOUR-PRODUCTION-WEB-URL.vercel.app`. Production builds embed the JS bundle, so no Metro server is needed at runtime.
