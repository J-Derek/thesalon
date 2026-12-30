import { createPaystackAdapter } from './paystackAdapter.js';
import { createStripeAdapter } from './stripeAdapter.js';

/**
 * Factory returning the active deposit payment adapter behind one interface.
 * The provider name comes from integrations.json: "paystack" (M-Pesa + cards), "stripe" or "none".
 */
export function getPaymentAdapter(provider, env = process.env, { fetchImpl = fetch } = {}) {

  if (provider === 'stripe') {
    return createStripeAdapter({
      secretKey: env.STRIPE_SECRET_KEY || '',
      webhookSecret: env.STRIPE_WEBHOOK_SECRET || '',
      fetchImpl,
    });
  }

  return createPaystackAdapter({
    secretKey: provider === 'paystack' ? env.PAYSTACK_SECRET_KEY || '' : '',
    fetchImpl,
  });
}
