# Agents Guide — Minnie Miss Spa & Salon

Welcome to the **Minnie Miss Spa & Salon** repository (`J-Derek/thesalon`). This project is a boutique children's spa & hair salon web app in Kilimani, Nairobi (ages 2–12), with a Firebase backend that activates when keys are added.

## Tech Stack & Essential Commands

- **Frontend (`mini-miss-salon/`):** React 19, Vite 8, React Router 7, Tailwind CSS 4 (`@tailwindcss/vite`), Framer Motion 12, `lucide-react`, `react-hook-form` + `zod` v4, `react-helmet-async`, Firebase Modular Web SDK
- **Testing:** Vitest + jsdom + React Testing Library (`mini-miss-salon/`), Node native test runner (`functions/`)
- **Backend (`functions/` & root config):** Firebase Cloud Functions v2 (Node 22 ESM), Cloud Firestore, Firebase Auth, Firebase Storage, Local Emulator Suite

### Commands

Always run frontend commands from `mini-miss-salon/`:

- `npm run dev` — Start Vite dev server
- `npm run lint` — Run ESLint checks (includes Vitest globals override)
- `npm test` — Run Vitest + React Testing Library suite once
- `npm run build` — Production build to `mini-miss-salon/dist/`
- `npm run preview` — Preview production build locally

Run Cloud Functions checks from `functions/`:

- `npm run lint` — Syntax-check all Cloud Functions modules
- `npm test` — Unit tests for scheduling, payments and notifications
- `npm run test:emulator` — Booking, payment and security-rule tests on real emulators (needs Java 21)

Run seed/admin scripts from the **repo root**:

- `node scripts/seed.mjs [--with-samples]` — Seed `salonConfig/main` and default services
- `node scripts/set-admin.mjs <email>` — Grant `{ admin: true }` custom claim

## Repository Layout

```text
thesalon/
├── AGENTS.md                 # This guide
├── DESIGN.md                 # Warm Nairobi Boutique Editorial design tokens & QA checklist
├── CONNECT_KEYS.md           # Step-by-step live Firebase / payment / notification setup
├── OVERNIGHT_REPORT.md       # What was found, fixed, and is still pending
├── firebase.json             # Firestore, Storage, Functions v2, and Emulator config
├── firestore.rules           # Production security rules (RBAC via admin claim, PII isolation)
├── firestore.indexes.json    # Composite indexes
├── storage.rules             # Auth-gated admin uploads (MIME + 5 MB cap)
├── scripts/                  # Idempotent seed.mjs and set-admin.mjs helpers
├── functions/                # Node 22 ESM Cloud Functions v2
│   ├── integrations.json     # On/off switches for payments, email, WhatsApp, App Check
│   ├── src/bookings/         # Schedule rules, input schemas, booking transactions
│   ├── src/payments/         # Paystack & Stripe adapters, deposit and webhook logic
│   ├── src/notifications/    # Resend email & WhatsApp template messages
│   ├── src/lib/              # Secrets, rate limits, errors
│   └── test/                 # Unit tests; test/emulator/ needs the emulators
└── mini-miss-salon/          # Vite frontend (Vercel Root Directory)
    ├── vercel.json           # SPA rewrite, asset caching, security headers
    ├── public/               # favicon.svg, og.png, robots.txt, sitemap.xml, llms.txt
    └── src/
        ├── assets/           # Real salon photos and illustrative service pictures
        ├── config/           # env.js (Zod runtime mode), salonDefaults.json (single source of truth, shared with seed.mjs)
        ├── context/          # AuthContext & SalonDataContext
        ├── data/             # gallerySeed.js
        ├── layouts/          # RootLayout.jsx (persistent Navbar, WhatsApp float, Footer)
        ├── lib/              # utils.js, bookingSchema.js, partnerInquirySchema.js
        ├── services/         # Modular Firebase + localStorage fallback repositories
        ├── components/       # Navbar, Footer, WhatsAppButton, SEO, GalleryLightbox, DevModeBanner
        ├── pages/            # Home, Services, About, Book, Partners, Admin, NotFound
        └── __tests__/        # Vitest + RTL unit and integration tests
```

## Architecture & Conventions

- **Brand & Single Source of Truth:** Canonical brand is **Minnie Miss Spa & Salon**. Never hardcode phone numbers, emails, hours, or prices inside components — read them through `useSalonData()`. Defaults live in `src/config/salonDefaults.json`. `priceKes: null` means "Price on request"; never invent a price.
- **Keep `mini-miss-salon/` directory name:** Vercel's project root points here.
- **Runtime modes (`src/config/env.js`):** `firebase` when keys are set. Without keys, development uses `local-fallback` (demo data) or `emulator`, and a production build uses `whatsapp-only`: nothing stored, no demo login. Never show a booking as received unless the server saved it.
- **Bookings are written only by Cloud Functions.** `firestore.rules` denies every client write, staff included. All creation and status changes go through `functions/src/bookings/service.js`, which keeps `bookingDays/{date}` in step to prevent double-booking. `src/lib/bookingSchema.js` mirrors the opening-hours rules for the form; change both together.
- **Firebase loads on demand:** import the SDK only in `src/services/firebaseSdk.js`, and pages lazily in `App.jsx`.
- **Guest-First Booking:** Never force parents to create an account to book. Public `bookings` reads are denied in `firestore.rules`; guest status lookups go through the `lookupBookingByRef` Cloud Function.
- **Tailwind 4 & Design Tokens:** Configured in `src/index.css` via `:root` and `@theme`. Follow `DESIGN.md` (`Plus Jakarta Sans` + `DM Sans`, WCAG AA `#C82E6B` primary and `#525266` muted text, reduced-motion support).
- **ESLint React Refresh:** Keep contexts/hooks (`authContext.js`, `salonDataContext.js`) separate from component provider files. Do not call `setState` synchronously inside `useEffect`.
- **No Secrets in Client:** All payment/email/WhatsApp secret keys stay strictly inside `functions/`. Client calls `httpsCallable` endpoints only.
- **Date Parsing Safety:** Parse `YYYY-MM-DD` strings in local calendar time (`parseLocalDateYmd`) to avoid UTC off-by-one shifts.
