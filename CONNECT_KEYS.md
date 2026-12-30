# Connecting the live services

The website is live without any keys: bookings and partner inquiries open WhatsApp with the details filled in. Follow these steps, in order, to save bookings online and open the staff dashboard. Each later service is optional.

Run every command from the repository root unless a step says otherwise.

## 1. Create the Firebase project

1. Create a project in the [Firebase Console](https://console.firebase.google.com/) and move it to the Blaze (pay-as-you-go) plan. Cloud Functions need it. Set a budget alert.
2. **Firestore Database**: create a database in `europe-west1`, in production mode.
3. **Storage**: enable the default bucket.
4. **Authentication, Sign-in method**: enable Email/Password and Google.
5. **Authentication, Settings, Authorized domains**: add `thesalon-ten.vercel.app`.
6. **Project settings, Your apps**: add a Web App and keep its configuration values for step 4.

## 2. Deploy the backend

```bash
npm ci --prefix functions
npx firebase-tools login
npx firebase-tools use --add
cp functions/.env.example functions/.env
npx firebase-tools deploy --only firestore,storage,functions
```

This works with no payment, email or WhatsApp keys.

In Firestore, add a TTL policy on collection `rateLimits`, field `expiresAt`, so old anti-spam counters delete themselves.

## 3. Load services and create the first staff account

Create a service account key in **Project settings, Service accounts**, and keep it outside this repository.

```bash
export GOOGLE_APPLICATION_CREDENTIALS=/path/outside/repo/service-account.json
export FIREBASE_PROJECT_ID=your-project-id
node scripts/seed.mjs
```

Seeding never overwrites a price or setting that already exists. Add the staff user in **Authentication, Users**, then:

```bash
node scripts/set-admin.mjs staff@example.com
```

Sign out and in again at `/admin` for the permission to apply.

## 4. Connect the website

In **Vercel, Project Settings, Environment Variables**, set these for Production and Preview, then redeploy:

`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`

These identify the project and are safe to be public. All six are needed; with any missing, the site stays in WhatsApp mode. Do this step last, because the site starts using the backend as soon as they are present.

Check it: make a test booking, see it at `/admin`, confirm it, then cancel it.

## 5. Optional services

Set the secret first, then switch the service on in `functions/integrations.json`, then deploy functions again. A service that is off never asks for its key.

| Service | Secrets (`npx firebase-tools functions:secrets:set NAME`) | `integrations.json` | `functions/.env` |
| --- | --- | --- | --- |
| Email (Resend) | `RESEND_API_KEY` | `"email": true` | `EMAIL_FROM`, `SALON_NOTIFICATION_EMAIL` |
| WhatsApp Cloud API | `WHATSAPP_CLOUD_TOKEN` | `"whatsapp": true` | `WHATSAPP_PHONE_NUMBER_ID` and the template names |
| Paystack (M-Pesa, cards) | `PAYSTACK_SECRET_KEY` | `"payments": "paystack"` | `APP_BASE_URL` |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | `"payments": "stripe"` | `APP_BASE_URL` |

```bash
npx firebase-tools deploy --only functions
```

**Email.** Verify the sending domain in Resend first, and confirm that `hello@minniemisssalon.co.ke` receives mail.

**WhatsApp.** Meta only delivers business-started messages that use an approved template. Create three, and put their names in `functions/.env`:

| Setting | Body variables, in order |
| --- | --- |
| `WHATSAPP_TEMPLATE_STAFF_NEW` | reference, service, date and time, parent phone |
| `WHATSAPP_TEMPLATE_CONFIRMED` | reference, service, date and time |
| `WHATSAPP_TEMPLATE_CANCELLED` | reference, service, date and time |

**Deposits.**
1. In Paystack, set the webhook URL to the `paymentWebhook` address printed by the deploy.
2. Make one payment with Paystack test keys and check that `/admin` shows `deposit paid`.
3. In Firestore, set `salonConfig/main`, field `booking.depositsEnabled`, to `true`. Until then parents never see a deposit option.

A payment with the wrong amount or currency is marked `payment review` for staff and is not counted as paid. Refunds are made in the Paystack dashboard.

**Spam protection (App Check).** Register the web app with reCAPTCHA v3 in Firebase App Check, set `VITE_APP_CHECK_SITE_KEY` in Vercel and redeploy. Only after the site works with it, set `"appCheck": true` and deploy functions.

## 6. Run everything locally

Needs Java 21. The newest `firebase-tools` requires Java 25, so version 14 is pinned here.

```bash
npx firebase-tools@14 emulators:start --project demo-minnie-miss
```

In a second terminal:

```bash
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node scripts/seed.mjs --with-samples
```

In a third, from `mini-miss-salon/`:

```bash
VITE_USE_EMULATORS=true npm run dev
```

## 7. Settings to confirm

Starting values are in `mini-miss-salon/src/config/salonDefaults.json`. After step 3 the live copy is in Firestore: edit services at `/admin`, and `salonConfig/main` in the Firebase Console.

| Setting | Current value |
| --- | --- |
| Hours | Mon-Fri 9:00-18:00, Sat 9:00-17:00, closed Sunday |
| Children per time slot | 1 (`booking.slotCapacity`) |
| Booking window | 90 days (`booking.maxDaysAhead`) |
| Deposit | KSh 500, off |
| Services without a price | Haircuts, Natural Hair, Updos, Mani-Pedi Combo |
| Social links and impact figures | Empty, so hidden |
