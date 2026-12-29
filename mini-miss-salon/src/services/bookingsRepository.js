import {
  collection,
  doc,
  addDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { normalizeKenyanPhone } from '../lib/bookingSchema';
import { getFirebaseServices } from './firebase';
import { readLocalDb, writeLocalDb } from './localStore';

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateBookingRef() {
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += REF_ALPHABET[Math.floor(Math.random() * REF_ALPHABET.length)];
  }
  return `MM-${suffix}`;
}

export async function createBooking(payload, { service, parentUid = null, depositKes = 500 } = {}) {
  const normalizedPhone = normalizeKenyanPhone(payload.phone) || String(payload.phone).trim();
  const digits = normalizedPhone.replace(/[^\d]/g, '');
  const bookingRef = generateBookingRef();

  const recordData = {
    bookingRef,
    parentName: payload.parentName.trim(),
    phone: normalizedPhone,
    phoneLast4: digits.slice(-4),
    parentEmail: String(payload.parentEmail || '').trim(),
    childName: payload.childName.trim(),
    childAge: Number(payload.childAge),
    serviceId: service?.id || payload.serviceId,
    serviceName: service?.name || payload.serviceName || payload.serviceId,
    priceKes: Number(service?.priceKes ?? payload.priceKes ?? 0),
    durationMins: Number(service?.durationMins ?? payload.durationMins ?? 60),
    preferredDate: payload.preferredDate,
    preferredTime: payload.preferredTime,
    paymentMethod: payload.paymentMethod || 'pay_at_salon',
    depositKes: Number(depositKes) || 500,
    notes: String(payload.notes || '').trim(),
    status: 'pending',
    paymentStatus: 'unpaid',
    parentUid: parentUid || null,
    source: 'web',
  };

  const fb = getFirebaseServices();
  if (!fb) {
    const db = readLocalDb();
    const nowIso = new Date().toISOString();
    const created = {
      id: `booking-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...recordData,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    writeLocalDb({ ...db, bookings: [created, ...db.bookings] });
    return created;
  }

  const docRef = await addDoc(collection(fb.db, 'bookings'), {
    ...recordData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    ...recordData,
    createdAt: new Date().toISOString(),
  };
}

export async function listBookings({ status = 'all' } = {}) {
  const fb = getFirebaseServices();
  if (!fb) {
    const db = readLocalDb();
    const rows = status === 'all' ? db.bookings : db.bookings.filter((b) => b.status === status);
    return [...rows].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }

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
  const fb = getFirebaseServices();
  if (!fb) {
    const db = readLocalDb();
    return db.bookings
      .filter((b) => b.parentUid === parentUid)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }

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

  const fb = getFirebaseServices();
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

  const ref = doc(fb.db, 'bookings', id);
  await updateDoc(ref, {
    status,
    ...(paymentStatus ? { paymentStatus } : {}),
    updatedAt: serverTimestamp(),
  });
  return { id, status, ...(paymentStatus ? { paymentStatus } : {}) };
}

export async function lookupBooking(bookingRef, phoneLast4) {
  const cleanRef = String(bookingRef || '').trim().toUpperCase();
  const cleanLast4 = String(phoneLast4 || '').replace(/[^\d]/g, '').slice(-4);

  if (!/^MM-[A-Z0-9]{4,8}$/.test(cleanRef) || cleanLast4.length !== 4) {
    throw new Error('Enter a valid booking ref (e.g. MM-4821) and the last 4 digits of the phone.');
  }

  const fb = getFirebaseServices();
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

  const fn = httpsCallable(fb.functions, 'lookupBookingByRef');
  const res = await fn({ bookingRef: cleanRef, phoneLast4: cleanLast4 });
  return res.data;
}
