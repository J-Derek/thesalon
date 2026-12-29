# Minnie Miss Spa & Salon — Web App

Boutique children's hair salon and mini spa website for **Minnie Miss Spa & Salon** (Kilimani, Nairobi, ages 2–12), built with React 19, Vite 8, Tailwind CSS 4, Framer Motion, and a plug-and-play Firebase backend pipeline.

## Quick Start (Runs Immediately Without Keys)

```bash
cd mini-miss-salon
npm install
npm run dev
```

When Firebase environment variables are blank, the app automatically runs in **local-fallback mode** — guest bookings, booking lookup (`MM-4821` / `5678`), partner inquiries, and `/admin` demo management persist in browser `localStorage`, with instant pre-filled WhatsApp confirmation links.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local Vite dev server |
| `npm run lint` | Run ESLint checks |
| `npm test` | Run Vitest + React Testing Library test suite |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## Key Routes

- `/` — Editorial homepage, signature services preview, first-visit guide, real salon photo gallery & lightbox
- `/services` — Filterable hair & mani-pedi menu with KES prices and `/book?service=...` deep links
- `/about` — Brand story, mission, values, and appointment-only philosophy
- `/book` — Guest booking form (`react-hook-form` + `zod`), Sunday/past-date blocking, WhatsApp confirmation, guest booking lookup, and optional Parent Portal
- `/partners` — Social enterprise mission, interactive partnership tracks, and validated inquiry form
- `/admin` — Role-gated Staff Portal (Bookings queue, Services & pricing editor, Gallery uploader, Partner inquiries)
- `*` — Branded 404 page

## Documentation

- [`../DESIGN.md`](../DESIGN.md) — Visual tokens, typography (`Plus Jakarta Sans` + `DM Sans`), contrast, and accessibility standards
- [`../CONNECT_KEYS.md`](../CONNECT_KEYS.md) — Connect live Firebase, Paystack/Stripe deposits, Resend email, WhatsApp Cloud API, and run emulators
- [`../AGENTS.md`](../AGENTS.md) — Repository layout, architecture, and contributor conventions
