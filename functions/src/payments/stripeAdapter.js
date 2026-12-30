import crypto from 'node:crypto';

const DEFAULT_TOLERANCE_SECONDS = 300;

/**
 * Stripe Checkout payment adapter behind the same unified deposit interface.
 */
export function createStripeAdapter({
  secretKey = '',
  webhookSecret = '',
  fetchImpl = fetch,
} = {}) {
  const isConfigured = Boolean(secretKey.trim() && webhookSecret.trim());

  async function initializeDeposit({
    bookingId,
    bookingRef,
    amountKes,
    email,
    callbackUrl,
  }) {
    if (!isConfigured) {
      return {
        configured: false,
        provider: 'stripe',
        reason: 'STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET is not configured.',
      };
    }

    const unitAmount = Math.round(Number(amountKes) * 100);
    if (!Number.isFinite(unitAmount) || unitAmount <= 0) {
      throw new Error('Deposit amount must be a positive KES value.');
    }

    const successUrl = `${callbackUrl}${callbackUrl.includes('?') ? '&' : '?'}payment=success`;
    const cancelUrl = `${callbackUrl}${callbackUrl.includes('?') ? '&' : '?'}payment=cancelled`;

    const params = new URLSearchParams({
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: bookingId,
      'line_items[0][price_data][currency]': 'kes',
      'line_items[0][price_data][unit_amount]': String(unitAmount),
      'line_items[0][price_data][product_data][name]': `Minnie Miss Appointment Deposit (${bookingRef})`,
      'line_items[0][quantity]': '1',
      'metadata[bookingId]': bookingId,
      'metadata[bookingRef]': bookingRef,
    });

    if (email) {
      params.set('customer_email', email);
    }

    const response = await fetchImpl('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body?.url) {
      const msg = body?.error?.message || `Stripe session creation failed (${response.status})`;
      throw new Error(msg);
    }

    return {
      configured: true,
      provider: 'stripe',
      reference: body.id,
      checkoutUrl: body.url,
    };
  }

  function verifyWebhookSignature(
    rawBody,
    signatureHeader,
    { toleranceSeconds = DEFAULT_TOLERANCE_SECONDS, nowSeconds = Math.floor(Date.now() / 1000) } = {},
  ) {
    if (!webhookSecret || !rawBody || !signatureHeader) return false;

    const parts = String(signatureHeader)
      .split(',')
      .map((entry) => entry.trim().split('='));

    const timestamp = parts.find(([k]) => k === 't')?.[1];
    const signatures = parts.filter(([k]) => k === 'v1').map(([, v]) => v);
    if (!timestamp || signatures.length === 0) return false;

    const tsNum = Number(timestamp);
    if (!Number.isFinite(tsNum) || Math.abs(nowSeconds - tsNum) > toleranceSeconds) {
      return false;
    }

    const payloadString = Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : String(rawBody);
    const signedPayload = `${timestamp}.${payloadString}`;
    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(signedPayload, 'utf8')
      .digest('hex');

    return signatures.some((sig) => {
      const clean = sig.trim().toLowerCase();
      if (clean.length !== expected.length) return false;
      return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(clean, 'utf8'));
    });
  }

  function parseWebhookEvent(payload) {
    const obj = payload?.data?.object;
    if (payload?.type !== 'checkout.session.completed' || obj?.payment_status !== 'paid') {
      return { matched: false };
    }

    return {
      matched: true,
      provider: 'stripe',
      bookingId: obj.metadata?.bookingId || obj.client_reference_id || null,
      bookingRef: obj.metadata?.bookingRef || null,
      reference: obj.id || null,
      amountPaidKes: Number.isFinite(obj.amount_total) ? obj.amount_total / 100 : 0,
      currency: String(obj.currency || '').toUpperCase(),
      paidAt: new Date().toISOString(),
    };
  }

  return {
    provider: 'stripe',
    isConfigured,
    initializeDeposit,
    verifyWebhookSignature,
    parseWebhookEvent,
  };
}
