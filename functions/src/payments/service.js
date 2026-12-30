import { FieldValue } from 'firebase-admin/firestore';
import { DomainError } from '../lib/errors.js';

const SETTLED = ['deposit_paid', 'paid_at_salon', 'refunded', 'payment_review'];

function assertPayable(booking) {
  if (!booking) throw new DomainError('not-found', 'Booking not found.');
  if (['cancelled', 'completed'].includes(booking.status)) {
    throw new DomainError('failed-precondition', 'This booking can no longer take a deposit.');
  }
  if (SETTLED.includes(booking.paymentStatus)) {
    throw new DomainError('failed-precondition', 'A payment is already recorded for this booking.');
  }
  if (!(booking.depositKes > 0)) {
    throw new DomainError('failed-precondition', 'Online deposits are switched off.');
  }
}

export async function startDeposit(db, adapter, { bookingId, baseUrl }) {
  if (!adapter.isConfigured) {
    return {
      configured: false,
      provider: adapter.provider,
      reason: 'Online deposits are not available yet. You can pay at the salon.',
    };
  }
  const ref = db.collection('bookings').doc(bookingId);
  const booking = (await ref.get()).data();
  assertPayable(booking);

  const checkout = await adapter.initializeDeposit({
    bookingId,
    bookingRef: booking.bookingRef,
    amountKes: booking.depositKes,
    email: booking.parentEmail || undefined,
    callbackUrl: `${baseUrl}/book?ref=${encodeURIComponent(booking.bookingRef)}`,
  });

  // Re-check: an earlier checkout may have been paid while this one was being created.
  await db.runTransaction(async (tx) => {
    assertPayable((await tx.get(ref)).data());
    tx.update(ref, {
      paymentProvider: checkout.provider,
      paymentReference: checkout.reference,
      paymentStatus: 'pending_payment',
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
  return checkout;
}

/**
 * Apply a signature-verified payment event. Safe to repeat. A wrong amount or currency is
 * recorded for staff as `payment_review` and never counted as a paid deposit.
 */
export async function recordPayment(db, event) {
  if (!event.matched || !event.bookingId) return { updated: false, reason: 'ignored' };
  const ref = db.collection('bookings').doc(String(event.bookingId));

  return db.runTransaction(async (tx) => {
    const booking = (await tx.get(ref)).data();
    if (!booking) return { updated: false, reason: 'unknown-booking' };
    if (['deposit_paid', 'paid_at_salon', 'refunded'].includes(booking.paymentStatus)) {
      return { updated: false, reason: 'already-settled' };
    }
    const correct =
      event.currency === 'KES' && booking.depositKes > 0 && event.amountPaidKes >= booking.depositKes;
    const paymentStatus = correct ? 'deposit_paid' : 'payment_review';
    tx.update(ref, {
      paymentStatus,
      paymentProvider: event.provider,
      paymentReference: event.reference,
      depositPaidKes: correct ? event.amountPaidKes : 0,
      paidAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { updated: true, paymentStatus };
  });
}
