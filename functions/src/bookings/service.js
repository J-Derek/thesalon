import { randomInt } from 'node:crypto';
import { FieldPath, FieldValue } from 'firebase-admin/firestore';
import { DomainError } from '../lib/errors.js';
import { enforceRateLimit } from '../lib/rateLimit.js';
import { fitsCapacity, openSlots, toMinutes } from './schedule.js';

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SLOT_TAKEN = 'That time has just been taken. Please choose another time.';

export function generateBookingRef() {
  return `MM-${Array.from({ length: 6 }, () => REF_ALPHABET[randomInt(REF_ALPHABET.length)]).join('')}`;
}

async function loadServiceAndConfig(tx, db, serviceId) {
  const [serviceSnap, configSnap] = await tx.getAll(
    db.collection('services').doc(serviceId),
    db.collection('salonConfig').doc('main'),
  );
  if (!serviceSnap.exists || serviceSnap.data().active === false) {
    throw new DomainError('not-found', 'That service is not available. Please choose another.');
  }
  const booking = configSnap.data()?.booking;
  if (!booking?.weekdayCloses || !booking?.saturdayCloses) {
    throw new DomainError(
      'failed-precondition',
      'Online booking is not ready yet. Please book on WhatsApp.',
    );
  }
  return { service: serviceSnap.data(), booking };
}

const capacityOf = (booking) => Math.max(1, Number(booking.slotCapacity) || 1);
const dayRef = (db, date) => db.collection('bookingDays').doc(date);
const entriesOf = (snap, exceptId) =>
  Object.entries(snap.data()?.entries ?? {})
    .filter(([id]) => id !== exceptId)
    .map(([, entry]) => entry);

export async function getAvailability(db, { date, serviceId }, { now = new Date() } = {}) {
  return db.runTransaction(
    async (tx) => {
      const { service, booking } = await loadServiceAndConfig(tx, db, serviceId);
      const entries = entriesOf(await tx.get(dayRef(db, date)));
      const slots = openSlots({ date, durationMins: service.durationMins, booking, now }).filter(
        (slot) => {
          const start = toMinutes(slot);
          return fitsCapacity(entries, start, start + service.durationMins, capacityOf(booking));
        },
      );
      return { date, slots };
    },
    { readOnly: true },
  );
}

/**
 * The only way a booking is created. Price, duration, status and reference come from the
 * server; one transaction on the day document makes double-booking impossible.
 */
export async function createBooking(db, input, { uid = null, ip = 'unknown', now = new Date() } = {}) {
  await enforceRateLimit(db, { scope: 'book-ip', key: ip, limit: 20, windowSeconds: 3600, now });
  await enforceRateLimit(db, { scope: 'book-phone', key: input.phone, limit: 6, windowSeconds: 86400, now });

  const bookingDoc = db.collection('bookings').doc();
  const bookingRef = generateBookingRef();
  const refDoc = db.collection('bookingRefs').doc(bookingRef);

  const record = await db.runTransaction(async (tx) => {
    const { service, booking } = await loadServiceAndConfig(tx, db, input.serviceId);
    const daySnap = await tx.get(dayRef(db, input.preferredDate));
    const { durationMins } = service;

    if (!openSlots({ date: input.preferredDate, durationMins, booking, now }).includes(input.preferredTime)) {
      throw new DomainError(
        'failed-precondition',
        'That date or time is outside our booking hours. Please choose another.',
      );
    }
    const start = toMinutes(input.preferredTime);
    const end = start + durationMins;
    if (!fitsCapacity(entriesOf(daySnap), start, end, capacityOf(booking))) {
      throw new DomainError('already-exists', SLOT_TAKEN);
    }

    const depositsOn = booking.depositsEnabled === true;
    const data = {
      ...input,
      bookingRef,
      phoneLast4: input.phone.slice(-4),
      serviceName: service.name,
      priceKes: service.priceKes ?? null,
      durationMins,
      paymentMethod: depositsOn ? input.paymentMethod : 'pay_at_salon',
      depositKes: depositsOn ? Number(booking.depositKes) || 0 : 0,
      status: 'pending',
      paymentStatus: 'unpaid',
      parentUid: uid,
      source: 'web',
    };
    tx.create(refDoc, { bookingId: bookingDoc.id });
    tx.create(bookingDoc, {
      ...data,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    tx.set(
      dayRef(db, input.preferredDate),
      { entries: { [bookingDoc.id]: { start, end } } },
      { merge: true },
    );
    return data;
  });

  return { id: bookingDoc.id, ...record };
}

/** Staff status change. Cancelling frees the time; reopening must win it back. */
export async function updateBookingStatus(db, { bookingId, status, paymentStatus }) {
  const ref = db.collection('bookings').doc(bookingId);
  await db.runTransaction(async (tx) => {
    const [snap, configSnap] = await tx.getAll(ref, db.collection('salonConfig').doc('main'));
    if (!snap.exists) throw new DomainError('not-found', 'Booking not found.');
    const current = snap.data();
    const day = dayRef(db, current.preferredDate);
    const daySnap = await tx.get(day);

    if (status === 'cancelled') {
      if (daySnap.exists) tx.update(day, new FieldPath('entries', bookingId), FieldValue.delete());
    } else if (current.status === 'cancelled') {
      const start = toMinutes(current.preferredTime);
      const end = start + current.durationMins;
      const capacity = capacityOf(configSnap.data()?.booking ?? {});
      if (!fitsCapacity(entriesOf(daySnap, bookingId), start, end, capacity)) {
        throw new DomainError('already-exists', 'Another booking now holds that time.');
      }
      tx.set(day, { entries: { [bookingId]: { start, end } } }, { merge: true });
    }

    tx.update(ref, {
      status,
      ...(paymentStatus ? { paymentStatus } : {}),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
  return { id: bookingId, status, ...(paymentStatus ? { paymentStatus } : {}) };
}

/** Guest lookup by reference and last four phone digits. Returns no contact details. */
export async function lookupBooking(db, { bookingRef, phoneLast4 }, { ip = 'unknown', now = new Date() } = {}) {
  await enforceRateLimit(db, { scope: 'lookup-ip', key: ip, limit: 30, windowSeconds: 3600, now });
  await enforceRateLimit(db, { scope: 'lookup-ref', key: bookingRef, limit: 10, windowSeconds: 3600, now });

  const notFound = () => new DomainError('not-found', 'No booking matched those details.');
  const refSnap = await db.collection('bookingRefs').doc(bookingRef).get();
  if (!refSnap.exists) throw notFound();
  const snap = await db.collection('bookings').doc(refSnap.data().bookingId).get();
  const data = snap.data();
  if (!data || data.phoneLast4 !== phoneLast4) throw notFound();

  return {
    bookingRef: data.bookingRef,
    childFirstName: data.childName.split(/\s+/)[0],
    serviceName: data.serviceName,
    preferredDate: data.preferredDate,
    preferredTime: data.preferredTime,
    status: data.status,
    paymentStatus: data.paymentStatus,
    priceKes: data.priceKes,
    durationMins: data.durationMins,
  };
}
