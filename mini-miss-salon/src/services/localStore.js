import { DEFAULT_SALON_CONFIG, DEFAULT_SERVICES } from '../config/salonConfig';
import { DEFAULT_GALLERY_ITEMS } from '../data/gallerySeed';
import { runtimeEnv } from '../config/env';

const STORAGE_KEY = 'minnie_miss_local_db_v2';
const DEMO_USER_KEY = 'minnie_miss_demo_user_v1';

let memoryFallback = null;

function createSeedState() {
  const nowIso = new Date().toISOString();
  return {
    salonConfig: structuredClone(DEFAULT_SALON_CONFIG),
    services: DEFAULT_SERVICES.map((svc) => ({
      ...svc,
      createdAt: nowIso,
      updatedAt: nowIso,
    })),
    gallery: DEFAULT_GALLERY_ITEMS.map((item) => ({
      ...item,
      createdAt: nowIso,
    })),
    bookings: [
      {
        id: 'demo-booking-1',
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
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'demo-booking-2',
        bookingRef: 'MM-4894',
        parentName: 'Achieng Otieno',
        phone: '+254722111222',
        phoneLast4: '1222',
        parentEmail: '',
        childName: 'Zuri',
        childAge: 8,
        serviceId: 'mani-pedi-combo',
        serviceName: 'Mani-Pedi Combo',
        priceKes: 1500,
        durationMins: 60,
        preferredDate: '2027-01-12',
        preferredTime: '14:00',
        paymentMethod: 'pay_at_salon',
        depositKes: 500,
        notes: 'Birthday treat!',
        status: 'pending',
        paymentStatus: 'unpaid',
        parentUid: null,
        source: 'web',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
    partnerInquiries: [
      {
        id: 'demo-inquiry-1',
        organization: 'Kilimani Parents Collective',
        contactName: 'Njeri Mwangi',
        email: 'njeri.demo@example.com',
        phone: '+254733000111',
        partnershipType: 'referral',
        message:
          'We would love to share Minnie Miss with families in our community group and explore referral days.',
        status: 'new',
        source: 'web',
        createdAt: nowIso,
      },
    ],
  };
}

function getStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/** Browser demo storage exists only in local development, never on the public site. */
const demoAllowed = () => runtimeEnv.mode === 'local-fallback';

export function readLocalDb() {
  if (!demoAllowed()) {
    return { ...createSeedState(), bookings: [], partnerInquiries: [] };
  }
  const storage = getStorage();
  if (!storage) {
    if (!memoryFallback) memoryFallback = createSeedState();
    return memoryFallback;
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      storage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return {
      ...createSeedState(),
      ...parsed,
    };
  } catch {
    const seed = createSeedState();
    memoryFallback = seed;
    return seed;
  }
}

export function writeLocalDb(nextState) {
  if (!demoAllowed()) return nextState;
  const storage = getStorage();
  if (!storage) {
    memoryFallback = nextState;
    return nextState;
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    memoryFallback = nextState;
  }
  return nextState;
}

export function resetLocalDb() {
  const seed = createSeedState();
  writeLocalDb(seed);
  return seed;
}

export function readDemoUser() {
  if (!demoAllowed()) return null;
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(DEMO_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeDemoUser(user) {
  const storage = getStorage();
  if (!storage) return;
  try {
    if (!user) {
      storage.removeItem(DEMO_USER_KEY);
    } else {
      storage.setItem(DEMO_USER_KEY, JSON.stringify(user));
    }
  } catch {
    // Ignore storage quota issues in demo mode
  }
}
