# Overnight Modernization Report — Minnie Miss Spa & Salon

**Repository:** `J-Derek/thesalon`  
**Branch:** `overnight/modernize-thesalon` *(isolated local branch — `main` untouched, nothing pushed, nothing deployed)*  
**Status:** Complete & verified (lint, unit/integration tests, production build, Cloud Functions v2 checks, and live desktop `1440x900` + mobile `390x844` browser QA all passing).

---

## 1. Summary of Design & UX Rethink

- **Typography Overhaul (`Plus Jakarta Sans` + `DM Sans`):** Removed `Playfair Display`, `Sora`, and unused `Nunito`. Switched headings to `Plus Jakarta Sans` (`lining-nums`) and UI/body copy to `DM Sans`, resolving heavy serif styling and misaligned oldstyle digits (`8+`, `26+`, `KSh 1,500`). Regenerated `mini-miss-salon/public/og.png` (`1200x630`, `296 KB`) to match the clean sans-serif identity.
- **Cohesive Boutique Design System (`DESIGN.md`):** WCAG AA palette (`#C82E6B` primary rose, `#1E1828` deep plum ink, `#525266` muted ink, `#FFF8FA` warm ivory-blush canvas), disciplined radii (removed alternating `48px 12px` card corners and pulsing blur blobs), `MotionConfig reducedMotion="user"`, consistent `44px+` touch targets, and explicit `htmlFor`/`aria-label` accessibility bindings.
- **Asset & Media Cleanup:**
  - Replaced all 4 fragile/hotlinked/watermarked service thumbnails in `Home.jsx` and the external Pexels URL in `About.jsx` with cohesive local `.webp` imagery (zero logos, zero watermarks).
  - Deduplicated 15 raw `WhatsApp Image 2026-05-16...jpeg` files (identical MD5 `5d577a60a7f8691f248fa3e0ae25baa1` on `8.31.08 AM (3)` & `8.31.09 AM`) into 14 optimized kebab-case `.webp` gallery photos with truthful captions and an accessible keyboard-navigable lightbox (`GalleryLightbox.jsx`).
  - Removed dead bloat: `src/assets/vite.svg`, `src/assets/hero.png`, `public/icons.svg`, misnamed `public/images/hero-salon.png`, and `public/images/blowout-service.png`.
  - Fixed local-fallback stale hash pinning in `galleryRepository.js` so built-in gallery photos always resolve against the current Vite bundle.
- **Conversion & Routing Upgrades:**
  - Extracted persistent `RootLayout.jsx`, added branded `*` 404 route (`NotFound.jsx`), added `mini-miss-salon/vercel.json` SPA rewrites, and wired `react-helmet-async` (`SEO.jsx`), `BeautySalon` JSON-LD, `robots.txt`, `sitemap.xml`, and `llms.txt`.
  - **`/services`:** Added category filter tabs (`All Services`, `Hair Services`, `Mani-Pedi`), starting KES prices, durations, age ranges, and per-service **Book This** links (`/book?service=<slug>`).
  - **`/book`:** Rebuilt with `react-hook-form` + `zod` v4, timezone-safe past-date and Sunday blocking, weekday/Saturday time slot cutoff (`16:00` Sat), Kenyan phone normalization, `?service=` pre-fill with live summary card, frictionless guest booking (zero forced signup), booking ref (`MM-XXXX`), optional deposit checkout hook vs Pay at Salon default, 1-tap WhatsApp confirmation link, guest **"Check My Booking"** lookup, and optional Parent Portal.
  - **`/partners`:** Made all 4 partnership cards interactive — clicking any card scrolls to and pre-selects that track in a new Zod-validated inquiry form wired to `partnerInquiries`.
  - **`/admin`:** Built a role-gated Staff Portal with Bookings queue (search/filter/status toggles/WhatsApp link), Services & Pricing editor, Gallery Storage uploader (JPEG/PNG/WebP, 5 MB cap), and Partner Inquiries triage.

---

## 2. Plug-and-Play Backend Pipeline ("Insert Keys & Go")

- **Zero-Key Graceful Fallback (`src/config/env.js`):** Zod-validated runtime resolver selects `firebase`, `emulator`, or `local-fallback`. When keys are absent, the app runs seamlessly against `localStorage` (`src/services/localStore.js`) with realistic demo records and instant `wa.me` confirmation links.
- **Firestore & Storage Layer:** Modular repositories in `mini-miss-salon/src/services/` (`firebase.js`, `configRepository.js`, `servicesRepository.js`, `bookingsRepository.js`, `galleryRepository.js`, `partnersRepository.js`, `authService.js`, `paymentClient.js`).
- **Security Rules & Config:**
  - `firestore.rules` authored via the `firestore-rules-author` specialist subagent: deny-by-default, `request.auth.token.admin == true` RBAC, public validated `create` on `bookings`/`partnerInquiries` locked to initial statuses and `request.time`, PII read/list isolation (`lookupBookingByRef` handles guest lookup via Admin SDK), immutable `bookingRef`/`createdAt`/`parentUid`, and settlement fields blocked on client creates.
  - `storage.rules`: public reads on `gallery/` & `services/`, admin-only writes (`image/(jpeg|png|webp)`, `<= 5 MB`).
  - `firebase.json` (Local Emulator Suite ports: Auth `9099`, Firestore `8080`, Storage `9199`, Functions `5001`, UI `4000`), `firestore.indexes.json`, `scripts/seed.mjs`, and `scripts/set-admin.mjs`.
