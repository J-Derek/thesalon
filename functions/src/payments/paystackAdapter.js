import crypto from 'node:crypto';

/**
 * Paystack payment adapter (M-Pesa + Cards for Nairobi / Kenya).
 * Uses Node's native fetch and crypto modules to avoid heavy SDK overhead.
 */
export function createPaystackAdapter({ secretKey = '', fetchImpl = fetch } = {}) {
  const isConfigured = Boolean(secretKey && secretKey.trim().length > 0);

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
        provider: 'paystack',
        reason: 'PAYSTACK_SECRET_KEY is not configured.',
      };
    }

    const amountSubunits = Math.round(Number(amountKes) * 100);
    if (!Number.isFinite(amountSubunits) || amountSubunits <= 0) {
      throw new Error('Deposit amount must be a positive KES value.');
    }

    const reference = `${bookingRef}-${Date.now()}`;
    const response = await fetchImpl('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email || 'guest-bookings@minniemisssalon.co.ke',
        amount: amountSubunits,
        currency: 'KES',
        reference,
        callback_url: callbackUrl,
        channels: ['mobile_money', 'card'],
        metadata: {
          bookingId,
          bookingRef,
          salon: 'Minnie Miss Spa & Salon',
        },
      }),
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body?.status || !body?.data?.authorization_url) {
      const msg = body?.message || `Paystack initialization failed (${response.status})`;
      throw new Error(msg);
    }

    return {
      configured: true,
      provider: 'paystack',
      reference: body.data.reference || reference,
      checkoutUrl: body.data.authorization_url,
    };
  }

  function verifyWebhookSignature(rawBody, signatureHeader) {
    if (!isConfigured || !rawBody || !signatureHeader) return false;
    const expected = crypto
      .createHmac('sha512', secretKey)
      .update(Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody))
      .digest('hex');

    const provided = String(signatureHeader).trim().toLowerCase();
    if (expected.length !== provided.length) return false;

    return crypto.timingSafeEqual(
      Buffer.from(expected, 'utf8'),
      Buffer.from(provided, 'utf8'),
    );
  }

  function parseWebhookEvent(payload) {
    const data = payload?.data;
    if (payload?.event !== 'charge.success' || !data) {
      return { matched: false };
    }

    return {
      matched: true,
      provider: 'paystack',
      bookingId: data.metadata?.bookingId || null,
      bookingRef: data.metadata?.bookingRef || null,
      reference: data.reference || null,
      amountPaidKes: Number.isFinite(data.amount) ? data.amount / 100 : 0,
      currency: String(data.currency || '').toUpperCase(),
      paidAt: data.paid_at || new Date().toISOString(),
    };
  }

  return {
    provider: 'paystack',
    isConfigured,
    initializeDeposit,
    verifyWebhookSignature,
    parseWebhookEvent,
  };
}
