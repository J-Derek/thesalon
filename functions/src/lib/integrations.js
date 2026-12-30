import { readFileSync } from 'node:fs';
import { defineSecret } from 'firebase-functions/params';

/**
 * Non-secret on/off switches. They live in a committed file because the Firebase CLI
 * decides which secrets to attach at deploy time, before it reads functions/.env.
 * A switch that is off never asks for its secret, so a deploy works with zero keys.
 */
export const integrations = JSON.parse(
  readFileSync(new URL('../../integrations.json', import.meta.url), 'utf8'),
);

if (!['none', 'paystack', 'stripe'].includes(integrations.payments)) {
  throw new Error('integrations.json: "payments" must be "none", "paystack" or "stripe".');
}

const PAYMENT_SECRET_NAMES = {
  none: [],
  paystack: ['PAYSTACK_SECRET_KEY'],
  stripe: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'],
};

export const paymentSecrets = PAYMENT_SECRET_NAMES[integrations.payments].map((n) => defineSecret(n));

export const notificationSecrets = [
  ...(integrations.email ? ['RESEND_API_KEY'] : []),
  ...(integrations.whatsapp ? ['WHATSAPP_CLOUD_TOKEN'] : []),
].map((n) => defineSecret(n));
