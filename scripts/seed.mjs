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

const require = createRequire(import.meta.url);
const admin = require('../functions/node_modules/firebase-admin');

const withSamples = process.argv.includes('--with-samples');
const projectId =
  process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || 'demo-minnie-miss';

if (!admin.apps.length) {
  admin.initializeApp({ projectId });
}

const db = admin.firestore();
const { FieldValue } = admin.firestore;

const salonConfig = {
  brandName: 'Minnie Miss Spa & Salon',
  shortName: 'Minnie Miss',
  tagline: 'Where Little Queens Are Pampered',
  phoneDisplay: '+254 726 875 953',
  phoneHref: '+254726875953',
  whatsappNumber: '254726875953',
  email: 'hello@minniemisssalon.co.ke',
  address: 'Argwings Kodhek Road, Near Yaya Centre, Kilimani, Nairobi, Kenya',
  neighborhood: 'Kilimani, Nairobi',
  landmark: 'Argwings Kodhek Road, near Yaya Centre',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Argwings+Kodhek+Road+Near+Yaya+Centre+Kilimani+Nairobi',
  instagramUrl: '',
  facebookUrl: '',
  hours: [
    { day: 'Monday – Friday', hours: '9:00 AM – 6:00 PM' },
    { day: 'Saturday', hours: '9:00 AM – 5:00 PM' },
    { day: 'Sunday', hours: 'Closed' },
  ],
  booking: {
    depositKes: 500,
    depositsEnabled: false,
    weekdaySlots: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'],
    saturdaySlots: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'],
    paymentProvider: 'paystack',
  },
  impactStats: [
    { target: 15, suffix: '+', label: 'Women Trained' },
    { target: 200, suffix: '+', label: 'Children Served' },
    { target: 1, suffix: '', label: 'Salon Open' },
    { target: 3, suffix: '', label: 'Pillars of Impact' },
  ],
};

const services = [
  {
    id: 'braids-and-plaits',
    slug: 'braids-and-plaits',
    name: 'Braids & Plaits',
    category: 'hair',
    description:
      'Gentle, neat protective braids and cornrows tailored for little scalps, finished with optional soft beads.',
    priceKes: 1500,
    durationMins: 60,
    ageRange: 'Age 3+',
    badge: 'Bestseller',
    imageKey: 'braids',
    featured: true,
    active: true,
    sortOrder: 1,
  },
  {
    id: 'blowouts-and-straightening',
    slug: 'blowouts-and-straightening',
    name: 'Blowouts & Straightening',
    category: 'hair',
    description:
      'Soft, bouncy blowouts using low-heat techniques and nourishing child-safe detangling products.',
    priceKes: 1200,
    durationMins: 45,
    ageRange: 'Age 5+',
    badge: '',
    imageKey: 'blowouts',
    featured: true,
    active: true,
    sortOrder: 2,
  },
  {
    id: 'haircuts-and-trims',
    slug: 'haircuts-and-trims',
    name: 'Haircuts & Trims',
    category: 'hair',
    description:
      'Fresh, patient trims and playful shapes handled gently — ideal even for wiggly first-timers.',
    priceKes: 1000,
    durationMins: 30,
    ageRange: 'Age 2+',
    badge: '',
    imageKey: 'about',
    featured: false,
    active: true,
    sortOrder: 3,
  },
  {
    id: 'natural-hair-styling',
    slug: 'natural-hair-styling',
    name: 'Natural Hair Styling',
    category: 'hair',
    description:
      'Protective twists, puffs, and hydrating treatments celebrating every curl and coil texture.',
    priceKes: 1500,
    durationMins: 50,
    ageRange: 'Age 3+',
    badge: '',
    imageKey: 'hero',
    featured: false,
    active: true,
    sortOrder: 4,
  },
  {
    id: 'updos-special-occasion',
    slug: 'updos-special-occasion',
    name: 'Updos & Special Occasion',
    category: 'hair',
    description:
      'Birthday, graduation, and wedding hairstyles designed to stay neat and joyful all day long.',
    priceKes: 2000,
    durationMins: 75,
    ageRange: 'Age 4+',
    badge: 'Book Early',
    imageKey: 'braids',
    featured: false,
    active: true,
    sortOrder: 5,
  },
  {
    id: 'mini-manicure',
    slug: 'mini-manicure',
    name: 'Mini Manicure',
    category: 'nails',
    description:
      'Warm rose-water hand soak, gentle nail shaping, and a glossy pop of child-safe polish.',
    priceKes: 800,
    durationMins: 30,
    ageRange: 'Age 4+',
    badge: '',
    imageKey: 'manicure',
    featured: true,
    active: true,
    sortOrder: 6,
  },
  {
    id: 'mini-pedicure',
    slug: 'mini-pedicure',
    name: 'Mini Pedicure',
    category: 'nails',
    description:
      'Relaxing bubbly foot soak with soft towels, gentle nail care, and her favourite colour finish.',
    priceKes: 1000,
    durationMins: 30,
    ageRange: 'Age 4+',
    badge: '',
    imageKey: 'pedicure',
    featured: true,
    active: true,
    sortOrder: 7,
  },
  {
    id: 'mani-pedi-combo',
    slug: 'mani-pedi-combo',
    name: 'Mani-Pedi Combo',
    category: 'nails',
    description:
      'The complete mini spa treat combining both manicure and pedicure for an unhurried pamper hour.',
    priceKes: 1500,
    durationMins: 60,
    ageRange: 'Age 4+',
    badge: 'Best Value',
    imageKey: 'manicure',
    featured: false,
    active: true,
    sortOrder: 8,
  },
];

async function run() {
  console.log(`Seeding project "${projectId}" (emulator: ${process.env.FIRESTORE_EMULATOR_HOST || 'none'})...`);

  await db
    .collection('salonConfig')
    .doc('main')
    .set({ ...salonConfig, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  console.log('✓ salonConfig/main');

  const batch = db.batch();
  for (const svc of services) {
    const { id, ...data } = svc;
    batch.set(
      db.collection('services').doc(id),
      { ...data, updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
  }
  await batch.commit();
  console.log(`✓ ${services.length} services`);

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
