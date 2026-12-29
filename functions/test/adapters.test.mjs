import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { getPaymentAdapter } from '../src/payments/index.js';
import { createPaystackAdapter } from '../src/payments/paystackAdapter.js';
import { createStripeAdapter } from '../src/payments/stripeAdapter.js';
import { createResendAdapter } from '../src/notifications/resendAdapter.js';
import {
  createWhatsAppAdapter,
  buildWhatsAppConfirmationLink,
} from '../src/notifications/whatsappAdapter.js';

test('getPaymentAdapter defaults to paystack and reports unconfigured without keys', async () => {
  const adapter = getPaymentAdapter({});
  assert.equal(adapter.provider, 'paystack');
  assert.equal(adapter.isConfigured, false);
  const res = await adapter.initializeDeposit({
    bookingId: 'b1',
    bookingRef: 'MM-1234',
    amountKes: 500,
  });
  assert.equal(res.configured, false);
});

test('paystackAdapter verifies valid HMAC-SHA512 webhook signature and rejects tampered body', () => {
  const secret = 'sk_test_example_secret';
  const adapter = createPaystackAdapter({ secretKey: secret });
  const raw = JSON.stringify({
    event: 'charge.success',
    data: { reference: 'MM-1234-1', amount: 50000, metadata: { bookingId: 'b1', bookingRef: 'MM-1234' } },
  });
  const sig = crypto.createHmac('sha512', secret).update(raw).digest('hex');

  assert.equal(adapter.verifyWebhookSignature(raw, sig), true);
  assert.equal(adapter.verifyWebhookSignature(`${raw} `, sig), false);
  assert.equal(adapter.verifyWebhookSignature(raw, 'deadbeef'), false);

  const event = adapter.parseWebhookEvent(JSON.parse(raw));
  assert.equal(event.matched, true);
  assert.equal(event.bookingId, 'b1');
  assert.equal(event.amountPaidKes, 500);
});

test('stripeAdapter initializes checkout payload and verifies timestamped HMAC-SHA256 webhook', async () => {
  let capturedUrl = '';
  let capturedBody = '';
  const mockFetch = async (url, init) => {
    capturedUrl = url;
    capturedBody = init.body;
    return {
      ok: true,
      json: async () => ({ id: 'cs_test_1', url: 'https://checkout.stripe.com/pay/cs_test_1' }),
    };
  };

  const webhookSecret = 'whsec_test_123';
  const adapter = createStripeAdapter({
    secretKey: 'sk_test_stripe',
    webhookSecret,
    fetchImpl: mockFetch,
  });

  const init = await adapter.initializeDeposit({
    bookingId: 'b2',
    bookingRef: 'MM-5678',
    amountKes: 500,
    email: 'parent@example.com',
    callbackUrl: 'https://thesalon-ten.vercel.app/book',
  });
  assert.equal(init.configured, true);
  assert.equal(init.reference, 'cs_test_1');
  assert.match(capturedUrl, /api\.stripe\.com\/v1\/checkout\/sessions/);
  assert.equal(new URLSearchParams(capturedBody).get('line_items[0][price_data][unit_amount]'), '50000');

  const now = 1767000000;
  const raw = JSON.stringify({
    type: 'checkout.session.completed',
    data: { object: { id: 'cs_test_1', amount_total: 50000, metadata: { bookingId: 'b2', bookingRef: 'MM-5678' } } },
  });
  const sig = crypto.createHmac('sha256', webhookSecret).update(`${now}.${raw}`).digest('hex');

  assert.equal(
    adapter.verifyWebhookSignature(raw, `t=${now},v1=${sig}`, { nowSeconds: now + 10 }),
    true,
  );
  assert.equal(
    adapter.verifyWebhookSignature(raw, `t=${now},v1=${sig}`, { nowSeconds: now + 600 }),
    false,
  );
  assert.equal(
    adapter.verifyWebhookSignature(raw, `t=${now},v1=0000`, { nowSeconds: now }),
    false,
  );
});

test('notification adapters gracefully skip when keys are absent and build wa.me fallback link', async () => {
  const resend = createResendAdapter({});
  const emailRes = await resend.sendEmail({ to: 'a@example.com', subject: 'Test', html: '<p>Hi</p>' });
  assert.equal(emailRes.skipped, true);

  const wa = createWhatsAppAdapter({});
  const waRes = await wa.sendTextMessage({ to: '+254726875953', text: 'Hello' });
  assert.equal(waRes.skipped, true);

  const link = buildWhatsAppConfirmationLink({
    bookingRef: 'MM-9012',
    childName: 'Amara',
    childAge: 6,
    serviceName: 'Braids & Plaits',
    preferredDate: '2026-12-30',
    preferredTime: '10:00',
    parentName: 'Wanjiku',
    phone: '+254712345678',
  });
  assert.match(link, /^https:\/\/wa\.me\/254726875953\?text=/);
  assert.match(decodeURIComponent(link), /MM-9012/);
  assert.match(decodeURIComponent(link), /Braids & Plaits/);
});
