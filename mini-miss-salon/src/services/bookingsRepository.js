import { normalizeKenyanPhone } from '../lib/bookingSchema';
import { getFirebase, getRuntimeMode } from './firebase';
import { readLocalDb, writeLocalDb } from './localStore';

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateBookingRef() {
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += REF_ALPHABET[Math.floor(Math.random() * REF_ALPHABET.length)];
  }
  return `MM-${suffix}`;
}

function requireLocalDemo() {
  if (getRuntimeMode() !== 'local-fallback') {
    throw new Error('Online booking is not connected. Please book on WhatsApp.');
  }
}

/** Free start times for a date and service, or null when only opening hours are known. */
export async function getAvailableSlots(date, serviceId) {
  const fb = await getFirebase();
  if (!fb) return null;
  return (await fb.call('getAvailability', { date, serviceId })).slots;
}

/** Create a booking. When connected, the server sets the price, status and reference. */
export async function createBooking(payload, { service, parentUid = null } = {}) {
  const fb = await getFirebase();
  if (fb) return fb.call('createBooking', payload);

  requireLocalDemo();
  const phone = normalizeKenyanPhone(payload.phone) || String(payload.phone).trim();
  const nowIso = new Date().toISOString();
  const created = {
    ...payload,
    id: `booking-${Date.now()}`,
    bookingRef: generateBookingRef(),
    phone,
    phoneLast4: phone.slice(-4),
    serviceName: service?.name || payload.serviceId,
    priceKes: service?.priceKes ?? null,
    durationMins: service?.durationMins ?? 60,
    status: 'pending',
    paymentStatus: 'unpaid',
    parentUid,
    source: 'web',
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  const db = readLocalDb();
  writeLocalDb({ ...db, bookings: [created, ...db.bookings] });
  return created;
}

export async function listBookings({ status = 'all' } = {}) {
  const fb = await getFirebase();
  if (!fb) {
    const db = readLocalDb();
    const rows = status === 'all' ? db.bookings : db.bookings.filter((b) => b.status === status);
    return [...rows].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }
  const { collection, getDocs, query, where, orderBy } = fb.firestore;

  const bookingsCol = collection(fb.db, 'bookings');
  const q =
    status === 'all'
      ? query(bookingsCol, orderBy('createdAt', 'desc'))
      : query(bookingsCol, where('status', '==', status), orderBy('preferredDate', 'asc'));

  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.()?.toISOString?.() || d.data().createdAt || '',
  }));
}

export async function listMyBookings(parentUid) {
  if (!parentUid) return [];
  const fb = await getFirebase();
  if (!fb) {
    const db = readLocalDb();
    return db.bookings
      .filter((b) => b.parentUid === parentUid)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }
  const { collection, getDocs, query, where, orderBy } = fb.firestore;

  const q = query(
    collection(fb.db, 'bookings'),
    where('parentUid', '==', parentUid),
    orderBy('createdAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.()?.toISOString?.() || d.data().createdAt || '',
  }));
}

export async function updateBookingStatus(id, status, paymentStatus) {
  const allowedStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
  if (!allowedStatuses.includes(status)) {
    throw new Error('Invalid booking status.');
  }

  const fb = await getFirebase();
  if (!fb) {
    const db = readLocalDb();
    const next = db.bookings.map((b) =>
      b.id === id
        ? {
            ...b,
            status,
            ...(paymentStatus ? { paymentStatus } : {}),
            updatedAt: new Date().toISOString(),
          }
        : b,
    );
    writeLocalDb({ ...db, bookings: next });
    return next.find((b) => b.id === id);
  }
  return fb.call('updateBookingStatus', {
    bookingId: id,
    status,
    ...(paymentStatus ? { paymentStatus } : {}),
  });
}

export async function lookupBooking(bookingRef, phoneLast4) {
  const cleanRef = String(bookingRef || '').trim().toUpperCase();
  const cleanLast4 = String(phoneLast4 || '').replace(/[^\d]/g, '').slice(-4);

  if (!/^MM-[A-Z0-9]{4,8}$/.test(cleanRef) || cleanLast4.length !== 4) {
    throw new Error('Enter a valid booking ref (for example MM-7KQ2XA) and the last 4 digits of the phone.');
  }

  const fb = await getFirebase();
  if (!fb) {
    const db = readLocalDb();
    const match = db.bookings.find((b) => {
      const digits = String(b.phone || '').replace(/[^\d]/g, '');
      return b.bookingRef?.toUpperCase() === cleanRef && (b.phoneLast4 || digits.slice(-4)) === cleanLast4;
    });
    if (!match) {
      throw new Error('No booking matched that reference and phone number.');
    }
    return {
      bookingRef: match.bookingRef,
      childFirstName: String(match.childName || '').trim().split(/\s+/)[0] || 'Guest',
      serviceName: match.serviceName,
      preferredDate: match.preferredDate,
      preferredTime: match.preferredTime,
      status: match.status,
      paymentStatus: match.paymentStatus,
      priceKes: match.priceKes,
      durationMins: match.durationMins,
    };
  }

  return fb.call('lookupBookingByRef', { bookingRef: cleanRef, phoneLast4: cleanLast4 });
}