- **Cloud Functions v2 (`functions/`, Node 22 ESM):**
  - Unified payment adapter (`functions/src/payments/`): **Paystack** (default, M-Pesa + cards, HMAC-SHA512 webhook verification) and **Stripe** (Checkout Session, timestamped HMAC-SHA256 webhook verification). Server-side deposit lookup reads `salonConfig/main.booking.depositKes` rather than trusting client input.
  - Notification adapter (`functions/src/notifications/`): `Resend` email + WhatsApp Cloud API hooks with graceful skips when unconfigured + `wa.me` fallback builder.
  - Entrypoints (`functions/src/index.js`): `createDepositCheckout`, `paymentWebhook`, `lookupBookingByRef`, `onBookingCreated`, `onPartnerInquiryCreated`.

---

## 3. Verification Results

| Check | Command | Result |
| --- | --- | --- |
| Frontend ESLint | `npm run lint` (`mini-miss-salon/`) | **PASS** (0 errors, 0 warnings) |
| Frontend Tests | `npm test` (`mini-miss-salon/`) | **PASS** (4/4 files, 11/11 tests: `bookingSchema`, `servicesAndAdapters`, `Book`, `NotFound`) |
| Production Build | `npm run build` (`mini-miss-salon/`) | **PASS** (built cleanly in 1.50s; 20 optimized `.webp` assets) |
| Cloud Functions Lint | `npm run lint` (`functions/`) | **PASS** (`node --check` all 7 modules) |
| Cloud Functions Tests | `npm test` (`functions/`) | **PASS** (4/4 adapter & HMAC signature tests) |
| Asset HTTP Check | `curl` against `http://127.0.0.1:4173` | **PASS** (`200 OK` on `/favicon.svg` and all 20/20 `dist/assets/*.webp`) |
| Firestore Rules Check | Static syntax & regex check (`firestore-rules-author`) | **PASS** *(emulator JARs/CLI not installed in container; run emulator suite per `CONNECT_KEYS.md` after connecting)* |

### Live Browser QA (Desktop `1440x900` & Mobile `390x844`)
- **Initial pass (`http://127.0.0.1:4173`):** All 7 routes passed layout, `<h1>`, overflow (`0px`), dead links (`0` `href="#"`), and interactive flows (gallery lightbox, `/services` filters & deep-link, `/book` pre-fill + guest booking + lookup `MM-4821`/`5678`, `/partners` track select + inquiry submit, `/admin` demo login + all 4 tabs, `/nonexistent` 404). Identified 4 minor polish items (confirmation `!` spacing, footer icon wrap, mobile WhatsApp FAB size, mobile `/admin` scroll cue) plus sandbox proxy `403`s on `127.0.0.1`.
- **Re-verification pass after font overhaul & polish (`http://localhost:4173`):** **ALL PASS** — `Plus Jakarta Sans` + `DM Sans` rendered cleanly with aligned lining numerals (`15+`, `200+`, `1`, `3`, `KSh 1,500`), **0** console/page errors, **0** `403`s, all 12 gallery photos + `/favicon.svg` loaded cleanly, `"We can't wait to welcome Nia!"` rendered without extra space, footer `ExternalLink` stayed inline, compact `48x48` mobile WhatsApp button verified, and `/admin` mobile table displayed `"Swipe horizontally to view all columns →"` with zero page-level horizontal overflow (`382px <= 390px`).

---

## 4. Commits on `overnight/modernize-thesalon`

- `36fd6c8` — `chore: optimize salon assets to WebP and remove dead/watermarked media`
- `c2bb21a` — `feat: add DESIGN.md, unified theme tokens, salonConfig, and Firebase/fallback service layer`
- `a4185bb` — `feat: add Firebase rules, emulators config, seed scripts, and Cloud Functions v2 payment/notification adapters`
- `46322e6` — `feat: modernize UI, wire booking/partners/admin pipelines, add SEO and 404`
- `5b68f88` — `style: switch to Plus Jakarta Sans + DM Sans typography, add Vitest suite, and polish QA findings`
- *(final commit adds `OVERNIGHT_REPORT.md` + `CONNECT_KEYS.md` + updated `AGENTS.md` & `README.md`)*

---

## 5. Morning Handoff & Editable Defaults

1. Review the branch diff: `git log main..HEAD --stat` (push & open a PR when happy — nothing has been pushed to `origin` or `main`).
2. Follow [`CONNECT_KEYS.md`](./CONNECT_KEYS.md) whenever you are ready to connect Firebase, set `mini-miss-salon/.env` (and Vercel env vars), configure Paystack/Stripe/Resend/WhatsApp secrets, seed Firestore, and assign your first admin user.
3. Optional business details currently running on safe defaults in `mini-miss-salon/src/config/salonConfig.js` (update anytime when convenient):
   - **Brand spelling:** `Minnie Miss Spa & Salon` (folder kept as `mini-miss-salon/` for Vercel)
   - **Phone & WhatsApp:** `+254 726 875 953` (removed `+254 700 000 000`)
   - **Email:** `hello@minniemisssalon.co.ke` (removed `hello@minimisssalon.co.ke`)
   - **Instagram / Facebook URLs:** blank (hidden so zero dead `#` links appear until you add real handles)
   - **KES prices & deposit:** KSh 800–2,000 across 8 services + optional KSh 500 deposit (editable anytime via `/admin`)
   - **Partners impact counters:** `15+ Women Trained`, `200+ Children Served`, `1 Salon Open`, `3 Pillars of Impact`
   - **Canonical URL:** `https://thesalon-ten.vercel.app` (override via `VITE_SITE_URL`)
