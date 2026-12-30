/**
 * Idempotent Firestore seed script for Minnie Miss Spa & Salon.
 *
 * Targets Local Emulator Suite when FIRESTORE_EMULATOR_HOST is set,
 * or live Firebase when GOOGLE_APPLICATION_CREDENTIALS / ADC is configured.
 *
 * Usage:
 *   node scripts/seed.mjs
 *   node scripts/seed.mjs --with-samples
 */
import { createRequire } from 'node:module';

// Resolve packages from functions/, where firebase-admin is installed.
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

const withSamples = process.argv.includes('--with-samples');
const projectId =
  process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || 'demo-minnie-miss';

initializeApp({ projectId });

const db = getFirestore();

// One source of truth, shared with the website.
const { salonConfig, services } = require('../mini-miss-salon/src/config/salonDefaults.json');

if (withSamples && !process.env.FIRESTORE_EMULATOR_HOST) {
  console.error('--with-samples writes fake bookings, so it only runs against the emulator.');
  process.exit(1);
}

async function run() {
  console.log(`Seeding project "${projectId}" (emulator: ${process.env.FIRESTORE_EMULATOR_HOST || 'none'})...`);

  // create() never overwrites, so re-running keeps every price or setting staff have edited.
  const targets = [
    [db.collection('salonConfig').doc('main'), salonConfig],
    ...services.map(({ id, ...data }) => [db.collection('services').doc(id), data]),
  ];
  for (const [ref, data] of targets) {
    try {
      const now = FieldValue.serverTimestamp();
      await ref.create({ ...data, createdAt: now, updatedAt: now });
      console.log(`✓ created ${ref.path}`);
    } catch (err) {
      if (err.code !== 6) throw err; // 6 = ALREADY_EXISTS
      console.log(`- kept existing ${ref.path}`);
    }
  }

  if (withSamples) {
    await db
      .collection('bookings')
      .doc('sample-booking-1')
      .set(
        {
          bookingRef: 'MM-4821',
          parentName: 'Wanjiku Kamau',
          phone: '+254712345678',
          phoneLast4: '5678',
          parentEmail: 'wanjiku.demo@example.com',
          childName: 'Amara',
          childAge: 6,
          serviceId: 'braids-and-plaits',
          serviceName: 'Braids & Plaits',
          priceKes: 1500,
          durationMins: 60,
          preferredDate: '2027-01-09',
          preferredTime: '10:00',
          paymentMethod: 'pay_at_salon',
          depositKes: 500,
          notes: 'Loves pastel pink beads; first salon visit.',
          status: 'confirmed',
          paymentStatus: 'unpaid',
          parentUid: null,
          source: 'web',
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );

    await db.collection('bookingRefs').doc('MM-4821').set({ bookingId: 'sample-booking-1' });
    await db
      .collection('bookingDays')
      .doc('2027-01-09')
      .set({ entries: { 'sample-booking-1': { start: 600, end: 660 } } }, { merge: true });

    await db
      .collection('partnerInquiries')
      .doc('sample-inquiry-1')
      .set(
        {
          organization: 'Kilimani Parents Collective',
          contactName: 'Njeri Mwangi',
          email: 'njeri.demo@example.com',
          phone: '+254733000111',
          partnershipType: 'referral',
          message: 'Interested in sharing Minnie Miss with families in our community network.',
          status: 'new',
          source: 'web',
          createdAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
    console.log('✓ Sample booking and partner inquiry');
  }

  console.log('Seed completed.');
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
