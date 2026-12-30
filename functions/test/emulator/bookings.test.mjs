import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import {
  createBooking, getAvailability, lookupBooking, updateBookingStatus,
} from '../../src/bookings/service.js';
import { recordPayment, startDeposit } from '../../src/payments/service.js';

initializeApp({ projectId: 'demo-minnie-miss' });
const db = getFirestore();
const now = new Date('2027-01-04T05:00:00Z');
const { salonConfig, services } = JSON.parse(
  readFileSync(new URL('../../../mini-miss-salon/src/config/salonDefaults.json', import.meta.url)),
);

beforeEach(async () => {
  await fetch(
    `http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/demo-minnie-miss/databases/(default)/documents`,
    { method: 'DELETE' },
  );
  await db.doc('salonConfig/main').set({
    ...salonConfig, booking: { ...salonConfig.booking, depositsEnabled: true },
  });
  await Promise.all(services.map(({ id, ...data }) => db.doc(`services/${id}`).set(data)));
});

const input = (overrides = {}) => ({
  parentName: 'Test Parent', phone: '+254712345678', parentEmail: '', childName: 'Nia Test',
  childAge: 6, serviceId: 'braids-and-plaits', preferredDate: '2027-01-05', preferredTime: '10:00',
  paymentMethod: 'pay_at_salon', notes: '', ...overrides,
});
const book = (overrides, options) => createBooking(db, input(overrides), { now, ...options });
const stored = async (id) => (await db.doc(`bookings/${id}`).get()).data();
const rejects = (promise, code) => assert.rejects(promise, (e) => e.code === code);

test('takes price and duration from the catalogue', async () => {
  const data = await stored((await book()).id);
  assert.equal(data.priceKes, 1500);
  assert.equal(data.durationMins, 60);
  assert.equal(data.status, 'pending');
  assert.match(data.bookingRef, /^MM-[A-Z0-9]{6}$/);
  assert.equal((await stored((await book({ serviceId: 'haircuts-and-trims', preferredTime: '14:00' })).id)).priceKes, null);
});

test('refuses Sundays, the past, odd hours and unknown services', async () => {
  await rejects(book({ preferredDate: '2027-01-10' }), 'failed-precondition');
  await rejects(book({ preferredDate: '2027-01-02' }), 'failed-precondition');
  await rejects(book({ preferredTime: '03:00' }), 'failed-precondition');
  await rejects(book({ serviceId: 'nope' }), 'not-found');
});

test('ten parents racing for one time: exactly one wins', async () => {
  const results = await Promise.allSettled(
    Array.from({ length: 10 }, (_, i) => book({ phone: `+25471234560${i}` }, { ip: `10.0.0.${i}` })),
  );
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal((await db.collection('bookings').get()).size, 1);
});

test('long services block the times they overlap, and availability agrees', async () => {
  await book({ serviceId: 'updos-special-occasion' }); // 10:00 to 11:15
  await rejects(book({ preferredTime: '11:00' }), 'already-exists');
  const { slots } = await getAvailability(db, { date: '2027-01-05', serviceId: 'braids-and-plaits' }, { now });
  assert.deepEqual(slots, ['09:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00']);
});

test('cancelling frees the time; reopening cannot steal it back', async () => {
  const first = await book();
  await updateBookingStatus(db, { bookingId: first.id, status: 'cancelled' });
  await book({ phone: '+254712345679' });
  await rejects(updateBookingStatus(db, { bookingId: first.id, status: 'confirmed' }), 'already-exists');
  assert.equal((await stored(first.id)).status, 'cancelled');
});

test('lookup hides contact details and stops guessing', async () => {
  const { bookingRef } = await book();
  const found = await lookupBooking(db, { bookingRef, phoneLast4: '5678' }, { now });
  assert.equal(found.childFirstName, 'Nia');
  assert.equal('phone' in found || 'parentName' in found, false);
  for (let i = 0; i < 9; i += 1) {
    await rejects(lookupBooking(db, { bookingRef, phoneLast4: '0000' }, { now, ip: `10.1.0.${i}` }), 'not-found');
  }
  await rejects(lookupBooking(db, { bookingRef, phoneLast4: '5678' }, { now, ip: '10.2.0.1' }), 'resource-exhausted');
});

const adapter = {
  provider: 'paystack', isConfigured: true,
  initializeDeposit: async ({ amountKes }) => ({ configured: true, provider: 'paystack', reference: `r${amountKes}`, checkoutUrl: 'https://pay.test' }),
};
const paid = (bookingId, overrides = {}) => ({
  matched: true, provider: 'paystack', bookingId, reference: 'r1', amountPaidKes: 500, currency: 'KES', ...overrides,
});
const deposit = (bookingId) => startDeposit(db, adapter, { bookingId, baseUrl: 'https://x.test' });

test('a paid booking stays paid when checkout reopens or the webhook repeats', async () => {
  const { id } = await book({ paymentMethod: 'deposit_online' });
  assert.equal((await deposit(id)).reference, 'r500');
  assert.equal((await stored(id)).paymentStatus, 'pending_payment');
  assert.equal((await recordPayment(db, paid(id))).updated, true);
  assert.equal((await recordPayment(db, paid(id))).updated, false);
  await rejects(deposit(id), 'failed-precondition');
  assert.equal((await stored(id)).paymentStatus, 'deposit_paid');
});

test('underpayment and wrong currency go to staff review', async () => {
  const a = await book();
  assert.equal((await recordPayment(db, paid(a.id, { amountPaidKes: 1 }))).paymentStatus, 'payment_review');
  const b = await book({ preferredTime: '12:00' });
  assert.equal((await recordPayment(db, paid(b.id, { currency: 'NGN' }))).paymentStatus, 'payment_review');
  assert.equal((await stored(b.id)).depositPaidKes, 0);
});

test('cancelled bookings cannot start a deposit; unknown bookings are ignored', async () => {
  const { id } = await book();
  await updateBookingStatus(db, { bookingId: id, status: 'cancelled' });
  await rejects(deposit(id), 'failed-precondition');
  assert.equal((await recordPayment(db, paid('missing'))).reason, 'unknown-booking');
});
