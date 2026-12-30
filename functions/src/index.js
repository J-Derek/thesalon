import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { onCall, onRequest, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { z } from 'zod';
import { integrations, notificationSecrets, paymentSecrets } from './lib/integrations.js';
import { DomainError } from './lib/errors.js';
import {
  AvailabilitySchema,
  CreateBookingSchema,
  LookupSchema,
  UpdateStatusSchema,
} from './bookings/schema.js';
import * as bookings from './bookings/service.js';
import { getPaymentAdapter } from './payments/index.js';
import { recordPayment, startDeposit } from './payments/service.js';
import {
  notifyBookingStatus,
  notifyNewBooking,
  notifyNewPartnerInquiry,
} from './notifications/index.js';

initializeApp();
const db = getFirestore();

const region = 'europe-west1';
const callable = {
  region,
  invoker: 'public',
  maxInstances: 10,
  enforceAppCheck: integrations.appCheck === true,
};
const notifier = { region, maxInstances: 5, secrets: notificationSecrets };

/** Validate input, run the handler, and turn only expected failures into client-visible errors. */
function endpoint(schema, invalidMessage, handler) {
  return async (request) => {
    const parsed = schema.safeParse(request.data);
    if (!parsed.success) throw new HttpsError('invalid-argument', invalidMessage);
    try {
      return await handler(parsed.data, {
        uid: request.auth?.uid ?? null,
        ip: request.rawRequest?.ip || 'unknown',
        isAdmin: request.auth?.token?.admin === true,
      });
    } catch (error) {
      if (error instanceof DomainError) throw new HttpsError(error.code, error.message);
      console.error('Unhandled endpoint failure', error);
      throw new HttpsError('internal', 'Something went wrong. Please try again or use WhatsApp.');
    }
  };
}

export const getAvailability = onCall(
  callable,
  endpoint(AvailabilitySchema, 'A date and service are required.', (data) =>
    bookings.getAvailability(db, data),
  ),
);

export const createBooking = onCall(
  callable,
  endpoint(CreateBookingSchema, 'Please check your booking details.', (data, { uid, ip }) =>
    bookings.createBooking(db, data, { uid, ip }),
  ),
);

export const lookupBookingByRef = onCall(
  callable,
  endpoint(
    LookupSchema,
    'Enter your booking reference and the last 4 digits of your phone number.',
    (data, { ip }) => bookings.lookupBooking(db, data, { ip }),
  ),
);

export const updateBookingStatus = onCall(
  callable,
  endpoint(UpdateStatusSchema, 'Invalid booking update.', (data, { isAdmin }) => {
    if (!isAdmin) throw new DomainError('permission-denied', 'Staff access is required.');
    return bookings.updateBookingStatus(db, data);
  }),
);

export const createDepositCheckout = onCall(
  { ...callable, secrets: paymentSecrets },
  endpoint(
    z.object({ bookingId: z.string().min(4).max(128).regex(/^[^/]+$/) }),
    'Valid bookingId is required.',
    ({ bookingId }) =>
      startDeposit(db, getPaymentAdapter(integrations.payments), {
        bookingId,
        baseUrl: (process.env.APP_BASE_URL || 'https://thesalon-ten.vercel.app').replace(/\/$/, ''),
      }),
  ),
);

/** Payment provider webhook. The signature is checked on the raw body before anything is read. */
export const paymentWebhook = onRequest(
  { region, invoker: 'public', maxInstances: 5, secrets: paymentSecrets },
  async (req, res) => {
    if (req.method !== 'POST') return void res.status(405).send('Method Not Allowed');

    const adapter = getPaymentAdapter(integrations.payments);
    if (!adapter.isConfigured) {
      return void res.status(503).json({ error: 'Payment provider not configured.' });
    }
    const signature =
      req.headers[adapter.provider === 'stripe' ? 'stripe-signature' : 'x-paystack-signature'];
    if (!adapter.verifyWebhookSignature(req.rawBody, signature)) {
      return void res.status(401).json({ error: 'Invalid webhook signature.' });
    }

    const event = adapter.parseWebhookEvent(req.body);
    const result = await recordPayment(db, event);
    if (result.paymentStatus === 'payment_review' || result.reason === 'unknown-booking') {
      console.error('Payment needs staff review', { reference: event.reference, ...result });
    }
    res.status(200).json({ received: true, updated: result.updated });
  },
);

export const onBookingCreated = onDocumentCreated(
  { ...notifier, document: 'bookings/{bookingId}' },
  async (event) => {
    const booking = event.data?.data();
    if (booking) {
      console.log('New booking messages', event.params.bookingId, await notifyNewBooking(booking));
    }
  },
);

export const onBookingStatusChanged = onDocumentUpdated(
  { ...notifier, document: 'bookings/{bookingId}' },
  async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();
    if (!after || before?.status === after.status) return;
    console.log('Status messages', event.params.bookingId, await notifyBookingStatus(after));
  },
);

export const onPartnerInquiryCreated = onDocumentCreated(
  { ...notifier, document: 'partnerInquiries/{inquiryId}' },
  async (event) => {
    const inquiry = event.data?.data();
    if (inquiry) {
      console.log('Inquiry messages', event.params.inquiryId, await notifyNewPartnerInquiry(inquiry));
    }
  },
);
