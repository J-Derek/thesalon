# DESIGN.md — Minnie Miss Spa & Salon

A concise visual system specification guiding the **Warm Nairobi Boutique Editorial** redesign of Minnie Miss Spa & Salon.

## 1. Brand Character & Anti-Slop Principles

Minnie Miss is a gentle, joyful, child-centred spa and hair salon in Kilimani, Nairobi serving girls aged 2–12 — and a social enterprise creating vocational opportunities for young women. The interface must feel **warm, calm, trustworthy, and editorial**, never noisy or generic:

- **No gimmicky asymmetry:** Replace alternating `48px 12px` card corners and pulsing blur blobs with disciplined radii (`rounded-2xl`, `rounded-3xl`, `rounded-t-[9rem]` strictly for the desktop hero arch).
- **No font soup:** Two harmonious typefaces only — `Plus Jakarta Sans` (editorial display headings & pull quotes) + `DM Sans` (UI controls, labels, body copy, and tabular KES pricing).
- **Show the real room:** The homepage hero, About photo, gallery and link preview are real photos of the salon. The service pictures are illustrative and labelled as such until real client photos (with parents' consent) replace them.
- **One signature:** The salon's polka-dot wallpaper (`.bg-polka`) marks the hero and closing bands. Use it nowhere else, and never behind small text.
- **Frictionless parent trust:** Guests book without signing up. Pricing in `KES`, opening hours, age ranges, and what happens next are always clear. Never say a booking was received unless the server saved it.

## 2. Color System (WCAG AA Checked)

| Token | CSS Variable | Hex | Role & Contrast Notes |
| --- | --- | --- | --- |
| Background | `--clr-bg` | `#FFF8FA` | Warm ivory-blush page canvas |
| Tint | `--clr-bg-tint` | `#FFF0F5` | Soft rose secondary sections & chips |
| Surface | `--clr-surface` | `#FFFFFF` | Cards, forms, modals, elevated panels |
| Primary | `--clr-primary` | `#C82E6B` | CTAs, active nav, brand highlights (**5.2:1** with `#FFFFFF`) |
| Primary Dark | `--clr-primary-dark` | `#A82358` | Hover/pressed state (**6.9:1** with `#FFFFFF`) |
| Primary Soft | `--clr-primary-soft` | `#F6DCE7` | Subtle pill/icon backgrounds |
| Ink | `--clr-text` | `#1E1828` | Deep plum-charcoal headings & primary text (**16.5:1** on `#FFF8FA`) |
| Muted Ink | `--clr-muted` | `#525266` | Body copy, captions, labels (**7.3:1** on `#FFF8FA`, **7.7:1** on `#FFFFFF`) |
| Border | `--clr-border` | `#F2D4E1` | Hairline dividers and form field borders |
| Gold | `--clr-gold` | `#856318` | Eyebrow labels & rules on light backgrounds (above **4.5:1** on `#FFF8FA`) |
| Gold Accent | `--clr-gold-light` | `#E8D5A3` | Headings & accents on dark plum (`#1E1828`) surfaces |
| Dark Surface | `--clr-ink-surface` | `#1E1828` | Footer & Partners hero/stats sections |
| WhatsApp | `--clr-whatsapp` | `#1E9E4B` | Accessible WhatsApp action green |

> **Rule:** Never use body weight `300` on muted text over blush backgrounds. Body copy defaults to weight `400` (`16px` base, `leading-relaxed`) and form labels use `500–600`.

## 3. Typography

- **Display / Headings (`--font-heading`):** `"Plus Jakarta Sans", system-ui, -apple-system, sans-serif` (lining numerals enabled globally)
  - Hero `<h1>`: `text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-[-0.03em]`
  - Section `<h2>`: `text-3xl md:text-4xl font-bold leading-[1.15] tracking-[-0.015em]`
  - Card `<h3>`: `text-xl md:text-2xl font-bold leading-snug`
- **Body / UI (`--font-body`):** `"DM Sans", system-ui, sans-serif`
  - Body text: `text-base leading-relaxed` (`#525266`)
  - Eyebrow labels: `text-xs font-semibold uppercase tracking-[0.18em]`
  - Pricing & Refs: `tabular-nums font-semibold` (e.g. `KSh 1,500`, `MM-7KQ2XA`)

## 4. Layout, Spacing & Elevation

- **Container:** `max-w-6xl mx-auto px-5 sm:px-6` (wider `max-w-7xl` only for masonry gallery if needed).
- **Vertical Rhythm:** Generous section padding (`py-16 md:py-24`) alternating `#FFF8FA` → `#FFFFFF` → `#FFF0F5` to separate chapters cleanly without heavy box borders.
- **Border Radius:** Cards `rounded-3xl`, buttons `rounded-full`, inputs `rounded-2xl`, thumbnails `rounded-2xl`.
- **Elevation:** Soft hairline border (`border border-border`) paired with delicate blush shadow (`shadow-[0_8px_32px_rgba(200,46,107,0.06)]`). Avoid nested heavy shadows or colored glowing outlines.

## 5. Components & Interaction Standards

- **Header:** Sticky/fixed blurred ivory navbar (`bg-[#FFF8FA]/90 backdrop-blur-md border-b border-border/60`), single clean row (`Home`, `Services`, `About`, `Partners`), with one `Book Now` pill at every width, bottom-sheet drawer on mobile with `Escape` handling and `aria-label` controls.
- **Buttons:** Minimum `44px` tap target height.
  - `.btn-primary`: Solid `#C82E6B`, white text, subtle lift on hover, `active:scale-[0.98]`.
  - `.btn-outline`: Hairline `border-2 border-primary`, primary text, blush fill on hover.
  - `.btn-ghost`: Clean link-style secondary button with icon shift.
- **Forms:** Every input pairs an explicit `<label htmlFor="...">`, clear placeholder, hairline border, crisp `:focus-visible` ring, and inline `role="alert"` Zod error message right beneath the field.
- **Images:** Hero image uses `fetchPriority="high"` (eager load). All below-the-fold and gallery images use `loading="lazy"` and explicit aspect ratios (`aspect-[4/5]`, `aspect-[3/4]`, `aspect-square`) to eliminate CLS.
- **Motion:** Wrap app in `<MotionConfig reducedMotion="user">`. Gentle fade/rise transitions (`0.35–0.55s`), `whileTap={{ scale: 0.98 }}`, no distracting infinite pulsing blurs behind content.

## 6. Accessibility & QA Checklist

- One `<h1>` per route with logical `h2` → `h3` hierarchy.
- `aria-label` on all icon-only buttons (mobile menu, close, WhatsApp float, lightbox arrows).
- Keyboard-navigable gallery lightbox (`Escape`, `ArrowLeft`, `ArrowRight`, `aria-modal="true"`).
- Zero horizontal scroll at `390px` mobile and clean balance at `1440px` desktop.
- Zero console errors, zero dead `href="#"` links, zero broken `naturalWidth === 0` images.
