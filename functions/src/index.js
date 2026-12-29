import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { onCall, onRequest, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { z } from 'zod';
import { getPaymentAdapter } from './payments/index.js';
import { notifyNewBooking, notifyNewPartnerInquiry } from './notifications/index.js';

initializeApp();
const db = getFirestore();

const CreateDepositSchema = z.object({
  bookingId: z.string().min(4).max(128),
});

const LookupBookingSchema = z.object({
  bookingRef: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^MM-[A-Z0-9]{4,8}$/),
  phoneLast4: z
    .string()
    .trim()
    .regex(/^\d{4}$/),
});

/**
 * Callable endpoint to create an optional deposit checkout session
 * via the configured payment adapter (Paystack M-Pesa/cards or Stripe).
 */
export const createDepositCheckout = onCall({ region: 'europe-west1' }, async (request) => {
  const parsed = CreateDepositSchema.safeParse(request.data);
  if (!parsed.success) {
    throw new HttpsError('invalid-argument', 'Valid bookingId is required.');
  }

  const adapter = getPaymentAdapter(process.env);
  if (!adapter.isConfigured) {
    return {
      configured: false,
      provider: adapter.provider,
      reason: `${adapter.provider} keys are not configured yet — Pay at Salon remains available.`,
    };
  }

  const bookingRefDoc = db.collection('bookings').doc(parsed.data.bookingId);
  const [snap, configSnap] = await Promise.all([
    bookingRefDoc.get(),
    db.collection('salonConfig').doc('main').get(),
  ]);
  if (!snap.exists) {
    throw new HttpsError('not-found', 'Booking not found.');
  }

  const booking = snap.data();
  const configuredDeposit = Number(configSnap.data()?.booking?.depositKes);
  const amountKes =
    Number.isFinite(configuredDeposit) && configuredDeposit > 0
      ? Math.round(configuredDeposit)
      : 500;
  const baseUrl = (process.env.APP_BASE_URL || 'https://thesalon-ten.vercel.app').replace(/\/$/, '');

  const result = await adapter.initializeDeposit({
    bookingId: parsed.data.bookingId,
    bookingRef: booking.bookingRef,
    amountKes,
    email: booking.parentEmail || undefined,
    callbackUrl: `${baseUrl}/book?ref=${encodeURIComponent(booking.bookingRef)}`,
  });

  if (result.configured) {
    await bookingRefDoc.update({
      paymentProvider: result.provider,
      paymentReference: result.reference,
      paymentStatus: 'pending_payment',
      updatedAt: FieldValue.serverTimestamp(),
    });
  }

  return result;
});

/**
 * HTTP webhook endpoint verifying Paystack/Stripe signatures on rawBody
 * and updating booking payment status idempotently.
 */
export const paymentWebhook = onRequest({ region: 'europe-west1' }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed');
    return;
  }

  const adapter = getPaymentAdapter(process.env);
  if (!adapter.isConfigured) {
    res.status(503).json({ error: 'Payment provider not configured.' });
    return;
  }

  const sigHeader =
    adapter.provider === 'stripe'
      ? req.headers['stripe-signature']
      : req.headers['x-paystack-signature'];

  if (!adapter.verifyWebhookSignature(req.rawBody, sigHeader)) {
    res.status(401).json({ error: 'Invalid webhook signature.' });
    return;
  }

  const parsedEvent = adapter.parseWebhookEvent(req.body);
  if (!parsedEvent.matched || !parsedEvent.bookingId) {
    res.status(200).json({ received: true, updated: false });
    return;
  }

  const docRef = db.collection('bookings').doc(parsedEvent.bookingId);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(docRef);
    if (!snap.exists) return;
    if (snap.data()?.paymentStatus === 'deposit_paid') return;

    tx.update(docRef, {
      paymentStatus: 'deposit_paid',
      paymentProvider: parsedEvent.provider,
      paymentReference: parsedEvent.reference,
      depositPaidKes: parsedEvent.amountPaidKes,
      paidAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  res.status(200).json({ received: true, updated: true });
});

/**
 * Guest booking lookup endpoint: verifies bookingRef + last 4 phone digits
 * so parents can check status without requiring an account or exposing PII.
 */
export const lookupBookingByRef = onCall({ region: 'europe-west1' }, async (request) => {
  const parsed = LookupBookingSchema.safeParse(request.data);
  if (!parsed.success) {
    throw new HttpsError(
      'invalid-argument',
      'Provide booking ref (e.g. MM-4829) and the last 4 digits of the phone number.',
    );
  }

  const snap = await db
    .collection('bookings')
    .where('bookingRef', '==', parsed.data.bookingRef)
    .limit(1)
    .get();

  if (snap.empty) {
    throw new HttpsError('not-found', 'No booking matched those details.');
  }

  const data = snap.docs[0].data();
  const digits = String(data.phone || '').replace(/[^\d]/g, '');
  const storedLast4 = data.phoneLast4 || digits.slice(-4);

  if (storedLast4 !== parsed.data.phoneLast4) {
    throw new HttpsError('not-found', 'No booking matched those details.');
  }

  const childFirstName = String(data.childName || '').trim().split(/\s+/)[0] || 'Guest';

  return {
    bookingRef: data.bookingRef,
    childFirstName,
    serviceName: data.serviceName,
    preferredDate: data.preferredDate,
    preferredTime: data.preferredTime,
    status: data.status,
    paymentStatus: data.paymentStatus,
    priceKes: data.priceKes,
    durationMins: data.durationMins,
  };
});

/**
 * Firestore triggers dispatching confirmation emails / WhatsApp hooks safely.
 */
export const onBookingCreated = onDocumentCreated(
  { document: 'bookings/{bookingId}', region: 'europe-west1' },
  async (event) => {
    const booking = event.data?.data();
    if (!booking) return;

    try {
      const outcome = await notifyNewBooking(booking, process.env);
      console.log('Booking notifications processed', {
        bookingId: event.params.bookingId,
        staffEmailSkipped: outcome.staffEmail?.skipped ?? false,
        whatsappSkipped: outcome.staffWhatsApp?.skipped ?? false,
      });
    } catch (error) {
      console.error('Booking notification failed', event.params.bookingId, error);
    }
  },
);

export const onPartnerInquiryCreated = onDocumentCreated(
  { document: 'partnerInquiries/{inquiryId}', region: 'europe-west1' },
  async (event) => {
    const inquiry = event.data?.data();
    if (!inquiry) return;

    try {
      await notifyNewPartnerInquiry(inquiry, process.env);
    } catch (error) {
      console.error('Partner inquiry notification failed', event.params.inquiryId, error);
    }
  },
);
