import test, { after, before } from 'node:test';
import { readFileSync } from 'node:fs';
import {
  assertFails, assertSucceeds, initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where,
} from 'firebase/firestore';
import { ref, uploadBytes } from 'firebase/storage';

const read = (name) => readFileSync(new URL(`../../../${name}`, import.meta.url), 'utf8');
let env, guest, parent, admin;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-minnie-rules',
    firestore: { rules: read('firestore.rules') },
    storage: { rules: read('storage.rules') },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'bookings/mine'), { parentUid: 'p1', status: 'pending' });
    await setDoc(doc(ctx.firestore(), 'bookings/guest'), { parentUid: null, status: 'pending' });
    await setDoc(doc(ctx.firestore(), 'bookingRefs/MM-ABC234'), { bookingId: 'mine' });
  });
  guest = env.unauthenticatedContext();
  parent = env.authenticatedContext('p1');
  admin = env.authenticatedContext('staff', { admin: true });
});
after(() => env.cleanup());

test('nobody writes bookings directly, staff included', async () => {
  for (const ctx of [guest, parent, admin]) {
    await assertFails(setDoc(doc(ctx.firestore(), 'bookings/new'), { status: 'pending' }));
    await assertFails(updateDoc(doc(ctx.firestore(), 'bookings/mine'), { status: 'confirmed' }));
  }
});

test('booking reads: staff all, parents their own, guests none', async () => {
  await assertSucceeds(getDocs(collection(admin.firestore(), 'bookings')));
  await assertSucceeds(
    getDocs(query(collection(parent.firestore(), 'bookings'), where('parentUid', '==', 'p1'))),
  );
  await assertFails(getDoc(doc(parent.firestore(), 'bookings/guest')));
  await assertFails(getDocs(collection(parent.firestore(), 'bookings')));
  await assertFails(getDoc(doc(guest.firestore(), 'bookings/mine')));
});

test('internal collections are closed to every client', async () => {
  for (const path of ['bookingRefs/MM-ABC234', 'bookingDays/2027-01-05', 'rateLimits/x']) {
    await assertFails(getDoc(doc(guest.firestore(), path)));
    await assertFails(getDoc(doc(admin.firestore(), path)));
  }
});

test('catalogue is public to read and staff-only to edit, with price on request allowed', async () => {
  const service = {
    slug: 'trim', name: 'Trim', category: 'hair', description: '', priceKes: null, durationMins: 30,
    ageRange: 'Age 2+', featured: false, active: true, sortOrder: 1,
  };
  await assertSucceeds(setDoc(doc(admin.firestore(), 'services/trim'), service));
  await assertFails(setDoc(doc(admin.firestore(), 'services/bad'), { ...service, priceKes: -1 }));
  await assertFails(setDoc(doc(parent.firestore(), 'services/trim'), service));
  await assertSucceeds(getDoc(doc(guest.firestore(), 'services/trim')));
});

test('partner inquiries: anyone may send, only staff may read', async () => {
  const inquiry = {
    organization: 'Test Org', contactName: 'Test Person', email: 'a@example.com', phone: '',
    partnershipType: 'other', message: 'Hello, we would like to help.', status: 'new', source: 'web',
    createdAt: serverTimestamp(),
  };
  await assertSucceeds(setDoc(doc(guest.firestore(), 'partnerInquiries/a'), inquiry));
  await assertFails(setDoc(doc(guest.firestore(), 'partnerInquiries/b'), { ...inquiry, status: 'active' }));
  await assertFails(getDoc(doc(guest.firestore(), 'partnerInquiries/a')));
  await assertSucceeds(getDoc(doc(admin.firestore(), 'partnerInquiries/a')));
});

test('storage: staff upload images only', async () => {
  const bytes = new Uint8Array(8);
  const put = (ctx, name, contentType, data = bytes) =>
    uploadBytes(ref(ctx.storage(), `gallery/${name}`), data, { contentType });
  await assertSucceeds(put(admin, 'a.webp', 'image/webp'));
  await assertFails(put(admin, 'a.svg', 'image/svg+xml'));
  await assertFails(put(admin, 'big.png', 'image/png', new Uint8Array(5 * 1024 * 1024 + 1)));
  await assertFails(put(guest, 'b.webp', 'image/webp'));
});
