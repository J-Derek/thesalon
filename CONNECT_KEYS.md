# CONNECT_KEYS.md — Connect Live Firebase, Payments & Notifications

Minnie Miss Spa & Salon is built to run **immediately without any keys** (graceful local-fallback mode backed by `localStorage` + instant `wa.me` WhatsApp confirmation). Whenever you are ready to connect live persistence, staff authentication, photo uploads, optional M-Pesa/card deposits, and automated emails, follow this checklist.

---

## 1. Create or Link Your Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a project (e.g. `minnie-miss-salon`).
2. Register a **Web App** (`</>` icon) inside **Project Settings → General → Your apps**.
3. In the left menu, enable these services:
   - **Authentication → Sign-in method:** enable **Email/Password** and **Google**.
   - **Authentication → Settings → Authorized domains:** add `thesalon-ten.vercel.app` (and your custom domain later; `localhost` and `127.0.0.1` are usually already allowed for local dev).
   - **Firestore Database:** create a database (choose a nearby region such as `eur3` / `europe-west1` matching `functions/src/index.js`).
   - **Storage:** enable Firebase Storage (default bucket).
   - **Functions (Blaze plan):** required for Cloud Functions v2 (`createDepositCheckout`, `paymentWebhook`, `lookupBookingByRef`, and booking/inquiry email triggers).
   - **Recommended:** enable **App Check** (reCAPTCHA Enterprise or v3) to protect the guest booking and partner inquiry forms from automated spam.

---

## 2. Configure Frontend Keys (`mini-miss-salon/.env` & Vercel)

Copy the example file and fill in your Firebase Web App values:

```bash
cp mini-miss-salon/.env.example mini-miss-salon/.env
```

```env
VITE_SITE_URL=https://thesalon-ten.vercel.app
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_USE_EMULATORS=false
VITE_PAYMENT_PROVIDER=paystack
```

> **Vercel Deployment:** Copy those same `VITE_*` variables into **Vercel Project → Settings → Environment Variables** (Production & Preview) and redeploy. Notice **zero secret keys** ever go into `mini-miss-salon/.env`.

---

## 3. Configure Backend Keys (`functions/.env` & Secret Manager)

```bash
cp functions/.env.example functions/.env
```

| Variable | Purpose | Where to get it |
| --- | --- | --- |
| `PAYMENT_PROVIDER` | `paystack` (default, M-Pesa + cards) or `stripe` | Choose one |
| `APP_BASE_URL` | Callback URL after checkout (e.g. `https://thesalon-ten.vercel.app`) | Your live site URL |
| `PAYSTACK_SECRET_KEY` | Paystack server key for KES M-Pesa/card deposits | [Paystack Dashboard → Settings → Developers](https://dashboard.paystack.com/#/settings/developers) |
| `STRIPE_SECRET_KEY` | Stripe server key (only if `PAYMENT_PROVIDER=stripe`) | [Stripe Dashboard → API Keys](https://dashboard.stripe.com/apikeys) |
| `STRIPE_WEBHOOK_SECRET` | Stripe signing secret (`whsec_...`) | Stripe Webhooks page |
| `RESEND_API_KEY` | Transactional booking & partner inquiry emails | [Resend API Keys](https://resend.com/api-keys) |
| `EMAIL_FROM` | Verified sender (e.g. `Minnie Miss Spa & Salon <bookings@minniemisssalon.co.ke>`) | Resend Domains |
| `SALON_NOTIFICATION_EMAIL` | Staff inbox receiving new bookings/inquiries | Default: `hello@minniemisssalon.co.ke` |
| `WHATSAPP_CLOUD_TOKEN` | Optional Meta WhatsApp Cloud API bearer token | Meta for Developers |
| `WHATSAPP_PHONE_NUMBER_ID` | Optional Meta WhatsApp Phone Number ID | Meta for Developers |
| `WHATSAPP_STAFF_NUMBER` | Digits-only WhatsApp number alerted on bookings | Default: `254726875953` |

For production deploys, prefer Firebase Secret Manager over plaintext `.env` files:

```bash
npx firebase-tools functions:secrets:set PAYSTACK_SECRET_KEY
npx firebase-tools functions:secrets:set RESEND_API_KEY
```

---

## 4. Deploy Rules, Indexes & Cloud Functions (1 Command)

Log in once via `npx firebase-tools login` and select your project (`npx firebase-tools use --add`), then run from the **repository root**:

```bash
npx firebase-tools deploy --only firestore,storage,functions
```

After deployment, Firebase prints the `paymentWebhook` HTTPS URL (e.g. `https://europe-west1-<project-id>.cloudfunctions.net/paymentWebhook`).

### Register Payment Webhooks
- **Paystack:** Dashboard → Settings → API Keys & Webhooks → **Webhook URL** = your `paymentWebhook` URL. (Uses HMAC-SHA512 verified via `x-paystack-signature`.)
- **Stripe:** Developers → Webhooks → Add endpoint = your `paymentWebhook` URL, event `checkout.session.completed`, and save the signing secret as `STRIPE_WEBHOOK_SECRET`.

---

## 5. Seed Initial Data & Grant Your First Staff Admin

Run from the **repository root** with Application Default Credentials (`GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json`) and `FIREBASE_PROJECT_ID=<your-project-id>`:

```bash
# Seed salonConfig/main + all 8 KES services (idempotent)
node scripts/seed.mjs

# First sign up with your staff email in Firebase Auth (Console or app), then:
node scripts/set-admin.mjs staff@minniemisssalon.co.ke
```

Sign out and back in at `/admin` so your ID token picks up the `admin: true` custom claim.

---

## 6. Local Development with Firebase Emulator Suite

To test real Firestore rules, Auth claims, Storage uploads, and Cloud Functions locally:

```bash
# Terminal 1 (repo root):
npx firebase-tools emulators:start --project demo-minnie-miss

# Terminal 2 (repo root):
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 \
  node scripts/seed.mjs --with-samples

# Terminal 3 (mini-miss-salon/):
VITE_USE_EMULATORS=true npm run dev
```

Emulator UI runs at `http://127.0.0.1:4000`.

---

## 7. Business Defaults You Can Customize Anytime

All defaults live in `mini-miss-salon/src/config/salonConfig.js` (and Firestore `salonConfig/main` / `/admin` once connected):

| Setting | Current Default | Notes |
| --- | --- | --- |
| Brand spelling | `Minnie Miss Spa & Salon` | Folder remains `mini-miss-salon/` for Vercel |
| Phone & WhatsApp | `+254 726 875 953` | Replaced conflicting `+254 700 000 000` |
| Email | `hello@minniemisssalon.co.ke` | Replaced conflicting `hello@minimisssalon.co.ke` |
| Instagram / Facebook | `""` (hidden until set) | Add URLs to show icons in Footer |
| Location & Map | Kilimani, Argwings Kodhek Rd (near Yaya Centre) | Links to live Google Maps search |
| Opening Hours | Mon–Fri 9–6, Sat 9–5, Sun Closed | Enforced by `bookingSchema` slot selector |
| Starting KES Prices | KSh 800 – KSh 2,000 across 8 services | Editable anytime in `/admin → Services` |
| Optional Deposit | `KSh 500` flat (Pay at Salon is default) | Server reads `salonConfig/main.booking.depositKes` |
| Partners Impact Stats | `15+`, `200+`, `1`, `3` | Confirm real figures before public campaign |
| Canonical Domain | `https://thesalon-ten.vercel.app` | Override via `VITE_SITE_URL` + update `sitemap.xml`/`robots.txt` |
