import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { getPaymentAdapter } from '../src/payments/index.js';
import { createPaystackAdapter } from '../src/payments/paystackAdapter.js';
import { createStripeAdapter } from '../src/payments/stripeAdapter.js';
import {
  buildWhatsAppConfirmationLink,
  notifyBookingStatus,
  notifyNewBooking,
} from '../src/notifications/index.js';

test('getPaymentAdapter stays unconfigured while payments are switched off', async () => {
  const adapter = getPaymentAdapter('none', { PAYSTACK_SECRET_KEY: 'ignored-when-off' });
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
    data: { reference: 'MM-1234-1', amount: 50000, currency: 'KES', metadata: { bookingId: 'b1', bookingRef: 'MM-1234' } },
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
    data: { object: { id: 'cs_test_1', payment_status: 'paid', currency: 'kes', amount_total: 50000, metadata: { bookingId: 'b2', bookingRef: 'MM-5678' } } },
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

const booking = {
  bookingRef: 'MM-ABC234',
  status: 'confirmed',
  childName: 'Amara',
  childAge: 6,
  serviceName: 'Braids & Plaits',
  preferredDate: '2027-01-11',
  preferredTime: '10:00',
  parentName: '<b>Wanjiku</b>',
  parentEmail: 'parent@example.com',
  phone: '+254712345678',
  priceKes: null,
  notes: '',
};

const allKeys = {
  RESEND_API_KEY: 'test',
  WHATSAPP_CLOUD_TOKEN: 'test',
  WHATSAPP_PHONE_NUMBER_ID: '1',
  WHATSAPP_TEMPLATE_STAFF_NEW: 'staff_new_booking',
  WHATSAPP_TEMPLATE_CONFIRMED: 'booking_confirmed',
};

function recorder(failWhen = () => false) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, body });
    return failWhen(body)
      ? { ok: false, status: 500, json: async () => ({ message: 'down' }) }
      : { ok: true, json: async () => ({ id: 'x', messages: [{ id: 'x' }] }) };
  };
  return { calls, fetchImpl };
}

test('stripe needs its webhook secret and ignores unpaid sessions', () => {
  assert.equal(createStripeAdapter({ secretKey: 'sk_test_stripe' }).isConfigured, false);
  const event = createStripeAdapter({}).parseWebhookEvent({
    type: 'checkout.session.completed',
    data: { object: { id: 'cs', payment_status: 'unpaid', metadata: { bookingId: 'b' } } },
  });
  assert.equal(event.matched, false);
});

test('notifications skip quietly when no keys are set', async () => {
  const { calls, fetchImpl } = recorder();
  const result = await notifyNewBooking(booking, {}, { fetchImpl });
  assert.equal(calls.length, 0);
  assert.ok(Object.values(result).every((r) => r.skipped));
});

test('new booking reaches staff and parent, escapes input, and uses a WhatsApp template', async () => {
  const { calls, fetchImpl } = recorder();
  await notifyNewBooking(booking, allKeys, { fetchImpl });
  const emails = calls.filter((c) => c.url.includes('resend'));
  assert.deepEqual(emails.map((c) => c.body.to[0]).sort(), ['hello@minniemisssalon.co.ke', 'parent@example.com']);
  assert.ok(emails.every((c) => !c.body.html.includes('<b>Wanjiku</b>')));
  assert.ok(emails.every((c) => c.body.html.includes('Price on request')));
  const wa = calls.find((c) => c.url.includes('graph.facebook'));
  assert.equal(wa.body.type, 'template');
  assert.equal(wa.body.template.name, 'staff_new_booking');
});

test('one failing channel does not block the others', async () => {
  const { calls, fetchImpl } = recorder((body) => body.to?.[0]?.startsWith('hello@'));
  const result = await notifyNewBooking(booking, allKeys, { fetchImpl });
  assert.equal(result.staffEmail.failed, true);
  assert.equal(result.parentEmail.skipped, false);
  assert.equal(calls.length, 3);
});

test('parents hear about confirmations but not about internal states', async () => {
  const { calls, fetchImpl } = recorder();
  await notifyBookingStatus(booking, allKeys, { fetchImpl });
  assert.match(calls.find((c) => c.url.includes('resend')).body.subject, /Confirmed/);
  assert.equal(calls.find((c) => c.url.includes('graph')).body.to, '254712345678');
  assert.deepEqual(await notifyBookingStatus({ ...booking, status: 'completed' }, allKeys), {});
});

test('staff WhatsApp link opens a chat with the parent, not the salon', () => {
  assert.match(buildWhatsAppConfirmationLink(booking, booking.phone), /^https:\/\/wa\.me\/254712345678\?/);
});
