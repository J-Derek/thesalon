# Minnie Miss Spa & Salon — Web App

Boutique children's hair salon and mini spa website for **Minnie Miss Spa & Salon** (Kilimani, Nairobi, ages 2–12), built with React 19, Vite 8, Tailwind CSS 4, Framer Motion, and a plug-and-play Firebase backend pipeline.

## Quick Start (Runs Immediately Without Keys)

```bash
cd mini-miss-salon
npm install
npm run dev
```

Without Firebase variables:

- **Local development** uses demo data in this browser, including a demo staff login and sample booking `MM-4821` / `5678`.
- **A production build** stores nothing and has no demo login. Booking and partner forms open WhatsApp with the details filled in.

With them, bookings are saved through Cloud Functions.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local Vite dev server |
| `npm run lint` | Run ESLint checks |
| `npm test` | Run Vitest + React Testing Library test suite |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## Key Routes

- `/` — Homepage with real salon photos, services preview, first-visit guide and gallery
- `/services` — Filterable hair & mani-pedi menu with KES prices and `/book?service=...` deep links
- `/about` — Brand story, mission, values, and appointment-only philosophy
- `/book` — Guest booking with live availability, plus booking lookup and an optional Parent Portal once Firebase is connected
- `/partners` — Social enterprise mission, interactive partnership tracks, and validated inquiry form
- `/admin` — Role-gated Staff Portal (Bookings queue, Services & pricing editor, Gallery uploader, Partner inquiries)
- `*` — Branded 404 page

## Documentation

- [`../DESIGN.md`](../DESIGN.md) — Visual tokens, typography (`Plus Jakarta Sans` + `DM Sans`), contrast, and accessibility standards
- [`../CONNECT_KEYS.md`](../CONNECT_KEYS.md) — Connect live Firebase, Paystack/Stripe deposits, Resend email, WhatsApp Cloud API, and run emulators
- [`../AGENTS.md`](../AGENTS.md) — Repository layout, architecture, and contributor conventions
