import { createPaystackAdapter } from './paystackAdapter.js';
import { createStripeAdapter } from './stripeAdapter.js';

/**
 * Factory returning the active deposit payment adapter behind one interface.
 * Supports "paystack" (default, M-Pesa + cards) and "stripe".
 */
export function getPaymentAdapter(env = process.env, { fetchImpl = fetch } = {}) {
  const provider = String(env.PAYMENT_PROVIDER || 'paystack').trim().toLowerCase();

  if (provider === 'stripe') {
    return createStripeAdapter({
      secretKey: env.STRIPE_SECRET_KEY || '',
      webhookSecret: env.STRIPE_WEBHOOK_SECRET || '',
      fetchImpl,
    });
  }

  return createPaystackAdapter({
    secretKey: env.PAYSTACK_SECRET_KEY || '',
    fetchImpl,
  });
}
